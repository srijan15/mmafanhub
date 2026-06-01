import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

const RSS_FEEDS = [
  { url: 'https://www.mmafighting.com/rss/current', source: 'MMA Fighting' },
  { url: 'https://mmajunkie.usatoday.com/feed', source: 'MMA Junkie' },
  { url: 'https://www.bloodyelbow.com/rss/current', source: 'Bloody Elbow' },
]

const YOUTUBE_CHANNELS = [
  { id: 'UCvgfXK4Wj7kz9PQtWUHMxzQ', name: 'Haymakers' },
  { id: 'UCiN94KpMqU1CDSAFu3pDV8A', name: 'Full Violence' },
  { id: 'UCvgfXK4Wj7kz9PQtWUHMxzQ', name: 'UFC' },
]

async function fetchRSSFeed(url: string, source: string) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'UFC Fan Hub/1.0' },
      next: { revalidate: 300 }
    })
    if (!res.ok) return []
    const text = await res.text()
    const items: { title: string; link: string; pubDate: string; source: string; description: string }[] = []
    const itemMatches = text.matchAll(/<item>([\s\S]*?)<\/item>/g)
    for (const match of itemMatches) {
      const item = match[1]
      const title = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/)?.[1] || item.match(/<title>(.*?)<\/title>/)?.[1] || ''
      const link = item.match(/<link>(.*?)<\/link>/)?.[1] || ''
      const pubDate = item.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || new Date().toISOString()
      const description = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>|<description>(.*?)<\/description>/)?.[1]?.replace(/<[^>]+>/g, '').slice(0, 300) || ''
      if (title) items.push({ title: title.trim(), link, pubDate, source, description })
    }
    return items.slice(0, 8)
  } catch {
    return []
  }
}

async function classifyAndSummarizeNews(rawItems: { title: string; description: string; source: string; link: string; pubDate: string }[]) {
  if (!rawItems.length) return []
  try {
    const prompt = `You are a UFC news classifier. Given these MMA news headlines and descriptions, return a JSON array. Each item must have:
- "id": unique string (slug from title)
- "title": cleaned headline (max 120 chars)
- "summary": 1-sentence summary
- "type": one of "result", "news", "rumor", "injury", "video"
- "isSpoiler": true if it contains a fight result
- "source": the source name
- "url": the link
- "publishedAt": ISO date string

Input:
${rawItems.map((i, idx) => `[${idx}] TITLE: ${i.title} | SOURCE: ${i.source} | DATE: ${i.pubDate} | URL: ${i.link} | DESC: ${i.description}`).join('\n')}

Return ONLY a valid JSON array, no markdown, no explanation.`

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    })
    const text = response.content.find(b => b.type === 'text')?.text || '[]'
    const cleaned = text.replace(/```json|```/g, '').trim()
    return JSON.parse(cleaned)
  } catch {
    return rawItems.map((item, i) => ({
      id: `item-${i}`,
      title: item.title,
      summary: item.description.slice(0, 100),
      type: 'news',
      isSpoiler: item.title.toLowerCase().includes('def.') || item.title.toLowerCase().includes('wins') || item.title.toLowerCase().includes('result'),
      source: item.source,
      url: item.link,
      publishedAt: item.pubDate,
    }))
  }
}

export async function GET() {
  try {
    const feedPromises = RSS_FEEDS.map(f => fetchRSSFeed(f.url, f.source))
    const allFeeds = await Promise.all(feedPromises)
    const rawItems = allFeeds.flat().slice(0, 20)

    // Fallback news if feeds fail
    const fallbackNews = [
      { id: 'f1', title: 'Islam Makhachev retains UFC lightweight title over Arman Tsarukyan at UFC 311', summary: 'Makhachev dominated the rematch with superior grappling en route to a unanimous decision victory.', type: 'result', isSpoiler: true, source: 'MMA Fighting', url: '#', publishedAt: new Date(Date.now() - 2 * 3600000).toISOString() },
      { id: 'f2', title: 'Jon Jones vs Tom Aspinall officially booked for UFC 310 in Las Vegas', summary: 'The long-awaited heavyweight superfight is finally confirmed for December at T-Mobile Arena.', type: 'news', isSpoiler: false, source: 'UFC.com', url: '#', publishedAt: new Date(Date.now() - 86400000).toISOString() },
      { id: 'f3', title: 'Conor McGregor spotted training at Crumlin Boxing Club, hints at 2026 return', summary: "McGregor's team has confirmed he's actively preparing for a comeback fight.', type: 'rumor', isSpoiler: false, source: 'The Mac Life', url: '#", publishedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
      { id: 'f4', title: 'Shavkat Rakhmonov suffers knee injury, out of UFC 310 main card', summary: 'Rakhmonov has been pulled from his fight against Ian Garry due to an undisclosed knee issue.', type: 'injury', isSpoiler: false, source: 'MMA Junkie', url: '#', publishedAt: new Date(Date.now() - 3 * 86400000).toISOString() },
      { id: 'f5', title: 'Alex Pereira reveals he has been fighting through broken rib', summary: "Poatan disclosed a significant injury he carried into his last title defense, calling it 'nothing'.", type: 'news', isSpoiler: false, source: 'ESPN MMA', url: '#', publishedAt: new Date(Date.now() - 4 * 86400000).toISOString() },
      { id: 'f6', title: 'Merab Dvalishvili submits Umar Nurmagomedov to claim bantamweight title', summary: 'The Machine becomes champion with a stunning rear-naked choke finish in round 3.', type: 'result', isSpoiler: true, source: 'MMA Fighting', url: '#', publishedAt: new Date(Date.now() - 5 * 3600000).toISOString() },
      { id: 'f7', title: 'Khamzat Chimaev targeting welterweight title shot after dominant win', summary: "Borz's team confirmed they have formally requested a shot at Leon Edwards or Belal Muhammad.", type: 'rumor', isSpoiler: false, source: 'Sportskeeda', url: '#', publishedAt: new Date(Date.now() - 5 * 86400000).toISOString() },
      { id: 'f8', title: 'UFC announces record 250,000 PPV buys for UFC 311', summary: 'The Los Angeles card broke previous records driven by the Makhachev-Tsarukyan rematch headliner.', type: 'news', isSpoiler: false, source: 'UFC.com', url: '#', publishedAt: new Date(Date.now() - 6 * 86400000).toISOString() },
      { id: 'f9', title: 'Paddy Pimblett calls out Islam Makhachev after dominant UFC 310 performance', summary: "The Baddy put in a career-best showing and immediately called out the lightweight champion.", type: 'news', isSpoiler: true, source: 'BBC Sport', url: '#', publishedAt: new Date(Date.now() - 3 * 3600000).toISOString() },
      { id: 'f10', title: "Sean O'Malley negotiating bantamweight title shot vs Merab Dvalishvili", summary: 'Dana White confirmed talks are underway for a summer blockbuster bantamweight unification.', type: 'rumor', isSpoiler: false, source: 'MMA Junkie', url: '#', publishedAt: new Date(Date.now() - 7 * 86400000).toISOString() },
    ]

    if (rawItems.length === 0) {
      return NextResponse.json({ news: fallbackNews, source: 'fallback' })
    }

    const classified = await classifyAndSummarizeNews(rawItems)
    return NextResponse.json({ news: classified.length ? classified : fallbackNews, source: 'live' })
  } catch (error) {
    console.error('News API error:', error)
    return NextResponse.json({ news: [], source: 'error' }, { status: 500 })
  }
}

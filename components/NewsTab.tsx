'use client'
import { useState, useEffect } from 'react'
import { NewsItem } from '@/types'

const FILTERS = ['all', 'result', 'news', 'rumor', 'injury'] as const
type Filter = typeof FILTERS[number]

const TYPE_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  result: { bg:'rgba(232,0,29,0.12)', color:'#FF6B6B', border:'rgba(232,0,29,0.3)' },
  news: { bg:'rgba(0,200,83,0.1)', color:'#4DDB7A', border:'rgba(0,200,83,0.25)' },
  rumor: { bg:'rgba(255,143,0,0.1)', color:'#FFB84D', border:'rgba(255,143,0,0.25)' },
  injury: { bg:'rgba(201,168,76,0.1)', color:'#F0C967', border:'rgba(201,168,76,0.25)' },
  video: { bg:'rgba(26,108,245,0.1)', color:'#4D8FF7', border:'rgba(26,108,245,0.25)' },
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export default function NewsTab() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>('all')
  const [hideSpoilers, setHideSpoilers] = useState(true)
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const [source, setSource] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchNews()
  }, [])

  async function fetchNews() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/news')
      const data = await res.json()
      setNews(data.news || [])
      setSource(data.source || '')
    } catch {
      setError('Failed to load news.')
    } finally {
      setLoading(false)
    }
  }

  function reveal(id: string) {
    setRevealed(prev => new Set([...prev, id]))
  }

  const filtered = filter === 'all' ? news : news.filter(n => n.type === filter)

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px', flexWrap:'wrap', gap:'10px' }}>
        <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                fontSize:'11px', fontWeight:600, letterSpacing:'0.5px', textTransform:'uppercase',
                padding:'5px 14px', borderRadius:'99px',
                border: filter === f ? 'none' : '1px solid rgba(255,255,255,0.12)',
                background: filter === f ? '#E8001D' : 'transparent',
                color: filter === f ? 'white' : '#888',
                cursor:'pointer', fontFamily:'Inter, sans-serif', transition:'all 0.15s',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'12px', color:'#888', cursor:'pointer' }} onClick={() => setHideSpoilers(h => !h)}>
          <span>Hide results</span>
          <div style={{ position:'relative', width:'40px', height:'22px' }}>
            <div style={{
              position:'absolute', inset:0, borderRadius:'99px',
              background: hideSpoilers ? '#E8001D' : '#1E1E1E',
              border:'1px solid rgba(255,255,255,0.12)',
              transition:'background 0.2s',
            }}/>
            <div style={{
              position:'absolute', top:'3px', left: hideSpoilers ? '21px' : '3px',
              width:'16px', height:'16px', borderRadius:'50%', background:'white',
              transition:'left 0.2s',
            }}/>
          </div>
        </div>
      </div>

      {/* Source badge */}
      {source && (
        <div style={{ fontSize:'11px', color:'#555', marginBottom:'12px', display:'flex', alignItems:'center', gap:'6px' }}>
          <span style={{ width:'5px', height:'5px', borderRadius:'50%', background: source === 'live' ? '#00C853' : '#888', display:'inline-block' }}/>
          {source === 'live' ? 'Live data from MMA news feeds' : 'Showing curated news'}
          <button onClick={fetchNews} style={{ fontSize:'11px', color:'#888', background:'none', border:'none', cursor:'pointer', padding:'0 4px', fontFamily:'Inter,sans-serif' }}>↻ Refresh</button>
        </div>
      )}

      {/* News items */}
      {loading && (
        <div style={{ textAlign:'center', padding:'40px', color:'#555' }}>
          <div style={{ marginBottom:'8px', fontSize:'20px' }}>⚡</div>
          <div style={{ fontSize:'13px' }}>Fetching latest MMA news & AI summaries...</div>
        </div>
      )}

      {error && (
        <div style={{ background:'rgba(232,0,29,0.1)', border:'1px solid rgba(232,0,29,0.2)', borderRadius:'8px', padding:'12px 16px', fontSize:'13px', color:'#FF6B6B', marginBottom:'16px' }}>
          {error}
        </div>
      )}

      {!loading && filtered.map((item) => {
        const style = TYPE_STYLES[item.type] || TYPE_STYLES.news
        const shouldBlur = hideSpoilers && item.isSpoiler && !revealed.has(item.id)
        return (
          <div
            key={item.id}
            style={{
              background:'#101010', border:'1px solid rgba(255,255,255,0.07)',
              borderRadius:'10px', padding:'14px 18px', marginBottom:'10px',
              transition:'border-color 0.2s',
              animation:'fadeIn 0.3s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)')}
          >
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'12px', marginBottom:'8px' }}>
              <div style={{
                fontSize:'14px', fontWeight:500, lineHeight:'1.5', flex:1,
                filter: shouldBlur ? 'blur(6px)' : 'none',
                userSelect: shouldBlur ? 'none' : 'auto',
                transition:'filter 0.3s',
                borderRadius:'4px',
              }}>
                {item.title}
              </div>
              <span style={{
                fontSize:'10px', fontWeight:600, letterSpacing:'0.6px', textTransform:'uppercase',
                padding:'3px 10px', borderRadius:'99px', whiteSpace:'nowrap', flexShrink:0,
                background: style.bg, color: style.color, border:`1px solid ${style.border}`,
              }}>
                {item.type}
              </span>
            </div>

            {item.summary && !shouldBlur && (
              <div style={{ fontSize:'12px', color:'#888', lineHeight:'1.5', marginBottom:'8px' }}>
                {item.summary}
              </div>
            )}

            <div style={{ display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap' }}>
              <span style={{ fontSize:'11px', color:'#555' }}>{timeAgo(item.publishedAt)}</span>
              <span style={{ fontSize:'11px', color:'#4D8FF7' }}>{item.source}</span>
              {item.url && item.url !== '#' && (
                <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ fontSize:'11px', color:'#555', textDecoration:'none' }}>↗ Read more</a>
              )}
              {shouldBlur && (
                <button
                  onClick={() => reveal(item.id)}
                  style={{
                    fontSize:'11px', padding:'3px 10px', borderRadius:'99px',
                    border:'1px solid rgba(255,255,255,0.12)', background:'transparent',
                    color:'#888', cursor:'pointer', fontFamily:'Inter,sans-serif',
                  }}
                >
                  👁 Reveal
                </button>
              )}
            </div>
          </div>
        )
      })}

      {!loading && filtered.length === 0 && (
        <div style={{ textAlign:'center', padding:'40px', color:'#555', fontSize:'14px' }}>
          No {filter !== 'all' ? filter : ''} news found.
        </div>
      )}

      <style>{`@keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }`}</style>
    </div>
  )
}

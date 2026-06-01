import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { Fighter } from '@/types'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  try {
    const { fighter1, fighter2 }: { fighter1: Fighter; fighter2: Fighter } = await req.json()

    const stream = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      stream: true,
      messages: [{
        role: 'user',
        content: `You are an expert UFC analyst. Analyze this potential fight between ${fighter1.name} and ${fighter2.name}.

Fighter 1: ${fighter1.name} (${fighter1.record}) - ${fighter1.division}
- Strikes/min: ${fighter1.stats.slpm}, Accuracy: ${fighter1.stats.strAcc}%, Defense: ${fighter1.stats.strDef}%
- Takedowns/15: ${fighter1.stats.tdAvg}, TD Acc: ${fighter1.stats.tdAcc}%, Submissions/15: ${fighter1.stats.subAvg}
- Knockdowns/15: ${fighter1.stats.kd}
- Finishes: ${fighter1.stats.winByKO} KO, ${fighter1.stats.winBySub} Sub, ${fighter1.stats.winByDec} Decision

Fighter 2: ${fighter2.name} (${fighter2.record}) - ${fighter2.division}
- Strikes/min: ${fighter2.stats.slpm}, Accuracy: ${fighter2.stats.strAcc}%, Defense: ${fighter2.stats.strDef}%
- Takedowns/15: ${fighter2.stats.tdAvg}, TD Acc: ${fighter2.stats.tdAcc}%, Submissions/15: ${fighter2.stats.subAvg}
- Knockdowns/15: ${fighter2.stats.kd}
- Finishes: ${fighter2.stats.winByKO} KO, ${fighter2.stats.winBySub} Sub, ${fighter2.stats.winByDec} Decision

Write a sharp, 3-4 sentence analysis. Cover: (1) key stylistic matchup, (2) who has the advantage and why, (3) most likely outcome. Be bold and specific. No fluff.`
      }]
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
        controller.close()
      }
    })

    return new Response(readable, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Transfer-Encoding': 'chunked' }
    })
  } catch (error) {
    console.error('Analyze error:', error)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}

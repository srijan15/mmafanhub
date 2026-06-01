import { NextRequest, NextResponse } from 'next/server'
import { UFC_ROSTER, DIVISIONS } from '@/lib/roster'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const division = searchParams.get('division')
  const search = searchParams.get('search')?.toLowerCase()

  let fighters = UFC_ROSTER

  if (division && division !== 'all') {
    fighters = fighters.filter(f => f.division === division)
  }

  if (search) {
    fighters = fighters.filter(f =>
      f.name.toLowerCase().includes(search) ||
      f.nickname?.toLowerCase().includes(search)
    )
  }

  return NextResponse.json({ fighters, divisions: DIVISIONS })
}

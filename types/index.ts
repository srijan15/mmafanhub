export interface Fighter {
  id: string
  name: string
  nickname?: string
  record: string
  division: string
  country: string
  age?: number
  height?: string
  reach?: string
  stats: FighterStats
  imageUrl?: string
  rank?: number | 'C'
}

export interface FighterStats {
  slpm: number
  strAcc: number
  strDef: number
  tdAvg: number
  tdAcc: number
  subAvg: number
  kd: number
  winByKO: number
  winBySub: number
  winByDec: number
}

export interface NewsItem {
  id: string
  title: string
  summary: string
  source: string
  url: string
  publishedAt: string
  type: 'result' | 'news' | 'rumor' | 'injury' | 'video'
  isSpoiler: boolean
  thumbnail?: string
}

export interface UFCEvent {
  id: string
  name: string
  type: 'ppv' | 'fn' | 'fnplus'
  date: string
  venue: string
  location: string
  fights: Fight[]
}

export interface Fight {
  id: string
  f1: string
  f2: string
  tag: string
  titleFight: boolean
  weightClass: string
}

export interface Pick {
  fightId: string
  winner: string
  method: string
  round: string
  confidence: number
}

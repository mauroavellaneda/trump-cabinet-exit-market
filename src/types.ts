export interface Official {
  id: string
  name: string
  role: string
  imageUrl: string
  status: 'Active' | 'Fired' | 'Resigned'
  isHighRisk: boolean
  newsKeywords: string[]
}

export interface MarketOdds {
  officialId: string
  leavePool: number
  stayPool: number
  currentProbability: number
}

export interface UserBet {
  id: string
  officialId: string
  amount: number
  prediction: 'LEAVE' | 'STAY'
  settled: boolean
  timestamp: number
}

export interface NewsItem {
  id: string
  headline: string
  source: string
  timestamp: number
  officialId?: string
  sentiment: 'negative' | 'neutral' | 'positive'
}

export interface LeaderboardEntry {
  userId: string
  username: string
  balance: number
  totalBets: number
  winRate: number
}

export type FireLevel = 'low' | 'mid' | 'high' | 'critical'

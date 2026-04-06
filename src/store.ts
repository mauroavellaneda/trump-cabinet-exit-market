import { create } from 'zustand'
import { supabase } from './lib/supabase'
import { MarketOdds, UserBet } from './types'
import { OFFICIALS } from './data/officials'

interface GameState {
  balance: number
  bets: UserBet[]
  marketOdds: Record<string, MarketOdds>
  loading: boolean

  // Actions
  fetchMarketOdds: () => Promise<void>
  fetchUserData: (userId: string) => Promise<void>
  placeBet: (userId: string, officialId: string, amount: number, prediction: 'LEAVE' | 'STAY') => Promise<boolean>
  getOdds: (officialId: string) => MarketOdds
  getPayout: (officialId: string, prediction: 'LEAVE' | 'STAY', amount: number) => number
  subscribeRealtime: () => () => void
  updateOddsFromRealtime: (row: { official_id: string; leave_pool: number; stay_pool: number; current_probability: number }) => void
}

function createFallbackOdds(): Record<string, MarketOdds> {
  const riskProbabilities: Record<string, number> = {
    'patel': 0.82, 'lutnick': 0.71, 'chavez-deremer': 0.68,
    'hegseth': 0.65, 'kennedy': 0.58, 'bondi': 0.52,
    'gabbard': 0.35, 'bessent': 0.28, 'noem': 0.22,
    'rubio': 0.12, 'burgum': 0.15, 'wright': 0.18,
    'ratcliffe': 0.20, 'mcmahon': 0.16, 'duffy': 0.14,
  }
  const odds: Record<string, MarketOdds> = {}
  OFFICIALS.forEach(o => {
    const p = riskProbabilities[o.id] || 0.25
    odds[o.id] = {
      officialId: o.id,
      leavePool: Math.round(10000 * p),
      stayPool: Math.round(10000 * (1 - p)),
      currentProbability: p,
    }
  })
  return odds
}

export const useGameStore = create<GameState>()((set, get) => ({
  balance: 1000,
  bets: [],
  marketOdds: createFallbackOdds(),
  loading: true,

  fetchMarketOdds: async () => {
    const { data, error } = await supabase
      .from('market_odds')
      .select('official_id, leave_pool, stay_pool, current_probability')

    if (error || !data) {
      console.error('Failed to fetch market odds:', error?.message)
      set({ loading: false })
      return
    }

    const odds: Record<string, MarketOdds> = {}
    data.forEach(row => {
      odds[row.official_id] = {
        officialId: row.official_id,
        leavePool: Number(row.leave_pool),
        stayPool: Number(row.stay_pool),
        currentProbability: Number(row.current_probability),
      }
    })

    // Fill in any missing officials with fallback
    const fallback = createFallbackOdds()
    OFFICIALS.forEach(o => {
      if (!odds[o.id]) odds[o.id] = fallback[o.id]
    })

    set({ marketOdds: odds, loading: false })
  },

  fetchUserData: async (userId: string) => {
    const [profileRes, betsRes] = await Promise.all([
      supabase.from('profiles').select('balance').eq('id', userId).single(),
      supabase
        .from('user_bets')
        .select('id, official_id, amount, prediction, settled, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
    ])

    const balance = profileRes.data?.balance != null ? Number(profileRes.data.balance) : 1000
    const bets: UserBet[] = (betsRes.data ?? []).map(row => ({
      id: row.id,
      officialId: row.official_id,
      amount: Number(row.amount),
      prediction: row.prediction as 'LEAVE' | 'STAY',
      settled: row.settled,
      timestamp: new Date(row.created_at).getTime(),
    }))

    set({ balance, bets })
  },

  placeBet: async (userId, officialId, amount, prediction) => {
    const state = get()
    if (amount <= 0 || amount > state.balance) return false

    // Optimistic update
    const odds = state.marketOdds[officialId]
    if (!odds) return false

    const newLeavePool = prediction === 'LEAVE' ? odds.leavePool + amount : odds.leavePool
    const newStayPool = prediction === 'STAY' ? odds.stayPool + amount : odds.stayPool
    const totalPool = newLeavePool + newStayPool

    set({
      balance: state.balance - amount,
      bets: [
        {
          id: 'pending-' + Date.now(),
          officialId,
          amount,
          prediction,
          settled: false,
          timestamp: Date.now(),
        },
        ...state.bets,
      ],
      marketOdds: {
        ...state.marketOdds,
        [officialId]: {
          ...odds,
          leavePool: newLeavePool,
          stayPool: newStayPool,
          currentProbability: newLeavePool / totalPool,
        },
      },
    })

    // Call the atomic server function
    const { data, error } = await supabase.rpc('place_bet', {
      p_user_id: userId,
      p_official_id: officialId,
      p_amount: amount,
      p_prediction: prediction,
    })

    if (error || !data || !(data as any).success) {
      // Rollback optimistic update
      console.error('Bet failed:', error?.message ?? (data as any)?.error)
      set({
        balance: state.balance,
        bets: state.bets,
        marketOdds: state.marketOdds,
      })
      return false
    }

    const result = data as any
    // Confirm with server values
    set(s => ({
      balance: Number(result.new_balance),
      marketOdds: {
        ...s.marketOdds,
        [officialId]: {
          officialId,
          leavePool: Number(result.new_leave_pool),
          stayPool: Number(result.new_stay_pool),
          currentProbability: Number(result.new_probability),
        },
      },
    }))

    // Re-fetch bets to get the real ID
    const { data: betsData } = await supabase
      .from('user_bets')
      .select('id, official_id, amount, prediction, settled, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20)

    if (betsData) {
      set({
        bets: betsData.map(row => ({
          id: row.id,
          officialId: row.official_id,
          amount: Number(row.amount),
          prediction: row.prediction as 'LEAVE' | 'STAY',
          settled: row.settled,
          timestamp: new Date(row.created_at).getTime(),
        })),
      })
    }

    return true
  },

  getOdds: (officialId) => {
    const state = get()
    return state.marketOdds[officialId] || {
      officialId,
      leavePool: 5000,
      stayPool: 5000,
      currentProbability: 0.5,
    }
  },

  getPayout: (officialId, prediction, amount) => {
    const odds = get().getOdds(officialId)
    const totalPool = odds.leavePool + odds.stayPool + amount
    const winningPool = prediction === 'LEAVE' ? odds.leavePool + amount : odds.stayPool + amount
    return (amount / winningPool) * totalPool
  },

  updateOddsFromRealtime: (row) => {
    set(state => ({
      marketOdds: {
        ...state.marketOdds,
        [row.official_id]: {
          officialId: row.official_id,
          leavePool: Number(row.leave_pool),
          stayPool: Number(row.stay_pool),
          currentProbability: Number(row.current_probability),
        },
      },
    }))
  },

  subscribeRealtime: () => {
    const channel = supabase
      .channel('market-odds-realtime')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'market_odds',
        },
        (payload) => {
          const row = payload.new as {
            official_id: string
            leave_pool: number
            stay_pool: number
            current_probability: number
          }
          get().updateOddsFromRealtime(row)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },
}))

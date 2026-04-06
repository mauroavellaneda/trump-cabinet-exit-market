import { useState, useEffect } from 'react'
import { Trophy, Medal, Crown, RefreshCw } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../lib/auth'
import { useGameStore } from '../store'
import { LeaderboardEntry } from '../types'

export function Leaderboard() {
  const { user, username } = useAuthStore()
  const { balance, bets } = useGameStore()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLeaderboard = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('leaderboard')
      .select('*')
      .order('balance', { ascending: false })
      .limit(10)

    if (!error && data) {
      setEntries(data.map(row => ({
        userId: row.user_id,
        username: row.username,
        balance: Number(row.balance),
        totalBets: Number(row.total_bets),
        winRate: Number(row.win_rate),
      })))
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchLeaderboard()
    const interval = setInterval(fetchLeaderboard, 30000)
    return () => clearInterval(interval)
  }, [])

  // Merge current user into leaderboard if not already present
  const allEntries = entries.some(e => e.userId === user?.id)
    ? entries.map(e => e.userId === user?.id ? { ...e, username: `${username} (You)`, balance, totalBets: bets.length } : e)
    : [
        ...entries,
        {
          userId: user?.id ?? 'me',
          username: `${username} (You)`,
          balance,
          totalBets: bets.length,
          winRate: 0,
        },
      ].sort((a, b) => b.balance - a.balance).slice(0, 10)

  const rankIcons = [
    <Crown key="1" className="w-5 h-5 text-gold-400" />,
    <Medal key="2" className="w-5 h-5 text-gray-300" />,
    <Medal key="3" className="w-5 h-5 text-amber-600" />,
  ]

  return (
    <div className="glass-panel p-4">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-gold-400" />
        <h3 className="font-display text-lg font-bold uppercase tracking-wider">
          Global Leaderboard
        </h3>
        <button
          onClick={fetchLeaderboard}
          className="ml-auto text-gray-500 hover:text-gray-300 transition-colors"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="space-y-2">
        {allEntries.map((entry, i) => {
          const isMe = entry.userId === user?.id || entry.userId === 'me'
          return (
            <div
              key={entry.userId}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                isMe
                  ? 'bg-gold-400/10 border border-gold-400/30'
                  : 'bg-navy-900/50 border border-white/5'
              }`}
            >
              <div className="w-8 flex items-center justify-center flex-shrink-0">
                {i < 3 ? (
                  rankIcons[i]
                ) : (
                  <span className="text-sm font-mono text-gray-500 font-bold">
                    #{i + 1}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <span className={`text-sm font-medium truncate block ${
                  isMe ? 'text-gold-400' : 'text-white'
                }`}>
                  {isMe ? `${username} (You)` : entry.username}
                </span>
                <span className="text-xs text-gray-500 font-mono">
                  {entry.totalBets} bets · {Math.round(entry.winRate)}% win
                </span>
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-sm font-mono font-bold text-gold-400">
                  {(isMe ? balance : entry.balance).toLocaleString()}
                </span>
                <span className="text-xs text-gray-500 ml-1">FC</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

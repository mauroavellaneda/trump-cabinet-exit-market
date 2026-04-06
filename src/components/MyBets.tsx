import { Receipt } from 'lucide-react'
import { useGameStore } from '../store'
import { OFFICIALS } from '../data/officials'

export function MyBets() {
  const { bets } = useGameStore()

  const officialMap = Object.fromEntries(OFFICIALS.map(o => [o.id, o]))
  const activeBets = bets.filter(b => !b.settled).reverse()

  if (activeBets.length === 0) {
    return (
      <div className="glass-panel p-4">
        <div className="flex items-center gap-2 mb-4">
          <Receipt className="w-5 h-5 text-gold-400" />
          <h3 className="font-display text-lg font-bold uppercase tracking-wider">
            My Bets
          </h3>
        </div>
        <p className="text-sm text-gray-500 font-mono text-center py-8">
          No active bets yet. Start betting!
        </p>
      </div>
    )
  }

  return (
    <div className="glass-panel p-4">
      <div className="flex items-center gap-2 mb-4">
        <Receipt className="w-5 h-5 text-gold-400" />
        <h3 className="font-display text-lg font-bold uppercase tracking-wider">
          My Bets
        </h3>
        <span className="ml-auto px-2 py-0.5 bg-gold-400/20 rounded-full text-xs font-mono text-gold-400 font-bold">
          {activeBets.length} active
        </span>
      </div>

      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
        {activeBets.map(bet => {
          const official = officialMap[bet.officialId]
          return (
            <div
              key={bet.id}
              className="flex items-center justify-between p-3 bg-navy-900/50 rounded-lg border border-white/5"
            >
              <div>
                <p className="text-sm font-medium text-white">
                  {official?.name || bet.officialId}
                </p>
                <p className="text-xs text-gray-500 font-mono">
                  {new Date(bet.timestamp).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  bet.prediction === 'LEAVE'
                    ? 'bg-alert-red/20 text-alert-red'
                    : 'bg-fire-low/20 text-fire-low'
                }`}>
                  {bet.prediction === 'LEAVE' ? 'SE VA' : 'SE QUEDA'}
                </span>
                <p className="text-sm font-mono text-gold-400 font-bold mt-1">
                  {bet.amount.toLocaleString()} FC
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

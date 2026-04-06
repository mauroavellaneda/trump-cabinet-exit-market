import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { Official } from '../types'
import { useGameStore } from '../store'
import { TrumpMeter, getFireLevel } from './TrumpMeter'
import { BettingPanel } from './BettingPanel'

interface OfficialCardProps {
  official: Official
}

export function OfficialCard({ official }: OfficialCardProps) {
  const [showBetting, setShowBetting] = useState(false)
  const { getOdds } = useGameStore()
  const odds = getOdds(official.id)
  const fireLevel = getFireLevel(odds.currentProbability)

  const fireClass = {
    low: 'card-fire-low',
    mid: 'card-fire-mid',
    high: 'card-fire-high',
    critical: 'card-fire-critical',
  }[fireLevel]

  const shareText = `I'm watching ${official.name} (${official.role}) on the Trump Cabinet Exit Market — ${Math.round(odds.currentProbability * 100)}% chance of ouster! #TrumpExitMarket`
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`

  return (
    <div
      className={`glass-panel border-2 ${fireClass} overflow-hidden transition-all duration-500 animate-slide-up`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-navy-950 flex-shrink-0 border border-white/10">
            <img
              src={official.imageUrl}
              alt={official.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
                target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center text-2xl font-display text-gray-500">${official.name[0]}</div>`
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-lg font-bold text-white truncate">
              {official.name}
            </h3>
            <p className="text-xs text-gray-400 font-mono truncate">{official.role}</p>
            {official.status !== 'Active' && (
              <span className="inline-block mt-1 px-2 py-0.5 bg-alert-red/20 text-alert-red text-xs font-mono font-bold rounded">
                {official.status.toUpperCase()}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <TrumpMeter probability={odds.currentProbability} size="sm" />
          <div className="text-right space-y-1">
            <div className="text-xs text-gray-400 font-mono">
              Pool: <span className="text-white">{(odds.leavePool + odds.stayPool).toLocaleString()} FC</span>
            </div>
            <div className="text-xs text-gray-400 font-mono">
              Leave: <span className="text-alert-red">{odds.leavePool.toLocaleString()}</span>
            </div>
            <div className="text-xs text-gray-400 font-mono">
              Stay: <span className="text-fire-low">{odds.stayPool.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setShowBetting(true)}
            className="btn-leave flex-1 text-sm"
            disabled={official.status !== 'Active'}
          >
            SÍ, SE VA
          </button>
          <button
            onClick={() => setShowBetting(true)}
            className="btn-stay flex-1 text-sm"
            disabled={official.status !== 'Active'}
          >
            NO, SE QUEDA
          </button>
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            <Share2 className="w-4 h-4 text-gray-400" />
          </a>
        </div>
      </div>

      {showBetting && (
        <BettingPanel
          official={official}
          onClose={() => setShowBetting(false)}
        />
      )}
    </div>
  )
}

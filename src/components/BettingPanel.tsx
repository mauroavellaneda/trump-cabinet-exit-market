import { useState } from 'react'
import { X, TrendingUp, TrendingDown, Share2 } from 'lucide-react'
import { Official } from '../types'
import { useGameStore } from '../store'
import { useAuthStore } from '../lib/auth'

interface BettingPanelProps {
  official: Official
  onClose: () => void
}

const AMOUNTS = [50, 100, 250, 500]

export function BettingPanel({ official, onClose }: BettingPanelProps) {
  const [amount, setAmount] = useState(100)
  const [customAmount, setCustomAmount] = useState('')
  const [prediction, setPrediction] = useState<'LEAVE' | 'STAY'>('LEAVE')
  const [betPlaced, setBetPlaced] = useState(false)
  const [placing, setPlacing] = useState(false)

  const { balance, placeBet, getPayout, getOdds } = useGameStore()
  const { user } = useAuthStore()
  const odds = getOdds(official.id)
  const betAmount = customAmount ? parseInt(customAmount) || 0 : amount
  const potentialPayout = getPayout(official.id, prediction, betAmount)

  const handlePlaceBet = async () => {
    if (!user || betAmount <= 0 || betAmount > balance || placing) return
    setPlacing(true)
    const success = await placeBet(user.id, official.id, betAmount, prediction)
    setPlacing(false)
    if (success) {
      setBetPlaced(true)
    }
  }

  const shareText = `I just put ${betAmount} Freedom Credits on ${official.name} ${prediction === 'LEAVE' ? 'leaving' : 'staying'}. Who's your pick? #TrumpExitMarket`
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`

  if (betPlaced) {
    return (
      <div className="border-t border-white/10 bg-navy-950/80 p-4 animate-slide-up">
        <div className="text-center space-y-3">
          <div className="text-gold-400 font-display text-xl font-bold">BET PLACED!</div>
          <p className="text-sm text-gray-300 font-mono">
            {betAmount} FC on {official.name} to {prediction === 'LEAVE' ? 'LEAVE' : 'STAY'}
          </p>
          <p className="text-xs text-gray-400">
            Potential payout: <span className="text-gold-400 font-bold">{Math.round(potentialPayout).toLocaleString()} FC</span>
          </p>
          <div className="flex gap-2 justify-center">
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-sm font-medium transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Share on X
            </a>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="border-t border-white/10 bg-navy-950/80 p-4 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-display text-sm font-bold text-gold-400 uppercase tracking-wider">
          Place Your Bet
        </h4>
        <button onClick={onClose} className="text-gray-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <button
          onClick={() => setPrediction('LEAVE')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg border-2 font-display font-bold text-sm transition-all ${
            prediction === 'LEAVE'
              ? 'border-alert-red bg-alert-red/20 text-alert-red'
              : 'border-white/10 text-gray-400 hover:border-white/20'
          }`}
        >
          <TrendingDown className="w-4 h-4" />
          SÍ, SE VA
        </button>
        <button
          onClick={() => setPrediction('STAY')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg border-2 font-display font-bold text-sm transition-all ${
            prediction === 'STAY'
              ? 'border-fire-low bg-fire-low/20 text-fire-low'
              : 'border-white/10 text-gray-400 hover:border-white/20'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          SE QUEDA
        </button>
      </div>

      <div className="flex gap-2 mb-3">
        {AMOUNTS.map(a => (
          <button
            key={a}
            onClick={() => { setAmount(a); setCustomAmount('') }}
            className={`flex-1 py-1.5 rounded text-xs font-mono font-bold transition-all ${
              amount === a && !customAmount
                ? 'bg-gold-400 text-navy-900'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      <div className="mb-3">
        <input
          type="number"
          placeholder="Custom amount..."
          value={customAmount}
          onChange={e => setCustomAmount(e.target.value)}
          className="w-full px-3 py-2 bg-navy-900 border border-white/10 rounded-lg text-sm font-mono text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50"
        />
      </div>

      <div className="flex items-center justify-between mb-3 text-xs font-mono">
        <span className="text-gray-400">
          Potential payout:
        </span>
        <span className="text-gold-400 font-bold">
          {betAmount > 0 ? `${Math.round(potentialPayout).toLocaleString()} FC` : '—'}
        </span>
      </div>

      <div className="flex items-center justify-between mb-3 text-xs font-mono">
        <span className="text-gray-400">Current odds:</span>
        <span className="text-white">
          {Math.round(odds.currentProbability * 100)}% leave / {Math.round((1 - odds.currentProbability) * 100)}% stay
        </span>
      </div>

      <button
        onClick={handlePlaceBet}
        disabled={betAmount <= 0 || betAmount > balance || placing}
        className={`w-full py-3 rounded-lg font-display font-bold text-sm uppercase tracking-wider transition-all ${
          betAmount > 0 && betAmount <= balance && !placing
            ? prediction === 'LEAVE'
              ? 'bg-alert-red hover:bg-alert-red-dark text-white hover:scale-[1.02] active:scale-95'
              : 'bg-fire-low hover:bg-emerald-700 text-white hover:scale-[1.02] active:scale-95'
            : 'bg-white/5 text-gray-500 cursor-not-allowed'
        }`}
      >
        {placing ? 'Placing...' : betAmount > balance ? 'Insufficient Credits' : `Bet ${betAmount > 0 ? betAmount.toLocaleString() : 0} FC`}
      </button>
    </div>
  )
}

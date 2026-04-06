import { AlertTriangle } from 'lucide-react'
import { TICKER_ITEMS } from '../data/news'

export function Ticker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS]

  return (
    <div className="bg-alert-red/90 border-b border-alert-red overflow-hidden py-2 relative">
      <div className="flex items-center animate-ticker whitespace-nowrap">
        {doubled.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-2 mx-8 font-mono text-sm font-medium text-white">
            <AlertTriangle className="w-4 h-4 text-gold-400 flex-shrink-0" />
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

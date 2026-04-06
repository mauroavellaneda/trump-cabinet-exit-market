import { Newspaper, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { MOCK_NEWS } from '../data/news'

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export function NewsFeed() {
  return (
    <div className="glass-panel p-4">
      <div className="flex items-center gap-2 mb-4">
        <Newspaper className="w-5 h-5 text-alert-red" />
        <h3 className="font-display text-lg font-bold uppercase tracking-wider">
          Breaking News Feed
        </h3>
        <span className="ml-auto flex items-center gap-1 px-2 py-0.5 bg-alert-red/20 rounded-full">
          <span className="w-2 h-2 bg-alert-red rounded-full animate-pulse" />
          <span className="text-xs text-alert-red font-mono font-bold">LIVE</span>
        </span>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
        {MOCK_NEWS.map(item => (
          <div
            key={item.id}
            className="flex gap-3 p-3 bg-navy-900/50 rounded-lg border border-white/5 hover:border-white/10 transition-colors"
          >
            <div className="flex-shrink-0 mt-1">
              {item.sentiment === 'negative' ? (
                <TrendingDown className="w-4 h-4 text-alert-red" />
              ) : item.sentiment === 'positive' ? (
                <TrendingUp className="w-4 h-4 text-fire-low" />
              ) : (
                <Minus className="w-4 h-4 text-gray-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-200 leading-snug">
                {item.headline}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-500 font-mono">{item.source}</span>
                <span className="text-xs text-gray-600">·</span>
                <span className="text-xs text-gray-500 font-mono">{timeAgo(item.timestamp)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

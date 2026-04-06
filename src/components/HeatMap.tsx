import { OFFICIALS } from '../data/officials'
import { useGameStore } from '../store'
import { OfficialCard } from './OfficialCard'

export function HeatMap() {
  const { getOdds } = useGameStore()

  const sortedOfficials = [...OFFICIALS].sort((a, b) => {
    const oddsA = getOdds(a.id)
    const oddsB = getOdds(b.id)
    return oddsB.currentProbability - oddsA.currentProbability
  })

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-white uppercase tracking-wider">
            The Heat Map
          </h2>
          <p className="text-sm text-gray-400 font-mono mt-1">
            Sorted by probability of ouster — the redder the card, the hotter the seat
          </p>
        </div>
        <div className="hidden md:flex items-center gap-4 text-xs font-mono">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-fire-low" /> Safe
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-fire-mid" /> Moderate
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-fire-high" /> High
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-fire-critical" /> Critical
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sortedOfficials.map(official => (
          <OfficialCard key={official.id} official={official} />
        ))}
      </div>
    </section>
  )
}

import { FireLevel } from '../types'

interface TrumpMeterProps {
  probability: number
  size?: 'sm' | 'md' | 'lg'
}

function getFireLevel(prob: number): FireLevel {
  if (prob >= 0.7) return 'critical'
  if (prob >= 0.5) return 'high'
  if (prob >= 0.3) return 'mid'
  return 'low'
}

function getColor(level: FireLevel): string {
  switch (level) {
    case 'critical': return '#E63946'
    case 'high': return '#F4845F'
    case 'mid': return '#E9C46A'
    case 'low': return '#2D6A4F'
  }
}

function getLabel(level: FireLevel): string {
  switch (level) {
    case 'critical': return 'CRITICAL'
    case 'high': return 'HIGH RISK'
    case 'mid': return 'MODERATE'
    case 'low': return 'SAFE'
  }
}

export function TrumpMeter({ probability, size = 'md' }: TrumpMeterProps) {
  const level = getFireLevel(probability)
  const color = getColor(level)
  const label = getLabel(level)
  const pct = Math.round(probability * 100)

  const sizes = {
    sm: { w: 80, h: 80, stroke: 6, textSize: 'text-lg', labelSize: 'text-[8px]' },
    md: { w: 120, h: 120, stroke: 8, textSize: 'text-2xl', labelSize: 'text-[10px]' },
    lg: { w: 160, h: 160, stroke: 10, textSize: 'text-3xl', labelSize: 'text-xs' },
  }
  const s = sizes[size]
  const radius = (s.w - s.stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - probability)

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg width={s.w} height={s.w} className="transform -rotate-90">
        <circle
          cx={s.w / 2}
          cy={s.w / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={s.stroke}
        />
        <circle
          cx={s.w / 2}
          cy={s.w / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={s.stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
          style={{
            filter: level === 'critical' ? `drop-shadow(0 0 8px ${color})` : undefined,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`${s.textSize} font-display font-bold`} style={{ color }}>
          {pct}%
        </span>
        <span className={`${s.labelSize} font-mono font-medium tracking-wider uppercase`} style={{ color }}>
          {label}
        </span>
      </div>
    </div>
  )
}

export { getFireLevel }

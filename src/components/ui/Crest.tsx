import { useId } from 'react'

/**
 * Builders crest — an inverted (point-down) pentagon carrying a short label,
 * the portal's signature motif. Gold→ember gradient edge on a dark field.
 * Pure SVG, no state; safe in server or client components.
 */
export default function Crest({
  label,
  size = 92,
  sublabel = 'STAGE',
  dim = false,
}: {
  label: string
  size?: number
  sublabel?: string
  dim?: boolean
}) {
  const gid = useId()
  // regular pentagon, point DOWN, within a 100×112 viewBox (center 50,52 · r 44)
  const outer = '24.1,16.4 75.9,16.4 91.8,65.6 50,96 8.2,65.6'
  const inner = '32.4,27.8 67.6,27.8 78.4,61.2 50,81.9 21.6,61.2'
  return (
    <svg
      width={size}
      height={(size * 112) / 100}
      viewBox="0 0 100 112"
      aria-hidden="true"
      style={{ opacity: dim ? 0.4 : 1, display: 'block' }}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--gold-hi)" />
          <stop offset="0.45" stopColor="var(--gold)" />
          <stop offset="1" stopColor="var(--ember)" />
        </linearGradient>
      </defs>
      <polygon points={outer} fill="var(--bg-1)" stroke={`url(#${gid})`} strokeWidth={3} />
      <polygon points={inner} fill="none" stroke="var(--gold)" strokeWidth={1} opacity={0.22} />
      <text
        x="50" y="52" textAnchor="middle"
        fontFamily="var(--serif)" fontSize={32} fill={`url(#${gid})`}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x="50" y="68" textAnchor="middle"
          fontFamily="var(--mono)" fontSize={7} letterSpacing={1.5} fill="var(--ink-3)"
        >
          {sublabel}
        </text>
      )}
    </svg>
  )
}

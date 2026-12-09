import { useState } from 'react'
import { addDays, formatDay, weekOf } from '../../lib/dates.ts'
import type { DayStat } from '../../lib/stats.ts'
import type { DayKey } from '../../lib/types.ts'

const WEEKS = 12
const CELL = 14
const GAP = 3
const LEFT = 28
const TOP = 16
const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun']

/** Bins a completion rate onto the sequential ramp (0 = empty/none). */
function level(rate: number | null): number {
  if (rate === null || rate === 0) return 0
  if (rate < 0.25) return 1
  if (rate < 0.5) return 2
  if (rate < 0.75) return 3
  if (rate < 1) return 4
  return 5
}
const fill = (l: number) => (l === 0 ? 'var(--seq-empty)' : `var(--seq-${l})`)
const LEGEND = ['0%', '1–24%', '25–49%', '50–74%', '75–99%', '100%']

/** GitHub-style grid: 12 weeks (columns) × 7 days (rows), shaded by daily completion. */
export function Heatmap({ stats, today }: { stats: Map<DayKey, DayStat>; today: DayKey }) {
  const [hover, setHover] = useState<{ day: DayKey; x: number; y: number } | null>(null)
  const firstMonday = addDays(weekOf(today)[0], -(WEEKS - 1) * 7)
  const width = LEFT + WEEKS * (CELL + GAP)
  const height = TOP + 7 * (CELL + GAP)
  const hs = hover ? stats.get(hover.day) : undefined

  return (
    <div className="relative overflow-x-auto">
      <svg width={width} height={height} role="img" aria-label="Daily completion heatmap, last 12 weeks" className="block">
        {DAY_LABELS.map((l, r) =>
          l ? (
            <text key={r} x={0} y={TOP + r * (CELL + GAP) + CELL / 2} dy="0.32em" fontSize="10" fill="var(--ink-2)">
              {l}
            </text>
          ) : null,
        )}
        {Array.from({ length: WEEKS }, (_, w) => {
          const monday = addDays(firstMonday, w * 7)
          const showMonth = w === 0 || monday.slice(5, 7) !== addDays(monday, -7).slice(5, 7)
          return (
            <g key={w}>
              {showMonth && (
                <text x={LEFT + w * (CELL + GAP)} y={10} fontSize="10" fill="var(--ink-2)">
                  {formatDay(monday, { month: 'short' })}
                </text>
              )}
              {Array.from({ length: 7 }, (_, r) => {
                const day = addDays(monday, r)
                if (day > today) return null
                const s = stats.get(day)
                const x = LEFT + w * (CELL + GAP)
                const y = TOP + r * (CELL + GAP)
                return (
                  <rect
                    key={r}
                    x={x}
                    y={y}
                    width={CELL}
                    height={CELL}
                    rx={3}
                    fill={fill(level(s?.rate ?? null))}
                    stroke={day === today ? 'var(--ink-1)' : hover?.day === day ? 'var(--ink-2)' : 'none'}
                    strokeWidth={1.5}
                    onMouseEnter={() => setHover({ day, x: x + CELL / 2, y })}
                    onMouseLeave={() => setHover(null)}
                  />
                )
              })}
            </g>
          )
        })}
      </svg>

      {hover && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-lg"
          style={{ left: hover.x, top: hover.y - 4 }}
        >
          <p className="font-medium">{formatDay(hover.day, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
          <p className="text-ink-2 tnum">
            {!hs || hs.rate === null ? 'No habits yet' : `${hs.done} of ${hs.total} done · ${Math.round(hs.rate * 100)}%`}
          </p>
        </div>
      )}

      <div className="mt-3 flex items-center gap-1 text-[11px] text-ink-2" aria-label="Legend">
        <span className="mr-1">Less</span>
        {LEGEND.map((l, i) => (
          <span key={l} title={l} className="inline-block size-3 rounded-sm" style={{ background: fill(i) }} />
        ))}
        <span className="ml-1">More</span>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { formatDay } from '../../lib/dates.ts'
import type { DayStat } from '../../lib/stats.ts'
import type { DayKey } from '../../lib/types.ts'
import { useWidth } from './useWidth.ts'

const H = 180
const PAD = { top: 12, right: 8, bottom: 24, left: 36 }
const GAP = 2

const pct = (r: number) => `${Math.round(r * 100)}%`

/** Bar chart: % of habits done per day over the last 30 days. */
export function CompletionChart({ data, today }: { data: DayStat[]; today: DayKey }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const innerW = width - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const step = innerW / data.length
  const barW = Math.max(2, step - GAP)
  const y = (r: number) => PAD.top + innerH * (1 - r)
  const base = PAD.top + innerH
  const h = hover === null ? null : data[hover]

  return (
    <div ref={ref} className="relative">
      <svg width={width} height={H} role="img" aria-label="Daily completion rate, last 30 days" className="block">
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--axis)' : 'var(--grid)'} />
            <text x={PAD.left - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--ink-2)" className="tnum">
              {pct(t)}
            </text>
          </g>
        ))}

        {data.map((d, i) => {
          const x = PAD.left + i * step + GAP / 2
          const r = d.rate ?? 0
          const bh = Math.max(0, base - y(r))
          const isToday = d.day === today
          return (
            <g key={d.day}>
              {d.rate !== null && bh > 0 && (
                <path
                  d={roundedTop(x, base - bh, barW, bh, Math.min(4, barW / 2, bh))}
                  fill="var(--accent)"
                  opacity={hover === null || hover === i ? 1 : 0.45}
                />
              )}
              {isToday && (
                <text x={x + barW} y={H - 6} textAnchor="end" fontSize="11" fontWeight="600" fill="var(--ink-1)">
                  Today
                </text>
              )}
              {/* hit target: full column, larger than the mark */}
              <rect
                x={PAD.left + i * step}
                y={PAD.top}
                width={step}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            </g>
          )
        })}

        {[0, 14].map((i) => (
          <text key={i} x={PAD.left + i * step + step / 2} y={H - 6} textAnchor="start" fontSize="11" fill="var(--ink-2)">
            {formatDay(data[i].day)}
          </text>
        ))}
      </svg>

      {h && hover !== null && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-lg"
          style={{ left: PAD.left + hover * step + step / 2, top: y(h.rate ?? 0) - 6 }}
        >
          <p className="font-medium">{formatDay(h.day, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
          <p className="text-ink-2 tnum">
            {h.rate === null ? 'No habits yet' : `${h.done} of ${h.total} done · ${pct(h.rate)}`}
          </p>
        </div>
      )}

      <details className="mt-2 text-xs text-ink-2">
        <summary className="cursor-pointer">Show as table</summary>
        <table className="mt-2 w-full max-w-sm tnum">
          <thead>
            <tr className="text-left">
              <th className="font-medium">Day</th>
              <th className="font-medium">Done</th>
              <th className="font-medium">Rate</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.day}>
                <td>{formatDay(d.day)}</td>
                <td>{d.rate === null ? '—' : `${d.done}/${d.total}`}</td>
                <td>{d.rate === null ? '—' : pct(d.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

/** Bar with rounded top corners only, square at the baseline. */
function roundedTop(x: number, y: number, w: number, h: number, r: number) {
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
}

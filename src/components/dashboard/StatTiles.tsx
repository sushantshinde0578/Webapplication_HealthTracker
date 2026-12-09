import type { Summary } from '../../lib/stats.ts'

export function StatTiles({ s }: { s: Summary }) {
  const tiles = [
    { label: 'Habits', value: String(s.total) },
    { label: 'Done today', value: `${s.doneToday}`, sub: `of ${s.total}` },
    { label: 'Best current streak', value: String(s.bestCurrentStreak), sub: s.bestCurrentStreak === 1 ? 'day' : 'days' },
    { label: 'Longest streak ever', value: String(s.longestStreak), sub: s.longestStreak === 1 ? 'day' : 'days' },
    {
      label: '30-day completion',
      value: s.overallRate === null ? '—' : `${Math.round(s.overallRate * 100)}%`,
    },
  ]
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-xl border border-line bg-surface p-4">
          <dt className="text-xs text-ink-2">{t.label}</dt>
          <dd className="mt-1 text-2xl font-semibold">
            {t.value}
            {t.sub && <span className="ml-1 text-sm font-normal text-ink-2">{t.sub}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

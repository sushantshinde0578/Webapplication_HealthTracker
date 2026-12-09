import { useMemo, useState } from 'react'
import { bestStreak, completionRate, currentStreak } from '../../lib/stats.ts'
import type { DayKey, Habit } from '../../lib/types.ts'

type Key = 'name' | 'current' | 'best' | 'rate'
const COLUMNS: { key: Key; label: string; numeric: boolean }[] = [
  { key: 'name', label: 'Habit', numeric: false },
  { key: 'current', label: 'Current streak', numeric: true },
  { key: 'best', label: 'Best streak', numeric: true },
  { key: 'rate', label: '30-day rate', numeric: true },
]

export function HabitTable({ habits, today }: { habits: Habit[]; today: DayKey }) {
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: 'rate', dir: -1 })

  const rows = useMemo(() => {
    const r = habits.map((h) => ({
      habit: h,
      name: h.name.toLowerCase(),
      current: currentStreak(h, today),
      best: bestStreak(h),
      rate: completionRate(h, today),
    }))
    return r.sort((a, b) => (a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0) * sort.dir)
  }, [habits, today, sort])

  const onSort = (key: Key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === 'name' ? 1 : -1 }))

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink-2">
            {COLUMNS.map((c) => (
              <th
                key={c.key}
                aria-sort={sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                className={`py-2 font-medium ${c.numeric ? 'text-right' : ''}`}
              >
                <button onClick={() => onSort(c.key)} className="hover:text-ink">
                  {c.label}
                  <span aria-hidden className="ml-1 inline-block w-2">
                    {sort.key === c.key ? (sort.dir === 1 ? '↑' : '↓') : ''}
                  </span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.habit.id} className="border-b border-line last:border-0">
              <td className="py-2.5">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="inline-block size-2.5 shrink-0 rounded-full"
                    style={{ background: `var(--series-${r.habit.color})` }}
                  />
                  <span aria-hidden>{r.habit.emoji}</span>
                  <span className="truncate">{r.habit.name}</span>
                </span>
              </td>
              <td className="text-right tnum">🔥 {r.current}</td>
              <td className="text-right tnum">{r.best}</td>
              <td className="py-2.5 pl-4">
                <span className="flex items-center justify-end gap-2">
                  <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-surface-2 sm:block" aria-hidden>
                    <span className="block h-full rounded-full bg-accent" style={{ width: `${r.rate * 100}%` }} />
                  </span>
                  <span className="w-10 text-right tnum">{Math.round(r.rate * 100)}%</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

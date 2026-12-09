import { useMemo } from 'react'
import { CompletionChart } from '../components/dashboard/CompletionChart.tsx'
import { HabitTable } from '../components/dashboard/HabitTable.tsx'
import { Heatmap } from '../components/dashboard/Heatmap.tsx'
import { StatTiles } from '../components/dashboard/StatTiles.tsx'
import { dailyCompletion, summary } from '../lib/stats.ts'
import type { DayKey, Habit } from '../lib/types.ts'

type Props = { today: DayKey; habits: Habit[]; onGoToday: () => void }

export function DashboardView({ today, habits, onGoToday }: Props) {
  const s = useMemo(() => summary(habits, today), [habits, today])
  const last30 = useMemo(() => dailyCompletion(habits, today, 30), [habits, today])
  // 12 weeks back to Monday + this week → at most 84 days; 90 covers it.
  const heat = useMemo(() => new Map(dailyCompletion(habits, today, 90).map((d) => [d.day, d])), [habits, today])

  if (habits.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-line p-10 text-center">
        <p className="text-3xl" aria-hidden>
          📊
        </p>
        <h2 className="mt-2 font-semibold">Nothing to show yet</h2>
        <p className="mt-1 text-sm text-ink-2">Add a habit and mark it done to see your progress here.</p>
        <button onClick={onGoToday} className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink">
          Add a habit
        </button>
      </section>
    )
  }

  return (
    <div className="space-y-5">
      <StatTiles s={s} />

      <Card title="Daily completion" subtitle="Share of your habits done each day, last 30 days">
        <CompletionChart data={last30} today={today} />
      </Card>

      <div className="grid gap-5 lg:grid-cols-[auto_1fr]">
        <Card title="Consistency" subtitle="Last 12 weeks">
          <Heatmap stats={heat} today={today} />
        </Card>
        <Card title="All habits" subtitle="Click a column to sort">
          <HabitTable habits={habits} today={today} />
        </Card>
      </div>
    </div>
  )
}

function Card({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-line bg-surface p-4">
      <h2 className="font-semibold">{title}</h2>
      <p className="mb-3 text-xs text-ink-2">{subtitle}</p>
      {children}
    </section>
  )
}

import { useState } from 'react'
import { useHabits } from './hooks/useHabits.ts'
import { useToday } from './hooks/useToday.ts'
import { formatDay } from './lib/dates.ts'
import { TodayView } from './views/TodayView.tsx'
import { DashboardView } from './views/DashboardView.tsx'

type Tab = 'today' | 'dashboard'

export default function App() {
  const [tab, setTab] = useState<Tab>('today')
  const today = useToday()
  const store = useHabits()

  return (
    <div className="min-h-screen bg-page font-sans text-ink">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <h1 className="text-lg font-semibold">Habit Tracker</h1>
            <p className="text-xs text-ink-2">
              {formatDay(today, { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <nav role="tablist" aria-label="Views" className="flex rounded-lg bg-surface-2 p-1 text-sm">
            {(['today', 'dashboard'] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-md px-4 py-1.5 font-medium capitalize transition-colors ${
                  tab === t ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink'
                }`}
              >
                {t}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">
        {tab === 'today' ? (
          <TodayView today={today} {...store} />
        ) : (
          <DashboardView today={today} habits={store.habits} onGoToday={() => setTab('today')} />
        )}
      </main>
    </div>
  )
}

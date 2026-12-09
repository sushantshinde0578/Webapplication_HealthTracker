import { AddHabitForm } from '../components/AddHabitForm.tsx'
import { HabitCard } from '../components/HabitCard.tsx'
import type { DayKey, Habit } from '../lib/types.ts'

type Props = {
  today: DayKey
  habits: Habit[]
  addHabit: (input: { name: string; emoji: string }, today: DayKey) => void
  toggle: (id: string, day: DayKey) => void
  editHabit: (id: string, patch: { name?: string }) => void
  removeHabit: (id: string) => void
}

const SUGGESTIONS = [
  { name: 'Drink water', emoji: '💧' },
  { name: 'Read 20 minutes', emoji: '📚' },
  { name: 'Exercise', emoji: '🏃' },
  { name: 'Meditate', emoji: '🧘' },
]

export function TodayView({ today, habits, addHabit, toggle, editHabit, removeHabit }: Props) {
  const done = habits.filter((h) => h.completions.includes(today)).length
  const add = (input: { name: string; emoji: string }) => addHabit(input, today)

  return (
    <div className="space-y-5">
      {habits.length > 0 && <ProgressRing done={done} total={habits.length} />}

      <AddHabitForm onAdd={add} />

      {habits.length === 0 ? (
        <section className="rounded-xl border border-dashed border-line p-8 text-center">
          <p className="text-3xl" aria-hidden>
            🌱
          </p>
          <h2 className="mt-2 font-semibold">No habits yet</h2>
          <p className="mt-1 text-sm text-ink-2">Add your own above, or start with one of these:</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s.name}
                onClick={() => add(s)}
                className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-accent"
              >
                {s.emoji} {s.name}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <ul className="space-y-3">
          {habits.map((h) => (
            <HabitCard
              key={h.id}
              habit={h}
              today={today}
              onToggle={toggle}
              onRemove={removeHabit}
              onRename={(id, name) => editHabit(id, { name })}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const pct = total ? done / total : 0
  const r = 34
  const c = 2 * Math.PI * r
  const message =
    done === total ? 'All done for today — nice work! 🎉' : done === 0 ? "Let's get started." : `${total - done} to go.`

  return (
    <section className="flex items-center gap-5 rounded-xl border border-line bg-surface p-4" aria-label="Today's progress">
      <svg viewBox="0 0 80 80" className="size-20 shrink-0 -rotate-90" role="img" aria-label={`${done} of ${total} habits done today`}>
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--grid)" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div>
        <p className="text-3xl font-semibold">
          {done}
          <span className="text-lg font-normal text-ink-2"> / {total}</span>
        </p>
        <p className="text-sm text-ink-2">done today · {message}</p>
      </div>
    </section>
  )
}

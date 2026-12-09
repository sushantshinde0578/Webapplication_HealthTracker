import { useState } from 'react'
import { formatDay, weekOf } from '../lib/dates.ts'
import { currentStreak } from '../lib/stats.ts'
import type { DayKey, Habit } from '../lib/types.ts'

type Props = {
  habit: Habit
  today: DayKey
  onToggle: (id: string, day: DayKey) => void
  onRemove: (id: string) => void
  onRename: (id: string, name: string) => void
}

export function HabitCard({ habit, today, onToggle, onRemove, onRename }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(habit.name)
  const done = new Set(habit.completions)
  const doneToday = done.has(today)
  const streak = currentStreak(habit, today)
  const week = weekOf(today)
  const color = `var(--series-${habit.color})`

  const saveName = () => {
    const name = draft.trim()
    if (name && name !== habit.name) onRename(habit.id, name.slice(0, 40))
    else setDraft(habit.name)
    setEditing(false)
  }

  return (
    <li className="group rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full text-xl"
          style={{ background: `color-mix(in srgb, ${color} 18%, transparent)` }}
        >
          {habit.emoji}
        </span>

        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              autoFocus
              aria-label="Habit name"
              value={draft}
              maxLength={40}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={saveName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveName()
                if (e.key === 'Escape') {
                  setDraft(habit.name)
                  setEditing(false)
                }
              }}
              className="w-full rounded border border-accent bg-surface px-1 font-medium outline-none"
            />
          ) : (
            <button
              onClick={() => setEditing(true)}
              title="Rename"
              className="block max-w-full truncate text-left font-medium hover:underline"
            >
              {habit.name}
            </button>
          )}
          <p className="text-sm text-ink-2">
            <span aria-hidden>🔥 </span>
            <span className="font-semibold text-ink tnum">{streak}</span> day{streak === 1 ? '' : 's'} streak
          </p>
        </div>

        <button
          onClick={() => onToggle(habit.id, today)}
          aria-pressed={doneToday}
          aria-label={doneToday ? `Mark ${habit.name} not done today` : `Mark ${habit.name} done today`}
          className={`grid size-11 shrink-0 place-items-center rounded-full border-2 text-lg font-bold transition-all active:scale-90 ${
            doneToday ? 'text-white' : 'border-line text-transparent hover:text-ink-2'
          }`}
          style={doneToday ? { background: color, borderColor: color } : undefined}
        >
          ✓
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <ol className="flex gap-1.5" aria-label="This week">
          {week.map((day) => {
            const isFuture = day > today
            const isDone = done.has(day)
            const label = formatDay(day, { weekday: 'short' })
            return (
              <li key={day}>
                <button
                  disabled={isFuture}
                  onClick={() => onToggle(habit.id, day)}
                  aria-pressed={isDone}
                  aria-label={`${formatDay(day, { weekday: 'long', month: 'short', day: 'numeric' })}: ${isDone ? 'done' : 'not done'}`}
                  className={`flex h-10 w-8 flex-col items-center justify-center rounded-md text-[10px] leading-tight disabled:opacity-35 ${
                    day === today ? 'ring-1 ring-ink-2' : ''
                  } ${isDone ? 'text-white' : 'bg-surface-2 text-ink-2'}`}
                  style={isDone ? { background: color } : undefined}
                >
                  <span>{label.slice(0, 2)}</span>
                  <span className="font-semibold tnum">{Number(day.slice(8))}</span>
                </button>
              </li>
            )
          })}
        </ol>

        {confirming ? (
          <div className="flex items-center gap-1 text-xs">
            <span className="text-ink-2">Delete?</span>
            <button onClick={() => onRemove(habit.id)} className="rounded px-2 py-1 font-medium text-critical hover:bg-surface-2">
              Yes
            </button>
            <button onClick={() => setConfirming(false)} className="rounded px-2 py-1 hover:bg-surface-2">
              No
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            aria-label={`Delete ${habit.name}`}
            className="rounded px-2 py-1 text-xs text-ink-2 opacity-60 hover:bg-surface-2 hover:opacity-100 group-hover:opacity-100"
          >
            Delete
          </button>
        )}
      </div>
    </li>
  )
}

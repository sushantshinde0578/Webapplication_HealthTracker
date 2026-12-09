import { useState } from 'react'

export const EMOJIS = ['✅', '💧', '🏃', '📚', '🧘', '🥗', '😴', '✍️', '🎸', '💪', '🌱', '🧹', '💊', '🚭', '📵', '🙏']
const MAX = 40

type Props = { onAdd: (input: { name: string; emoji: string }) => void }

export function AddHabitForm({ onAdd }: Props) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState(EMOJIS[0])
  const [pickerOpen, setPickerOpen] = useState(false)
  const trimmed = name.trim()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!trimmed) return
    onAdd({ name: trimmed.slice(0, MAX), emoji })
    setName('')
    setPickerOpen(false)
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-surface p-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setPickerOpen((o) => !o)}
          aria-label={`Choose icon, current ${emoji}`}
          aria-expanded={pickerOpen}
          className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-xl hover:ring-2 hover:ring-accent/40"
        >
          {emoji}
        </button>
        <label className="sr-only" htmlFor="habit-name">
          New habit name
        </label>
        <input
          id="habit-name"
          value={name}
          maxLength={MAX}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a daily habit, e.g. Drink 8 glasses of water"
          className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-sm outline-none placeholder:text-ink-2 focus:border-accent"
        />
        <button
          type="submit"
          disabled={!trimmed}
          className="rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink disabled:opacity-40"
        >
          Add
        </button>
      </div>
      {pickerOpen && (
        <div role="group" aria-label="Habit icon" className="mt-3 flex flex-wrap gap-1">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={e === emoji}
              aria-label={`Icon ${e}`}
              onClick={() => {
                setEmoji(e)
                setPickerOpen(false)
              }}
              className={`grid size-9 place-items-center rounded-lg text-lg hover:bg-surface-2 ${
                e === emoji ? 'bg-surface-2 ring-2 ring-accent' : ''
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      )}
      {name.length >= MAX - 5 && (
        <p className="mt-1 text-right text-xs text-ink-2 tnum">
          {name.length}/{MAX}
        </p>
      )}
    </form>
  )
}

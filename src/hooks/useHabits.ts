import { useCallback, useEffect, useState } from 'react'
import type { DayKey, Habit } from '../lib/types.ts'

const STORAGE_KEY = 'habit-tracker-app:v1'
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

function isHabit(x: unknown): x is Habit {
  if (!x || typeof x !== 'object') return false
  const h = x as Record<string, unknown>
  return (
    typeof h.id === 'string' &&
    typeof h.name === 'string' &&
    typeof h.emoji === 'string' &&
    typeof h.color === 'number' &&
    typeof h.createdAt === 'string' &&
    DAY_RE.test(h.createdAt) &&
    Array.isArray(h.completions)
  )
}

function load(): Habit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isHabit).map((h) => ({
      ...h,
      completions: [...new Set(h.completions.filter((d): d is string => typeof d === 'string' && DAY_RE.test(d)))].sort(),
    }))
  } catch {
    return []
  }
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(habits))
    } catch {
      // storage full or unavailable — keep working in memory
    }
  }, [habits])

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setHabits(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addHabit = useCallback((input: { name: string; emoji: string }, today: DayKey) => {
    setHabits((hs) => {
      // Pick the first palette slot not in use, so colours stay stable per habit.
      const used = new Set(hs.map((h) => h.color))
      const color = [1, 2, 3, 4, 5, 6, 7, 8].find((c) => !used.has(c)) ?? (hs.length % 8) + 1
      return [...hs, { id: newId(), name: input.name, emoji: input.emoji, color, createdAt: today, completions: [] }]
    })
  }, [])

  const toggle = useCallback((id: string, day: DayKey) => {
    setHabits((hs) =>
      hs.map((h) => {
        if (h.id !== id) return h
        const has = h.completions.includes(day)
        const completions = has ? h.completions.filter((d) => d !== day) : [...h.completions, day].sort()
        return { ...h, completions }
      }),
    )
  }, [])

  const editHabit = useCallback((id: string, patch: Partial<Pick<Habit, 'name' | 'emoji'>>) => {
    setHabits((hs) => hs.map((h) => (h.id === id ? { ...h, ...patch } : h)))
  }, [])

  const removeHabit = useCallback((id: string) => {
    setHabits((hs) => hs.filter((h) => h.id !== id))
  }, [])

  return { habits, addHabit, toggle, editHabit, removeHabit }
}

import { addDays, daysBetween, lastNDays } from './dates.ts'
import type { DayKey, Habit } from './types.ts'

/** First day a habit "existed": its creation day, or an earlier back-filled completion. */
export function startDay(habit: Habit): DayKey {
  const first = habit.completions[0]
  return first && first < habit.createdAt ? first : habit.createdAt
}

/**
 * Consecutive completed days ending today. If today isn't done yet the streak
 * still counts through yesterday — it only breaks once a whole day is missed.
 */
export function currentStreak(habit: Habit, today: DayKey): number {
  const done = new Set(habit.completions)
  let day = done.has(today) ? today : addDays(today, -1)
  let streak = 0
  while (done.has(day)) {
    streak++
    day = addDays(day, -1)
  }
  return streak
}

/** Longest run of consecutive completed days ever. */
export function bestStreak(habit: Habit): number {
  const days = [...new Set(habit.completions)].sort()
  let best = 0
  let run = 0
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && daysBetween(days[i - 1], days[i]) === 1 ? run + 1 : 1
    best = Math.max(best, run)
  }
  return best
}

/** Done / possible over the last `days` days, counting only days since the habit started. */
export function completionCounts(habit: Habit, today: DayKey, days = 30) {
  const windowStart = addDays(today, -(days - 1))
  const start = startDay(habit) > windowStart ? startDay(habit) : windowStart
  const possible = Math.max(0, daysBetween(start, today) + 1)
  const done = habit.completions.filter((d) => d >= start && d <= today).length
  return { done, possible }
}

export function completionRate(habit: Habit, today: DayKey, days = 30): number {
  const { done, possible } = completionCounts(habit, today, days)
  return possible === 0 ? 0 : done / possible
}

export type DayStat = { day: DayKey; done: number; total: number; rate: number | null }

/** Per day: habits done / habits that existed that day. `rate` is null when none existed. */
export function dailyCompletion(habits: Habit[], today: DayKey, days: number): DayStat[] {
  const sets = habits.map((h) => ({ start: startDay(h), done: new Set(h.completions) }))
  return lastNDays(today, days).map((day) => {
    const existing = sets.filter((s) => s.start <= day)
    const done = existing.filter((s) => s.done.has(day)).length
    return { day, done, total: existing.length, rate: existing.length ? done / existing.length : null }
  })
}

export type Summary = {
  total: number
  doneToday: number
  bestCurrentStreak: number
  longestStreak: number
  /** 0–1 across all habits over the last 30 days, or null with no habits. */
  overallRate: number | null
}

export function summary(habits: Habit[], today: DayKey): Summary {
  let done = 0
  let possible = 0
  for (const h of habits) {
    const c = completionCounts(h, today, 30)
    done += c.done
    possible += c.possible
  }
  return {
    total: habits.length,
    doneToday: habits.filter((h) => h.completions.includes(today)).length,
    bestCurrentStreak: Math.max(0, ...habits.map((h) => currentStreak(h, today))),
    longestStreak: Math.max(0, ...habits.map(bestStreak)),
    overallRate: possible ? done / possible : null,
  }
}

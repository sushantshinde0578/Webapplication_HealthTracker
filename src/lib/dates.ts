import type { DayKey } from './types.ts'

const pad = (n: number) => String(n).padStart(2, '0')

/** Local-time day key, "YYYY-MM-DD". */
export function toKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Parse a day key to a local Date at midnight. */
export function fromKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Add whole days to a day key (DST-safe: works on calendar fields). */
export function addDays(key: DayKey, n: number): DayKey {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

/** The n days ending at `today`, oldest first. */
export function lastNDays(today: DayKey, n: number): DayKey[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)))
}

/** Monday–Sunday week containing `today`. */
export function weekOf(today: DayKey): DayKey[] {
  const dow = (fromKey(today).getDay() + 6) % 7 // Monday = 0
  const monday = addDays(today, -dow)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** Whole days from a to b (b - a). */
export function daysBetween(a: DayKey, b: DayKey): number {
  const ms = Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))
  return Math.round(ms / 86_400_000)
}

function ymd(key: DayKey): [number, number, number] {
  const [y, m, d] = key.split('-').map(Number)
  return [y, m - 1, d]
}

export function formatDay(key: DayKey, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) {
  return fromKey(key).toLocaleDateString(undefined, opts)
}

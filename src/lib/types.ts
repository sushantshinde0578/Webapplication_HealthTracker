/** A local calendar day, formatted "YYYY-MM-DD". */
export type DayKey = string

export type Habit = {
  id: string
  name: string
  emoji: string
  /** Categorical palette slot 1–8 (CSS var --series-N), so light/dark both work. */
  color: number
  createdAt: DayKey
  /** Days the habit was done. Kept sorted and unique. */
  completions: DayKey[]
}

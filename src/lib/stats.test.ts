import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays, lastNDays, weekOf } from './dates.ts'
import { bestStreak, completionRate, currentStreak, dailyCompletion, summary } from './stats.ts'
import type { Habit } from './types.ts'

const habit = (completions: string[], createdAt = '2026-01-01'): Habit => ({
  id: 'h',
  name: 'Test',
  emoji: '✅',
  color: 1,
  createdAt,
  completions: [...completions].sort(),
})

test('empty habit has no streaks and 0% rate', () => {
  const h = habit([], '2026-03-01')
  assert.equal(currentStreak(h, '2026-03-10'), 0)
  assert.equal(bestStreak(h), 0)
  assert.equal(completionRate(h, '2026-03-10'), 0)
})

test('summary of no habits', () => {
  assert.deepEqual(summary([], '2026-03-10'), {
    total: 0, doneToday: 0, bestCurrentStreak: 0, longestStreak: 0, overallRate: null,
  })
})

test('streak includes today when done', () => {
  const h = habit(['2026-03-08', '2026-03-09', '2026-03-10'])
  assert.equal(currentStreak(h, '2026-03-10'), 3)
})

test('streak counts through yesterday when today is not done yet', () => {
  const h = habit(['2026-03-08', '2026-03-09'])
  assert.equal(currentStreak(h, '2026-03-10'), 2)
})

test('streak is broken after a missed day', () => {
  const h = habit(['2026-03-07', '2026-03-08'])
  assert.equal(currentStreak(h, '2026-03-10'), 0)
})

test('best streak finds the longest run', () => {
  const h = habit(['2026-02-01', '2026-02-02', '2026-02-03', '2026-02-04', '2026-02-10', '2026-02-11'])
  assert.equal(bestStreak(h), 4)
})

test('streaks cross month and year boundaries', () => {
  const h = habit(['2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02'], '2025-12-01')
  assert.equal(currentStreak(h, '2026-01-02'), 4)
  assert.equal(bestStreak(h), 4)
  const feb = habit(['2028-02-28', '2028-02-29', '2028-03-01'])
  assert.equal(bestStreak(feb), 3)
})

test('rate only counts days since the habit was created', () => {
  const h = habit(['2026-03-09', '2026-03-10'], '2026-03-07') // 4 days, 2 done
  assert.equal(completionRate(h, '2026-03-10'), 0.5)
})

test('rate is capped to the 30-day window', () => {
  const days = lastNDays('2026-03-10', 30)
  const h = habit(days, '2025-01-01')
  assert.equal(completionRate(h, '2026-03-10'), 1)
})

test('back-filled completions before createdAt extend the start', () => {
  const h = habit(['2026-03-05', '2026-03-10'], '2026-03-10') // 6 days, 2 done
  assert.equal(completionRate(h, '2026-03-10'), 2 / 6)
})

test('daily completion ignores habits that did not exist yet', () => {
  const a = habit(['2026-03-09'], '2026-03-01')
  const b = { ...habit(['2026-03-10'], '2026-03-10'), id: 'b' }
  const stats = dailyCompletion([a, b], '2026-03-10', 2)
  assert.deepEqual(stats.map((s) => [s.day, s.done, s.total]), [
    ['2026-03-09', 1, 1],
    ['2026-03-10', 1, 2],
  ])
})

test('date helpers', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2026-03-01', -1), '2026-02-28')
  assert.deepEqual(weekOf('2026-12-03'), [
    '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06',
  ])
})

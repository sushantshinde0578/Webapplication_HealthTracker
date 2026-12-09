# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Vite dev server at http://localhost:5173
- `npm test` — runs `src/**/*.test.ts` with Node's built-in test runner (`node --test`), **not** Vitest/Jest. Node runs the `.ts` files directly via native type stripping.
- Single test file: `node --test src/lib/stats.test.ts`; single test by name: `node --test --test-name-pattern="best streak" src/lib/stats.test.ts`
- `npm run build` — `tsc -b` typecheck (TypeScript 7) then `vite build`
- `npm run lint` — oxlint; relies on `.gitignore` to skip `node_modules`

## Constraints from the toolchain

- Relative imports must include the `.ts`/`.tsx` extension (`import { x } from './dates.ts'`) — needed for Node's test runner; enabled by `allowImportingTsExtensions`.
- `verbatimModuleSyntax` + `erasableSyntaxOnly`: use `import type` for type-only imports; no enums, namespaces, or constructor parameter properties.
- Anything imported by a test must be runnable in plain Node (no DOM, no Vite-only features), so keep `src/lib/` free of React/browser code.

## Architecture

React 19 + Vite + Tailwind v4 single-page app with no backend and no router.

- **Data model** (`src/lib/types.ts`): a `Habit` stores `completions` as a sorted, unique array of local-time day keys (`"YYYY-MM-DD"`). All date logic works on these string keys (`src/lib/dates.ts`), never on `Date` timestamps, to avoid timezone/DST bugs; string comparison of keys equals chronological comparison.
- **Pure stats layer** (`src/lib/stats.ts`): all derived numbers (streaks, completion rates, per-day completion, dashboard summary) are pure functions of `(habits, today)`. This is the only tested code. Key rules:
  - `currentStreak` counts through yesterday if today isn't done yet; it breaks only after a full missed day.
  - A habit's effective start is `startDay()` = earlier of `createdAt` and its first completion (users can back-fill days before creation). Rates and per-day totals only count days on/after that start, capped to the window.
- **State** (`src/hooks/useHabits.ts`): one `useState` array persisted to `localStorage` under `habit-tracker-app:v1`, with defensive parsing on load and cross-tab sync via the `storage` event. Changing the stored shape requires bumping the key or migrating. `useToday` supplies the current day key and updates on day rollover; `today` is passed down as a prop rather than computed in components.
- **UI**: `App.tsx` switches between `views/TodayView` and `views/DashboardView` via local tab state. Dashboard charts (`components/dashboard/`) are hand-built SVG (no chart library); `useWidth` measures the container so SVG draws at real pixel size.

## Theming

Colors are CSS custom properties in `src/index.css`, with dark values under `prefers-color-scheme: dark`, exposed to Tailwind via `@theme inline` (classes like `bg-surface`, `text-ink-2`, `border-line`, `bg-accent`). Values come from the `dataviz` skill's reference palette. A habit's `color` is a palette slot number 1–8 rendered as `var(--series-N)`, so it adapts to dark mode — don't store hex values. The heatmap uses the sequential `--seq-*` ramp.

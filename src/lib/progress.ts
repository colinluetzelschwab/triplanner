import { addDays, addWeeks, differenceInCalendarDays, parseISO } from 'date-fns'
import { Activity, ActivitySport, Sport, Threshold } from './types'
import { isoDay, weekStartOf } from './week'
import { parsePace } from './zones'

export type Range = '12w' | '26w' | 'all'

export const RANGES: { id: Range; label: string }[] = [
  { id: '12w', label: '12 weeks' },
  { id: '26w', label: '6 months' },
  { id: 'all', label: 'All' },
]

/** Monday of the first week shown. */
export function rangeStart(range: Range, activities: Activity[], today = new Date()) {
  const thisWeek = weekStartOf(today)
  if (range === '12w') return addWeeks(thisWeek, -11)
  if (range === '26w') return addWeeks(thisWeek, -25)
  const first = activities.reduce((min, a) => (a.date < min ? a.date : min), isoDay(today))
  return weekStartOf(parseISO(first))
}

// --- Training load ---------------------------------------------------------

/** Assumed, since the export has no resting heart rate. */
const RESTING_HR = 50

/**
 * Banister TRIMP: minutes weighted by how hard the heart worked.
 * Sessions without heart rate count as moderate (reserve 0.6).
 */
function trimp(activity: Activity, maxHr: number) {
  const minutes = activity.duration / 60
  const reserve = activity.avgHeartRate
    ? Math.min(1, Math.max(0, (activity.avgHeartRate - RESTING_HR) / (maxHr - RESTING_HR)))
    : 0.6
  return minutes * reserve * 0.64 * Math.exp(1.92 * reserve)
}

export interface LoadPoint {
  day: string
  load: number
  fitness: number
  fatigue: number
}

/**
 * Fitness is the 42-day exponentially weighted load, fatigue the 7-day one.
 * Computed from the first activity so the values are warmed up by the time
 * any range starts.
 */
export function loadSeries(activities: Activity[], today = new Date()): LoadPoint[] {
  if (activities.length === 0) return []
  const maxHr = Math.max(190, ...activities.map((a) => a.maxHeartRate ?? 0))

  const daily = new Map<string, number>()
  for (const a of activities) {
    const day = a.date.slice(0, 10)
    daily.set(day, (daily.get(day) ?? 0) + trimp(a, maxHr))
  }

  const first = parseISO(activities.reduce((min, a) => (a.date < min ? a.date : min), activities[0].date).slice(0, 10))
  const days = differenceInCalendarDays(today, first)
  const out: LoadPoint[] = []
  let fitness = 0
  let fatigue = 0
  for (let i = 0; i <= days; i++) {
    const day = isoDay(addDays(first, i))
    const load = daily.get(day) ?? 0
    fitness += (load - fitness) / 42
    fatigue += (load - fatigue) / 7
    out.push({ day, load, fitness, fatigue })
  }
  return out
}

// --- Weekly volume ---------------------------------------------------------

export interface WeekVolume {
  weekStart: string
  total: number
  bySport: Record<ActivitySport, number>
  sessions: number
}

/** Hours per week from `start` up to and including the current week. */
export function weeklyHours(activities: Activity[], start: Date, today = new Date()): WeekVolume[] {
  const weeks: WeekVolume[] = []
  for (let w = start; w <= today; w = addWeeks(w, 1)) {
    weeks.push({ weekStart: isoDay(w), total: 0, bySport: { swim: 0, bike: 0, run: 0, other: 0 }, sessions: 0 })
  }
  const index = new Map(weeks.map((w, i) => [w.weekStart, i]))
  for (const a of activities) {
    const i = index.get(isoDay(weekStartOf(parseISO(a.date))))
    if (i === undefined) continue
    const hours = a.duration / 3600
    weeks[i].total += hours
    weeks[i].bySport[a.sport] += hours
    weeks[i].sessions += 1
  }
  return weeks
}

// --- Per-sport trend -------------------------------------------------------

export interface TrendPoint {
  day: string
  value: number
  title: string
  /** Mean of this session and the four before it. */
  rolling: number
}

/** Bike: average power. Swim and run: average pace in seconds. */
export function trendPoints(activities: Activity[], sport: Sport): TrendPoint[] {
  const values = [...activities]
    .filter((a) => a.sport === sport)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((a) => ({
      day: a.date.slice(0, 10),
      title: a.title,
      value: sport === 'bike' ? (a.avgPower ?? NaN) : parsePace(a.avgPace ?? ''),
    }))
    .filter((p) => Number.isFinite(p.value) && p.value > 0)

  return values.map((p, i) => {
    const window = values.slice(Math.max(0, i - 4), i + 1)
    return { ...p, rolling: window.reduce((t, x) => t + x.value, 0) / window.length }
  })
}

/** The threshold in the same unit as the trend values. */
export function thresholdValue(threshold: Threshold | undefined) {
  if (!threshold) return undefined
  const v = threshold.sport === 'bike' ? Number(threshold.value) : parsePace(threshold.value)
  return Number.isFinite(v) ? v : undefined
}

// --- Daily hours -----------------------------------------------------------

export interface DayVolume {
  hours: number
  titles: string[]
}

export function dailyHours(activities: Activity[]) {
  const map = new Map<string, DayVolume>()
  for (const a of activities) {
    const day = a.date.slice(0, 10)
    const entry = map.get(day) ?? { hours: 0, titles: [] }
    entry.hours += a.duration / 3600
    entry.titles.push(a.title)
    map.set(day, entry)
  }
  return map
}

// --- Axis helpers ----------------------------------------------------------

/** Round tick values covering [min, max], about `count` of them. */
export function niceTicks(min: number, max: number, count = 4) {
  if (max <= min) return [min]
  const raw = (max - min) / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag
  const ticks: number[] = []
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) ticks.push(Number(t.toFixed(6)))
  return ticks
}

export const linear = (d0: number, d1: number, r0: number, r1: number) => (v: number) =>
  d1 === d0 ? (r0 + r1) / 2 : r0 + ((v - d0) / (d1 - d0)) * (r1 - r0)

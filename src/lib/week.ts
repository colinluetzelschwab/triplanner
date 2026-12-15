import { addDays, format, startOfWeek } from 'date-fns'
import { Activity, ActivitySport, Sport, Workout } from './types'
import { calculateWorkoutDurationInSeconds } from './utils'

export const weekStartOf = (date: Date) => startOfWeek(date, { weekStartsOn: 1 })

export const isoDay = (date: Date) => format(date, 'yyyy-MM-dd')

export function weekDays(weekStart: Date) {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
}

export function inWeek(day: string, weekStart: Date) {
  return day >= isoDay(weekStart) && day <= isoDay(addDays(weekStart, 6))
}

export function weekLabel(weekStart: Date) {
  const end = addDays(weekStart, 6)
  const sameMonth = weekStart.getMonth() === end.getMonth()
  return `${format(weekStart, sameMonth ? 'd' : 'd MMM')} – ${format(end, 'd MMMM yyyy')}`
}

export interface SportTotals {
  sport: ActivitySport
  plannedSeconds: number
  doneSeconds: number
  plannedCount: number
  doneCount: number
}

/** Planned time from the plan, done time from recorded activities. */
export function weekTotals(workouts: Workout[], activities: Activity[], weekStart: Date): SportTotals[] {
  const sports: Sport[] = ['swim', 'bike', 'run']
  return sports.map((sport) => {
    const planned = workouts.filter((w) => w.type === sport && w.date && inWeek(w.date, weekStart))
    const done = activities.filter((a) => a.sport === sport && inWeek(a.date.slice(0, 10), weekStart))
    return {
      sport,
      plannedSeconds: planned.reduce((t, w) => t + calculateWorkoutDurationInSeconds(w.blocks), 0),
      doneSeconds: done.reduce((t, a) => t + a.duration, 0),
      plannedCount: planned.length,
      doneCount: done.length,
    }
  })
}

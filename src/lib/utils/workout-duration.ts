import { Block, Interval, Workout } from '@/lib/types'
import { SWIM_PACE_PER_100, ZoneKey } from '@/lib/zones'

/** "MM:SS" (or "H:MM:SS") to seconds. Empty or unreadable input counts as 0. */
export function parseDuration(value?: string): number {
  if (!value) return 0
  const parts = value.split(':').map((p) => Number(p) || 0)
  return parts.reduce((total, part) => total * 60 + part, 0)
}

/** Seconds for one repetition of an interval. */
export function intervalSeconds(interval: Interval): number {
  if (interval.unit === 'distance') {
    const pace = SWIM_PACE_PER_100[interval.intensity.value as ZoneKey] ?? 120
    return ((interval.distance ?? 0) / 100) * pace
  }
  return parseDuration(interval.duration)
}

export interface Segment {
  seconds: number
  zone: string
  distance?: number
  recovery?: boolean
}

/** The workout as a flat timeline: every repeat and every rest in order. */
export function workoutSegments(blocks: Block[]): Segment[] {
  const segments: Segment[] = []

  for (const block of blocks ?? []) {
    const blockCount = block.repeats?.count ?? 1

    for (let b = 0; b < blockCount; b++) {
      for (const interval of block.intervals ?? []) {
        const count = interval.repeats?.count ?? 1
        for (let r = 0; r < count; r++) {
          segments.push({
            seconds: intervalSeconds(interval),
            zone: interval.intensity.value,
            distance: interval.unit === 'distance' ? interval.distance : undefined,
          })
          if (interval.repeats && r < count - 1 && interval.repeats.recovery.duration > 0) {
            segments.push({
              seconds: interval.repeats.recovery.duration,
              zone: interval.repeats.recovery.intensity.value,
              recovery: true,
            })
          }
        }
      }

      const rest = block.repeats?.recovery
      if (rest && b < blockCount - 1 && rest.unit === 'time' && rest.duration) {
        segments.push({ seconds: parseDuration(rest.duration), zone: rest.intensity.value, recovery: true })
      }
    }
  }

  return segments.filter((s) => s.seconds > 0)
}

export function calculateWorkoutDurationInSeconds(blocks: Block[]): number {
  return workoutSegments(blocks).reduce((total, s) => total + s.seconds, 0)
}

/** Total swim distance in metres, 0 for time-based workouts. */
export function workoutDistance(blocks: Block[]): number {
  return workoutSegments(blocks).reduce((total, s) => total + (s.distance ?? 0), 0)
}

/** Share of time spent in each zone, z1 first. */
export function zoneDistribution(blocks: Block[]): { zone: string; seconds: number; share: number }[] {
  const totals: Record<string, number> = {}
  let all = 0
  for (const s of workoutSegments(blocks)) {
    totals[s.zone] = (totals[s.zone] ?? 0) + s.seconds
    all += s.seconds
  }
  return Object.entries(totals)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([zone, seconds]) => ({ zone, seconds, share: all ? seconds / all : 0 }))
}

/** "1h 05m", "45m". Rounded to the nearest `roundTo` minutes. */
export function formatDurationFromSeconds(seconds: number, roundTo = 5): string {
  const minutes = Math.round(Math.round(seconds / 60) / roundTo) * roundTo
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  return `${h}h ${m.toString().padStart(2, '0')}m`
}

/** "1:05:30", "45:12". */
export function formatClock(seconds: number): string {
  const s = Math.round(seconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mm = h > 0 ? m.toString().padStart(2, '0') : String(m)
  return `${h > 0 ? `${h}:` : ''}${mm}:${sec.toString().padStart(2, '0')}`
}

export function getFormattedWorkoutDuration(workout: Workout): string {
  return formatDurationFromSeconds(calculateWorkoutDurationInSeconds(workout.blocks))
}

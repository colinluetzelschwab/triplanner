import { Sport } from './workout-types'

export type ActivitySport = Sport | 'other'

/** A completed session, imported from a Garmin export. */
export interface Activity {
  id: string
  title: string
  sport: ActivitySport
  /** Garmin's own label, e.g. "Pool Swim" or "Strength Training" */
  activityType: string
  /** ISO date-time */
  date: string
  /** Seconds */
  duration: number
  /** Metres */
  distance?: number
  /** Metres */
  elevationGain?: number
  avgHeartRate?: number
  maxHeartRate?: number
  avgPower?: number
  /** Garmin's moving pace: "M:SS" per 100 m for swims, per km for runs */
  avgPace?: string
  calories?: number
}

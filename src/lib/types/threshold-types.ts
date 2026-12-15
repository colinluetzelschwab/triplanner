import { Sport } from './workout-types'

/** One threshold test result. The newest entry per sport is the current value. */
export interface Threshold {
  id: string
  sport: Sport
  /** Swim: pace per 100 m "M:SS". Bike: FTP in watts. Run: pace per km "M:SS". */
  value: string
  /** "yyyy-MM-dd" */
  date: string
  notes: string
}

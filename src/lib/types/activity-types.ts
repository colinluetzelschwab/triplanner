import { Sport } from './workout-types'

export interface ActivitySplit {
  distance: number
  duration: number
  pace?: string
  heartRate?: number
  power?: number
}

export interface Activity {
  id: string
  title: string
  description?: string
  sport: Sport
  date: string
  duration: number // in seconds
  distance?: number // in meters
  elevationGain?: number // in meters
  avgHeartRate?: number // in bpm
  maxHeartRate?: number // in bpm
  avgPower?: number // in watts
  maxPower?: number // in watts
  avgPace?: string // format: "MM:SS"
  calories?: number
  perceivedExertion?: number // 1-10 scale
  notes?: string
  splits?: ActivitySplit[]
  workoutId?: string // reference to planned workout if applicable
  createdAt: string
  updatedAt: string
}
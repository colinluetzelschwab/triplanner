export type Sport = 'swim' | 'bike' | 'run'
export type VO2MaxSport = 'running' | 'cycling'

export interface EditingField {
  type: 'threshold' | 'vo2max'
  sport: Sport | VO2MaxSport
  label: string
}

export interface ThresholdHistory {
  id: string
  thresholds: {
    swim: { threshold: string }
    bike: { ftp: string, thresholdHR: string }
    run: { threshold: string, thresholdHR: string }
  }
  vo2max: {
    running: number
    cycling: number
  }
  timestamp: string
} 
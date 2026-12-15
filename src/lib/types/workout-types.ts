export type Sport = 'swim' | 'bike' | 'run'

export type BlockType = 'warmup' | 'mainset' | 'cooldown'

export interface Intensity {
  type: 'zone'
  /** Zone key, 'z1' to 'z6' */
  value: string
}

export interface IntervalRepeat {
  count: number
  recovery: {
    /** Rest between repeats, in seconds */
    duration: number
    intensity: Intensity
  }
}

export interface Interval {
  id: string
  /** Time-based unless set to 'distance' (swim sets) */
  unit?: 'time' | 'distance'
  /** "MM:SS", used when unit is 'time' */
  duration?: string
  /** Metres, used when unit is 'distance' */
  distance?: number
  intensity: Intensity
  repeats?: IntervalRepeat
  notes?: string
}

export interface BlockRepeat {
  count: number
  recovery: {
    unit: 'time' | 'distance'
    /** "MM:SS" */
    duration?: string
    distance?: number
    intensity: Intensity
  }
}

export interface Block {
  id: string
  type: BlockType
  intervals: Interval[]
  repeats?: BlockRepeat
}

/**
 * A workout without a date lives in the library. Scheduling a workout puts a
 * dated copy on the plan; `templateId` points back to the library entry.
 */
export interface Workout {
  id: string
  title: string
  type: Sport
  blocks: Block[]
  /** "yyyy-MM-dd" when scheduled */
  date?: string
  templateId?: string
  description?: string
  createdAt?: string
  updatedAt?: string
}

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

export interface Intensity {
  type: 'pace' | 'hr';
  value: string;
  stressLevel?: 'Low' | 'Moderate' | 'High' | 'Very High';
}

export interface Recovery {
  duration: string;
  intensity: Intensity;
}

export interface Interval {
  id: string;
  duration: string;
  intensity: {
    type: 'hr' | 'power' | 'pace'
    value: string
    range?: string
  };
  repeats?: {
    count: number;
    recovery: Recovery;
  };
}

export interface Block {
  id: string;
  type: string;
  intervals: Interval[];
  repeats?: BlockRepeat;
}

export interface BlockRepeat {
  count: number;
  recovery: {
    unit: 'time' | 'distance';
    duration?: string;
    distance?: number;
    intensity: {
      type: 'zone';
      value: string;
    };
  };
}

export interface Workout {
  id: string;
  title: string;
  type: 'swim' | 'bike' | 'run';
  date?: string;
  blocks?: Block[];
  duration?: string;
}

export interface ZoneDefinition {
  name: string;
  range: {
    pace?: string;
    power?: string;
    hr?: string;
  };
}

export interface SportZones {
  [key: string]: ZoneDefinition;
}

export const ZONES: Record<Sport, SportZones> = {
  swim: {
    'z1': { name: 'Easy', range: { pace: '2:30-2:15' } },
    'z2': { name: 'Endurance', range: { pace: '2:15-2:00' } },
    'z3': { name: 'Tempo', range: { pace: '2:00-1:45' } },
    'z4': { name: 'Threshold', range: { pace: '1:45-1:35' } },
    'z5': { name: 'VO2 Max', range: { pace: '1:35-1:25' } },
    'z6': { name: 'Sprint', range: { pace: '1:25-1:15' } },
  },
  bike: {
    'z1': { name: 'Recovery', range: { power: '0-55%', hr: '0-68%' } },
    'z2': { name: 'Endurance', range: { power: '56-75%', hr: '69-83%' } },
    'z3': { name: 'Tempo', range: { power: '76-90%', hr: '84-94%' } },
    'z4': { name: 'Threshold', range: { power: '91-105%', hr: '95-105%' } },
    'z5': { name: 'VO2 Max', range: { power: '106-120%', hr: '106-max' } },
    'z6': { name: 'Anaerobic', range: { power: '121%+', hr: 'max' } },
  },
  run: {
    'z1': { name: 'Recovery', range: { pace: '7:00-6:30', hr: '0-70%' } },
    'z2': { name: 'Endurance', range: { pace: '6:30-6:00', hr: '71-80%' } },
    'z3': { name: 'Tempo', range: { pace: '6:00-5:30', hr: '81-90%' } },
    'z4': { name: 'Threshold', range: { pace: '5:30-5:00', hr: '91-100%' } },
    'z5': { name: 'VO2 Max', range: { pace: '5:00-4:30', hr: '101-max' } },
    'z6': { name: 'Sprint', range: { pace: '4:30-4:00', hr: 'max' } },
  }
}

export type ZoneType = 'hr' | 'power' | 'pace'

export interface Zones {
  zone1: string
  zone2: string
  zone3: string
  zone4: string
  zone5: string
  zone6: string
}

export interface ThresholdZones {
  hr: Zones
  power?: Zones
  pace?: Zones
}

interface SwimInterval extends Interval {
  unit: 'time' | 'distance'
  distance?: number
  repeats?: {
    count: number
    recovery: {
      duration: number // in seconds
    }
  }
}

interface SwimWorkout extends Workout {
  poolLength: 25 | 50
  type: 'swim'
  blocks: Block<SwimInterval>[]
} 
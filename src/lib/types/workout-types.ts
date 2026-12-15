import { Sport } from './threshold-types'

export interface Intensity {
    type: 'zone' | 'pace' | 'power'
    value: string
    stressLevel?: 'Low' | 'Moderate' | 'High' | 'Very High'
}

export interface Recovery {
    duration: string | number
    intensity: Intensity
}

export interface Interval {
    id: string
    duration?: string
    intensity: Intensity
    repeats?: {
        count: number
        recovery: Recovery
    }
    notes?: string
    // Swim specific
    unit?: 'time' | 'distance'
    distance?: number
}

export interface BlockRepeat {
    count: number
    recovery: {
        unit: 'time' | 'distance'
        duration?: string
        distance?: number
        intensity: {
            type: 'zone'
            value: string
        }
    }
}

export interface Block {
    id: string
    type: string
    intervals: Interval[]
    repeats?: BlockRepeat
}

export interface Workout {
    id: string
    title: string
    type: Sport
    date?: string
    blocks: Block[]
    duration?: string
    focus?: string
    intensity?: string
}

export interface SwimInterval extends Interval {
    unit: 'time' | 'distance'
    distance?: number
    repeats?: {
        count: number
        recovery: {
            duration: number // in seconds
            intensity: {
                type: 'zone'
                value: string
            }
        }
    }
}

export interface SwimWorkout extends Workout {
    poolLength: 25 | 50
    type: 'swim'
    blocks: Block[]
}

export type Sport = 'swim' | 'bike' | 'run' | 'strength' | 'other'
export type WorkoutType = 'endurance' | 'tempo' | 'interval' | 'recovery' | 'race' | 'other'

export interface WorkoutInterval {
    id: string
    duration: number // in seconds
    intensity: string
    description: string
    repeat?: number
}

export interface WorkoutBlock {
    id: string
    title: string
    description?: string
    intervals: WorkoutInterval[]
    repeat?: number
}

export interface Workout {
    id: string
    title: string
    description?: string
    sport: Sport
    type: WorkoutType
    date: string
    blocks: WorkoutBlock[]
    totalDuration?: number // in seconds
    completed?: boolean
    notes?: string
    createdAt: string
    updatedAt: string
}

export interface BlockBase {
    id: string;
    type: 'warmup' | 'mainset' | 'cooldown';
    intervals: Interval[];
    repeats?: BlockRepeat;
}

export interface IntervalBase {
    id: string;
    intensity: Intensity;
    repeats?: IntervalRepeat;
}

export interface IntervalRepeat {
    count: number;
    recovery: {
        duration: string | number;
        intensity: {
            type: 'zone';
            value: string;
        };
    };
}

export interface TimeInterval extends IntervalBase {
    duration: string;
    unit?: 'time';
}

export interface Block extends BlockBase {}

export type Interval = TimeInterval | SwimInterval;

export interface Workout {
    id: string;
    title: string;
    type: Sport;
    blocks: Block[];
    duration?: number;
}
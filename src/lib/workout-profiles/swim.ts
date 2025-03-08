// New file for swim-specific workout configuration
import { Sport, Block, SwimInterval, Zone } from "@/lib/types"
import { v4 as uuidv4 } from 'uuid'

export interface SwimInterval extends Interval {
  unit: 'time' | 'distance'
  distance?: number
  duration?: string // Format: "MM:SS"
  intensity: {
    type: 'zone'
    value: 'z1' | 'z2' | 'z3' | 'z4' | 'z5'
  }
  repeats?: {
    count: number
    recovery: {
      duration: number // in seconds
      intensity: {
        type: 'zone'
        value: 'z1' | 'z2'
      }
    }
  }
  notes?: string // For technique notes like "with paddles", "drill", etc.
}

export const SWIM_ZONES = {
  z1: { name: 'Easy', range: { pace: '2:15-2:30' } },
  z2: { name: 'Endurance', range: { pace: '2:15-2:00' } },
  z3: { name: 'Threshold', range: { pace: '2:00-1:45' } },
  z4: { name: 'Speed', range: { pace: '1:45-1:30' } },
  z5: { name: 'Sprint', range: { pace: '1:30-1:15' } }
} as const

export const SWIM_DISTANCES = [25, 50, 75, 100, 150, 200, 300, 400, 500, 800, 1000]

// Common swim workout patterns
export const SWIM_PATTERNS = {
  warmup: [
    { distance: 300, zone: 'z1', notes: 'easy swimming' },
    { distance: 200, zone: 'z1', notes: 'with pull buoy' },
    { distance: 100, zone: 'z2', notes: 'build' }
  ],
  technique: [
    { distance: 50, zone: 'z2', repeats: { count: 8, recovery: 15 }, notes: 'drill' },
    { distance: 25, zone: 'z3', repeats: { count: 4, recovery: 10 }, notes: 'technique focus' }
  ],
  mainset: [
    { distance: 100, zone: 'z4', repeats: { count: 4, recovery: 20 } },
    { distance: 200, zone: 'z3', repeats: { count: 3, recovery: 30 } },
    { distance: 50, zone: 'z5', repeats: { count: 8, recovery: 20 } }
  ],
  cooldown: [
    { distance: 200, zone: 'z1', notes: 'easy' },
    { distance: 100, zone: 'z1', notes: 'very easy' }
  ]
}

export const DEFAULT_SWIM_BLOCKS: Partial<Block>[] = [
  {
    type: 'warmup',
    intervals: [{
      unit: 'distance',
      distance: 300,
      intensity: { type: 'zone', value: 'z1' }
    }]
  },
  {
    type: 'mainset',
    intervals: [{
      unit: 'distance',
      distance: 100,
      intensity: { type: 'zone', value: 'z3' },
      repeats: {
        count: 4,
        recovery: {
          duration: 20,
          intensity: { type: 'zone', value: 'z1' }
        }
      }
    }]
  },
  {
    type: 'cooldown',
    intervals: [{
      unit: 'distance',
      distance: 200,
      intensity: { type: 'zone', value: 'z1' }
    }]
  }
]

export const getDefaultSwimInterval = (blockType: string): SwimInterval => ({
  id: uuidv4(),
  unit: 'distance',
  distance: blockType === 'mainset' ? 100 : 200,
  duration: '05:00',
  intensity: {
    type: 'zone',
    value: blockType === 'mainset' ? 'z3' : 'z1'
  },
  notes: ''
})

export const getDefaultSwimRepeat = (blockType: string) => ({
  count: blockType === 'mainset' ? 4 : 2,
  recovery: {
    duration: blockType === 'mainset' ? 20 : 15,
    intensity: {
      type: 'zone',
      value: 'z1'
    }
  }
}) 
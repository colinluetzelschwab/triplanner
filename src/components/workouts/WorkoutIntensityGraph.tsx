"use client"

import { cn } from "@/lib/utils"
import { Block, Interval, Workout } from "@/lib/types"

interface WorkoutIntensityGraphProps {
  blocks: Block[]
  compact?: boolean
}

const getIntensityColor = (intensity: string) => {
  switch (intensity.toLowerCase()) {
    case 'z1': return 'bg-teal-400'
    case 'z2': return 'bg-cyan-400'
    case 'z3': return 'bg-blue-500'
    case 'z4': return 'bg-purple-500'
    case 'z5': return 'bg-pink-500'
    case 'z6': return 'bg-red-500'
    case 'recovery': return 'bg-teal-400/50'
    default: return 'bg-zinc-500'
  }
}

const summarizeIntervals = (blocks: Block[]) => {
  const summary: Record<string, number> = {}
  let totalMinutes = 0

  // Helper function to get pace based on zone (minutes per 100m)
  const getPaceForZone = (zone: string): number => {
    switch (zone.toLowerCase()) {
      case 'z1': return 2.5  // 2:30 per 100m
      case 'z2': return 2.25 // 2:15 per 100m
      case 'z3': return 2.0  // 2:00 per 100m
      case 'z4': return 1.75 // 1:45 per 100m
      case 'z5': return 1.5  // 1:30 per 100m
      case 'z6': return 1.25 // 1:15 per 100m
      default: return 2.0    // Default to 2:00 per 100m
    }
  }

  blocks.forEach(block => {
    if (!block?.intervals) return
    const blockRepeats = block.repeats?.count || 1

    // Multiply all durations in this block by the block repeat count
    block.intervals.forEach(interval => {
      let intervalMinutes = 0

      // Handle swim workouts (distance-based)
      if ('unit' in interval && interval.unit === 'distance' && interval.distance) {
        const pacePerHundred = getPaceForZone(interval.intensity.value)
        intervalMinutes = (interval.distance / 100) * pacePerHundred

        if (interval.repeats) {
          // Main interval
          summary[interval.intensity.value] = (summary[interval.intensity.value] || 0) + 
            (intervalMinutes * interval.repeats.count * blockRepeats)
          
          // Recovery intervals
          const recoveryDuration = typeof interval.repeats.recovery.duration === 'number'
            ? interval.repeats.recovery.duration
            : parseInt(interval.repeats.recovery.duration)
          const recoveryMinutes = recoveryDuration / 60
          const recoveryZone = interval.repeats.recovery.intensity.value
          
          summary[recoveryZone] = (summary[recoveryZone] || 0) + 
            (recoveryMinutes * (interval.repeats.count - 1) * blockRepeats)
          
          totalMinutes += ((intervalMinutes * interval.repeats.count) + 
            (recoveryMinutes * (interval.repeats.count - 1))) * blockRepeats
        } else {
          summary[interval.intensity.value] = (summary[interval.intensity.value] || 0) + 
            (intervalMinutes * blockRepeats)
          totalMinutes += intervalMinutes * blockRepeats
        }
      } 
      // Handle run/bike workouts (time-based)
      else if (interval.duration) {
        const [mins, secs] = interval.duration.split(':').map(Number)
        intervalMinutes = mins + (secs / 60)

        if (interval.repeats) {
          // Main interval
          summary[interval.intensity.value] = (summary[interval.intensity.value] || 0) + 
            (intervalMinutes * interval.repeats.count * blockRepeats)
          
          // Recovery intervals
          const recoveryDuration = typeof interval.repeats.recovery.duration === 'number'
            ? interval.repeats.recovery.duration
            : parseInt(interval.repeats.recovery.duration)
          const recoveryMinutes = recoveryDuration / 60
          const recoveryZone = interval.repeats.recovery.intensity.value
          
          summary[recoveryZone] = (summary[recoveryZone] || 0) + 
            (recoveryMinutes * (interval.repeats.count - 1) * blockRepeats)
          
          totalMinutes += ((intervalMinutes * interval.repeats.count) + 
            (recoveryMinutes * (interval.repeats.count - 1))) * blockRepeats
        } else {
          summary[interval.intensity.value] = (summary[interval.intensity.value] || 0) + 
            (intervalMinutes * blockRepeats)
          totalMinutes += intervalMinutes * blockRepeats
        }
      }
    })
  })

  return Object.entries(summary)
    .sort(([a], [b]) => {
      const zoneA = parseInt(a.replace('z', '')) || 0
      const zoneB = parseInt(b.replace('z', '')) || 0
      return zoneA - zoneB
    })
    .map(([zone, minutes]) => ({
      zone,
      percentage: (minutes / totalMinutes) * 100
    }))
}

export function WorkoutIntensityGraph({ blocks, compact = false }: WorkoutIntensityGraphProps) {
  if (!blocks?.length) return null
  
  const zoneSummary = summarizeIntervals(blocks)

  return (
    <div className={cn(
      "relative bg-zinc-900/50 rounded overflow-hidden",
      compact ? "h-2" : "h-6"
    )}>
      <div className="relative h-full flex">
        {zoneSummary.map((zone, index) => (
          <div 
            key={index}
            style={{ width: `${zone.percentage}%` }}
            className={cn(
              "h-full",
              getIntensityColor(zone.zone)
            )}
          />
        ))}
      </div>
    </div>
  )
} 
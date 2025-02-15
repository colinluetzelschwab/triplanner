"use client"

import { cn } from "@/lib/utils"
import { Block, Interval } from "@/lib/types"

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

  blocks.forEach(block => {
    block.intervals.forEach(interval => {
      const [h, m] = interval.duration.split(':').map(Number)
      const intervalMinutes = (h * 60) + m
      
      if (interval.repeats) {
        // Main interval
        summary[interval.intensity.value] = (summary[interval.intensity.value] || 0) + 
          (intervalMinutes * interval.repeats.count)
        
        // Recovery intervals
        const [rh, rm] = interval.repeats.recovery.duration.split(':').map(Number)
        const recoveryMinutes = (rh * 60) + rm
        summary['recovery'] = (summary['recovery'] || 0) + 
          (recoveryMinutes * (interval.repeats.count - 1))
        
        totalMinutes += (intervalMinutes * interval.repeats.count) + 
          (recoveryMinutes * (interval.repeats.count - 1))
      } else {
        summary[interval.intensity.value] = (summary[interval.intensity.value] || 0) + 
          intervalMinutes
        totalMinutes += intervalMinutes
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
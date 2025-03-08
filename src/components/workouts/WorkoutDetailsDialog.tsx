"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Bike, Waves, PlayCircle, Pencil, CalendarDays, Clock, Target, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { Workout, Block, Interval } from "@/lib/types"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { useState } from "react"

interface WorkoutDetailsDialogProps {
  workout: Workout | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit?: (workout: Workout) => void
  onReschedule?: (workout: Workout, date: Date) => void
}

export function WorkoutDetailsDialog({
  workout,
  open,
  onOpenChange,
  onEdit,
  onReschedule
}: WorkoutDetailsDialogProps) {
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null)

  if (!workout || !workout.blocks) return null

  const getWorkoutIcon = (type: string) => {
    switch (type) {
      case "swim": return <Waves className="h-5 w-5 text-blue-400" />
      case "bike": return <Bike className="h-5 w-5 text-green-400" />
      case "run": return <PlayCircle className="h-5 w-5 text-red-400" />
      default: return null
    }
  }

  const getTotalDuration = (blocks: Block[]) => {
    let total = 0
    blocks.forEach(block => {
      block.intervals.forEach(interval => {
        if (!interval.duration) return
        const [mins, secs] = interval.duration.split(':').map(Number)
        const duration = (mins * 60) + secs
        if (interval.repeats) {
          total += duration * interval.repeats.count
          const recoverySeconds = typeof interval.repeats.recovery.duration === 'number' 
            ? interval.repeats.recovery.duration 
            : parseInt(interval.repeats.recovery.duration)
          total += recoverySeconds * (interval.repeats.count - 1)
        } else {
          total += duration
        }
      })
    })
    const minutes = Math.floor(total / 60)
    const seconds = total % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const getBlockSummary = (block: Block) => {
    const summary: string[] = []
    block.intervals.forEach(interval => {
      if (interval.repeats) {
        summary.push(`${interval.repeats.count}× ${interval.duration}@${interval.intensity.value.toUpperCase()}`)
        if (interval.repeats.recovery.duration) {
          summary.push(`(${interval.repeats.recovery.duration}s rest)`)
        }
      } else {
        summary.push(`${interval.duration}@${interval.intensity.value.toUpperCase()}`)
      }
    })
    return summary.join(', ')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-[95vw] w-full overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            {getWorkoutIcon(workout.type)}
            <span>{workout.title}</span>
          </DialogTitle>
        </DialogHeader>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <Card className="p-3 sm:p-4">
            <div className="flex items-center gap-1 sm:gap-2 text-zinc-400 mb-1">
              <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">Duration</span>
            </div>
            <div className="text-sm sm:text-lg font-medium">{getTotalDuration(workout.blocks)}</div>
          </Card>
          <Card className="p-3 sm:p-4">
            <div className="flex items-center gap-1 sm:gap-2 text-zinc-400 mb-1">
              <Target className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">Focus</span>
            </div>
            <div className="text-sm sm:text-lg font-medium capitalize">{workout.focus || "General"}</div>
          </Card>
          <Card className="p-3 sm:p-4">
            <div className="flex items-center gap-1 sm:gap-2 text-zinc-400 mb-1">
              <Zap className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">Intensity</span>
            </div>
            <div className="text-sm sm:text-lg font-medium">{workout.intensity || "Mixed"}</div>
          </Card>
        </div>

        {/* Zone Graph */}
        <div className="mt-4 sm:mt-6">
          <Card className="p-4 sm:p-6">
            <div className="h-32 sm:h-48 relative flex">
              {/* Zone Labels */}
              <div className="w-8 sm:w-12 flex flex-col justify-between text-xs text-zinc-400 py-2">
                {['Z6', 'Z5', 'Z4', 'Z3', 'Z2', 'Z1'].map((zone) => (
                  <span key={zone}>{zone}</span>
                ))}
              </div>

              {/* Graph Area */}
              <div className="flex-1 relative">
                {/* Grid Lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="border-t border-zinc-800" />
                  ))}
                </div>

                {/* Intervals */}
                <div className="absolute inset-0 flex items-end">
                  {getAllIntervals(workout.blocks).map((item, index) => (
                    <div
                      key={index}
                      style={{ width: item.width }}
                      className="group h-full flex items-end"
                    >
                      <div
                        className={cn(
                          "w-full transition-colors",
                          getIntensityColor(item.interval.intensity.value),
                          getZoneHeight(item.interval.intensity.value),
                          "hover:brightness-110"
                        )}
                      >
                        {/* Tooltip */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-zinc-800 text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                          <div className="font-medium">
                            {item.interval.duration}
                            {item.interval.distance && ` - ${item.interval.distance}m`}
                          </div>
                          <div className="text-zinc-400">
                            Zone {item.interval.intensity.value.toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Workout Structure */}
        <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4">
          {workout.blocks.map((block, index) => (
            <Card 
              key={block.id} 
              className={cn(
                "p-3 sm:p-4 transition-colors cursor-pointer hover:bg-zinc-800/50",
                selectedBlock === block.id && "bg-zinc-800/50"
              )}
              onClick={() => setSelectedBlock(selectedBlock === block.id ? null : block.id)}
            >
              <div className="flex items-center justify-between mb-1 sm:mb-2">
                <h3 className="text-base sm:text-lg font-medium capitalize">{block.type}</h3>
                <span className="text-xs sm:text-sm text-zinc-400">
                  {index + 1}/{workout.blocks.length}
                </span>
              </div>
              
              <p className="text-xs sm:text-sm text-zinc-300">{getBlockSummary(block)}</p>

              {selectedBlock === block.id && (
                <div className="mt-4 space-y-2">
                  {block.intervals.map((interval, i) => (
                    <div 
                      key={i}
                      className={cn(
                        "p-3 rounded-lg",
                        getIntensityBgColor(interval.intensity.value)
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          {interval.repeats ? (
                            <span className="font-medium">
                              {interval.repeats.count}× {interval.duration}
                            </span>
                          ) : (
                            <span className="font-medium">{interval.duration}</span>
                          )}
                          <span className="ml-2 text-sm">
                            @{interval.intensity.value.toUpperCase()}
                          </span>
                        </div>
                        {interval.distance && (
                          <div className="text-sm">{interval.distance}m</div>
                        )}
                      </div>
                      {interval.repeats?.recovery && (
                        <div className="text-sm mt-1 text-zinc-300">
                          Recovery: {interval.repeats.recovery.duration}s 
                          @{interval.repeats.recovery.intensity.value.toUpperCase()}
                        </div>
                      )}
                      {interval.notes && (
                        <div className="text-sm mt-1 text-zinc-300">
                          Note: {interval.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

const getIntensityBgColor = (intensity: string) => {
  switch (intensity.toLowerCase()) {
    case 'z1': return 'bg-teal-400/10'
    case 'z2': return 'bg-cyan-400/10'
    case 'z3': return 'bg-blue-500/10'
    case 'z4': return 'bg-purple-500/10'
    case 'z5': return 'bg-pink-500/10'
    case 'z6': return 'bg-red-500/10'
    default: return 'bg-zinc-500/10'
  }
}

const getAllIntervals = (blocks: Block[]) => {
  const intervals: { interval: Interval; width: string }[] = []
  let totalSeconds = 0

  // Helper function to estimate duration from distance and intensity
  const getDurationFromDistance = (distance: number, intensity: string): number => {
    // Get pace per 100m based on intensity zone
    const pacePerHundred = getPaceForZone(intensity)
    // Calculate duration in seconds (pace is in minutes, convert to seconds)
    return (distance / 100) * pacePerHundred * 60
  }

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

  // First pass: calculate total duration in seconds
  blocks.forEach(block => {
    const blockRepeats = block.repeats?.count || 1

    for (let blockRepeat = 0; blockRepeat < blockRepeats; blockRepeat++) {
      block.intervals.forEach(interval => {
        let durationInSeconds = 0;
        
        // Handle distance-based intervals (swim)
        if ('unit' in interval && interval.unit === 'distance' && interval.distance) {
          durationInSeconds = getDurationFromDistance(interval.distance, interval.intensity.value);
        } 
        // Handle time-based intervals
        else if (interval.duration) {
          // Convert MM:SS to seconds
          const [mins, secs] = interval.duration.split(':').map(Number)
          durationInSeconds = (mins * 60) + secs
        } else {
          return; // Skip intervals with no duration or distance
        }

        if (interval.repeats) {
          // For each repeat
          for (let i = 0; i < interval.repeats.count; i++) {
            // Add main interval duration
            totalSeconds += durationInSeconds
            
            // Add recovery duration (except after last repeat)
            if (i < interval.repeats.count - 1) {
              const recoverySeconds = typeof interval.repeats.recovery.duration === 'number' 
                ? interval.repeats.recovery.duration 
                : parseInt(interval.repeats.recovery.duration)
              totalSeconds += recoverySeconds
            }
          }
        } else {
          totalSeconds += durationInSeconds
        }
      })
    }
  })

  // Second pass: create intervals with correct widths
  blocks.forEach(block => {
    const blockRepeats = block.repeats?.count || 1

    for (let blockRepeat = 0; blockRepeat < blockRepeats; blockRepeat++) {
      block.intervals.forEach(interval => {
        let durationInSeconds = 0;
        let formattedDuration = interval.duration || '';
        
        // Handle distance-based intervals (swim)
        if ('unit' in interval && interval.unit === 'distance' && interval.distance) {
          durationInSeconds = getDurationFromDistance(interval.distance, interval.intensity.value);
          // Format duration as MM:SS for display
          const mins = Math.floor(durationInSeconds / 60);
          const secs = Math.floor(durationInSeconds % 60);
          formattedDuration = `${mins}:${secs.toString().padStart(2, '0')}`;
        } 
        // Handle time-based intervals
        else if (interval.duration) {
          const [mins, secs] = interval.duration.split(':').map(Number)
          durationInSeconds = (mins * 60) + secs
          formattedDuration = interval.duration;
        } else {
          return; // Skip intervals with no duration or distance
        }

        if (interval.repeats) {
          // For each repeat
          for (let i = 0; i < interval.repeats.count; i++) {
            // Main interval
            intervals.push({
              interval: {
                ...interval,
                duration: formattedDuration,
                intensity: interval.intensity
              },
              width: `${(durationInSeconds / totalSeconds) * 100}%`
            })

            // Add recovery interval (except after last repeat)
            if (i < interval.repeats.count - 1) {
              const recoverySeconds = typeof interval.repeats.recovery.duration === 'number' 
                ? interval.repeats.recovery.duration 
                : parseInt(interval.repeats.recovery.duration)
              intervals.push({
                interval: {
                  duration: `${Math.floor(recoverySeconds / 60)}:${(recoverySeconds % 60).toString().padStart(2, '0')}`,
                  intensity: interval.repeats.recovery.intensity
                },
                width: `${(recoverySeconds / totalSeconds) * 100}%`
              })
            }
          }
        } else {
          // Single interval
          intervals.push({
            interval: {
              ...interval,
              duration: formattedDuration,
              intensity: interval.intensity
            },
            width: `${(durationInSeconds / totalSeconds) * 100}%`
          })
        }
      })
    }
  })

  return intervals
}

const getZoneHeight = (zone: string) => {
  switch (zone.toLowerCase()) {
    case 'z1': return 'h-[16.66%]'
    case 'z2': return 'h-[33.33%]'
    case 'z3': return 'h-[50%]'
    case 'z4': return 'h-[66.66%]'
    case 'z5': return 'h-[83.33%]'
    case 'z6': return 'h-full'
    case 'recovery': return 'h-[16.66%]'
    default: return 'h-[16.66%]'
  }
}

const getIntensityColor = (zone: string) => {
  switch (zone.toLowerCase()) {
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
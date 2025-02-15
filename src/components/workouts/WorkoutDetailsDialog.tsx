"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Bike, Waves, PlayCircle, Pencil, CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"
import { Workout, Block, Interval } from "@/lib/types"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip"
import { Button } from "../ui/button"
import { Calendar } from "../ui/calendar"
import { useState, useEffect } from "react"
import { format } from "date-fns"
import { getWorkoutsByDate } from "@/lib/db"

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
  const [showReschedule, setShowReschedule] = useState(false)
  const [newDate, setNewDate] = useState<Date>()
  const [scheduledWorkouts, setScheduledWorkouts] = useState<Workout[]>([])

  const loadScheduledWorkouts = async (date: Date) => {
    const workouts = await getWorkoutsByDate(format(date, 'yyyy-MM-dd'))
    setScheduledWorkouts(workouts || [])
  }

  useEffect(() => {
    if (newDate) {
      loadScheduledWorkouts(newDate)
    }
  }, [newDate])

  if (!workout || !workout.blocks) return null

  const getWorkoutIcon = (type: string) => {
    switch (type) {
      case "swim":
        return <Waves className="h-5 w-5 text-blue-400" />
      case "bike":
        return <Bike className="h-5 w-5 text-green-400" />
      case "run":
        return <PlayCircle className="h-5 w-5 text-red-400" />
      default:
        return null
    }
  }

  const formatDuration = (duration: string) => {
    if (!duration) return null
    const [hours, minutes] = duration.split(':').map(Number)
    if (hours > 0) {
      return `${hours}h${minutes > 0 ? ` ${minutes}min` : ''}`
    }
    return `${minutes}min`
  }

  const getTotalDuration = (blocks: Block[]) => {
    if (!blocks?.length) return '0:00'
    
    let totalMinutes = 0
    blocks.forEach(block => {
      if (!block?.intervals) return
      
      block.intervals.forEach(interval => {
        if (!interval?.duration) return
        
        const [hours, minutes] = interval.duration.split(':').map(Number)
        totalMinutes += (hours * 60) + minutes
        
        if (interval.repeats) {
          const recoveryTime = interval.repeats.recovery.duration.split(':').map(Number)
          const recoveryMinutes = (recoveryTime[0] * 60) + recoveryTime[1]
          totalMinutes += (recoveryMinutes * (interval.repeats.count - 1))
        }
      })
    })
    
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return `${hours > 0 ? `${hours}:` : ''}${minutes.toString().padStart(2, '0')}`
  }

  const getIntensityColor = (zone: string) => {
    switch (zone.toLowerCase()) {
      case 'z1':
        return 'bg-teal-400'
      case 'z2':
        return 'bg-cyan-400'
      case 'z3':
        return 'bg-blue-500'
      case 'z4':
        return 'bg-purple-500'
      case 'z5':
        return 'bg-pink-500'
      case 'z6':
        return 'bg-red-500'
      case 'recovery':
        return 'bg-teal-400/50'
      default:
        return 'bg-zinc-500'
    }
  }

  const getIntervalHeight = (zone: string) => {
    switch (zone.toLowerCase()) {
      case 'z1':
        return 'h-16'
      case 'z2':
        return 'h-24'
      case 'z3':
        return 'h-32'
      case 'z4':
        return 'h-40'
      case 'z5':
        return 'h-48'
      case 'z6':
        return 'h-56'
      case 'recovery':
        return 'h-16'
      default:
        return 'h-16'
    }
  }

  const getTotalWorkoutMinutes = (blocks: Block[]) => {
    let total = 0
    blocks.forEach(block => {
      block.intervals.forEach(interval => {
        const [hours, minutes] = interval.duration.split(':').map(Number)
        const intervalMinutes = (hours * 60) + minutes
        
        if (interval.repeats) {
          const recoveryTime = interval.repeats.recovery.duration.split(':').map(Number)
          const recoveryMinutes = (recoveryTime[0] * 60) + recoveryTime[1]
          total += (intervalMinutes * interval.repeats.count) + 
                  (recoveryMinutes * (interval.repeats.count - 1))
        } else {
          total += intervalMinutes
        }
      })
    })
    return total
  }

  const getIntervalWidth = (duration: string, totalMinutes: number) => {
    const [hours, minutes] = duration.split(':').map(Number)
    const intervalMinutes = (hours * 60) + minutes
    return `${(intervalMinutes / totalMinutes) * 100}%`
  }

  const getWorkoutSummary = (blocks: Block[]) => {
    return blocks.map(block => {
      const summary = block.intervals.map(interval => {
        let intervalSummary = ''
        if (interval.repeats) {
          intervalSummary = `${interval.repeats.count}x ${formatDuration(interval.duration)}@${interval.intensity.value} (${formatDuration(interval.repeats.recovery.duration)} rest)`
        } else {
          intervalSummary = `${formatDuration(interval.duration)}@${interval.intensity.value}`
        }
        return intervalSummary
      }).join(', ')
      return `${block.type === 'warmup' ? 'Warm-up' : block.type === 'cooldown' ? 'Cool-down' : 'Main Set'}: ${summary}`
    }).join(', ')
  }

  const getAllIntervals = (blocks: Block[]) => {
    const intervals: { interval: Interval; blockType: string }[] = []
    blocks.forEach(block => {
      block.intervals.forEach(interval => {
        intervals.push({ interval, blockType: block.type })
        if (interval.repeats) {
          // Add recovery intervals
          for (let i = 0; i < interval.repeats.count - 1; i++) {
            intervals.push({
              interval: {
                ...interval.repeats.recovery,
                id: `${interval.id}-recovery-${i}`
              },
              blockType: 'recovery'
            })
            intervals.push({ interval, blockType: block.type })
          }
        }
      })
    })
    return intervals
  }

  const handleReschedule = () => {
    if (workout && newDate && onReschedule) {
      onReschedule(workout, newDate)
      setShowReschedule(false)
      onOpenChange(false)
    }
  }

  const formatTotalDuration = (blocks: Block[]) => {
    let totalMinutes = 0
    blocks.forEach(block => {
      block.intervals.forEach(interval => {
        const [hours, minutes] = interval.duration.split(':').map(Number)
        const intervalMinutes = (hours * 60) + minutes
        
        if (interval.repeats) {
          const recoveryTime = interval.repeats.recovery.duration.split(':').map(Number)
          const recoveryMinutes = (recoveryTime[0] * 60) + recoveryTime[1]
          totalMinutes += (intervalMinutes * interval.repeats.count) + 
                  (recoveryMinutes * (interval.repeats.count - 1))
        } else {
          totalMinutes += intervalMinutes
        }
      })
    })
    
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    
    if (hours === 0) {
      return `${minutes}min`
    }
    return `${hours}h${minutes > 0 ? ` ${minutes}min` : ''}`
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getWorkoutIcon(workout.type)}
              <DialogTitle className="text-xl">{workout.title}</DialogTitle>
            </div>
            <div className="flex items-center gap-2">
              {onReschedule && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowReschedule(true)}
                >
                  <CalendarDays className="h-4 w-4" />
                </Button>
              )}
              {onEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    onEdit(workout)
                    onOpenChange(false)
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
          <div className="text-sm text-zinc-400">
            Total Duration: {formatTotalDuration(workout.blocks)}
          </div>
          <div className="text-sm text-zinc-300 mt-2">
            {getWorkoutSummary(workout.blocks)}
          </div>
        </DialogHeader>

        {showReschedule ? (
          <div className="space-y-6">
            <div className="grid grid-cols-[400px_1fr] gap-6">
              <div className="space-y-4">
                <div className="font-medium text-zinc-200">Select New Date</div>
                <Calendar
                  selected={newDate}
                  onSelect={(date) => date && setNewDate(date)}
                  mode="single"
                  disabled={{ before: new Date() }}
                  className="rounded-md border border-zinc-800 bg-zinc-950"
                />
              </div>

              <div className="space-y-4">
                {scheduledWorkouts.length > 0 && newDate && (
                  <>
                    <div className="font-medium text-zinc-200">
                      Scheduled workouts for {format(newDate, 'MMM d, yyyy')}
                    </div>
                    <div className="space-y-2">
                      {scheduledWorkouts.map((w) => (
                        <div
                          key={w.id}
                          className={cn(
                            "p-2 rounded-lg text-sm",
                            w.type === 'swim' ? 'bg-blue-500/20 text-blue-400' :
                            w.type === 'bike' ? 'bg-green-500/20 text-green-400' :
                            'bg-red-500/20 text-red-400'
                          )}
                        >
                          {w.title}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowReschedule(false)}>
                Cancel
              </Button>
              <Button onClick={handleReschedule} disabled={!newDate}>
                Reschedule
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <div className="relative h-64 bg-zinc-900/50 rounded-lg p-4">
              <div className="absolute bottom-4 left-0 right-0 h-[1px] bg-zinc-700" />
              <div className="relative h-full flex items-end gap-[2px]">
                {getAllIntervals(workout.blocks).map((item, index) => {
                  const totalMinutes = getTotalWorkoutMinutes(workout.blocks)
                  const width = getIntervalWidth(item.interval.duration, totalMinutes)
                  
                  return (
                    <TooltipProvider key={index}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div 
                            style={{ width: `calc(${width} - 2px)` }}
                            className={cn(
                              "rounded-t transition-all",
                              item.blockType === 'recovery'
                                ? getIntensityColor('recovery')
                                : getIntensityColor(item.interval.intensity.value),
                              item.blockType === 'recovery'
                                ? getIntervalHeight('recovery')
                                : getIntervalHeight(item.interval.intensity.value)
                            )}
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-sm space-y-1">
                            <div>{item.blockType.charAt(0).toUpperCase() + item.blockType.slice(1)}</div>
                            <div>Duration: {formatDuration(item.interval.duration)}</div>
                            <div>Zone: {item.interval.intensity.value.toUpperCase()}</div>
                            {item.interval.intensity.type === 'pace' && (
                              <div>Target Pace: {item.interval.intensity.value}</div>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
} 
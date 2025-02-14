"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { useEffect, useState } from "react"
import { getThresholds } from "@/lib/db"

interface WorkoutDetailsDialogProps {
  workout: Workout | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function WorkoutDetailsDialog({ workout, open, onOpenChange }: WorkoutDetailsDialogProps) {
  const [thresholds, setThresholds] = useState<any>(null)

  useEffect(() => {
    if (open) {
      loadThresholds()
    }
  }, [open])

  const loadThresholds = async () => {
    const data = await getThresholds()
    setThresholds(data)
  }

  if (!workout) return null

  const getZoneColor = (type: string, intensity: number) => {
    const colors = {
      swim: ['#60A5FA', '#3B82F6', '#2563EB', '#1D4ED8', '#1E40AF'],
      bike: ['#34D399', '#10B981', '#059669', '#047857', '#065F46'],
      run: ['#F87171', '#EF4444', '#DC2626', '#B91C1C', '#991B1B']
    }
    const sportColors = colors[workout.type as keyof typeof colors]
    return sportColors[Math.min(Math.floor(intensity / 20), 4)]
  }

  const calculateZoneFromMetrics = (metrics: any) => {
    if (!thresholds) return 0
    
    const sportThresholds = thresholds[workout.type]
    if (!sportThresholds) return 0

    if (metrics.power && workout.type === 'bike') {
      const ftp = sportThresholds.ftp
      const power = parseInt(metrics.power)
      return (power / ftp) * 100
    }

    if (metrics.pace && (workout.type === 'run' || workout.type === 'swim')) {
      // Convert pace to seconds for comparison
      const [mins, secs] = metrics.pace.split(':').map(Number)
      const paceInSeconds = mins * 60 + secs
      
      const threshold = workout.type === 'run' 
        ? sportThresholds.threshold_pace 
        : sportThresholds.css
      
      // Lower pace number is faster, so we invert the percentage
      return (threshold / paceInSeconds) * 100
    }

    return 0
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>{workout.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center space-x-2">
            <div className={cn(
              "px-2 py-1 rounded text-xs font-medium",
              workout.type === 'swim' ? 'bg-blue-500/20 text-blue-400' :
              workout.type === 'bike' ? 'bg-green-500/20 text-green-400' :
              'bg-red-500/20 text-red-400'
            )}>
              {workout.type.toUpperCase()}
            </div>
            <div className="text-sm text-zinc-400">{workout.duration}</div>
            {workout.date && (
              <div className="text-sm text-zinc-400">
                {format(new Date(workout.date), 'MMM d, yyyy')}
              </div>
            )}
          </div>

          {workout.description && (
            <div className="text-sm text-zinc-400">
              {workout.description}
            </div>
          )}

          {workout.intervals && (
            <div className="space-y-4">
              <div className="text-sm font-medium text-zinc-300">Workout Structure</div>
              <div className="relative h-40 w-full">
                {workout.intervals.map((interval, index) => {
                  const intensity = calculateZoneFromMetrics(interval.metrics)
                  const width = (1 / workout.intervals.length) * 100
                  const repeats = interval.repeats || 1
                  
                  return Array.from({ length: repeats }).map((_, repIndex) => (
                    <div
                      key={`${index}-${repIndex}`}
                      className="absolute bottom-0 border-r border-zinc-800 transition-all hover:opacity-90"
                      style={{
                        left: `${(index + (repIndex / repeats)) * width}%`,
                        width: `${width / repeats}%`,
                        height: `${intensity}%`,
                        backgroundColor: getZoneColor(workout.type, intensity),
                      }}
                    >
                      <div className="absolute bottom-full mb-1 text-xs text-zinc-400 transform -rotate-90 origin-bottom-left">
                        {interval.type}
                      </div>
                    </div>
                  ))
                })}
              </div>

              <div className="grid grid-cols-5 gap-2 mt-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="text-center">
                    <div 
                      className="h-2 rounded"
                      style={{ backgroundColor: getZoneColor(workout.type, (i + 1) * 20) }}
                    />
                    <div className="text-xs text-zinc-400 mt-1">Zone {i + 1}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
} 
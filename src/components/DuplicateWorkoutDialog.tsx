"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"
import { Input } from "./ui/input"
import { Button } from "./ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { saveWorkout } from "@/lib/db"
import { v4 as uuidv4 } from 'uuid'
import { toast } from "sonner"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip"

interface DuplicateWorkoutDialogProps {
  workout: Workout
  open: boolean
  onOpenChange: (open: boolean) => void
  onDuplicate: () => void
}

export function DuplicateWorkoutDialog({
  workout,
  open,
  onOpenChange,
  onDuplicate
}: DuplicateWorkoutDialogProps) {
  // Only initialize state when workout exists
  const [title, setTitle] = useState(() => 
    workout ? `${workout.title} (Copy)` : ''
  )
  const [intervals, setIntervals] = useState(() => 
    workout?.intervals || []
  )

  // Update state when workout changes
  useEffect(() => {
    if (workout) {
      setTitle(`${workout.title} (Copy)`)
      setIntervals(workout.intervals)
    }
  }, [workout])

  // Don't render if no workout
  if (!workout) {
    return null
  }

  const handleSave = async () => {
    try {
      const newWorkout = {
        ...workout,
        id: uuidv4(),
        title,
        intervals,
      }
      await saveWorkout(newWorkout)
      toast.success("Workout duplicated")
      onDuplicate()
      onOpenChange(false)
    } catch (error) {
      toast.error("Failed to duplicate workout")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>Duplicate Workout</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full"
              placeholder="Workout Title"
            />
          </div>

          <div className="space-y-4">
            <div className="relative h-48 bg-zinc-900 rounded-lg p-4">
              {/* Visual representation of intervals */}
              <div className="absolute inset-0 flex items-end p-4">
                {intervals.map((interval, index) => {
                  const intensity = getIntensityHeight(interval)
                  const color = getIntervalColor(interval.type)
                  
                  return (
                    <TooltipProvider key={interval.id}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div
                            className="flex-1 mx-0.5 rounded-t transition-all hover:opacity-80"
                            style={{
                              height: `${intensity}%`,
                              backgroundColor: color,
                            }}
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-sm">
                            <div className="font-medium">{interval.type}</div>
                            {Object.entries(interval.metrics)
                              .filter(([_, value]) => value)
                              .map(([key, value]) => (
                                <div key={key} className="text-zinc-400">
                                  {key}: {value}
                                </div>
                              ))}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )
                })}
              </div>
            </div>

            {/* Interval list */}
            <div className="space-y-2">
              {intervals.map((interval, index) => (
                <div
                  key={interval.id}
                  className="bg-zinc-800/50 rounded p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-zinc-200">
                      {interval.type.charAt(0).toUpperCase() + interval.type.slice(1)}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(interval.metrics).map(([key, value]) => (
                      <div key={key}>
                        <Input
                          value={value || ""}
                          onChange={(e) => {
                            const newIntervals = [...intervals]
                            newIntervals[index] = {
                              ...interval,
                              metrics: {
                                ...interval.metrics,
                                [key]: e.target.value,
                              },
                            }
                            setIntervals(newIntervals)
                          }}
                          placeholder={key}
                          className="w-full"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Workout
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Helper functions for the visual representation
function getIntensityHeight(interval: Interval): number {
  const type = interval.type
  switch (type) {
    case 'warmup':
      return 40
    case 'work':
      return 90
    case 'rest':
      return 30
    case 'cooldown':
      return 35
    default:
      return 50
  }
}

function getIntervalColor(type: string): string {
  switch (type) {
    case 'warmup':
      return '#60A5FA' // blue-400
    case 'work':
      return '#8B5CF6' // violet-500
    case 'rest':
      return '#10B981' // emerald-500
    case 'cooldown':
      return '#60A5FA' // blue-400
    default:
      return '#6B7280' // gray-500
  }
} 
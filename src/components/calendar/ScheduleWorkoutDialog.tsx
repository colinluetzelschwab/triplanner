"use client"

import { useState, useEffect } from "react"
import { Button } from "../ui/button"
import { Plus } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog"
import { format, addDays, startOfWeek } from "date-fns"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { getWorkouts, getWorkoutsByDate } from "@/lib/db"
import { Calendar } from "@/components/ui/calendar"
import { Workout } from "@/lib/types"
import { Waves, Bike, PlayCircle } from "lucide-react"
import { WorkoutIntensityGraph } from "@/components/workouts/WorkoutIntensityGraph"
import { WorkoutCard } from "@/components/workouts/WorkoutCard"
import { getTotalDuration } from "@/lib/utils"

interface ScheduleWorkoutDialogProps {
  onSchedule: (workout: Workout, date: Date) => void
}

export function ScheduleWorkoutDialog({ onSchedule }: ScheduleWorkoutDialogProps) {
  const [open, setOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>()
  const [selectedWorkout, setSelectedWorkout] = useState<string>()
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [scheduledWorkouts, setScheduledWorkouts] = useState<Workout[]>([])

  useEffect(() => {
    const loadWorkouts = async () => {
      const workouts = await getWorkouts()
      setWorkouts(workouts)
    }
    if (open) {
      loadWorkouts()
    }
  }, [open])

  useEffect(() => {
    const loadScheduledWorkouts = async () => {
      if (selectedDate) {
        const workouts = await getWorkoutsByDate(format(selectedDate, 'yyyy-MM-dd'))
        setScheduledWorkouts(workouts)
      }
    }
    loadScheduledWorkouts()
  }, [selectedDate])

  const handleSchedule = async (workout: Workout) => {
    if (!selectedDate) {
      toast.error("Please select a date first")
      return
    }
    
    onSchedule(workout, selectedDate)
    setOpen(false)
  }

  // First, organize workouts by sport type
  const workoutsByType = workouts.reduce((acc, workout) => {
    acc[workout.type] = acc[workout.type] || []
    acc[workout.type].push(workout)
    return acc
  }, {} as Record<string, Workout[]>)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Schedule Workout
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Schedule Workout</DialogTitle>
          {selectedDate && (
            <div className="text-sm text-zinc-400">
              Selected: {format(selectedDate, 'MMMM d, yyyy')}
            </div>
          )}
        </DialogHeader>

        <div className="grid grid-cols-[400px_1fr] gap-6">
          <div className="space-y-4">
            <div className="font-medium text-zinc-200">Select Date</div>
            <Calendar
              selected={selectedDate}
              onSelect={setSelectedDate}
              mode="single"
              disabled={{ before: new Date() }}
              className="rounded-md border border-zinc-800 bg-zinc-950"
              classNames={{
                head_cell: "text-zinc-400 font-normal",
                cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected])]:bg-zinc-800 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100",
                day_selected: "bg-white text-zinc-900 hover:bg-white hover:text-zinc-900 focus:bg-white focus:text-zinc-900",
                day_today: "bg-zinc-800 text-white",
                day_outside: "text-zinc-400 opacity-50",
                day_disabled: "text-zinc-400 opacity-50",
                day_hidden: "invisible",
              }}
            />

            {scheduledWorkouts.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm text-zinc-400">
                  Already scheduled for {format(selectedDate!, 'MMM d, yyyy')}:
                </div>
                <div className="space-y-2">
                  {scheduledWorkouts.map((workout) => (
                    <WorkoutCard
                      key={workout.id}
                      workout={workout}
                      compact
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="font-medium text-zinc-200 mb-3">Select Workout</div>
            <div className="grid grid-cols-3 gap-4">
              {/* Swim Workouts */}
              <div>
                <div className="text-sm text-blue-400 mb-2 flex items-center gap-2">
                  <Waves className="h-4 w-4" />
                  <span>Swim</span>
                </div>
                <div className="space-y-2">
                  {workoutsByType['swim']?.map((workout) => (
                    <WorkoutCard
                      key={workout.id}
                      workout={workout}
                      onClick={() => handleSchedule(workout)}
                    />
                  ))}
                </div>
              </div>

              {/* Bike Workouts */}
              <div>
                <div className="text-sm text-green-400 mb-2 flex items-center gap-2">
                  <Bike className="h-4 w-4" />
                  <span>Bike</span>
                </div>
                <div className="space-y-2">
                  {workoutsByType['bike']?.map((workout) => (
                    <WorkoutCard
                      key={workout.id}
                      workout={workout}
                      onClick={() => handleSchedule(workout)}
                    />
                  ))}
                </div>
              </div>

              {/* Run Workouts */}
              <div>
                <div className="text-sm text-red-400 mb-2 flex items-center gap-2">
                  <PlayCircle className="h-4 w-4" />
                  <span>Run</span>
                </div>
                <div className="space-y-2">
                  {workoutsByType['run']?.map((workout) => (
                    <WorkoutCard
                      key={workout.id}
                      workout={workout}
                      onClick={() => handleSchedule(workout)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-800 p-6 pt-4">
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => handleSchedule(workouts[0])}
              disabled={!selectedDate || !selectedWorkout}
            >
              Schedule
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const formatDuration = (duration: string) => {
  if (!duration) return '0min'
  const [hours, minutes] = duration.split(':').map(Number)
  if (hours > 0) {
    return `${hours}h${minutes > 0 ? ` ${minutes}min` : ''}`
  }
  return `${minutes}min`
} 
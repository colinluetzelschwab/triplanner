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

  const handleSchedule = async () => {
    if (!selectedDate || !selectedWorkout) return
    const workout = workouts.find(w => w.id === selectedWorkout)
    if (workout) {
      onSchedule(workout, selectedDate)
      setOpen(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-2" />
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
                {scheduledWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className={cn(
                      "p-2 rounded-lg text-sm",
                      workout.type === 'swim' ? 'bg-blue-500/20 text-blue-400' :
                      workout.type === 'bike' ? 'bg-green-500/20 text-green-400' :
                      'bg-red-500/20 text-red-400'
                    )}
                  >
                    {workout.title}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="font-medium text-zinc-200 mb-3">Select Workout</div>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {workouts.map((workout) => (
                <div
                  key={workout.id}
                  onClick={() => setSelectedWorkout(workout.id)}
                  className={cn(
                    "p-4 rounded-lg cursor-pointer transition-colors",
                    "border",
                    workout.type === 'swim' ? 'hover:bg-blue-500/10 border-blue-500/20' :
                    workout.type === 'bike' ? 'hover:bg-green-500/10 border-green-500/20' :
                    'hover:bg-red-500/10 border-red-500/20',
                    selectedWorkout === workout.id && (
                      workout.type === 'swim' ? 'bg-blue-500/20' :
                      workout.type === 'bike' ? 'bg-green-500/20' :
                      'bg-red-500/20'
                    )
                  )}
                >
                  <div className="font-medium text-zinc-200">{workout.title}</div>
                  <div className="flex justify-between text-sm text-zinc-400">
                    <span className="capitalize">{workout.type}</span>
                    {workout.blocks && (
                      <span>{formatDuration(getTotalDuration(workout.blocks))}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-800 p-6 pt-4">
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSchedule}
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

// Helper function for duration formatting
const formatDuration = (duration: string) => {
  if (!duration) return null
  const [hours, minutes] = duration.split(':').map(Number)
  if (hours > 0) {
    return `${hours}h${minutes > 0 ? minutes : ''}`
  }
  return `${minutes}min`
}

// Helper function to get total duration
const getTotalDuration = (blocks: any[]): string => {
  // Implementation of getTotalDuration function
  return "00:00" // Placeholder return, actual implementation needed
} 
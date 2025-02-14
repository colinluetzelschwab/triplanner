"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog"
import { Button } from "./ui/button"
import { Calendar } from "./ui/calendar"
import { Plus } from "lucide-react"
import { getAllWorkouts, saveWorkout } from "@/lib/db"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { toast } from "sonner"
import { v4 as uuidv4 } from 'uuid'

interface ScheduleWorkoutDialogProps {
  onSchedule: () => void
}

export function ScheduleWorkoutDialog({ onSchedule }: ScheduleWorkoutDialogProps) {
  const [open, setOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>()
  const [selectedWorkout, setSelectedWorkout] = useState<string>()
  const [workouts, setWorkouts] = useState<any[]>([])

  const loadWorkouts = async () => {
    const allWorkouts = await getAllWorkouts()
    setWorkouts(allWorkouts)
  }

  const handleSchedule = async () => {
    if (!selectedDate || !selectedWorkout) {
      toast.error("Please select both a date and a workout")
      return
    }

    const workoutToSchedule = workouts.find(w => w.id === selectedWorkout)
    if (!workoutToSchedule) return

    try {
      const scheduledWorkout = {
        ...workoutToSchedule,
        id: uuidv4(),
        date: format(selectedDate, 'yyyy-MM-dd'),
        scheduled: true
      }
      await saveWorkout(scheduledWorkout)
      toast.success("Workout scheduled successfully!")
      setOpen(false)
      onSchedule()
    } catch (error) {
      console.error('Error scheduling workout:', error)
      toast.error("Failed to schedule workout")
    }
  }

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      setOpen(newOpen)
      if (newOpen) {
        loadWorkouts()
      } else {
        setSelectedDate(undefined)
        setSelectedWorkout(undefined)
      }
    }}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Schedule Workout
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Schedule Workout</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="rounded-md border border-zinc-800"
            disabled={{ before: new Date() }}
          />

          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {workouts.map((workout) => (
              <div
                key={workout.id}
                onClick={() => setSelectedWorkout(workout.id)}
                className={cn(
                  "p-4 rounded-lg cursor-pointer transition-colors",
                  "border border-zinc-800",
                  selectedWorkout === workout.id
                    ? "bg-zinc-800"
                    : "hover:bg-zinc-900"
                )}
              >
                <div>
                  <div className="font-medium text-zinc-200">{workout.title}</div>
                  <div className="text-sm text-zinc-400">{workout.type}</div>
                </div>
              </div>
            ))}
          </div>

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
"use client"

import { useState, useEffect } from "react"
import { WorkoutList } from "./WorkoutList"
import { WorkoutFormData } from "./WorkoutForm"
import { getWorkouts, saveWorkout, deleteWorkout } from "@/lib/db"
import { toast } from "sonner"
import { v4 as uuidv4 } from 'uuid'

interface Workout {
  id: string
  title: string
  type: 'swim' | 'bike' | 'run'
  date: string
  intervals: Array<{
    id: string
    type: string
    metrics: Record<string, string>
  }>
}

export default function Workouts() {
  const [workouts, setWorkouts] = useState<Workout[]>([])

  useEffect(() => {
    loadWorkouts()
  }, [])

  const loadWorkouts = async () => {
    const data = await getWorkouts()
    if (data) {
      setWorkouts(data)
    }
  }

  const handleCreate = async (data: WorkoutFormData) => {
    try {
      const newWorkout = {
        id: uuidv4(),
        ...data,
        date: data.date.toISOString()
      }
      await saveWorkout(newWorkout)
      await loadWorkouts()
      toast.success("Workout created successfully!")
    } catch (error) {
      console.error('Error creating workout:', error)
      toast.error("Failed to create workout")
    }
  }

  const handleDuplicate = async (workout: Workout) => {
    try {
      const duplicatedWorkout = {
        ...workout,
        id: uuidv4(),
        title: `${workout.title} (Copy)`,
      }
      await saveWorkout(duplicatedWorkout)
      await loadWorkouts()
      toast.success("Workout duplicated successfully!")
    } catch (error) {
      console.error('Error duplicating workout:', error)
      toast.error("Failed to duplicate workout")
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteWorkout(id)
      setWorkouts(prev => prev.filter(w => w.id !== id))
      toast.success("Workout deleted successfully!")
    } catch (error) {
      console.error('Error deleting workout:', error)
      toast.error("Failed to delete workout")
    }
  }

  return (
    <div className="space-y-8">
      <WorkoutList
        workouts={workouts}
        onCreate={handleCreate}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
      />
    </div>
  )
} 
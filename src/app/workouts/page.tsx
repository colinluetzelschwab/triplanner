"use client"

import { useState, useEffect } from "react"
import { WorkoutList } from "@/components/workouts/WorkoutList"
import { getWorkouts, saveWorkout, deleteWorkout } from "@/lib/db"
import { toast } from "sonner"
import { v4 as uuidv4 } from 'uuid'
import { Workout } from "@/lib/types"

export default function WorkoutsPage() {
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
    <div className="min-h-screen bg-zinc-950">
      <div className="pl-64">
        <main className="p-8 lg:p-10">
          <WorkoutList
            workouts={workouts}
            onCreate={loadWorkouts}
            onDelete={handleDelete}
          />
        </main>
      </div>
    </div>
  )
} 
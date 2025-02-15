"use client"

import { useState, useEffect } from "react"
import WorkoutList from "../../components/workouts/WorkoutList"
import { getWorkouts, saveWorkout, deleteWorkout } from "@/lib/db"
import { toast } from "sonner"
import { v4 as uuidv4 } from 'uuid'
import { Workout } from "@/lib/types"
import { WorkoutFormDialog } from "@/components/workouts/WorkoutFormDialog"
import { WorkoutDetailsDialog } from "@/components/workouts/WorkoutDetailsDialog"

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null)
  const [formDialog, setFormDialog] = useState<{
    mode: 'create' | 'edit' | 'duplicate'
    workout?: Workout | null
    open: boolean
  }>({
    mode: 'create',
    open: false
  })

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
    setFormDialog({
      mode: 'duplicate',
      workout: {
        ...workout,
        id: uuidv4(),
        title: `${workout.title} (Copy)`,
      },
      open: true
    })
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

  const handleWorkoutSaved = async () => {
    await loadWorkouts()
    setFormDialog(prev => ({ ...prev, open: false }))
  }

  return (
    <main className="p-8 lg:p-10">
      <WorkoutList
        workouts={workouts}
        onDelete={handleDelete}
        onEdit={(workout) => setFormDialog({ mode: 'edit', workout, open: true })}
        onDuplicate={handleDuplicate}
        onWorkoutClick={setSelectedWorkout}
        onCreate={() => setFormDialog({ mode: 'create', workout: null, open: true })}
      />

      <WorkoutFormDialog
        mode={formDialog.mode}
        workout={formDialog.workout}
        open={formDialog.open}
        onOpenChange={(open) => setFormDialog(prev => ({ ...prev, open }))}
        onSave={handleWorkoutSaved}
      />

      <WorkoutDetailsDialog
        workout={selectedWorkout}
        open={!!selectedWorkout}
        onOpenChange={(open) => !open && setSelectedWorkout(null)}
        onEdit={(workout) => setFormDialog({ mode: 'edit', workout, open: true })}
      />
    </main>
  )
} 
// src/app/workouts/page.tsx
"use client"

import { useState, useEffect } from "react"
import { Workout } from "@/lib/types"
import { WorkoutCard } from "@/components/workouts/WorkoutCard"
import { WorkoutFormDialog } from "@/components/workouts/WorkoutFormDialog"
import { WorkoutDetailsDialog } from "@/components/workouts/WorkoutDetailsDialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useWorkouts } from "@/hooks/useWorkouts"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { ErrorDisplay } from "@/components/ui/error-display"

export default function WorkoutsPage() {
  const { workouts, loading, error, saveWorkout, deleteWorkout } = useWorkouts()
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null)
  const [showWorkoutDetails, setShowWorkoutDetails] = useState(false)
  const [showWorkoutForm, setShowWorkoutForm] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit' | 'duplicate'>('create')

  const handleCreateWorkout = () => {
    setSelectedWorkout(null)
    setFormMode('create')
    setShowWorkoutForm(true)
  }

  const handleEditWorkout = (workout: Workout) => {
    setSelectedWorkout(workout)
    setFormMode('edit')
    setShowWorkoutForm(true)
  }

  const handleDuplicateWorkout = (workout: Workout) => {
    setSelectedWorkout(workout)
    setFormMode('duplicate')
    setShowWorkoutForm(true)
  }

  const handleViewWorkout = (workout: Workout) => {
    setSelectedWorkout(workout)
    setShowWorkoutDetails(true)
  }

  const handleDeleteWorkout = async (id: string) => {
    await deleteWorkout(id)
  }

  const handleSaveWorkout = async () => {
    // Refresh workouts after save
    setShowWorkoutForm(false)
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (error) {
    return <ErrorDisplay message={error.message} />
  }

  return (
    <div className="container py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Workouts</h1>
        <Button onClick={handleCreateWorkout}>
          <Plus className="h-4 w-4 mr-2" />
          Create Workout
        </Button>
      </div>

      {workouts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-500 mb-4">No workouts found</p>
          <Button onClick={handleCreateWorkout}>
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Workout
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workouts.map(workout => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onClick={handleViewWorkout}
              onEdit={handleEditWorkout}
              onDuplicate={handleDuplicateWorkout}
              onDelete={handleDeleteWorkout}
            />
          ))}
        </div>
      )}

      <WorkoutFormDialog
        mode={formMode}
        workout={selectedWorkout}
        open={showWorkoutForm}
        onOpenChange={setShowWorkoutForm}
        onSave={handleSaveWorkout}
      />

      <WorkoutDetailsDialog
        workout={selectedWorkout}
        open={showWorkoutDetails}
        onOpenChange={setShowWorkoutDetails}
        onEdit={handleEditWorkout}
      />
    </div>
  )
}
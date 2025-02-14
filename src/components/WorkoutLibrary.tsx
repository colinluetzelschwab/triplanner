"use client"

import { useState, useEffect } from "react"
import { Button } from "./ui/button"
import { getAllWorkouts, deleteWorkout } from "@/lib/db"
import { Copy, Pencil, Trash2, Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { DuplicateWorkoutDialog } from "./DuplicateWorkoutDialog"
import { WorkoutDetailsDialog } from "./WorkoutDetailsDialog"
import { CreateWorkoutDialog } from "./CreateWorkoutDialog"

export default function WorkoutLibrary() {
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [duplicateWorkout, setDuplicateWorkout] = useState<Workout | null>(null)
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const router = useRouter()

  useEffect(() => {
    loadWorkouts()
  }, [])

  const loadWorkouts = async () => {
    const allWorkouts = await getAllWorkouts()
    setWorkouts(allWorkouts)
  }

  const handleDuplicate = async (workout: Workout) => {
    setDuplicateWorkout(workout)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteWorkout(id)
      await loadWorkouts()
      toast.success("Workout deleted")
    } catch (error) {
      toast.error("Failed to delete workout")
    }
  }

  return (
    <>
      <div className="flex justify-end mb-6">
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Workout
        </Button>
      </div>

      <div className="grid gap-4">
        {workouts.map((workout) => (
          <div
            key={workout.id}
            className="bg-zinc-900/50 rounded-lg p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div 
                className="cursor-pointer flex-grow"
                onClick={() => setSelectedWorkout(workout)}
              >
                <h3 className="text-lg font-medium text-white">{workout.title}</h3>
                <div className="text-sm text-zinc-400">{workout.type}</div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.push(`/create?edit=${workout.id}`)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDuplicate(workout)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(workout.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {duplicateWorkout && (
        <DuplicateWorkoutDialog
          workout={duplicateWorkout}
          open={!!duplicateWorkout}
          onOpenChange={(open) => {
            if (!open) setDuplicateWorkout(null)
          }}
          onDuplicate={loadWorkouts}
        />
      )}

      <CreateWorkoutDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onCreated={loadWorkouts}
      />

      <WorkoutDetailsDialog
        workout={selectedWorkout}
        open={!!selectedWorkout}
        onOpenChange={(open) => {
          if (!open) setSelectedWorkout(null)
        }}
      />
    </>
  )
} 
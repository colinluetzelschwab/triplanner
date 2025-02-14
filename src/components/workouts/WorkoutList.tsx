"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { Plus, Pencil, Copy, Trash2 } from "lucide-react"
import { WorkoutDialog } from "./WorkoutDialog"
import { WorkoutFormData } from "./WorkoutForm"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Sport } from "@/lib/types"

interface Workout {
  id: string
  title: string
  type: Sport
  date: string
  intervals: Array<{
    id: string
    type: string
    metrics: Record<string, string>
  }>
}

interface WorkoutListProps {
  workouts: Workout[]
  onDelete: (id: string) => void
  onDuplicate: (workout: Workout) => void
  onCreate: (data: WorkoutFormData) => void
}

export function WorkoutList({
  workouts,
  onDelete,
  onDuplicate,
  onCreate
}: WorkoutListProps) {
  const router = useRouter()
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [duplicateWorkout, setDuplicateWorkout] = useState<Workout | null>(null)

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
              <div className="cursor-pointer flex-grow">
                <h3 className="text-lg font-medium text-white">{workout.title}</h3>
                <div className={cn(
                  "inline-block px-2 py-1 rounded text-xs font-medium",
                  workout.type === 'swim' ? 'bg-blue-500/20 text-blue-400' :
                  workout.type === 'bike' ? 'bg-green-500/20 text-green-400' :
                  'bg-red-500/20 text-red-400'
                )}>
                  {workout.type.toUpperCase()}
                </div>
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
                  onClick={() => setDuplicateWorkout(workout)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(workout.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <WorkoutDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        title="Create Workout"
        onSubmit={onCreate}
        submitLabel="Create"
      />

      {duplicateWorkout && (
        <WorkoutDialog
          open={!!duplicateWorkout}
          onOpenChange={(open) => !open && setDuplicateWorkout(null)}
          title="Duplicate Workout"
          initialData={{
            ...duplicateWorkout,
            title: `${duplicateWorkout.title} (Copy)`,
            date: new Date(duplicateWorkout.date)
          }}
          onSubmit={(data) => {
            onDuplicate({
              ...duplicateWorkout,
              ...data
            })
            setDuplicateWorkout(null)
          }}
          submitLabel="Duplicate"
        />
      )}
    </>
  )
} 
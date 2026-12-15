"use client"

import { useState } from "react"
import { Pencil, Plus } from "lucide-react"
import { Page } from "@/components/shell/Page"
import { Button } from "@/components/ui/button"
import { SportFilter, SportFilterValue } from "@/components/SportFilter"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { WorkoutCard } from "@/components/workouts/WorkoutCard"
import { WorkoutDetailsDialog } from "@/components/workouts/WorkoutDetailsDialog"
import { WorkoutFormDialog } from "@/components/workouts/WorkoutFormDialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useWorkouts } from "@/hooks/useWorkouts"
import { Workout } from "@/lib/types"

export default function WorkoutsPage() {
  const { library, loading, deleteWorkout } = useWorkouts()
  const [filter, setFilter] = useState<SportFilterValue>("all")
  const [viewing, setViewing] = useState<Workout | null>(null)
  const [editing, setEditing] = useState<{ mode: "create" | "edit" | "duplicate"; workout: Workout | null } | null>(null)
  const [deleting, setDeleting] = useState<Workout | null>(null)

  const shown = filter === "all" ? library : library.filter((w) => w.type === filter)

  return (
    <Page
      title="Workouts"
      description="Your library. Add a workout to a day from the planner."
      actions={
        <Button onClick={() => setEditing({ mode: "create", workout: null })} className="gap-1.5">
          <Plus className="h-4 w-4" /> New workout
        </Button>
      }
    >
      <SportFilter value={filter} onChange={setFilter} counts={countBySport(library)} />

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-800 px-6 py-12 text-center text-sm text-zinc-400">
          No workouts here yet.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onOpen={setViewing}
              onEdit={(w) => setEditing({ mode: "edit", workout: w })}
              onDuplicate={(w) => setEditing({ mode: "duplicate", workout: w })}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <WorkoutDetailsDialog
        workout={viewing}
        open={!!viewing}
        onOpenChange={(open) => !open && setViewing(null)}
        actions={
          <Button
            variant="outline"
            className="gap-1.5"
            onClick={() => {
              setEditing({ mode: "edit", workout: viewing })
              setViewing(null)
            }}
          >
            <Pencil className="h-4 w-4" /> Edit
          </Button>
        }
      />

      <WorkoutFormDialog
        mode={editing?.mode ?? "create"}
        workout={editing?.workout}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete “${deleting?.title}”?`}
        description="It leaves the library. Sessions already on the plan stay."
        confirmLabel="Delete"
        onConfirm={() => deleting && deleteWorkout(deleting.id)}
      />
    </Page>
  )
}

function countBySport(workouts: Workout[]) {
  return workouts.reduce<Record<string, number>>((acc, w) => ({ ...acc, [w.type]: (acc[w.type] ?? 0) + 1 }), {
    all: workouts.length,
  })
}

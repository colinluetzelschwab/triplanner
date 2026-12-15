"use client"

import { useMemo, useState } from "react"
import { addWeeks } from "date-fns"
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { v4 as uuidv4 } from "uuid"
import { Page } from "@/components/shell/Page"
import { Button } from "@/components/ui/button"
import { AddWorkoutDialog } from "@/components/planner/AddWorkoutDialog"
import { WeekBoard } from "@/components/planner/WeekBoard"
import { WeekTotals } from "@/components/planner/WeekTotals"
import { WorkoutDetailsDialog } from "@/components/workouts/WorkoutDetailsDialog"
import { WorkoutFormDialog } from "@/components/workouts/WorkoutFormDialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useWorkouts } from "@/hooks/useWorkouts"
import { useActivities } from "@/hooks/useActivities"
import { Workout } from "@/lib/types"
import { inWeek, weekLabel, weekStartOf, weekTotals } from "@/lib/week"

export default function PlannerPage() {
  const { library, scheduled, loading, saveWorkout, deleteWorkout } = useWorkouts()
  const { activities } = useActivities()
  const [weekStart, setWeekStart] = useState(() => weekStartOf(new Date()))
  const [addingTo, setAddingTo] = useState<string | null>(null)
  const [viewing, setViewing] = useState<Workout | null>(null)
  const [editing, setEditing] = useState<Workout | null>(null)

  const thisWeek = useMemo(() => scheduled.filter((w) => inWeek(w.date!, weekStart)), [scheduled, weekStart])
  const weekActivities = useMemo(
    () => activities.filter((a) => inWeek(a.date.slice(0, 10), weekStart)),
    [activities, weekStart],
  )
  const isCurrentWeek = weekStart.getTime() === weekStartOf(new Date()).getTime()

  const schedule = async (template: Workout, day: string) => {
    const copy: Workout = {
      ...structuredClone(template),
      id: uuidv4(),
      templateId: template.id,
      date: day,
    }
    if (await saveWorkout(copy)) toast.success(`${template.title} added`)
    setAddingTo(null)
  }

  const unschedule = async (workout: Workout) => {
    await deleteWorkout(workout.id)
    setViewing(null)
    toast(`${workout.title} removed from the plan`, {
      action: { label: "Undo", onClick: () => saveWorkout(workout) },
    })
  }

  return (
    <Page
      title="Planner"
      description={weekLabel(weekStart)}
      actions={
        <>
          {!isCurrentWeek && (
            <Button variant="ghost" size="sm" onClick={() => setWeekStart(weekStartOf(new Date()))}>
              This week
            </Button>
          )}
          <Button variant="outline" size="icon" aria-label="Previous week" onClick={() => setWeekStart((w) => addWeeks(w, -1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" aria-label="Next week" onClick={() => setWeekStart((w) => addWeeks(w, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </>
      }
    >
      <WeekTotals totals={weekTotals(thisWeek, weekActivities, weekStart)} />

      {loading ? (
        <Skeleton className="h-[480px] lg:h-[220px]" />
      ) : (
        <WeekBoard
          weekStart={weekStart}
          workouts={thisWeek}
          activities={weekActivities}
          onOpenWorkout={setViewing}
          onAdd={setAddingTo}
        />
      )}

      <AddWorkoutDialog day={addingTo} library={library} onOpenChange={(open) => !open && setAddingTo(null)} onPick={schedule} />

      <WorkoutDetailsDialog
        workout={viewing}
        open={!!viewing}
        onOpenChange={(open) => !open && setViewing(null)}
        actions={
          viewing && (
            <>
              <Button variant="ghost" className="mr-auto gap-1.5 text-zinc-400 hover:text-rose-400" onClick={() => unschedule(viewing)}>
                <Trash2 className="h-4 w-4" /> Remove from plan
              </Button>
              <Button
                variant="outline"
                className="gap-1.5"
                onClick={() => {
                  setEditing(viewing)
                  setViewing(null)
                }}
              >
                <Pencil className="h-4 w-4" /> Adjust
              </Button>
            </>
          )
        }
      />

      <WorkoutFormDialog mode="edit" workout={editing} open={!!editing} onOpenChange={(open) => !open && setEditing(null)} />
    </Page>
  )
}

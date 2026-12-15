"use client"

import { format, isToday } from "date-fns"
import { Check, Plus } from "lucide-react"
import { Activity, Workout } from "@/lib/types"
import { cn, formatDurationFromSeconds, getFormattedWorkoutDuration } from "@/lib/utils"
import { sportIcon } from "@/lib/sports"
import { isoDay, weekDays } from "@/lib/week"
import { WorkoutIntensityGraph } from "@/components/workouts/WorkoutIntensityGraph"

interface WeekBoardProps {
  weekStart: Date
  workouts: Workout[]
  activities?: Activity[]
  onOpenWorkout?: (workout: Workout) => void
  onAdd?: (day: string) => void
}

/** Seven columns on wide screens, one row per day on narrow ones. */
export function WeekBoard({ weekStart, workouts, activities = [], onOpenWorkout, onAdd }: WeekBoardProps) {
  return (
    <ol className="grid gap-px overflow-hidden rounded-lg border border-zinc-800 bg-zinc-800 lg:grid-cols-7">
      {weekDays(weekStart).map((date) => {
        const day = isoDay(date)
        const planned = workouts.filter((w) => w.date === day)
        const done = activities.filter((a) => a.date.slice(0, 10) === day)
        const today = isToday(date)

        return (
          <li
            key={day}
            className={cn(
              "flex gap-3 bg-zinc-950 p-3 lg:min-h-[220px] lg:flex-col",
              today && "bg-zinc-900/70",
            )}
          >
            <div className="w-12 shrink-0 lg:w-auto">
              <div className={cn("text-xs", today ? "text-zinc-100" : "text-zinc-500")}>{format(date, "EEE")}</div>
              <div className={cn("text-lg font-medium tabular-nums leading-tight", today ? "text-zinc-50" : "text-zinc-300")}>
                {format(date, "d")}
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {planned.map((w) => (
                <PlannedSession key={w.id} workout={w} onOpen={onOpenWorkout} />
              ))}
              {done.map((a) => (
                <DoneActivity key={a.id} activity={a} />
              ))}
              {planned.length === 0 && done.length === 0 && !onAdd && (
                <span className="py-1 text-xs text-zinc-600">Rest</span>
              )}
              {onAdd && (
                <button
                  type="button"
                  onClick={() => onAdd(day)}
                  className="flex h-8 items-center justify-center gap-1 rounded-md border border-dashed border-zinc-800 text-xs text-zinc-500 transition-colors hover:border-zinc-600 hover:text-zinc-200 lg:mt-auto"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function PlannedSession({ workout, onOpen }: { workout: Workout; onOpen?: (w: Workout) => void }) {
  const Icon = sportIcon(workout.type)
  return (
    <button
      type="button"
      onClick={() => onOpen?.(workout)}
      className="w-full rounded-md border border-zinc-800 bg-card p-2 text-left transition-colors hover:border-zinc-600"
    >
      <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
        <Icon className="h-3 w-3" />
        <span className="tabular-nums">{getFormattedWorkoutDuration(workout)}</span>
      </div>
      <div className="mt-0.5 line-clamp-2 text-sm leading-snug">{workout.title}</div>
      <WorkoutIntensityGraph blocks={workout.blocks} className="mt-2 h-1" />
    </button>
  )
}

function DoneActivity({ activity }: { activity: Activity }) {
  const Icon = sportIcon(activity.sport)
  return (
    <div className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-zinc-400" title={`Done: ${activity.title}`}>
      <Check className="h-3 w-3 shrink-0 text-emerald-400" />
      <Icon className="h-3 w-3 shrink-0" />
      <span className="truncate">{activity.title}</span>
      <span className="ml-auto shrink-0 tabular-nums">{formatDurationFromSeconds(activity.duration, 1)}</span>
    </div>
  )
}

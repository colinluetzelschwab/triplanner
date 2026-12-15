"use client"

import { Copy, Pencil, Trash2 } from "lucide-react"
import { Workout } from "@/lib/types"
import { cn, getFormattedWorkoutDuration, workoutDistance } from "@/lib/utils"
import { sportIcon, sportLabel } from "@/lib/sports"
import { Button } from "@/components/ui/button"
import { WorkoutIntensityGraph } from "./WorkoutIntensityGraph"

interface WorkoutCardProps {
  workout: Workout
  onOpen?: (workout: Workout) => void
  onEdit?: (workout: Workout) => void
  onDuplicate?: (workout: Workout) => void
  onDelete?: (workout: Workout) => void
}

export function WorkoutCard({ workout, onOpen, onEdit, onDuplicate, onDelete }: WorkoutCardProps) {
  const Icon = sportIcon(workout.type)
  const distance = workout.type === "swim" ? workoutDistance(workout.blocks) : 0
  const hasActions = onEdit || onDuplicate || onDelete

  return (
    <article className="group relative flex flex-col rounded-lg border border-zinc-800 bg-card transition-colors hover:border-zinc-700">
      <button
        type="button"
        onClick={() => onOpen?.(workout)}
        className="flex flex-1 flex-col gap-3 rounded-lg p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Icon className="h-3.5 w-3.5" />
          <span>{sportLabel(workout.type)}</span>
          <span className="ml-auto tabular-nums text-zinc-300">
            {distance > 0 && `${distance.toLocaleString("en")} m · `}
            {getFormattedWorkoutDuration(workout)}
          </span>
        </div>
        <div className={cn(hasActions && "pr-20 sm:pr-0")}>
          <h3 className="font-medium leading-snug">{workout.title}</h3>
          {workout.description && <p className="mt-1 text-sm text-zinc-400">{workout.description}</p>}
        </div>
        <WorkoutIntensityGraph blocks={workout.blocks} className="mt-auto" />
      </button>

      {hasActions && (
        <div className="absolute right-2 top-9 flex gap-0.5 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          {onEdit && <CardAction label="Edit" icon={Pencil} onClick={() => onEdit(workout)} />}
          {onDuplicate && <CardAction label="Duplicate" icon={Copy} onClick={() => onDuplicate(workout)} />}
          {onDelete && <CardAction label="Delete" icon={Trash2} onClick={() => onDelete(workout)} danger />}
        </div>
      )}
    </article>
  )
}

function CardAction({
  label,
  icon: Icon,
  onClick,
  danger,
}: {
  label: string
  icon: typeof Pencil
  onClick: () => void
  danger?: boolean
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn("h-8 w-8 text-zinc-500", danger ? "hover:text-rose-400" : "hover:text-zinc-100")}
    >
      <Icon className="h-4 w-4" />
    </Button>
  )
}

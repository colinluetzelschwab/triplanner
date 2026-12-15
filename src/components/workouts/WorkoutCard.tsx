"use client"

import { Clock, Pencil, Copy, Trash2, Waves, Bike, PlayCircle } from "lucide-react"
import { Workout } from "@/lib/types"
import { cn, getTotalMinutes } from "@/lib/utils"
import { getFormattedWorkoutDuration } from "@/lib/utils/workout-duration"
import { Button } from "../ui/button"
import { WorkoutIntensityGraph } from "./WorkoutIntensityGraph"

interface WorkoutCardProps {
  workout: Workout
  compact?: boolean
  onClick?: (workout: Workout) => void
  onEdit?: (workout: Workout) => void
  onDuplicate?: (workout: Workout) => void
  onDelete?: (id: string) => void
}

export function WorkoutCard({ 
  workout, 
  compact = false, 
  onClick,
  onEdit,
  onDuplicate,
  onDelete 
}: WorkoutCardProps) {
  const duration = workout.blocks ? getTotalMinutes(workout.blocks) : workout.duration

  const getWorkoutIcon = (type: string) => {
    const iconClass = "h-4 w-4"
    switch (type) {
      case "swim":
        return <Waves className={`${iconClass} text-blue-400`} />
      case "bike":
        return <Bike className={`${iconClass} text-green-400`} />
      case "run":
        return <PlayCircle className={`${iconClass} text-red-400`} />
      default:
        return null
    }
  }

  return (
      <div
          className={cn(
              "group relative rounded-lg border p-4 hover:bg-zinc-900/50 transition-colors",
              workout.type === 'swim' ? "border-blue-500/20 text-blue-400" :
                  workout.type === 'bike' ? "border-green-500/20 text-green-400" :
                      "border-red-500/20 text-red-400",
              onClick && 'cursor-pointer'
          )}
      >
        {/* Action Buttons */}
        {!compact && (
            <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {onEdit && (
                  <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-400 hover:text-zinc-200"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(workout);
                      }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
              )}
              {onDuplicate && (
                  <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-400 hover:text-zinc-200"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicate(workout);
                      }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
              )}
              {onDelete && (
                  <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-400 hover:text-red-400"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(workout.id);
                      }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
              )}
            </div>
        )}

        {/* Card Content */}
        <div onClick={() => onClick?.(workout)} className="space-y-2">
          <div className="flex items-center gap-2">
            {getWorkoutIcon(workout.type)}
            <span className="font-medium text-white">{workout.title}</span>
          </div>

          {workout.blocks && !compact && (
              <WorkoutIntensityGraph blocks={workout.blocks} compact />
          )}

          <div className="flex items-center justify-between text-xs opacity-80">
            <span className="capitalize">{workout.type}</span>
            {duration && (
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{getFormattedWorkoutDuration(workout)}</span>
                </div>
            )}
          </div>
        </div>
      </div>
  );
}
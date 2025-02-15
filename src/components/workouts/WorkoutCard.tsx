import { cn, getTotalDuration } from "@/lib/utils"
import { Workout } from "@/lib/types"
import { Bike, Waves, PlayCircle, Clock } from "lucide-react"
import { WorkoutIntensityGraph } from "./WorkoutIntensityGraph"

interface WorkoutCardProps {
  workout: Workout
  compact?: boolean
  onClick?: (workout: Workout) => void
}

const getWorkoutIcon = (type: string) => {
  switch (type) {
    case "swim":
      return <Waves className="h-4 w-4 text-blue-400" />
    case "bike":
      return <Bike className="h-4 w-4 text-green-400" />
    case "run":
      return <PlayCircle className="h-4 w-4 text-red-400" />
    default:
      return null
  }
}

export function WorkoutCard({ workout, compact = false, onClick }: WorkoutCardProps) {
  const duration = workout.blocks ? getTotalDuration(workout.blocks) : workout.duration

  return (
    <div
      onClick={() => onClick?.(workout)}
      className={cn(
        "p-2 rounded",
        workout.type === 'swim' ? 'bg-blue-500/20 text-blue-400' :
        workout.type === 'bike' ? 'bg-green-500/20 text-green-400' :
        'bg-red-500/20 text-red-400',
        onClick && 'cursor-pointer transition-colors'
      )}
    >
      {compact ? (
        <span className="text-sm">{workout.title}</span>
      ) : (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {getWorkoutIcon(workout.type)}
            <span className="text-sm font-medium">{workout.title}</span>
          </div>
          {workout.blocks && (
            <WorkoutIntensityGraph blocks={workout.blocks} compact />
          )}
          <div className="flex items-center justify-between text-xs opacity-80">
            <span className="capitalize">{workout.type}</span>
            {duration && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{formatDuration(duration)}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const formatDuration = (duration: string) => {
  if (!duration) return null
  const [hours, minutes] = duration.split(':').map(Number)
  if (hours > 0) {
    return `${hours}h${minutes > 0 ? minutes : ''}`
  }
  return `${minutes}min`
} 
"use client"

import { Clock, Pencil, Copy, Trash2, Waves, Bike, PlayCircle } from "lucide-react"
import { Workout, Block } from "@/lib/types"
import { cn, formatDuration, getTotalMinutes } from "../../lib/utils"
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

  const calculateSwimWorkoutDuration = (blocks: Block[]): string => {
    let totalSeconds = 0;
    
    // Define pace per 100m for each zone (in seconds)
    const pacePerHundred: Record<string, number> = {
      'z1': 150, // 2:30 per 100m
      'z2': 135, // 2:15 per 100m
      'z3': 120, // 2:00 per 100m
      'z4': 105, // 1:45 per 100m
      'z5': 90,  // 1:30 per 100m
      'z6': 75   // 1:15 per 100m
    };
    
    blocks.forEach(block => {
      // Apply block repeats if any
      const blockRepeats = block.repeats?.count || 1;
      
      for (let blockRepeat = 0; blockRepeat < blockRepeats; blockRepeat++) {
        block.intervals.forEach(interval => {
          // Handle time-based intervals
          if ('duration' in interval && interval.duration && (!('unit' in interval) || interval.unit === 'time')) {
            // Parse MM:SS format
            const [minutes, seconds] = interval.duration.split(':').map(Number);
            const durationSeconds = (minutes * 60) + (seconds || 0);
            
            if (interval.repeats) {
              // Main interval repeated
              totalSeconds += durationSeconds * interval.repeats.count;
              
              // Recovery between repeats
              const recoverySeconds = typeof interval.repeats.recovery.duration === 'number' 
                ? interval.repeats.recovery.duration 
                : parseInt(interval.repeats.recovery.duration || '0');
                
              totalSeconds += recoverySeconds * (interval.repeats.count - 1);
            } else {
              totalSeconds += durationSeconds;
            }
          }
          // Handle distance-based intervals (swim)
          else if ('unit' in interval && interval.unit === 'distance' && interval.distance) {
            const zone = interval.intensity.value;
            const pace = pacePerHundred[zone] || 120; // Default to 2:00/100m if zone not found
            
            // Calculate time based on distance and pace
            const durationSeconds = (interval.distance / 100) * pace;
            
            if (interval.repeats) {
              // Main interval repeated
              totalSeconds += durationSeconds * interval.repeats.count;
              
              // Recovery between repeats
              const recoverySeconds = typeof interval.repeats.recovery.duration === 'number' 
                ? interval.repeats.recovery.duration 
                : parseInt(interval.repeats.recovery.duration || '0');
                
              totalSeconds += recoverySeconds * (interval.repeats.count - 1);
            } else {
              totalSeconds += durationSeconds;
            }
          }
        });
      }
    });
    
    // Round to nearest 5 minutes
    const totalMinutes = Math.round(totalSeconds / 60);
    const roundedMinutes = Math.round(totalMinutes / 5) * 5;
    
    // Format as hours and minutes
    const hours = Math.floor(roundedMinutes / 60);
    const minutes = roundedMinutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  const getFormattedDuration = (workout: Workout) => {
    if (workout.type === 'swim') {
      return calculateSwimWorkoutDuration(workout.blocks);
    } else {
      // Use existing duration calculation for bike/run
      return formatDuration(duration);
    }
  };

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
                e.stopPropagation()
                onEdit(workout)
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
                e.stopPropagation()
                onDuplicate(workout)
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
                e.stopPropagation()
                onDelete(workout.id)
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
              <span>{getFormattedDuration(workout)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 
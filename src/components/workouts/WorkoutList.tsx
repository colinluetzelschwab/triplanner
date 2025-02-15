"use client"

import { Button } from "../ui/button"
import { Plus, Waves, Bike, PlayCircle } from "lucide-react"
import { Workout } from "@/lib/types"
import { WorkoutCard } from "./WorkoutCard"

interface WorkoutListProps {
  workouts: Workout[]
  onDelete: (id: string) => void
  onEdit: (workout: Workout) => void
  onDuplicate: (workout: Workout) => void
  onWorkoutClick: (workout: Workout) => void
  onCreate: () => void
}

export default function WorkoutList({
  workouts,
  onDelete,
  onEdit,
  onDuplicate,
  onWorkoutClick,
  onCreate
}: WorkoutListProps) {
  const workoutsByType = workouts.reduce((acc, workout) => {
    const type = workout.type || 'other'
    if (!acc[type]) acc[type] = []
    acc[type].push(workout)
    return acc
  }, {} as Record<string, Workout[]>)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Workouts</h1>
        <Button 
          onClick={onCreate}
          className="bg-white text-black hover:bg-zinc-200"
        >
          <Plus className="h-5 w-5 mr-2" />
          Create Workout
        </Button>
      </div>
      
      <div className="grid grid-cols-3 gap-8">
        {/* Swim Workouts */}
        <div>
          <div className="text-sm text-blue-400 mb-4 flex items-center gap-2">
            <Waves className="h-4 w-4" />
            <span>Swim</span>
          </div>
          <div className="space-y-4">
            {workoutsByType['swim']?.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onClick={onWorkoutClick}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>

        {/* Bike Workouts */}
        <div>
          <div className="text-sm text-green-400 mb-4 flex items-center gap-2">
            <Bike className="h-4 w-4" />
            <span>Bike</span>
          </div>
          <div className="space-y-4">
            {workoutsByType['bike']?.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onClick={onWorkoutClick}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>

        {/* Run Workouts */}
        <div>
          <div className="text-sm text-red-400 mb-4 flex items-center gap-2">
            <PlayCircle className="h-4 w-4" />
            <span>Run</span>
          </div>
          <div className="space-y-4">
            {workoutsByType['run']?.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onClick={onWorkoutClick}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
} 
"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { Plus, Bike, Waves, PlayCircle, Trash2, Copy, Pencil } from "lucide-react"
import { Sport, Workout } from "@/lib/types"
import { WorkoutFormDialog } from "./WorkoutFormDialog"
import { WorkoutDetailsDialog } from "./WorkoutDetailsDialog"
import { cn, getTotalDuration } from "@/lib/utils"
import { format, parseISO } from "date-fns"
import { WorkoutIntensityGraph } from "./WorkoutIntensityGraph"

interface WorkoutListProps {
  workouts: Workout[]
  onDelete: (id: string) => void
  onCreate: () => void
}

export function WorkoutList({
  workouts,
  onDelete,
  onCreate
}: WorkoutListProps) {
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null)
  const [formDialog, setFormDialog] = useState<{
    mode: 'create' | 'edit' | 'duplicate'
    workout?: Workout | null
    open: boolean
  }>({
    mode: 'create',
    open: false
  })

  const handleEdit = (workout: Workout) => {
    setFormDialog({
      mode: 'edit',
      workout,
      open: true
    })
  }

  const handleDuplicate = (workout: Workout) => {
    setFormDialog({
      mode: 'duplicate',
      workout,
      open: true
    })
  }

  const getWorkoutIcon = (type: string) => {
    switch (type) {
      case "swim":
        return <Waves className="h-5 w-5 text-blue-400" />
      case "bike":
        return <Bike className="h-5 w-5 text-green-400" />
      case "run":
        return <PlayCircle className="h-5 w-5 text-red-400" />
      default:
        return null
    }
  }

  const formatDuration = (duration: string) => {
    if (!duration) return null
    const [hours, minutes] = duration.split(':').map(Number)
    if (hours > 0) {
      return `${hours}h${minutes > 0 ? ` ${minutes}min` : ''}`
    }
    return `${minutes}min`
  }

  return (
    <div className="h-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Workouts</h1>
        <Button 
          onClick={() => setFormDialog({ mode: 'create', open: true })} 
          className="bg-white text-black hover:bg-zinc-200"
        >
          <Plus className="h-5 w-5 mr-2" />
          Create Workout
        </Button>
      </div>
      
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workouts.map((workout) => (
            <div
              key={workout.id}
              className={cn(
                "group relative rounded-lg border p-4 hover:bg-zinc-900/50 transition-colors cursor-pointer",
                workout.type === 'swim' ? "border-blue-500/20" :
                workout.type === 'bike' ? "border-green-500/20" :
                "border-red-500/20"
              )}
              onClick={() => setSelectedWorkout(workout)}
            >
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-400 hover:text-white"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleEdit(workout)
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-400 hover:text-white"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDuplicate(workout)
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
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
                </div>
              </div>

              <div className="flex items-center gap-2 mb-2">
                {getWorkoutIcon(workout.type)}
                <h3 className="font-medium text-white">{workout.title}</h3>
              </div>

              {workout.blocks && (
                <div className="mb-2">
                  <WorkoutIntensityGraph blocks={workout.blocks} compact />
                </div>
              )}

              <div className="text-sm text-zinc-400">
                <div className="capitalize">{workout.type}</div>
                {workout.blocks && (
                  <div>
                    {formatDuration(getTotalDuration(workout.blocks))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <WorkoutFormDialog
        {...formDialog}
        onOpenChange={(open) => setFormDialog(prev => ({ ...prev, open }))}
        onSave={onCreate}
      />

      <WorkoutDetailsDialog
        workout={selectedWorkout}
        open={!!selectedWorkout}
        onOpenChange={(open) => {
          if (!open) setSelectedWorkout(null)
        }}
        onEdit={handleEdit}
      />
    </div>
  )
} 
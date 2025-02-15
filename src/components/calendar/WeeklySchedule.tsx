"use client"

import { useState, useEffect } from "react"
import { DndProvider, useDrag, useDrop } from "react-dnd"
import { HTML5Backend } from "react-dnd-html5-backend"
import { Bike, Waves, PlayCircle, ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { getWorkoutsByDate, saveWorkout, getAllWorkouts } from "@/lib/db"
import { format, startOfWeek, addDays, addWeeks, subWeeks, parseISO, startOfDay, isValid, startOfToday } from "date-fns"
import { Button } from "../ui/button"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Calendar } from "../ui/calendar"
import { v4 as uuidv4 } from "uuid"
import { ScheduleWorkoutDialog } from "./ScheduleWorkoutDialog"
import { WorkoutDetailsDialog } from "../workouts/WorkoutDetailsDialog"
import { Workout } from "@/lib/types"
import { WorkoutCard } from "../workouts/WorkoutCard"

interface DroppableProps {
  date: Date
  workouts: Workout[]
  moveWorkout: (workout: Workout, date: Date) => void
  onWorkoutClick: (workout: Workout) => void
}

interface DraggableWorkoutProps {
  workout: Workout
  index: number
  onClick: (workout: Workout) => void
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

const DraggableWorkout = ({ workout, index, onClick }: DraggableWorkoutProps) => {
  const [{ isDragging }, drag] = useDrag({
    type: "workout",
    item: { workout, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

  return (
    <div
      ref={drag}
      className={cn(isDragging && 'opacity-50')}
    >
      <WorkoutCard 
        workout={workout} 
        onClick={() => onClick(workout)}
      />
    </div>
  )
}

const DroppableDay = ({ date, workouts, moveWorkout, onWorkoutClick }: DroppableProps) => {
  const [{ isOver }, drop] = useDrop<
    { workout: Workout },
    void,
    { isOver: boolean }
  >({
    accept: "workout",
    drop: (item) => {
      moveWorkout(item.workout, date)
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  })

  return (
    <div
      ref={drop}
      className={cn(
        "min-h-[180px] bg-zinc-900/50 rounded-lg p-2 space-y-1",
        isOver && "ring-2 ring-zinc-700"
      )}
    >
      <div className="text-sm font-medium text-zinc-500">
        {format(date, 'd')}
      </div>
      {workouts.map((workout, index) => (
        <DraggableWorkout
          key={workout.id}
          workout={workout}
          index={index}
          onClick={onWorkoutClick}
        />
      ))}
    </div>
  )
}

function WeeklyProgress({ workouts }: { workouts: Workout[] }) {
  const workoutCounts = workouts?.reduce((acc, workout) => {
    const type = workout?.type || 'unknown'
    acc[type] = (acc[type] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      <div className="flex items-center gap-2">
        <Waves className="h-5 w-5 text-blue-400" />
        <div>
          <div className="text-sm font-medium text-zinc-200">Swim</div>
          <div className="text-xs text-zinc-400">{workoutCounts['swim'] || 0} workouts</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Bike className="h-5 w-5 text-green-400" />
        <div>
          <div className="text-sm font-medium text-zinc-200">Bike</div>
          <div className="text-xs text-zinc-400">{workoutCounts['bike'] || 0} workouts</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <PlayCircle className="h-5 w-5 text-red-400" />
        <div>
          <div className="text-sm font-medium text-zinc-200">Run</div>
          <div className="text-xs text-zinc-400">{workoutCounts['run'] || 0} workouts</div>
        </div>
      </div>
    </div>
  )
}

export function WeeklySchedule() {
  const [currentWeekStart, setCurrentWeekStart] = useState(
    format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  )
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null)
  const [weeklyWorkouts, setWeeklyWorkouts] = useState<Record<string, Workout[]>>({})
  const [allWorkouts, setAllWorkouts] = useState<Workout[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const weekDates = [...Array(7)].map((_, i) => 
    addDays(parseISO(currentWeekStart), i)
  )

  useEffect(() => {
    loadWorkouts()
  }, [currentWeekStart])

  const loadWorkouts = async () => {
    setIsLoading(true)
    try {
      const workouts = await getAllWorkouts()
      const grouped = workouts.reduce((acc, workout) => {
        if (!workout.date) return acc
        if (!acc[workout.date]) acc[workout.date] = []
        acc[workout.date].push(workout)
        return acc
      }, {} as Record<string, Workout[]>)
      setWeeklyWorkouts(grouped)
      setAllWorkouts(Object.values(grouped).flat())
    } catch (error) {
      toast.error("Failed to load workouts")
    }
    setIsLoading(false)
  }

  const handleSchedule = async (workout: Workout, date: Date) => {
    try {
      const updatedWorkout = {
        ...workout,
        date: format(date, 'yyyy-MM-dd')
      }
      await saveWorkout(updatedWorkout)
      await loadWorkouts()
      toast.success("Workout scheduled")
    } catch (error) {
      toast.error("Failed to schedule workout")
    }
  }

  const handleReschedule = async (workout: Workout, newDate: Date) => {
    try {
      const updatedWorkout = {
        ...workout,
        date: format(newDate, 'yyyy-MM-dd')
      }
      await saveWorkout(updatedWorkout)
      await loadWorkouts()
      toast.success("Workout rescheduled")
    } catch (error) {
      toast.error("Failed to reschedule workout")
    }
  }

  const moveWorkout = async (workout: Workout, newDate: Date) => {
    await handleReschedule(workout, newDate)
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = direction === 'prev'
      ? subWeeks(parseISO(currentWeekStart), 1)
      : addWeeks(parseISO(currentWeekStart), 1)
    setCurrentWeekStart(format(newDate, 'yyyy-MM-dd'))
  }

  const goToToday = () => {
    setCurrentWeekStart(format(startOfWeek(startOfToday(), { weekStartsOn: 1 }), 'yyyy-MM-dd'))
  }

  if (isLoading) {
    return <div>Loading...</div> // Or a proper loading spinner
  }

  return (
    <div className="space-y-6">
      <DndProvider backend={HTML5Backend}>
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <Button variant="outline" size="icon" onClick={() => navigateWeek('prev')}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="font-medium">
                  Week of {format(parseISO(currentWeekStart), 'MMM d, yyyy')}
                </div>
                <Button variant="outline" size="icon" onClick={() => navigateWeek('next')}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  onClick={goToToday}
                  className="ml-2"
                >
                  Today
                </Button>
              </div>
              <ScheduleWorkoutDialog onSchedule={handleSchedule} />
            </div>

            <div className="grid grid-cols-7 gap-2">
              {weekDates.map((date) => (
                <div key={format(date, 'yyyy-MM-dd')} className="text-sm text-center text-zinc-400">
                  {format(date, 'EEEE')}
                </div>
              ))}
              {weekDates.map((date) => {
                const dayWorkouts = weeklyWorkouts[format(date, 'yyyy-MM-dd')] || []
                return (
                  <DroppableDay
                    key={format(date, 'yyyy-MM-dd')}
                    date={date}
                    workouts={dayWorkouts}
                    moveWorkout={moveWorkout}
                    onWorkoutClick={setSelectedWorkout}
                  />
                )
              })}
            </div>
          </div>

          {/* Next Week Preview */}
          <div className="space-y-4 opacity-50">
            <div className="font-medium text-zinc-400">
              Next Week
            </div>
            <div className="grid grid-cols-7 gap-2">
              {weekDates.map((date) => (
                <div key={format(date, 'yyyy-MM-dd')} className="text-sm text-center text-zinc-400">
                  {format(date, 'EEEE')}
                </div>
              ))}
              {[...Array(7)].map((_, i) => {
                const date = addDays(addWeeks(parseISO(currentWeekStart), 1), i)
                const dayWorkouts = weeklyWorkouts[format(date, 'yyyy-MM-dd')] || []
                return (
                  <div
                    key={format(date, 'yyyy-MM-dd')}
                    className="min-h-[180px] bg-zinc-900/50 rounded-lg p-2 space-y-1"
                  >
                    <div className="text-sm font-medium text-zinc-500">
                      {format(date, 'd')}
                    </div>
                    {dayWorkouts.map((workout) => (
                      <WorkoutCard
                        key={workout.id}
                        workout={workout}
                      />
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </DndProvider>

      <WorkoutDetailsDialog
        workout={selectedWorkout}
        open={!!selectedWorkout}
        onOpenChange={(open) => {
          if (!open) setSelectedWorkout(null)
        }}
        onReschedule={handleReschedule}
      />
    </div>
  )
}


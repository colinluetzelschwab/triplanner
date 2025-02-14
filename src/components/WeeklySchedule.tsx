"use client"

import { useState, useEffect } from "react"
import { DndProvider, useDrag, useDrop } from "react-dnd"
import { HTML5Backend } from "react-dnd-html5-backend"
import { Bike, Waves, PlayCircle, ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { getWorkoutsByDate, saveWorkout, getAllWorkouts } from "@/lib/db"
import { format, startOfWeek, addDays, addWeeks, subWeeks, parseISO, startOfDay, isValid } from "date-fns"
import { Button } from "./ui/button"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog"
import { Calendar } from "./ui/calendar"
import { v4 as uuidv4 } from "uuid"
import { ScheduleWorkoutDialog } from "./ScheduleWorkoutDialog"
import { WorkoutDetailsDialog } from "./WorkoutDetailsDialog"

interface Workout {
  id: string
  title: string
  type: 'swim' | 'bike' | 'run'
  duration: string
  description?: string
}

const DraggableWorkout = ({ workout, index }) => {
  const [{ isDragging }, drag] = useDrag({
    type: "workout",
    item: { workout, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  })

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

  return (
    <div
      ref={drag}
      className={`p-3 rounded-lg cursor-move transition-colors ${
        isDragging ? "opacity-50" : ""
      } ${
        workout.type === "swim"
          ? "bg-blue-500/20 text-blue-400 border border-blue-500/20"
          : workout.type === "bike"
          ? "bg-green-500/20 text-green-400 border border-green-500/20"
          : "bg-red-500/20 text-red-400 border border-red-500/20"
      }`}
    >
      <div className="font-medium">{workout.title}</div>
      <div className="text-sm opacity-80">{workout.type}</div>
    </div>
  )
}

const DroppableDay = ({ date, workouts, moveWorkout, onWorkoutClick }) => {
  const [{ isOver }, drop] = useDrop({
    accept: "workout",
    drop: (item: { workout: Workout }) => {
      moveWorkout(item.workout, date)
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  })

  return (
    <div
      ref={drop}
      className={`bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10 transition-colors ${
        isOver ? "bg-zinc-800/50" : ""
      }`}
    >
      <div className="p-4 border-b border-zinc-800">
        <div className="font-medium text-zinc-200">{format(date, 'EEEE')}</div>
        <div className="text-sm text-zinc-400">{format(date, 'MMM d')}</div>
      </div>
      <div className="p-4 space-y-2">
        {workouts.map((workout, index) => (
          <div
            key={workout.id}
            onClick={() => onWorkoutClick(workout)}
            className="cursor-pointer"
          >
            <DraggableWorkout workout={workout} index={index} />
          </div>
        ))}
      </div>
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

export default function WeeklySchedule() {
  const [isLoading, setIsLoading] = useState(true)
  const [weeklyWorkouts, setWeeklyWorkouts] = useState<{ [key: string]: Workout[] }>({})
  const [currentWeekStart, setCurrentWeekStart] = useState(() => 
    format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  )
  const [weeksToShow, setWeeksToShow] = useState(2)
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null)
  
  useEffect(() => {
    const loadData = async () => {
      try {
        await loadWeeklyWorkouts()
      } finally {
        setIsLoading(false)
      }
    }
    
    loadData()
  }, [currentWeekStart]) // Now using a string date

  const loadWeeklyWorkouts = async () => {
    const weekStartDate = parseISO(currentWeekStart)
    const weekDates = Array.from({ length: 7 }, (_, i) => 
      format(addDays(weekStartDate, i), 'yyyy-MM-dd')
    )
    
    const workoutsByDay: { [key: string]: Workout[] } = {}
    for (const date of weekDates) {
      const workouts = await getWorkoutsByDate(date)
      workoutsByDay[date] = workouts
    }
    
    setWeeklyWorkouts(workoutsByDay)
  }

  const moveWorkout = async (workout: Workout, targetDate: Date) => {
    try {
      const formattedDate = format(targetDate, 'yyyy-MM-dd')
      
      const updatedWorkout = {
        ...workout,
        date: formattedDate
      }

      await saveWorkout(updatedWorkout)
      await loadWeeklyWorkouts()
      toast.success("Workout moved successfully")
    } catch (error) {
      console.error('Error moving workout:', error)
      toast.error("Failed to move workout")
    }
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeekStart(prev => {
      const date = parseISO(prev)
      return format(
        direction === 'next' ? addWeeks(date, 1) : subWeeks(date, 1),
        'yyyy-MM-dd'
      )
    })
  }

  const weekDates = Array.from({ length: 7 }, (_, i) => 
    addDays(parseISO(currentWeekStart), i)
  )

  const allWorkouts = Object.values(weeklyWorkouts).flat()

  const handleWorkoutClick = (workout: Workout) => {
    setSelectedWorkout(workout)
  }

  if (isLoading) {
    return <div>Loading...</div> // Or a proper loading spinner
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-8">
        {[...Array(weeksToShow)].map((_, weekIndex) => (
          <div key={weekIndex} className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                {weekIndex === 0 && (
                  <>
                    <Button variant="outline" size="icon" onClick={() => navigateWeek('prev')}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <div className="text-lg font-medium text-zinc-200">
                      {format(addWeeks(parseISO(currentWeekStart), weekIndex), 'MMM d')} - {format(addDays(addWeeks(parseISO(currentWeekStart), weekIndex), 6), 'MMM d, yyyy')}
                    </div>
                    <Button variant="outline" size="icon" onClick={() => navigateWeek('next')}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </>
                )}
                {weekIndex > 0 && (
                  <div className="text-lg font-medium text-zinc-200 ml-10">
                    {format(addWeeks(parseISO(currentWeekStart), weekIndex), 'MMM d')} - {format(addDays(addWeeks(parseISO(currentWeekStart), weekIndex), 6), 'MMM d, yyyy')}
                  </div>
                )}
              </div>
              
              {weekIndex === 0 && <ScheduleWorkoutDialog onSchedule={async (workout, date) => {
                const scheduledWorkout = {
                  ...workout,
                  id: uuidv4(),
                  date: format(date, 'yyyy-MM-dd'),
                }
                await saveWorkout(scheduledWorkout)
                await loadWeeklyWorkouts()
                toast.success("Workout scheduled successfully")
              }} />}
            </div>

            <div className="grid grid-cols-7 gap-4">
              {[...Array(7)].map((_, i) => {
                const date = addDays(addWeeks(parseISO(currentWeekStart), weekIndex), i)
                const dayWorkouts = weeklyWorkouts[format(date, 'yyyy-MM-dd')] || []
                
                return (
                  <DroppableDay
                    key={format(date, 'yyyy-MM-dd')}
                    date={date}
                    workouts={dayWorkouts}
                    moveWorkout={moveWorkout}
                    onWorkoutClick={handleWorkoutClick}
                  />
                )
              })}
            </div>
          </div>
        ))}

        <Button 
          variant="outline" 
          className="w-full mt-4"
          onClick={() => setWeeksToShow(prev => prev + 1)}
        >
          Show More Weeks
        </Button>
      </div>

      <WorkoutDetailsDialog
        workout={selectedWorkout}
        open={!!selectedWorkout}
        onOpenChange={(open) => {
          if (!open) setSelectedWorkout(null)
        }}
      />
    </DndProvider>
  )
}


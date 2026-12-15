"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from "date-fns"
import { Workout } from "@/lib/types"
import { useWorkouts } from "@/hooks/useWorkouts"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDuration } from "@/lib/utils/workout-utils"
import { Badge } from "@/components/ui/badge"

interface WeeklyScheduleProps {
  selectedDate: Date
}

export function WeeklySchedule({ selectedDate }: WeeklyScheduleProps) {
  const { workouts, loading, error, getWorkoutsByDate } = useWorkouts()
  const [weeklyWorkouts, setWeeklyWorkouts] = useState<Record<string, Workout[]>>({})
  
  // Memoize the week days to prevent recreation on every render
  const weekDays = useMemo(() => {
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 })
    const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 0 })
    return eachDayOfInterval({ start: weekStart, end: weekEnd })
  }, [selectedDate])
  
  useEffect(() => {
    async function loadWeeklyWorkouts() {
      const workoutsByDay: Record<string, Workout[]> = {}
      
      for (const day of weekDays) {
        const dateStr = format(day, 'yyyy-MM-dd')
        const dayWorkouts = await getWorkoutsByDate(dateStr)
        workoutsByDay[dateStr] = dayWorkouts
      }
      
      setWeeklyWorkouts(workoutsByDay)
    }
    
    loadWeeklyWorkouts()
  }, [selectedDate, weekDays, getWorkoutsByDate])
  
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-red-500">
            Error loading workouts: {error.message}
          </div>
        </CardContent>
      </Card>
    )
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Schedule</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {loading ? (
            Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex flex-col space-y-2">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-16 w-full" />
              </div>
            ))
          ) : (
            weekDays.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd')
              const dayWorkouts = weeklyWorkouts[dateStr] || []
              const isToday = isSameDay(day, new Date())
              const isSelected = isSameDay(day, selectedDate)
              
              return (
                <div key={dateStr} className="space-y-2">
                  <h3 className={`text-sm font-medium ${isToday ? 'text-primary' : ''} ${isSelected ? 'underline' : ''}`}>
                    {format(day, 'EEEE, MMMM d')}
                  </h3>
                  
                  {dayWorkouts.length === 0 ? (
                    <div className="p-4 border border-dashed rounded-md text-zinc-500 text-sm">
                      No workouts scheduled
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {dayWorkouts.map(workout => (
                        <div 
                          key={workout.id} 
                          className="p-4 border rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium">{workout.title}</h4>
                              <p className="text-sm text-zinc-500">{workout.description}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline">{workout.sport}</Badge>
                              <Badge variant="secondary">{workout.type}</Badge>
                            </div>
                          </div>
                          <div className="mt-2 text-sm text-zinc-500">
                            Duration: {formatDuration(workout.totalDuration || 0)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}


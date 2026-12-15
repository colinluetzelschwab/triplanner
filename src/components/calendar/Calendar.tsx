"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Workout } from "@/lib/types"
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths 
} from "date-fns"
import React from "react"
import { cn } from "@/lib/utils"
import { useWorkouts } from "@/hooks/useWorkouts"
import { Skeleton } from "@/components/ui/skeleton"

interface CalendarProps {
  selectedDate: Date
  onSelectDate: (date: Date) => void
}

export function Calendar({ selectedDate, onSelectDate }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const { workouts, loading, error } = useWorkouts()
  
  // Get days for the current month view
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })
  
  // Create a 7-column grid (Sunday to Saturday)
  const dayOfWeek = monthStart.getDay()
  const daysFromPrevMonth = dayOfWeek === 0 ? 0 : dayOfWeek
  
  // Navigation functions
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  
  // Memoize the hasWorkouts function to avoid recalculating on each render
  const hasWorkouts = React.useCallback((date: Date) => {
    if (loading || !workouts.length) return false
    
    const dateStr = format(date, 'yyyy-MM-dd')
    return workouts.some(workout => workout.date === dateStr)
  }, [workouts, loading])
  
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Calendar</CardTitle>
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
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>{format(currentMonth, 'MMMM yyyy')}</CardTitle>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={prevMonth}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={nextMonth}
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setCurrentMonth(new Date())}
            className="ml-2"
          >
            Today
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-xs font-medium text-zinc-500">
              {day}
            </div>
          ))}
        </div>
        
        {loading ? (
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 35 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-md" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for days from previous month */}
            {Array.from({ length: daysFromPrevMonth }).map((_, index) => (
              <div key={`prev-${index}`} className="h-10 rounded-md"></div>
            ))}
            
            {/* Days of current month */}
            {monthDays.map(day => {
              const isSelected = isSameDay(day, selectedDate)
              const isToday = isSameDay(day, new Date())
              const hasWorkout = hasWorkouts(day)
              
              return (
                <Button
                  key={day.toString()}
                  variant="ghost"
                  className={cn(
                    "h-10 w-full rounded-md relative",
                    isSelected && "bg-primary/20 text-primary",
                    isToday && "border border-primary/30",
                    !isSameMonth(day, currentMonth) && "text-zinc-500",
                    hasWorkout && "font-semibold"
                  )}
                  onClick={() => onSelectDate(day)}
                >
                  <span className="text-xs">{format(day, 'd')}</span>
                  {hasWorkout && (
                    <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary"></div>
                    </div>
                  )}
                </Button>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
} 
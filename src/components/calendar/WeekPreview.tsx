"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { ChevronDown, ChevronUp, Calendar as CalendarIcon } from "lucide-react"
import { format, addDays, startOfWeek } from "date-fns"
import { cn } from "@/lib/utils"
import { Workout } from "@/lib/types"
import { WorkoutCard } from "../workouts/WorkoutCard"

interface WeekPreviewProps {
  workouts: Workout[]
}

export function WeekPreview({ workouts }: WeekPreviewProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const startDate = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekDays = [...Array(7)].map((_, i) => {
    const date = addDays(startDate, i)
    return {
      date,
      workouts: workouts.filter(w => w.date === format(date, 'yyyy-MM-dd'))
    }
  })

  return (
    <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          <span className="font-medium">This Week</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </div>

      <div className={cn(
        "grid grid-cols-7 gap-2 px-4",
        isExpanded ? "pb-4" : "pb-4 max-h-32 overflow-hidden"
      )}>
        {weekDays.map(({ date, workouts }) => (
          <div key={format(date, 'yyyy-MM-dd')} className="text-center">
            <div className="text-xs text-zinc-400 uppercase">{format(date, 'EEE')}</div>
            <div className="text-sm font-medium mt-1">{format(date, 'd')}</div>
            <div className="space-y-1 mt-2">
              {workouts.map(workout => (
                <WorkoutCard 
                  key={workout.id} 
                  workout={workout} 
                  compact={!isExpanded}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
} 
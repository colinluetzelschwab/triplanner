"use client"

import { useState } from "react"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Calendar } from "../ui/calendar"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { Sport } from "@/lib/types"

interface WorkoutFormProps {
  onSubmit: (data: WorkoutFormData) => void
  initialData?: WorkoutFormData
  submitLabel?: string
}

export interface WorkoutFormData {
  title: string
  type: Sport
  date: Date
  intervals: Array<{
    id: string
    type: string
    metrics: Record<string, string>
  }>
}

export function WorkoutForm({ onSubmit, initialData, submitLabel = "Save" }: WorkoutFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? "")
  const [type, setType] = useState<Sport>(initialData?.type ?? 'bike')
  const [date, setDate] = useState<Date>(initialData?.date ?? new Date())
  const [intervals, setIntervals] = useState(initialData?.intervals ?? [])

  const handleSubmit = () => {
    onSubmit({
      title,
      type,
      date,
      intervals
    })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Input
          placeholder="Workout Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Select value={type} onValueChange={(value: Sport) => setType(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="swim">Swim</SelectItem>
            <SelectItem value="bike">Bike</SelectItem>
            <SelectItem value="run">Run</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          {type && (
            <div className={cn(
              "px-2 py-1 rounded text-xs font-medium",
              type === 'swim' ? 'bg-blue-500/20 text-blue-400' :
              type === 'bike' ? 'bg-green-500/20 text-green-400' :
              'bg-red-500/20 text-red-400'
            )}>
              {type.toUpperCase()}
            </div>
          )}
          <div className="text-sm text-zinc-400">
            {format(date, 'MMM d, yyyy')}
          </div>
        </div>

        <Calendar
          mode="single"
          selected={date}
          onSelect={(date) => date && setDate(date)}
          className="rounded-md border border-zinc-800"
        />
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSubmit}>{submitLabel}</Button>
      </div>
    </div>
  )
} 
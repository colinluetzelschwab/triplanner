"use client"

import { useState } from "react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { saveWorkout } from "@/lib/db"
import { v4 as uuidv4 } from 'uuid'
import { Textarea } from "./ui/textarea"
import { toast } from "sonner"
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Calendar } from "./ui/calendar"
import { format } from "date-fns"

interface Interval {
  id: string
  type: 'warmup' | 'work' | 'rest' | 'cooldown'
  repeats?: number
  metrics: {
    time?: string
    distance?: string
    pace?: string
    power?: string
  }
}

export default function WorkoutCreator() {
  const [workoutType, setWorkoutType] = useState<'swim' | 'bike' | 'run' | ''>('')
  const [title, setTitle] = useState("")
  const [date, setDate] = useState<Date>(new Date())
  const [intervals, setIntervals] = useState<Interval[]>([])
  const [description, setDescription] = useState("")

  const addInterval = () => {
    setIntervals([...intervals, {
      id: uuidv4(),
      type: 'work',
      metrics: {}
    }])
  }

  const removeInterval = (id: string) => {
    setIntervals(intervals.filter(interval => interval.id !== id))
  }

  const updateInterval = (id: string, updates: Partial<Interval>) => {
    setIntervals(intervals.map(interval => 
      interval.id === id ? { ...interval, ...updates } : interval
    ))
  }

  const moveInterval = (id: string, direction: 'up' | 'down') => {
    const index = intervals.findIndex(interval => interval.id === id)
    if (direction === 'up' && index > 0) {
      const newIntervals = [...intervals]
      ;[newIntervals[index], newIntervals[index - 1]] = [newIntervals[index - 1], newIntervals[index]]
      setIntervals(newIntervals)
    } else if (direction === 'down' && index < intervals.length - 1) {
      const newIntervals = [...intervals]
      ;[newIntervals[index], newIntervals[index + 1]] = [newIntervals[index + 1], newIntervals[index]]
      setIntervals(newIntervals)
    }
  }

  const handleCreateWorkout = async () => {
    if (!workoutType || !title) {
      toast.error("Please fill in all required fields")
      return
    }

    const workout = {
      id: uuidv4(),
      type: workoutType,
      title,
      date: format(date, 'yyyy-MM-dd'),
      intervals,
      description,
    }

    try {
      await saveWorkout(workout)
      toast.success("Workout created successfully!")
      resetForm()
    } catch (error) {
      toast.error("Failed to create workout")
      console.error(error)
    }
  }

  const resetForm = () => {
    setWorkoutType("")
    setTitle("")
    setDate(new Date())
    setIntervals([])
    setDescription("")
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="lg:col-span-3 space-y-6">
        <div className="space-y-4">
          <Select value={workoutType} onValueChange={setWorkoutType}>
            <SelectTrigger>
              <SelectValue placeholder="Select workout type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="swim">Swim</SelectItem>
              <SelectItem value="bike">Bike</SelectItem>
              <SelectItem value="run">Run</SelectItem>
            </SelectContent>
          </Select>

          <Input
            placeholder="Workout title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-zinc-200">Intervals</h3>
              <Button onClick={addInterval} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Interval
              </Button>
            </div>

            <div className="space-y-4">
              {intervals.map((interval, index) => (
                <div key={interval.id} className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                  <div className="flex items-center justify-between mb-4">
                    <Select 
                      value={interval.type} 
                      onValueChange={(value) => updateInterval(interval.id, { type: value as Interval['type'] })}
                    >
                      <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Interval type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="warmup">Warm Up</SelectItem>
                        <SelectItem value="work">Work</SelectItem>
                        <SelectItem value="rest">Rest</SelectItem>
                        <SelectItem value="cooldown">Cool Down</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moveInterval(interval.id, 'up')}
                        disabled={index === 0}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moveInterval(interval.id, 'down')}
                        disabled={index === intervals.length - 1}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeInterval(interval.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-400" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {workoutType === 'swim' && (
                      <>
                        <Input
                          placeholder="Time (e.g., 5:00)"
                          value={interval.metrics.time || ''}
                          onChange={(e) => updateInterval(interval.id, {
                            metrics: { ...interval.metrics, time: e.target.value }
                          })}
                        />
                        <Input
                          placeholder="Pace (per 100m)"
                          value={interval.metrics.pace || ''}
                          onChange={(e) => updateInterval(interval.id, {
                            metrics: { ...interval.metrics, pace: e.target.value }
                          })}
                        />
                      </>
                    )}
                    {workoutType === 'bike' && (
                      <>
                        <Input
                          placeholder="Time (e.g., 5:00)"
                          value={interval.metrics.time || ''}
                          onChange={(e) => updateInterval(interval.id, {
                            metrics: { ...interval.metrics, time: e.target.value }
                          })}
                        />
                        <Input
                          placeholder="Power (watts)"
                          value={interval.metrics.power || ''}
                          onChange={(e) => updateInterval(interval.id, {
                            metrics: { ...interval.metrics, power: e.target.value }
                          })}
                        />
                      </>
                    )}
                    {workoutType === 'run' && (
                      <>
                        <Input
                          placeholder="Time (e.g., 5:00)"
                          value={interval.metrics.time || ''}
                          onChange={(e) => updateInterval(interval.id, {
                            metrics: { ...interval.metrics, time: e.target.value }
                          })}
                        />
                        <Input
                          placeholder="Pace (min/km)"
                          value={interval.metrics.pace || ''}
                          onChange={(e) => updateInterval(interval.id, {
                            metrics: { ...interval.metrics, pace: e.target.value }
                          })}
                        />
                      </>
                    )}
                    
                    {interval.type === 'work' && (
                      <Input
                        className="col-span-2"
                        placeholder="Number of repeats (optional)"
                        type="number"
                        value={interval.repeats || ''}
                        onChange={(e) => updateInterval(interval.id, {
                          repeats: parseInt(e.target.value) || undefined
                        })}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Textarea
            placeholder="Workout description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
          />

          <Button onClick={handleCreateWorkout} className="w-full">
            Create Workout
          </Button>
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10 p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-zinc-400">Selected Date</div>
              <div className="text-sm font-medium text-zinc-200">
                {format(date, 'EEEE, MMMM d, yyyy')}
              </div>
            </div>
            <Calendar
              mode="single"
              selected={date}
              onSelect={(newDate) => setDate(newDate || new Date())}
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  )
}


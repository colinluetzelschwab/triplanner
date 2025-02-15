"use client"

import { useState, useEffect } from "react"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Plus, Trash2, ArrowDown, ArrowUp } from "lucide-react"
import { v4 as uuidv4 } from 'uuid'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { toast } from "sonner"
import { format, parseISO } from "date-fns"
import { saveWorkout } from "@/lib/db"
import { Sport, Interval, Block, Workout, ZONES } from "@/lib/types"
import { Calendar } from "../ui/calendar"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

interface WorkoutFormDialogProps {
  mode: 'create' | 'edit' | 'duplicate'
  workout?: Workout | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: () => void
}

export function WorkoutFormDialog({
  mode,
  workout,
  open,
  onOpenChange,
  onSave
}: WorkoutFormDialogProps) {
  const [title, setTitle] = useState("")
  const [type, setType] = useState<Sport>("bike")
  const [blocks, setBlocks] = useState<Block[]>([])
  const [date, setDate] = useState<Date>()

  useEffect(() => {
    if (workout && open) {
      setTitle(mode === 'duplicate' ? `${workout.title} (Copy)` : workout.title)
      setType(workout.type)
      setBlocks(workout.blocks.map(block => ({
        ...block,
        id: mode === 'edit' ? block.id : uuidv4()
      })))
      if (workout.date) {
        setDate(parseISO(workout.date))
      }
    } else if (!open) {
      setTitle("")
      setType("bike")
      setBlocks([])
    }
  }, [workout, open, mode])

  const handleSave = async () => {
    if (!title) {
      toast.error("Title is required")
      return
    }

    try {
      await saveWorkout({
        id: mode === 'edit' ? workout!.id : uuidv4(),
        title,
        type,
        blocks,
        date: date ? format(date, 'yyyy-MM-dd') : undefined
      })
      onSave()
      onOpenChange(false)
      toast.success(`Workout ${mode === 'create' ? 'created' : mode === 'edit' ? 'updated' : 'duplicated'}`)
    } catch (error) {
      toast.error("Failed to save workout")
    }
  }

  const addBlock = (type: 'warmup' | 'mainset' | 'cooldown') => {
    setBlocks([
      ...blocks,
      {
        id: uuidv4(),
        type,
        intervals: []
      }
    ])
  }

  const addInterval = (blockId: string, withRepeat: boolean) => {
    const newBlocks = blocks.map(block => {
      if (block.id === blockId) {
        return {
          ...block,
          intervals: [
            ...block.intervals,
            {
              id: uuidv4(),
              duration: '0:00',
              intensity: {
                type: type === 'swim' ? 'pace' : 'zone',
                value: type === 'swim' ? '2:00' : 'z2'
              },
              repeats: withRepeat ? {
                count: 2,
                recovery: {
                  duration: '0:00',
                  intensity: {
                    type: type === 'swim' ? 'pace' : 'zone',
                    value: type === 'swim' ? '2:30' : 'z1'
                  }
                }
              } : undefined
            }
          ]
        }
      }
      return block
    })
    setBlocks(newBlocks)
  }

  const updateInterval = (blockId: string, intervalId: string, updates: Partial<Interval>) => {
    const newBlocks = blocks.map(block => {
      if (block.id === blockId) {
        return {
          ...block,
          intervals: block.intervals.map(interval => {
            if (interval.id === intervalId) {
              return { ...interval, ...updates }
            }
            return interval
          })
        }
      }
      return block
    })
    setBlocks(newBlocks)
  }

  const removeBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId))
  }

  const removeInterval = (blockId: string, intervalId: string) => {
    const newBlocks = blocks.map(block => {
      if (block.id === blockId) {
        return {
          ...block,
          intervals: block.intervals.filter(interval => interval.id !== intervalId)
        }
      }
      return block
    })
    setBlocks(newBlocks)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create' : mode === 'edit' ? 'Edit' : 'Duplicate'} Workout</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-[2fr_1fr] gap-6">
          <div className="space-y-4">
            <div className="space-y-4">
              <Input
                placeholder="Workout Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Select value={type} onValueChange={(value: Sport) => setType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bike">Bike</SelectItem>
                  <SelectItem value="run">Run</SelectItem>
                  <SelectItem value="swim">Swim</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-4">
              {blocks.map((block, blockIndex) => (
                <div
                  key={block.id}
                  className="space-y-4 bg-zinc-900/50 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-zinc-200">
                      {block.type.charAt(0).toUpperCase() + block.type.slice(1)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeBlock(block.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {block.intervals.map((interval, intervalIndex) => (
                      <div
                        key={interval.id}
                        className="bg-zinc-900/50 rounded p-4 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-zinc-300">
                            Interval {intervalIndex + 1}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeInterval(block.id, interval.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            value={interval.duration}
                            onChange={(e) =>
                              updateInterval(block.id, interval.id, {
                                duration: e.target.value,
                              })
                            }
                            placeholder="Duration (mm:ss)"
                          />
                          <Select
                            value={interval.intensity.value}
                            onValueChange={(value) =>
                              updateInterval(block.id, interval.id, {
                                intensity: {
                                  ...interval.intensity,
                                  value,
                                },
                              })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Zone" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(ZONES[type]).map(([zone, definition]) => (
                                <SelectItem key={zone} value={zone}>
                                  <div className="flex flex-col">
                                    <div>{definition.name} ({zone.toUpperCase()})</div>
                                    <div className="text-xs text-zinc-400">
                                      {type === 'swim' && `Pace: ${definition.range.pace}`}
                                      {type === 'bike' && `Power: ${definition.range.power} | HR: ${definition.range.hr}`}
                                      {type === 'run' && `Pace: ${definition.range.pace} | HR: ${definition.range.hr}`}
                                    </div>
                                  </div>
                                </SelectItem>
                              ))}
                              {type !== 'swim' && (
                                <SelectItem value="recovery">
                                  <div className="flex flex-col">
                                    <div>Recovery</div>
                                    <div className="text-xs text-zinc-400">Active Recovery</div>
                                  </div>
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        </div>

                        {interval.repeats && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <Input
                                value={interval.repeats.count}
                                onChange={(e) =>
                                  updateInterval(block.id, interval.id, {
                                    repeats: {
                                      ...interval.repeats,
                                      count: parseInt(e.target.value) || 2,
                                    },
                                  })
                                }
                                type="number"
                                min={2}
                                placeholder="Repeat Count"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <Input
                                value={interval.repeats.recovery.duration}
                                onChange={(e) =>
                                  updateInterval(block.id, interval.id, {
                                    repeats: {
                                      ...interval.repeats,
                                      recovery: {
                                        ...interval.repeats.recovery,
                                        duration: e.target.value,
                                      },
                                    },
                                  })
                                }
                                placeholder="Recovery Duration"
                              />
                              <Select
                                value={interval.repeats.recovery.intensity.value}
                                onValueChange={(value) =>
                                  updateInterval(block.id, interval.id, {
                                    repeats: {
                                      ...interval.repeats,
                                      recovery: {
                                        ...interval.repeats.recovery,
                                        intensity: {
                                          ...interval.repeats.recovery.intensity,
                                          value,
                                        },
                                      },
                                    },
                                  })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Recovery Zone" />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.entries(ZONES[type])
                                    .filter(([zone]) => ['z1', 'z2'].includes(zone))
                                    .map(([zone, definition]) => (
                                      <SelectItem key={zone} value={zone}>
                                        <div className="flex flex-col">
                                          <div>{definition.name} ({zone.toUpperCase()})</div>
                                          <div className="text-xs text-zinc-400">
                                            {type === 'swim' && `Pace: ${definition.range.pace}`}
                                            {type === 'bike' && `Power: ${definition.range.power} | HR: ${definition.range.hr}`}
                                            {type === 'run' && `Pace: ${definition.range.pace} | HR: ${definition.range.hr}`}
                                          </div>
                                        </div>
                                      </SelectItem>
                                    ))}
                                  <SelectItem value="recovery">
                                    <div className="flex flex-col">
                                      <div>Recovery</div>
                                      <div className="text-xs text-zinc-400">Active Recovery</div>
                                    </div>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addInterval(block.id, false)}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Interval
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addInterval(block.id, true)}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Repeat
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => addBlock('mainset')}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Main Set
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="font-medium text-zinc-200">Schedule (Optional)</div>
            <Calendar
              selected={date}
              onSelect={setDate}
              mode="single"
              className="rounded-md border border-zinc-800 bg-zinc-950"
              classNames={{
                months: "relative flex flex-col sm:flex-row gap-4",
                month: "w-full",
                caption: "relative mx-10 mb-1 flex h-9 items-center justify-center",
                caption_label: "text-sm font-medium",
                nav: "absolute top-0 flex w-full justify-between",
                nav_button_previous: cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
                ),
                nav_button_next: cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
                ),
                table: "w-full border-collapse space-y-1",
                head_row: "flex",
                head_cell: "text-zinc-400 w-9 font-normal text-[0.8rem]",
                row: "flex w-full mt-2",
                cell: "text-center text-sm relative p-0 [&:has([aria-selected])]:bg-zinc-800 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md",
                day: "h-9 w-9 p-0 font-normal",
                day_range_end: "day-range-end",
                day_selected: "bg-white text-zinc-900 hover:bg-white hover:text-zinc-900 focus:bg-white focus:text-zinc-900 rounded-lg",
                day_today: "bg-zinc-800 text-white",
                day_outside: "text-zinc-400 opacity-50",
                day_disabled: "text-zinc-400 opacity-50",
                day_hidden: "invisible",
                day_range_middle: "day-range-middle",
                day_range_start: "day-range-start",
              }}
            />
          </div>
        </div>

        <div className="border-t border-zinc-800 p-6 pt-4 mt-6">
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {mode === 'create' ? 'Create' :
               mode === 'edit' ? 'Save' :
               'Duplicate'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
} 
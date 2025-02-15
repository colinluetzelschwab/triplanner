"use client"

import { useState, useEffect } from "react"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Plus, Trash2, ArrowDown, ArrowUp } from "lucide-react"
import { v4 as uuidv4 } from 'uuid'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { toast } from "sonner"
import { saveWorkout } from "@/lib/db"
import { Sport, Interval, Block, Workout, ZONES } from "@/lib/types"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

interface WorkoutFormDialogProps {
  mode: 'create' | 'edit' | 'duplicate'
  workout?: Workout | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: () => void
}

interface SwimInterval extends Interval {
  unit: 'time' | 'distance'
  distance?: number
}

interface RepeatConfig {
  count: number
  interval: {
    duration: string
    distance?: number
    intensity: {
      type: 'zone' | 'pace' | 'power'
      value: string
    }
  }
  recovery: {
    duration: string
    skipLast: boolean
    intensity: {
      type: 'zone'
      value: string
    }
  }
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

  useEffect(() => {
    if (workout && open) {
      setTitle(mode === 'duplicate' ? `${workout.title} (Copy)` : workout.title)
      setType(workout.type)
      setBlocks(workout.blocks.map(block => ({
        ...block,
        id: mode === 'edit' ? block.id : uuidv4()
      })))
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
        blocks
      })
      onSave()
      onOpenChange(false)
      toast.success(`Workout ${mode === 'create' ? 'created' : mode === 'edit' ? 'updated' : 'duplicated'}`)
    } catch (error) {
      toast.error("Failed to save workout")
    }
  }

  const addBlock = (type: 'warmup' | 'mainset' | 'cooldown') => {
    const newBlock = {
      id: uuidv4(),
      type,
      intervals: [{
        id: uuidv4(),
        duration: type === 'warmup' ? '00:10' : '00:05', // 10min warmup, 5min cooldown
        intensity: { type: 'zone', value: 'z1' },
        unit: type === 'mainset' && workout?.type === 'swim' ? 'distance' : 'time',
        distance: type === 'mainset' && workout?.type === 'swim' ? 100 : undefined
      }]
    }
    setBlocks([...blocks, newBlock])
  }

  const addInterval = (blockId: string, withRepeat: boolean) => {
    const newBlocks = blocks.map(block => {
      if (block.id === blockId) {
        const isMainSet = block.type === 'mainset'
        const defaultInterval: Interval = {
          id: uuidv4(),
          duration: block.type === 'warmup' ? '00:10' : '00:05',
          intensity: getDefaultIntensity(type, block.type),
        }

        if (withRepeat) {
          defaultInterval.repeats = {
            count: 6,
            recovery: {
              duration: '00:01:00',
              skipLast: true,
              intensity: {
                type: 'zone',
                value: 'z1'
              }
            }
          }
        }

        if (type === 'swim' && isMainSet) {
          defaultInterval.unit = 'distance'
          defaultInterval.distance = 100
        }

        return {
          ...block,
          intervals: [...block.intervals, defaultInterval]
        }
      }
      return block
    })
    setBlocks(newBlocks)
  }

  const getDefaultIntensity = (sport: Sport, blockType: string) => {
    switch (sport) {
      case 'swim':
        return {
          type: 'pace',
          value: blockType === 'mainset' ? '2:00' : '2:15'
        }
      case 'bike':
        return {
          type: 'power',
          value: blockType === 'mainset' ? 'z3' : 'z2'
        }
      case 'run':
        return {
          type: 'pace',
          value: blockType === 'mainset' ? '5:00' : '6:00'
        }
    }
  }

  const getDefaultRepeats = (sport: Sport): RepeatConfig => {
    switch (sport) {
      case 'swim':
        return {
          count: 4,
          interval: {
            duration: '00:02',
            distance: 100,
            intensity: { type: 'pace', value: '1:45' }
          },
          recovery: {
            duration: '00:20',
            skipLast: true,
            intensity: { type: 'zone', value: 'z1' }
          }
        }
      case 'bike':
        return {
          count: 6,
          interval: {
            duration: '00:03',
            intensity: { type: 'power', value: 'z4' }
          },
          recovery: {
            duration: '00:02',
            skipLast: true,
            intensity: { type: 'zone', value: 'z1' }
          }
        }
      case 'run':
        return {
          count: 8,
          interval: {
            duration: '00:03',
            intensity: { type: 'pace', value: '4:30' }
          },
          recovery: {
            duration: '00:01',
            skipLast: true,
            intensity: { type: 'zone', value: 'z2' }
          }
        }
    }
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

  const moveInterval = (blockId: string, fromIndex: number, toIndex: number) => {
    const newBlocks = blocks.map(block => {
      if (block.id === blockId) {
        const intervals = [...block.intervals]
        const [movedInterval] = intervals.splice(fromIndex, 1)
        intervals.splice(toIndex, 0, movedInterval)
        return { ...block, intervals }
      }
      return block
    })
    setBlocks(newBlocks)
  }

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const currentIndex = blocks.findIndex(block => block.id === blockId)
    if (currentIndex === -1) return
    
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
    if (newIndex < 0 || newIndex >= blocks.length) return
    
    const newBlocks = [...blocks]
    const [movedBlock] = newBlocks.splice(currentIndex, 1)
    newBlocks.splice(newIndex, 0, movedBlock)
    setBlocks(newBlocks)
  }

  const SwimDistanceInput = ({ value, onChange }: { 
    value: number, 
    onChange: (value: number) => void 
  }) => (
    <Select value={value.toString()} onValueChange={(v) => onChange(parseInt(v))}>
      <SelectTrigger className="w-[100px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {[50, 100, 200, 300, 400].map(d => (
          <SelectItem key={d} value={d.toString()}>{d}m</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  const BlockTypeButtons = ({ onAdd }: { onAdd: (type: 'warmup' | 'mainset' | 'cooldown') => void }) => (
    <div className="flex gap-2 mb-4">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onAdd('warmup')}
        className="w-full"
      >
        Add Warm Up
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onAdd('mainset')}
        className="w-full"
      >
        Add Main Set
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onAdd('cooldown')}
        className="w-full"
      >
        Add Cool Down
      </Button>
    </div>
  )

  const RepeatConfig = ({ 
    interval,
    blockId,
    intervalId,
    onUpdate,
    onDelete
  }: {
    interval: Interval
    blockId: string
    intervalId: string
    onUpdate: (updates: Partial<Interval>) => void
    onDelete: () => void
  }) => {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div className="text-sm font-medium">Repeat Interval</div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="h-8 w-8 text-zinc-400 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Effort Duration</div>
            <Input
              type="time"
              step="1"
              value={interval.duration}
              onChange={(e) => onUpdate({
                duration: e.target.value
              })}
            />
          </div>
          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Effort Zone</div>
            <Select
              value={interval.intensity.value}
              onValueChange={(value) => onUpdate({
                intensity: { ...interval.intensity, value }
              })}
            >
              <SelectTrigger>
                <SelectValue />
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
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Recovery Duration</div>
            <Input
              type="time"
              step="1"
              value={interval.repeats?.recovery.duration}
              onChange={(e) => onUpdate({
                repeats: {
                  ...interval.repeats,
                  recovery: {
                    ...interval.repeats!.recovery,
                    duration: e.target.value
                  }
                }
              })}
            />
          </div>
          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Recovery Zone</div>
            <Select
              value={interval.repeats?.recovery.intensity.value}
              onValueChange={(value) => onUpdate({
                repeats: {
                  ...interval.repeats,
                  recovery: {
                    ...interval.repeats!.recovery,
                    intensity: { ...interval.repeats!.recovery.intensity, value }
                  }
                }
              })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="z1">Zone 1</SelectItem>
                <SelectItem value="z2">Zone 2</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm text-zinc-400">Repetitions</div>
          <Input
            type="number"
            min={2}
            max={20}
            value={interval.repeats?.count || 2}
            onChange={(e) => onUpdate({
              repeats: {
                ...interval.repeats,
                count: parseInt(e.target.value)
              }
            })}
            className="w-[100px]"
          />
        </div>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Create Workout' :
             mode === 'edit' ? 'Edit Workout' :
             'Duplicate Workout'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-6 overflow-y-auto pr-2" style={{ maxHeight: 'calc(90vh - 200px)' }}>
          <div className="space-y-4">
            <Input
              placeholder="Workout Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            
            <Select
              value={type}
              onValueChange={(value: Sport) => setType(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="swim">Swim</SelectItem>
                <SelectItem value="bike">Bike</SelectItem>
                <SelectItem value="run">Run</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-4">
            <BlockTypeButtons onAdd={addBlock} />
            
            <div className="space-y-6 mt-6">
              {blocks.map((block, index) => (
                <div key={block.id} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="font-medium text-zinc-200 capitalize">
                        {block.type}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => moveBlock(block.id, 'up')}
                          disabled={index === 0}
                          className="h-8 w-8"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => moveBlock(block.id, 'down')}
                          disabled={index === blocks.length - 1}
                          className="h-8 w-8"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeBlock(block.id)}
                      className="h-8 w-8"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {block.intervals.map((interval, intervalIndex) => (
                      <div key={interval.id}>
                        {interval.repeats ? (
                          <RepeatConfig
                            interval={interval}
                            blockId={block.id}
                            intervalId={interval.id}
                            onUpdate={(updates) => updateInterval(block.id, interval.id, updates)}
                            onDelete={() => removeInterval(block.id, interval.id)}
                          />
                        ) : (
                          <div className="grid grid-cols-[auto_1fr_auto] gap-4 items-center">
                            {type === 'swim' && block.type === 'mainset' ? (
                              <SwimDistanceInput
                                value={interval.distance || 100}
                                onChange={(distance) => updateInterval(block.id, interval.id, { distance })}
                              />
                            ) : (
                              <Input
                                type="time"
                                step="1"
                                value={interval.duration}
                                onChange={(e) => updateInterval(block.id, interval.id, {
                                  duration: e.target.value
                                })}
                                className="w-[100px]"
                              />
                            )}

                            <Select
                              value={interval.intensity.value}
                              onValueChange={(value) => updateInterval(block.id, interval.id, {
                                intensity: { ...interval.intensity, value }
                              })}
                            >
                              <SelectTrigger>
                                <SelectValue />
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
                              </SelectContent>
                            </Select>

                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeInterval(block.id, interval.id)}
                              className="h-8 w-8"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addInterval(block.id, false)}
                        className="w-full"
                      >
                        Add Interval
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addInterval(block.id, true)}
                        className="w-full"
                      >
                        Add Repeat
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
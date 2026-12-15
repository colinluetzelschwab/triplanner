"use client"

import { useState, useEffect } from "react"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Plus, Trash2, ArrowDown, ArrowUp, ChevronDown, ChevronUp } from "lucide-react"
import { v4 as uuidv4 } from 'uuid'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { toast } from "sonner"
import { workoutsDB } from "@/lib/db"
import { Sport, Interval, Block, Workout } from "@/lib/types"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { 
  SWIM_DISTANCES, 
  SWIM_ZONES, 
  getDefaultSwimInterval, 
  getDefaultSwimRepeat 
} from "@/lib/workout-profiles/swim"
import type { SwimInterval } from "@/lib/workout-profiles/swim"

interface WorkoutFormDialogProps {
  mode: 'create' | 'edit' | 'duplicate'
  workout?: Workout | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: () => void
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

interface BlockRepeat {
  count: number
  recovery: {
    unit: 'time' | 'distance'
    duration?: string
    distance?: number
    intensity: {
      type: 'zone'
      value: string
    }
  }
}

interface Interval {
  id: string
  duration: string
  intensity: {
    type: 'zone' | 'pace' | 'power'
    value: string
  }
  repeats?: {
    count: number
    interval?: {  // The inner repeat interval
      duration: string
      intensity: {
        type: 'zone' | 'pace' | 'power'
        value: string
      }
      repeats?: {
        count: number
        recovery: {
          duration: number | string
          intensity: {
            type: 'zone'
            value: string
          }
        }
      }
    }
    recovery: {
      duration: number | string
      intensity: {
        type: 'zone'
        value: string
      }
    }
  }
  notes?: string
}

export function WorkoutFormDialog({
  mode,
  workout,
  open,
  onOpenChange,
  onSave
}: WorkoutFormDialogProps) {
  const [title, setTitle] = useState("")
  const [type, setType] = useState<Sport | ''>('')
  const [blocks, setBlocks] = useState<Block[]>([])
  const [poolLength, setPoolLength] = useState<25 | 50>(25)
  const [collapsedBlocks, setCollapsedBlocks] = useState<string[]>([])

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
      setType('')
      setBlocks([])
    }
  }, [workout, open, mode])

  const handleSave = async () => {
    if (!title) {
      toast.error("Title is required")
      return
    }

    try {
      await workoutsDB.save({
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
        let defaultInterval: Interval = {
          id: uuidv4(),
          duration: '05:00',
          intensity: {
            type: 'zone',
            value: 'z1'
          }
        }

        if (type === 'swim') {
          defaultInterval = getDefaultSwimInterval(block.type)
          if (withRepeat) {
            defaultInterval.repeats = getDefaultSwimRepeat(block.type)
          }
        } else if (type === 'run' || type === 'bike') {
          defaultInterval = {
            ...defaultInterval,
            intensity: {
              type: 'zone',
              value: block.type === 'mainset' ? 'z3' : 'z1'
            }
          }
          if (withRepeat) {
            defaultInterval.repeats = {
              count: block.type === 'mainset' ? 4 : 2,
              recovery: {
                duration: type === 'bike' ? 60 : 30,
                intensity: {
                  type: 'zone',
                  value: 'z1'
                }
              }
            }
          }
        }

        if (type === 'bike' && withRepeat) {
          defaultInterval = {
            id: uuidv4(),
            duration: '00:30', // 30 sec work interval
            intensity: {
              type: 'zone',
              value: 'z5'  // Z5 for work interval
            },
            repeats: {
              count: 5,  // Inner repeat (5x)
              recovery: {
                duration: 30,  // 30 sec recovery
                intensity: {
                  type: 'zone',
                  value: 'z3'  // Z3 for recovery
                }
              }
            }
          }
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

  const deleteInterval = (blockId: string, intervalId: string) => {
    setBlocks(prev => prev.map(block => {
      if (block.id === blockId) {
        if (block.intervals.length <= 1) {
          toast.error("Cannot delete the last interval in a block")
          return block
        }
        return {
          ...block,
          intervals: block.intervals.filter(interval => interval.id !== intervalId)
        }
      }
      return block
    }))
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

  const toggleBlockCollapse = (blockId: string) => {
    setCollapsedBlocks(prev => 
      prev.includes(blockId) 
        ? prev.filter(id => id !== blockId)
        : [...prev, blockId]
    )
  }

  const updateBlock = (blockId: string, updates: Partial<Block>) => {
    const newBlocks = blocks.map(block => {
      if (block.id === blockId) {
        return { ...block, ...updates }
      }
      return block
    })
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

  const getIntensityColor = (zone: string) => {
    switch (zone) {
      case 'z1': return 'bg-blue-500/20 text-blue-500'
      case 'z2': return 'bg-green-500/20 text-green-500'
      case 'z3': return 'bg-yellow-500/20 text-yellow-500'
      case 'z4': return 'bg-orange-500/20 text-orange-500'
      case 'z5': return 'bg-red-500/20 text-red-500'
      default: return 'bg-zinc-500/20 text-zinc-400'
    }
  }

  const renderSwimIntervalFields = (block: Block, interval: SwimInterval) => {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Type</div>
            <Select
              value={interval.unit}
              onValueChange={(value: 'time' | 'distance') => 
                updateInterval(block.id, interval.id, {
                  unit: value,
                  ...(value === 'time' ? { distance: undefined } : { duration: undefined })
                })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="distance">Distance</SelectItem>
                <SelectItem value="time">Time</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="text-sm text-zinc-400">
              {interval.unit === 'distance' ? 'Distance (m)' : 'Duration'}
            </div>
            {interval.unit === 'distance' ? (
              <Select
                value={interval.distance?.toString()}
                onValueChange={(v) => updateInterval(block.id, interval.id, {
                  distance: parseInt(v)
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SWIM_DISTANCES.map(d => (
                    <SelectItem key={d} value={d.toString()}>{d}m</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type="text"
                placeholder="MM:SS"
                value={interval.duration}
                onChange={(e) => {
                  const value = e.target.value
                  if (/^\d{0,2}:\d{0,2}$/.test(value)) {
                    updateInterval(block.id, interval.id, {
                      duration: value
                    })
                  }
                }}
              />
            )}
          </div>

          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Zone</div>
            <Select
              value={interval.intensity.value}
              onValueChange={(value) => updateInterval(block.id, interval.id, {
                intensity: { type: 'zone', value }
              })}
            >
              <SelectTrigger className={getIntensityColor(interval.intensity.value)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SWIM_ZONES).map(([zone, def]) => (
                  <SelectItem key={zone} value={zone}>
                    <div className="flex flex-col">
                      <div>{def.name} ({zone.toUpperCase()})</div>
                      <div className="text-xs text-zinc-400">
                        Pace: {def.range.pace}
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {interval.repeats && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm text-zinc-400">Repetitions</div>
              <Input
                type="number"
                min={2}
                max={20}
                value={interval.repeats.count.toString()}
                onChange={(e) => updateInterval(block.id, interval.id, {
                  repeats: {
                    ...interval.repeats,
                    count: parseInt(e.target.value) || 2
                  }
                })}
              />
            </div>

            <div className="space-y-2">
              <div className="text-sm text-zinc-400">Rest (seconds)</div>
              <Input
                type="number"
                min={0}
                max={300}
                value={interval.repeats.recovery.duration.toString()}
                onChange={(e) => updateInterval(block.id, interval.id, {
                  repeats: {
                    ...interval.repeats,
                    recovery: {
                      ...interval.repeats.recovery,
                      duration: parseInt(e.target.value) || 0
                    }
                  }
                })}
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-sm text-zinc-400">Notes</div>
          <Input
            placeholder="e.g., with paddles, drill, etc."
            value={interval.notes || ''}
            onChange={(e) => updateInterval(block.id, interval.id, {
              notes: e.target.value
            })}
          />
        </div>
      </div>
    )
  }

  const renderRunIntervalFields = (block: Block, interval: Interval) => {
    if (!interval.intensity) {
      interval.intensity = {
        type: 'zone',
        value: 'z1'
      }
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Duration (MM:SS)</div>
            <Input
              placeholder="05:00"
              value={interval.duration || ''}
              onChange={(e) => {
                const value = e.target.value
                if (/^\d{0,2}:\d{0,2}$/.test(value)) {
                  updateInterval(block.id, interval.id, {
                    duration: value
                  })
                }
              }}
            />
          </div>

          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Zone</div>
            <Select
              value={interval.intensity.value}
              onValueChange={(value) => updateInterval(block.id, interval.id, {
                intensity: { ...interval.intensity, value }
              })}
            >
              <SelectTrigger className={getIntensityColor(interval.intensity.value)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SWIM_ZONES).map(([zone, def]) => (
                  <SelectItem key={zone} value={zone}>
                    {zone.toUpperCase()} - {def.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {interval.repeats && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm text-zinc-400">Repetitions</div>
                <Input
                  type="number"
                  min={2}
                  max={20}
                  value={interval.repeats.count.toString()}
                  onChange={(e) => updateInterval(block.id, interval.id, {
                    repeats: {
                      ...interval.repeats,
                      count: parseInt(e.target.value) || 2
                    }
                  })}
                />
              </div>

              <div className="space-y-2">
                <div className="text-sm text-zinc-400">Rest (seconds)</div>
                <Input
                  type="number"
                  min={0}
                  max={300}
                  value={interval.repeats.recovery.duration.toString()}
                  onChange={(e) => updateInterval(block.id, interval.id, {
                    repeats: {
                      ...interval.repeats,
                      recovery: {
                        ...interval.repeats.recovery,
                        duration: parseInt(e.target.value) || 0
                      }
                    }
                  })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm text-zinc-400">Recovery Zone</div>
              <Select
                value={interval.repeats.recovery.intensity.value}
                onValueChange={(value) => updateInterval(block.id, interval.id, {
                  repeats: {
                    ...interval.repeats,
                    recovery: {
                      ...interval.repeats.recovery,
                      intensity: { type: 'zone', value }
                    }
                  }
                })}
              >
                <SelectTrigger className={getIntensityColor(interval.repeats.recovery.intensity.value)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SWIM_ZONES).map(([zone, def]) => (
                    <SelectItem key={zone} value={zone}>
                      {zone.toUpperCase()} - {def.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-sm text-zinc-400">Notes</div>
          <Input
            placeholder="e.g., easy pace, hill repeats, etc."
            value={interval.notes || ''}
            onChange={(e) => updateInterval(block.id, interval.id, {
              notes: e.target.value
            })}
          />
        </div>
      </div>
    )
  }

  const renderBikeIntervalFields = (block: Block, interval: Interval) => {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Duration (MM:SS)</div>
            <Input
              placeholder="05:00"
              value={interval.duration || ''}
              onChange={(e) => updateInterval(block.id, interval.id, {
                duration: e.target.value
              })}
            />
          </div>

          <div className="space-y-2">
            <div className="text-sm text-zinc-400">Zone</div>
            <Select
              value={interval.intensity.value}
              onValueChange={(value) => updateInterval(block.id, interval.id, {
                intensity: { type: 'zone', value }
              })}
            >
              <SelectTrigger className={getIntensityColor(interval.intensity.value)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {['z1', 'z2', 'z3', 'z4', 'z5'].map((zone) => (
                  <SelectItem key={zone} value={zone}>
                    {zone.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {interval.repeats && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm text-zinc-400">Repetitions</div>
              <Input
                type="number"
                min={2}
                max={20}
                value={interval.repeats.count.toString()}
                onChange={(e) => updateInterval(block.id, interval.id, {
                  repeats: {
                    ...interval.repeats,
                    count: parseInt(e.target.value) || 2
                  }
                })}
              />
            </div>

            <div className="space-y-2">
              <div className="text-sm text-zinc-400">Rest (seconds)</div>
              <Input
                type="number"
                min={0}
                max={300}
                value={interval.repeats.recovery.duration.toString()}
                onChange={(e) => updateInterval(block.id, interval.id, {
                  repeats: {
                    ...interval.repeats,
                    recovery: {
                      ...interval.repeats.recovery,
                      duration: parseInt(e.target.value) || 0
                    }
                  }
                })}
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-sm text-zinc-400">Notes</div>
          <Input
            placeholder="e.g., easy pace, hill repeats, etc."
            value={interval.notes || ''}
            onChange={(e) => updateInterval(block.id, interval.id, {
              notes: e.target.value
            })}
          />
        </div>
      </div>
    )
  }

  const renderRepeatFields = (block: Block, interval: Interval) => {
    if (!interval.repeats) return null

    return (
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-sm text-zinc-400">Repetitions</div>
          <Input
            type="number"
            min={1}
            max={20}
            value={interval.repeats.count}
            onChange={(e) => updateInterval(block.id, interval.id, {
              repeats: {
                ...interval.repeats,
                count: parseInt(e.target.value) || 1
              }
            })}
          />
        </div>

        <div className="space-y-2">
          <div className="text-sm text-zinc-400">Recovery (seconds)</div>
          <Input
            type="number"
            min={0}
            max={300}
            value={interval.repeats.recovery.duration}
            onChange={(e) => updateInterval(block.id, interval.id, {
              repeats: {
                ...interval.repeats,
                recovery: {
                  ...interval.repeats.recovery,
                  duration: parseInt(e.target.value) || 0
                }
              }
            })}
          />
        </div>

        <div className="space-y-2">
          <div className="text-sm text-zinc-400">Recovery Zone</div>
          <Select
            value={interval.repeats.recovery.intensity.value}
            onValueChange={(value) => updateInterval(block.id, interval.id, {
              repeats: {
                ...interval.repeats,
                recovery: {
                  ...interval.repeats.recovery,
                  intensity: { type: 'zone', value }
                }
              }
            })}
          >
            <SelectTrigger className={getIntensityColor(interval.repeats.recovery.intensity.value)}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="z1">Zone 1</SelectItem>
              <SelectItem value="z2">Zone 2</SelectItem>
              <SelectItem value="z3">Zone 3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    )
  }

  const renderIntervalFields = (block: Block, interval: Interval) => {
    if (!type) return null
    
    switch (type) {
      case 'swim':
        return renderSwimIntervalFields(block, interval as SwimInterval)
      case 'run':
        return renderRunIntervalFields(block, interval)
      case 'bike':
        return renderBikeIntervalFields(block, interval)
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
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
                <div 
                  key={block.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-900/50 overflow-hidden"
                >
                  <div className="bg-zinc-800/50 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleBlockCollapse(block.id)}
                          className="h-8 w-8 p-0"
                        >
                          {collapsedBlocks.includes(block.id) 
                            ? <ChevronDown className="h-4 w-4" />
                            : <ChevronUp className="h-4 w-4" />
                          }
                        </Button>
                        <h3 className="font-semibold capitalize">
                          {block.type}
                          {block.repeats?.count > 1 && ` (${block.repeats.count}×)`}
                        </h3>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {block.repeats && (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min={1}
                              max={20}
                              className="w-16 h-8"
                              value={block.repeats.count}
                              onChange={(e) => {
                                const count = Math.max(1, Math.min(20, parseInt(e.target.value) || 1))
                                setBlocks(prev => prev.map(b => 
                                  b.id === block.id 
                                    ? { 
                                        ...b, 
                                        repeats: { 
                                          ...b.repeats!, 
                                          count 
                                        } 
                                      }
                                    : b
                                ))
                              }}
                            />
                          </div>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const updatedBlock = {
                              ...block,
                              repeats: block.repeats 
                                ? undefined 
                                : {
                                    count: 1,
                                    recovery: {
                                      unit: 'time',
                                      duration: '01:00',
                                      intensity: { type: 'zone', value: 'z1' }
                                    }
                                  }
                            }
                            setBlocks(prev => prev.map(b => 
                              b.id === block.id ? updatedBlock : b
                            ))
                          }}
                        >
                          {block.repeats ? 'Remove Repeat' : 'Repeat Block'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeBlock(block.id)}
                          className="h-8 w-8"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {!collapsedBlocks.includes(block.id) && (
                    <div className="p-4 space-y-4">
                      {block.intervals.map((interval, iIndex) => (
                        <div 
                          key={interval.id}
                          className="p-4 bg-zinc-800/30 rounded-lg relative group"
                        >
                          <div className="absolute -left-2 top-1/2 -translate-y-1/2 bg-zinc-700 text-xs px-1.5 py-0.5 rounded">
                            {iIndex + 1}
                          </div>
                          
                          <div className="absolute -right-2 -top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="destructive"
                              size="icon"
                              className="h-6 w-6 rounded-full"
                              onClick={() => deleteInterval(block.id, interval.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          {renderIntervalFields(block, interval)}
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
                  )}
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
"use client"

import { useState } from "react"
import { Input } from "./ui/input"
import { Textarea } from "./ui/textarea"
import { Button } from "./ui/button"
import { Calendar } from "./ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Plus, Trash2, ArrowDown, ArrowUp, Copy } from "lucide-react"
import { v4 as uuidv4 } from 'uuid'
import { toast } from "sonner"
import { saveWorkout } from "@/lib/db"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"

interface Block {
  id: string
  type: 'warmup' | 'work' | 'rest' | 'cooldown'
  duration: string
  intensity: {
    type: 'power' | 'pace' | 'hr' | 'rpe'
    value: string
  }
  repeats?: number
  description?: string
}

interface CreateWorkoutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}

export function CreateWorkoutDialog({
  open,
  onOpenChange,
  onCreated
}: CreateWorkoutDialogProps) {
  const [title, setTitle] = useState("")
  const [type, setType] = useState<'swim' | 'bike' | 'run'>('bike')
  const [date, setDate] = useState<Date>(new Date())
  const [description, setDescription] = useState("")
  const [blocks, setBlocks] = useState<Block[]>([
    { id: uuidv4(), type: 'warmup', duration: '10:00', intensity: { type: 'rpe', value: '2' } },
    { id: uuidv4(), type: 'work', duration: '00:00', intensity: { type: 'power', value: '' } },
    { id: uuidv4(), type: 'cooldown', duration: '10:00', intensity: { type: 'rpe', value: '2' } }
  ])

  const addBlock = (type: Block['type'], position: number) => {
    const newBlock: Block = {
      id: uuidv4(),
      type,
      duration: '00:00',
      intensity: { type: type === 'bike' ? 'power' : 'pace', value: '' }
    }
    const newBlocks = [...blocks]
    newBlocks.splice(position, 0, newBlock)
    setBlocks(newBlocks)
  }

  const updateBlock = (id: string, updates: Partial<Block>) => {
    setBlocks(blocks.map(block => 
      block.id === id ? { ...block, ...updates } : block
    ))
  }

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter(block => block.id !== id))
  }

  const duplicateBlock = (id: string) => {
    const blockToDuplicate = blocks.find(block => block.id === id)
    if (!blockToDuplicate) return

    const newBlock = {
      ...blockToDuplicate,
      id: uuidv4()
    }
    const index = blocks.findIndex(block => block.id === id)
    const newBlocks = [...blocks]
    newBlocks.splice(index + 1, 0, newBlock)
    setBlocks(newBlocks)
  }

  const handleSave = async () => {
    if (!title || !type) {
      toast.error("Please fill in all required fields")
      return
    }

    const workout = {
      id: uuidv4(),
      title,
      type,
      date: format(date, 'yyyy-MM-dd'),
      description,
      intervals: blocks.map(block => ({
        id: block.id,
        type: block.type,
        repeats: block.repeats,
        metrics: {
          time: block.duration,
          [block.intensity.type]: block.intensity.value
        }
      }))
    }

    try {
      await saveWorkout(workout)
      toast.success("Workout created successfully!")
      onCreated()
      onOpenChange(false)
    } catch (error) {
      toast.error("Failed to create workout")
    }
  }

  const getBlockColor = (type: string) => {
    const colors = {
      warmup: '#60A5FA',    // blue-400
      work: '#8B5CF6',      // violet-500
      rest: '#10B981',      // emerald-500
      cooldown: '#60A5FA'   // blue-400
    }
    return colors[type as keyof typeof colors] || '#6B7280'
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>Create Workout</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input
              placeholder="Workout Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Select value={type} onValueChange={(value: 'swim' | 'bike' | 'run') => setType(value)}>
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

          <div className="space-y-4">
            <div className="text-sm font-medium text-zinc-300">Workout Structure</div>
            <div className="relative h-40 w-full bg-zinc-900/50 rounded-lg">
              {blocks.map((block, index) => {
                const repeats = block.repeats || 1
                const width = (1 / blocks.length) * 100

                return Array.from({ length: repeats }).map((_, repIndex) => (
                  <div
                    key={`${block.id}-${repIndex}`}
                    className="absolute bottom-0 border-r border-zinc-800"
                    style={{
                      left: `${(index + (repIndex / repeats)) * width}%`,
                      width: `${width / repeats}%`,
                      height: block.type === 'work' ? '90%' : 
                             block.type === 'rest' ? '30%' : 
                             block.type === 'warmup' ? '50%' : '40%',
                      backgroundColor: getBlockColor(block.type),
                      opacity: 0.8,
                    }}
                  >
                    <div className="absolute bottom-full mb-1 text-xs text-zinc-400 transform -rotate-90 origin-bottom-left">
                      {block.type}
                    </div>
                  </div>
                ))}
              ))}
            </div>

            <div className="flex items-center gap-4 mb-4">
              <Select value={blocks[0].type} onValueChange={(v: any) => updateBlock(blocks[0].id, { type: v })}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="warmup">Warm Up</SelectItem>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="rest">Rest</SelectItem>
                  <SelectItem value="cooldown">Cool Down</SelectItem>
                </SelectContent>
              </Select>

              <Input
                type="text"
                placeholder="Duration (mm:ss)"
                className="w-[120px]"
                value={blocks[0].duration}
                onChange={(e) => updateBlock(blocks[0].id, { duration: e.target.value })}
              />

              {blocks[0].type === 'work' && (
                <>
                  <Input
                    type="number"
                    placeholder="Repeats"
                    className="w-[100px]"
                    value={blocks[0].repeats || ''}
                    onChange={(e) => updateBlock(blocks[0].id, { repeats: parseInt(e.target.value) || undefined })}
                  />

                  <Select 
                    value={blocks[0].intensity.type} 
                    onValueChange={(v: any) => updateBlock(blocks[0].id, { 
                      intensity: { ...blocks[0].intensity, type: v } 
                    })}
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {type === 'bike' && <SelectItem value="power">Power</SelectItem>}
                      {(type === 'run' || type === 'swim') && <SelectItem value="pace">Pace</SelectItem>}
                      <SelectItem value="hr">Heart Rate</SelectItem>
                      <SelectItem value="rpe">RPE</SelectItem>
                    </SelectContent>
                  </Select>

                  <Input
                    type="text"
                    placeholder={
                      blocks[0].intensity.type === 'power' ? 'Watts' :
                      blocks[0].intensity.type === 'pace' ? 'min/km' :
                      blocks[0].intensity.type === 'hr' ? 'BPM' : 'RPE (1-10)'
                    }
                    className="w-[100px]"
                    value={blocks[0].intensity.value}
                    onChange={(e) => updateBlock(blocks[0].id, { 
                      intensity: { ...blocks[0].intensity, value: e.target.value } 
                    })}
                  />
                </>
              )}

              <div className="flex gap-2 ml-auto">
                <Button variant="ghost" size="icon" onClick={() => duplicateBlock(blocks[0].id)}>
                  <Copy className="h-4 w-4" />
                </Button>
                {blocks.length > 3 && (
                  <Button variant="ghost" size="icon" onClick={() => removeBlock(blocks[0].id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <Textarea
              placeholder="Block description (e.g., 'Build effort every minute')"
              value={blocks[0].description || ''}
              onChange={(e) => updateBlock(blocks[0].id, { description: e.target.value })}
              className="h-20"
            />
          </div>

          <Textarea
            placeholder="Workout description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="h-20"
          />

          <div className="flex justify-end">
            <Button onClick={handleSave}>Create Workout</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
} 
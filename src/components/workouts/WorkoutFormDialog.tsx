"use client"

import { useEffect, useState } from "react"
import { v4 as uuidv4 } from "uuid"
import { toast } from "sonner"
import { ArrowDown, ArrowUp, Plus, Repeat, Trash2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { workoutsDB } from "@/lib/db"
import { Block, BlockType, Interval, Sport, Workout } from "@/lib/types"
import { cn, formatDurationFromSeconds, calculateWorkoutDurationInSeconds } from "@/lib/utils"
import { ZONE_KEYS, ZONE_NAMES, zoneStyle } from "@/lib/zones"
import { SPORTS } from "@/lib/sports"
import { WorkoutIntensityGraph } from "./WorkoutIntensityGraph"

const SWIM_DISTANCES = [25, 50, 75, 100, 150, 200, 300, 400, 500, 800, 1000]

const BLOCK_LABELS: Record<BlockType, string> = {
  warmup: "Warm-up",
  mainset: "Main set",
  cooldown: "Cool-down",
}

interface WorkoutFormDialogProps {
  mode: "create" | "edit" | "duplicate"
  workout?: Workout | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave?: (workout: Workout) => void
}

function newInterval(sport: Sport, blockType: BlockType, withRepeat: boolean): Interval {
  const main = blockType === "mainset"
  const interval: Interval =
    sport === "swim"
      ? { id: uuidv4(), unit: "distance", distance: main ? 100 : 200, intensity: { type: "zone", value: main ? "z3" : "z1" } }
      : { id: uuidv4(), unit: "time", duration: main ? "05:00" : "10:00", intensity: { type: "zone", value: main ? "z3" : "z1" } }

  if (withRepeat) {
    interval.repeats = {
      count: main ? 4 : 2,
      recovery: { duration: sport === "swim" ? 20 : sport === "bike" ? 120 : 90, intensity: { type: "zone", value: "z1" } },
    }
    if (sport !== "swim") interval.duration = "03:00"
    interval.intensity.value = "z4"
  }
  return interval
}

function newBlock(sport: Sport, type: BlockType): Block {
  return { id: uuidv4(), type, intervals: [newInterval(sport, type, false)] }
}

export function WorkoutFormDialog({ mode, workout, open, onOpenChange, onSave }: WorkoutFormDialogProps) {
  const [title, setTitle] = useState("")
  const [sport, setSport] = useState<Sport>("run")
  const [blocks, setBlocks] = useState<Block[]>([])

  useEffect(() => {
    if (!open) return
    if (workout) {
      setTitle(mode === "duplicate" ? `${workout.title} (copy)` : workout.title)
      setSport(workout.type)
      setBlocks(structuredClone(workout.blocks))
    } else {
      setTitle("")
      setSport("run")
      setBlocks([newBlock("run", "warmup"), newBlock("run", "mainset"), newBlock("run", "cooldown")])
    }
  }, [workout, open, mode])

  const changeSport = (next: Sport) => {
    setSport(next)
    // Swim sets are distance-based, bike and run sets time-based.
    setBlocks((prev) =>
      prev.map((block) => ({
        ...block,
        intervals: block.intervals.map((interval) => ({
          ...newInterval(next, block.type, !!interval.repeats),
          id: interval.id,
          intensity: interval.intensity,
          notes: interval.notes,
        })),
      })),
    )
  }

  const updateBlock = (blockId: string, update: (block: Block) => Block) =>
    setBlocks((prev) => prev.map((b) => (b.id === blockId ? update(b) : b)))

  const updateInterval = (blockId: string, intervalId: string, changes: Partial<Interval>) =>
    updateBlock(blockId, (block) => ({
      ...block,
      intervals: block.intervals.map((i) => (i.id === intervalId ? { ...i, ...changes } : i)),
    }))

  const moveBlock = (index: number, direction: -1 | 1) =>
    setBlocks((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error("Give the workout a title")
      return
    }
    if (blocks.length === 0) {
      toast.error("Add at least one block")
      return
    }
    const now = new Date().toISOString()
    const saved: Workout = {
      ...(mode === "edit" && workout ? workout : {}),
      id: mode === "edit" && workout ? workout.id : uuidv4(),
      title: title.trim(),
      type: sport,
      blocks,
      // A duplicate goes to the library, not onto the original's day.
      date: mode === "edit" ? workout?.date : undefined,
      templateId: mode === "edit" ? workout?.templateId : undefined,
      createdAt: mode === "edit" && workout?.createdAt ? workout.createdAt : now,
      updatedAt: now,
    }
    try {
      await workoutsDB.save(saved)
      onSave?.(saved)
      onOpenChange(false)
      toast.success(mode === "edit" ? "Workout saved" : "Workout added to the library")
    } catch {
      toast.error("Couldn't save the workout")
    }
  }

  const total = calculateWorkoutDurationInSeconds(blocks)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-2xl flex-col gap-0 overflow-hidden p-0"
        // Editing usually means changing a set, not the title, so don't pop the keyboard.
        onOpenAutoFocus={(e) => mode !== "create" && e.preventDefault()}
      >
        <DialogHeader className="border-b border-zinc-800 px-5 py-4 text-left">
          <DialogTitle>
            {mode === "create" ? "New workout" : mode === "edit" ? "Edit workout" : "Duplicate workout"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
            <div className="space-y-1.5">
              <Label htmlFor="workout-title">Title</Label>
              <Input
                id="workout-title"
                placeholder="e.g. Threshold repeats"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Sport</Label>
              <Select value={sport} onValueChange={(v) => changeSport(v as Sport)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SPORTS.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-zinc-400">Profile</span>
              <span className="tabular-nums text-zinc-300">{total > 0 ? formatDurationFromSeconds(total) : "–"}</span>
            </div>
            <WorkoutIntensityGraph blocks={blocks} variant="profile" />
          </div>

          <div className="space-y-3">
            {blocks.map((block, index) => (
              <section key={block.id} className="rounded-lg border border-zinc-800">
                <header className="flex items-center gap-1 border-b border-zinc-800 py-2 pl-3 pr-1.5 sm:gap-2 sm:pr-3">
                  <h3 className="mr-auto truncate text-sm font-medium">{BLOCK_LABELS[block.type]}</h3>
                  {block.repeats && (
                    <label className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <span className="hidden sm:inline">Rounds</span>
                      <Input
                        aria-label="Rounds"
                        type="number"
                        min={2}
                        max={20}
                        className="h-8 w-14"
                        value={block.repeats.count}
                        onChange={(e) =>
                          updateBlock(block.id, (b) => ({
                            ...b,
                            repeats: { ...b.repeats!, count: Math.max(2, Math.min(20, Number(e.target.value) || 2)) },
                          }))
                        }
                      />
                      <span className="sm:hidden">×</span>
                    </label>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={block.repeats ? "Single round" : "Repeat block"}
                    className={cn("gap-1.5 px-2 sm:px-3", block.repeats && "text-zinc-100")}
                    onClick={() =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        repeats: b.repeats
                          ? undefined
                          : { count: 2, recovery: { unit: "time", duration: "02:00", intensity: { type: "zone", value: "z1" } } },
                      }))
                    }
                  >
                    <Repeat className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{block.repeats ? "Single round" : "Repeat block"}</span>
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Move block up" disabled={index === 0} onClick={() => moveBlock(index, -1)}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Move block down" disabled={index === blocks.length - 1} onClick={() => moveBlock(index, 1)}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:text-rose-400"
                    aria-label="Remove block"
                    onClick={() => setBlocks((prev) => prev.filter((b) => b.id !== block.id))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </header>

                <div className="divide-y divide-zinc-800/70">
                  {block.intervals.map((interval) => (
                    <IntervalFields
                      key={interval.id}
                      sport={sport}
                      interval={interval}
                      canDelete={block.intervals.length > 1}
                      onChange={(changes) => updateInterval(block.id, interval.id, changes)}
                      onDelete={() =>
                        updateBlock(block.id, (b) => ({ ...b, intervals: b.intervals.filter((i) => i.id !== interval.id) }))
                      }
                    />
                  ))}
                </div>

                <div className="flex gap-2 border-t border-zinc-800 p-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-zinc-400"
                    onClick={() =>
                      updateBlock(block.id, (b) => ({ ...b, intervals: [...b.intervals, newInterval(sport, b.type, false)] }))
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Step
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-zinc-400"
                    onClick={() =>
                      updateBlock(block.id, (b) => ({ ...b, intervals: [...b.intervals, newInterval(sport, b.type, true)] }))
                    }
                  >
                    <Repeat className="h-3.5 w-3.5" /> Repeats
                  </Button>
                </div>
              </section>
            ))}

            <div className="flex flex-wrap gap-2">
              {(Object.keys(BLOCK_LABELS) as BlockType[]).map((type) => (
                <Button key={type} variant="outline" size="sm" className="gap-1.5" onClick={() => setBlocks((prev) => [...prev, newBlock(sport, type)])}>
                  <Plus className="h-3.5 w-3.5" /> {BLOCK_LABELS[type]}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <footer className="flex justify-end gap-2 border-t border-zinc-800 px-5 py-3">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>{mode === "edit" ? "Save" : "Add to library"}</Button>
        </footer>
      </DialogContent>
    </Dialog>
  )
}

interface IntervalFieldsProps {
  sport: Sport
  interval: Interval
  canDelete: boolean
  onChange: (changes: Partial<Interval>) => void
  onDelete: () => void
}

function IntervalFields({ sport, interval, canDelete, onChange, onDelete }: IntervalFieldsProps) {
  const byDistance = interval.unit === "distance"

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 p-3 sm:items-end",
        interval.repeats
          ? "sm:grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,1.6fr)_5.5rem]"
          : "sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]",
      )}
    >
      {interval.repeats && (
        <Field label="Reps">
          <Input
            type="number"
            min={2}
            max={40}
            value={interval.repeats.count}
            onChange={(e) =>
              onChange({ repeats: { ...interval.repeats!, count: Math.max(2, Math.min(40, Number(e.target.value) || 2)) } })
            }
          />
        </Field>
      )}

      {sport === "swim" && byDistance ? (
        <Field label="Distance">
          <Select value={String(interval.distance ?? 100)} onValueChange={(v) => onChange({ distance: Number(v) })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SWIM_DISTANCES.map((d) => (
                <SelectItem key={d} value={String(d)}>
                  {d} m
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      ) : (
        <Field label="Time (mm:ss)">
          <Input
            inputMode="numeric"
            placeholder="05:00"
            value={interval.duration ?? ""}
            onChange={(e) => {
              if (/^\d{0,3}(:\d{0,2})?$/.test(e.target.value)) onChange({ duration: e.target.value })
            }}
          />
        </Field>
      )}

      <Field label="Zone">
        <ZoneSelect sport={sport} value={interval.intensity.value} onChange={(value) => onChange({ intensity: { type: "zone", value } })} />
      </Field>

      {interval.repeats && (
        <Field label="Rest (s)">
          <Input
            type="number"
            min={0}
            max={600}
            value={interval.repeats.recovery.duration}
            onChange={(e) =>
              onChange({
                repeats: {
                  ...interval.repeats!,
                  recovery: { ...interval.repeats!.recovery, duration: Math.max(0, Number(e.target.value) || 0) },
                },
              })
            }
          />
        </Field>
      )}

      <div className="col-span-full flex gap-2">
        <Input
          aria-label="Note"
          placeholder="Note (optional)"
          value={interval.notes ?? ""}
          onChange={(e) => onChange({ notes: e.target.value })}
        />
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 shrink-0 text-zinc-500 hover:text-rose-400"
          aria-label="Remove step"
          disabled={!canDelete}
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="text-xs text-zinc-400">{label}</div>
      {children}
    </div>
  )
}

function ZoneSelect({ sport, value, onChange }: { sport: Sport; value: string; onChange: (value: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <span className="flex min-w-0 items-center gap-2 whitespace-nowrap">
          <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: zoneStyle(value).color }} />
          <span className="truncate">
            <SelectValue />
          </span>
        </span>
      </SelectTrigger>
      <SelectContent>
        {ZONE_KEYS.map((zone) => (
          <SelectItem key={zone} value={zone}>
            {zone.toUpperCase()} {ZONE_NAMES[sport][zone]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

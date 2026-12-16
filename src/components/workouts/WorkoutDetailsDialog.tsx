"use client"

import { format, parseISO } from "date-fns"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Block, Interval, Workout } from "@/lib/types"
import {
  calculateWorkoutDurationInSeconds,
  cn,
  formatClock,
  formatDurationFromSeconds,
  parseDuration,
  workoutDistance,
  zoneDistribution,
} from "@/lib/utils"
import { sportIcon, sportLabel } from "@/lib/sports"
import { zoneName, zoneStyle } from "@/lib/zones"
import { WorkoutIntensityGraph } from "./WorkoutIntensityGraph"

const BLOCK_LABELS: Record<string, string> = { warmup: "Warm-up", mainset: "Main set", cooldown: "Cool-down" }

interface WorkoutDetailsDialogProps {
  workout: Workout | null
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Extra buttons in the footer, e.g. Edit or Remove from plan. */
  actions?: React.ReactNode
}

export function WorkoutDetailsDialog({ workout, open, onOpenChange, actions }: WorkoutDetailsDialogProps) {
  if (!workout) return null

  const Icon = sportIcon(workout.type)
  const seconds = calculateWorkoutDurationInSeconds(workout.blocks)
  const distance = workout.type === "swim" ? workoutDistance(workout.blocks) : 0
  const zones = zoneDistribution(workout.blocks)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="space-y-1 border-b border-zinc-800 px-5 py-4 text-left">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Icon className="h-3.5 w-3.5" />
            {sportLabel(workout.type)}
            {workout.date && <span>· {format(parseISO(workout.date), "EEEE d MMMM")}</span>}
          </div>
          <DialogTitle className="text-lg">{workout.title}</DialogTitle>
          {workout.description && <DialogDescription>{workout.description}</DialogDescription>}
        </DialogHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <dl className={cn("grid gap-3 text-sm", distance ? "grid-cols-3" : "grid-cols-2")}>
            <Stat label="Duration" value={formatDurationFromSeconds(seconds)} />
            {distance > 0 && <Stat label="Distance" value={`${distance.toLocaleString("en")} m`} />}
            <Stat
              label="Hardest zone"
              value={zones.length ? zones[zones.length - 1].zone.toUpperCase() : "–"}
            />
          </dl>

          <div className="space-y-2">
            <WorkoutIntensityGraph blocks={workout.blocks} variant="profile" />
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
              {zones.map((z) => (
                <li key={z.zone} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: zoneStyle(z.zone).color }} />
                  {z.zone.toUpperCase()} {zoneName(workout.type, z.zone)}
                  <span className="tabular-nums text-zinc-500">{Math.round(z.share * 100)}%</span>
                </li>
              ))}
            </ul>
          </div>

          <ol className="space-y-4">
            {workout.blocks.map((block) => (
              <BlockSummary key={block.id} block={block} />
            ))}
          </ol>
        </div>

        {actions && <footer className="flex justify-end gap-2 border-t border-zinc-800 px-5 py-3">{actions}</footer>}
      </DialogContent>
    </Dialog>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-zinc-900 px-3 py-2">
      <dt className="text-xs text-zinc-400">{label}</dt>
      <dd className="mt-0.5 font-medium tabular-nums">{value}</dd>
    </div>
  )
}

function BlockSummary({ block }: { block: Block }) {
  return (
    <li>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="font-medium">{BLOCK_LABELS[block.type] ?? block.type}</span>
        {block.repeats && (
          <span className="text-xs text-zinc-400">
            {block.repeats.count} rounds
            {block.repeats.recovery.duration && `, ${block.repeats.recovery.duration} between`}
          </span>
        )}
      </div>
      <ul className="space-y-1">
        {block.intervals.map((interval) => (
          <li
            key={interval.id}
            className="flex items-start gap-3 rounded-md bg-zinc-900 px-3 py-2 text-sm"
          >
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: zoneStyle(interval.intensity.value).color }} />
            <span className="flex-1">
              {describe(interval)}
              {interval.notes && <span className="text-zinc-400"> · {interval.notes}</span>}
            </span>
          </li>
        ))}
      </ul>
    </li>
  )
}

function describe(interval: Interval) {
  const effort =
    interval.unit === "distance" ? `${interval.distance} m` : formatClock(parseDuration(interval.duration))
  const zone = interval.intensity.value.toUpperCase()
  if (!interval.repeats) return `${effort} ${zone}`
  const rest = interval.repeats.recovery.duration
  return `${interval.repeats.count} × ${effort} ${zone}${rest ? `, ${rest} s rest` : ""}`
}

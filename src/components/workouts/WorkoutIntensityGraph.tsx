"use client"

import { Block } from "@/lib/types"
import { cn, workoutSegments, zoneDistribution } from "@/lib/utils"
import { zoneStyle } from "@/lib/zones"

const ZONE_HEIGHT: Record<string, string> = {
  z1: "h-1/6",
  z2: "h-2/6",
  z3: "h-3/6",
  z4: "h-4/6",
  z5: "h-5/6",
  z6: "h-full",
}

interface WorkoutIntensityGraphProps {
  blocks: Block[]
  /**
   * "bar": one thin strip showing time in each zone (cards).
   * "profile": the session over time, bar height by zone (details, editor).
   */
  variant?: "bar" | "profile"
  className?: string
}

export function WorkoutIntensityGraph({ blocks, variant = "bar", className }: WorkoutIntensityGraphProps) {
  if (variant === "bar") {
    const zones = zoneDistribution(blocks)
    if (zones.length === 0) return <div className={cn("h-1.5 rounded-full bg-zinc-800", className)} />
    return (
      <div className={cn("flex h-1.5 gap-px overflow-hidden rounded-full", className)} aria-hidden>
        {zones.map((z) => (
          <div key={z.zone} className={zoneStyle(z.zone).bar} style={{ width: `${z.share * 100}%` }} />
        ))}
      </div>
    )
  }

  const segments = workoutSegments(blocks)
  const total = segments.reduce((sum, s) => sum + s.seconds, 0)
  if (total === 0) return <div className={cn("h-24 rounded-md border border-dashed border-zinc-800", className)} />

  return (
    <div className={cn("flex h-24 items-end gap-px", className)} role="img" aria-label="Workout intensity profile">
      {segments.map((s, i) => (
        <div
          key={i}
          className={cn(
            "rounded-t-[2px]",
            zoneStyle(s.zone).bar,
            ZONE_HEIGHT[s.zone] ?? "h-1/6",
            s.recovery && "opacity-60",
          )}
          style={{ width: `${(s.seconds / total) * 100}%`, minWidth: 2 }}
        />
      ))}
    </div>
  )
}

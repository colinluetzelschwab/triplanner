"use client"

import { useState } from "react"
import { format, parseISO } from "date-fns"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SportFilter, SportFilterValue } from "@/components/SportFilter"
import { WorkoutIntensityGraph } from "@/components/workouts/WorkoutIntensityGraph"
import { Workout } from "@/lib/types"
import { getFormattedWorkoutDuration } from "@/lib/utils"
import { sportIcon } from "@/lib/sports"

interface AddWorkoutDialogProps {
  day: string | null
  library: Workout[]
  onOpenChange: (open: boolean) => void
  onPick: (workout: Workout, day: string) => void
}

export function AddWorkoutDialog({ day, library, onOpenChange, onPick }: AddWorkoutDialogProps) {
  const [filter, setFilter] = useState<SportFilterValue>("all")
  const shown = filter === "all" ? library : library.filter((w) => w.type === filter)

  return (
    <Dialog open={!!day} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88dvh] w-[calc(100vw-1.5rem)] max-w-lg flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="space-y-3 border-b border-zinc-800 px-5 py-4 text-left">
          <DialogTitle>Add to {day ? format(parseISO(day), "EEEE d MMMM") : ""}</DialogTitle>
          <SportFilter value={filter} onChange={setFilter} />
        </DialogHeader>
        <ul className="flex-1 divide-y divide-zinc-800/70 overflow-y-auto">
          {shown.map((w) => {
            const Icon = sportIcon(w.type)
            return (
              <li key={w.id}>
                <button
                  type="button"
                  onClick={() => day && onPick(w, day)}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-zinc-900"
                >
                  <Icon className="h-4 w-4 shrink-0 text-zinc-400" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{w.title}</span>
                    <WorkoutIntensityGraph blocks={w.blocks} className="mt-1.5 h-1 max-w-48" />
                  </span>
                  <span className="text-xs tabular-nums text-zinc-400">{getFormattedWorkoutDuration(w)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { cn } from "@/lib/utils"
import { SPORTS } from "@/lib/sports"
import { ActivitySport } from "@/lib/types"

export type SportFilterValue = "all" | ActivitySport

interface SportFilterProps {
  value: SportFilterValue
  onChange: (value: SportFilterValue) => void
  counts?: Record<string, number>
  includeOther?: boolean
}

export function SportFilter({ value, onChange, counts, includeOther = false }: SportFilterProps) {
  const options: { id: SportFilterValue; label: string }[] = [
    { id: "all", label: "All" },
    ...SPORTS.map((s) => ({ id: s.id, label: s.label })),
    ...(includeOther ? [{ id: "other" as const, label: "Other" }] : []),
  ]

  return (
    <div role="tablist" aria-label="Filter by sport" className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map((o) => {
        const active = value === o.id
        return (
          <button
            key={o.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.id)}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors",
              active
                ? "border-zinc-100 bg-zinc-100 text-zinc-900"
                : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100",
            )}
          >
            {o.label}
            {counts?.[o.id] !== undefined && (
              <span className={cn("tabular-nums", active ? "text-zinc-500" : "text-zinc-600")}>{counts[o.id]}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

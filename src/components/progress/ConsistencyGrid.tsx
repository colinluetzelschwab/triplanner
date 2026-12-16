"use client"

import { useState } from "react"
import { addDays, differenceInCalendarWeeks, format } from "date-fns"
import { DayVolume } from "@/lib/progress"
import { isoDay } from "@/lib/week"
import { formatDurationFromSeconds } from "@/lib/utils"
import { INK, Tooltip, useWidth } from "./chart"

const LABEL_W = 30
const TOP = 18
const GAP = 3

/** Sequential, one hue: more hours, brighter cell. */
const STEPS = [
  { below: 0.75, fill: "#3f3f46", label: "Under 45m" },
  { below: 1.5, fill: "#71717a", label: "45m to 1h 30m" },
  { below: 2.5, fill: "#a1a1aa", label: "1h 30m to 2h 30m" },
  { below: Infinity, fill: "#f4f4f5", label: "2h 30m or more" },
]
const fillFor = (hours: number) => (hours <= 0 ? INK.grid : STEPS.find((s) => hours < s.below)!.fill)

function layoutCells(start: Date, today: Date, cols: number) {
  const todayIso = isoDay(today)
  const cells: { day: string; col: number; row: number }[] = []
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < 7; row++) {
      const day = isoDay(addDays(start, col * 7 + row))
      if (day <= todayIso) cells.push({ day, col, row })
    }
  }
  return cells
}

/** First week of each month, thinned so labels keep 40px apart. */
function monthLabels(start: Date, cols: number, pitch: number) {
  const months: { col: number; label: string }[] = []
  let lastCol = -Infinity
  for (let col = 0; col < cols; col++) {
    const monday = addDays(start, col * 7)
    const newMonth = col === 0 || addDays(monday, -7).getMonth() !== monday.getMonth()
    if (!newMonth || (col - lastCol) * pitch < 40) continue
    months.push({ col, label: format(monday, monday.getMonth() === 0 || col === 0 ? "MMM yyyy" : "MMM") })
    lastCol = col + (col === 0 ? 2 : 0)
  }
  return months
}

/** Every day in the range as a cell, weeks as columns, Monday on top. */
export function ConsistencyGrid({ start, today, days }: { start: Date; today: Date; days: Map<string, DayVolume> }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = useState<{ day: string; x: number; y: number } | null>(null)

  const cols = differenceInCalendarWeeks(today, start, { weekStartsOn: 1 }) + 1
  const cellW = Math.max(6, Math.floor((width - LABEL_W) / cols) - GAP)
  const cell = Math.min(16, cellW)
  const pitch = cellW + GAP
  const rowPitch = cell + GAP
  const svgWidth = LABEL_W + cols * pitch
  const height = TOP + 7 * rowPitch

  const cells = layoutCells(start, today, cols)
  const months = monthLabels(start, cols, pitch)

  const activeDays = cells.filter((c) => (days.get(c.day)?.hours ?? 0) > 0).length
  const info = active ? days.get(active.day) : undefined

  return (
    <div>
      <div ref={ref} className="relative overflow-x-auto [scrollbar-width:thin]">
        {width > 0 && (
          <svg
            width={svgWidth}
            height={height}
            role="img"
            aria-label={`Trained on ${activeDays} of ${cells.length} days.`}
            className="block"
            onPointerLeave={() => setActive(null)}
          >
            {["Mon", "Wed", "Fri", "Sun"].map((label, i) => (
              <text key={label} x={0} y={TOP + i * 2 * rowPitch + cell / 2} dy="0.32em" fontSize={10} fill={INK.label}>
                {label}
              </text>
            ))}
            {months.map((m) => (
              <text key={m.col} x={LABEL_W + m.col * pitch} y={11} fontSize={11} fill={INK.label}>
                {m.label}
              </text>
            ))}
            {cells.map(({ day, col, row }) => {
              const hours = days.get(day)?.hours ?? 0
              const cx = LABEL_W + col * pitch
              const cy = TOP + row * rowPitch
              return (
                <rect
                  key={day}
                  x={cx}
                  y={cy}
                  width={cellW}
                  height={cell}
                  rx={2}
                  fill={fillFor(hours)}
                  stroke={active?.day === day ? INK.primary : "none"}
                  strokeWidth={1.5}
                  onPointerEnter={() => setActive({ day, x: cx + cellW / 2, y: cy + cell + 6 })}
                  onPointerDown={() => setActive({ day, x: cx + cellW / 2, y: cy + cell + 6 })}
                />
              )
            })}
          </svg>
        )}
        {width === 0 && <div style={{ height: 150 }} />}

        {active && (
          <Tooltip x={active.x} y={active.y} width={Math.max(width, svgWidth)}>
            <p className="font-medium text-zinc-100">{format(new Date(`${active.day}T00:00:00`), "EEE d MMM yyyy")}</p>
            {info ? (
              <>
                <p className="mb-1 tabular-nums text-zinc-300">{formatDurationFromSeconds(info.hours * 3600, 1)}</p>
                {info.titles.slice(0, 3).map((t, i) => (
                  <p key={i} className="truncate text-zinc-500">
                    {t}
                  </p>
                ))}
              </>
            ) : (
              <p className="text-zinc-500">Rest</p>
            )}
          </Tooltip>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
        <span>
          Trained on <span className="tabular-nums text-zinc-300">{activeDays}</span> of{" "}
          <span className="tabular-nums">{cells.length}</span> days
        </span>
        <span className="flex items-center gap-1.5" aria-label="Scale: brighter cells mean more hours">
          Less
          {[INK.grid, ...STEPS.map((s) => s.fill)].map((fill) => (
            <span key={fill} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: fill }} />
          ))}
          More
        </span>
      </div>
    </div>
  )
}

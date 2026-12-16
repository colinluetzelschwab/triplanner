"use client"

import { useState } from "react"
import { format, parseISO } from "date-fns"
import { WeekVolume, linear, niceTicks } from "@/lib/progress"
import { formatDurationFromSeconds } from "@/lib/utils"
import { sportLabel } from "@/lib/sports"
import { ActivitySport } from "@/lib/types"
import { INK, Tooltip, TooltipRow, barPath, useWidth } from "./chart"

const HEIGHT = 200
const BASE = { top: 12, right: 76, bottom: 26, left: 32 }
const ORDER: ActivitySport[] = ["swim", "bike", "run", "other"]

/** One column per week. The current week is drawn muted since it isn't over. */
export function WeeklyHoursChart({ weeks }: { weeks: WeekVolume[] }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)

  // On narrow screens the average label moves inside the plot.
  const narrow = width < 520
  const M = narrow ? { ...BASE, right: 12 } : BASE
  const n = weeks.length
  const done = weeks.slice(0, -1)
  const average = done.length ? done.reduce((t, w) => t + w.total, 0) / done.length : 0

  const ticks = niceTicks(0, Math.max(2, ...weeks.map((w) => w.total)) * 1.05, 4)
  const top = ticks[ticks.length - 1]
  const y = linear(0, top, HEIGHT - M.bottom, M.top)

  const band = (width - M.left - M.right) / Math.max(1, n)
  const barWidth = Math.max(1, Math.min(24, band - 2, band * 0.7))
  const bx = (i: number) => M.left + band * i + (band - barWidth) / 2

  const months: { i: number; label: string }[] = []
  let lastX = -Infinity
  weeks.forEach((w, i) => {
    const start = parseISO(w.weekStart)
    const prev = i ? parseISO(weeks[i - 1].weekStart) : null
    if (prev && prev.getMonth() === start.getMonth()) return
    const cx = bx(i) + barWidth / 2
    if (cx - lastX < 44) return
    months.push({ i, label: format(start, start.getMonth() === 0 || i === 0 ? "MMM yyyy" : "MMM") })
    lastX = cx + (i === 0 ? 28 : 0)
  })

  const w = active !== null ? weeks[active] : null

  return (
    <div ref={ref} className="relative min-w-0 overflow-hidden">
      {width > 0 && n > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Weekly training hours, average ${average.toFixed(1)} hours over ${done.length} completed weeks.`}
          className="block touch-pan-y"
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke={INK.grid} strokeWidth={1} />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={INK.label} className="tabular-nums">
                {t}h
              </text>
            </g>
          ))}
          {months.map((m) => (
            <text key={m.i} x={bx(m.i)} y={HEIGHT - 6} fontSize={11} fill={INK.label}>
              {m.label}
            </text>
          ))}

          {weeks.map((week, i) => (
            <path
              key={week.weekStart}
              d={barPath(bx(i), y(week.total), barWidth, y(0) - y(week.total))}
              fill={i === n - 1 ? INK.muted : active === i ? "#ffffff" : INK.primary}
              opacity={active === null || active === i ? 1 : 0.55}
            />
          ))}

          {average > 0 && (
            <g>
              <line
                x1={M.left}
                x2={width - M.right}
                y1={y(average)}
                y2={y(average)}
                stroke={INK.label}
                strokeWidth={1.5}
                strokeDasharray="6 4"
              />
              <text
                x={narrow ? width - M.right : width - M.right + 10}
                y={narrow ? y(average) - 6 : y(average)}
                dy={narrow ? 0 : "0.32em"}
                textAnchor={narrow ? "end" : "start"}
                fontSize={11}
                fill={INK.label}
                stroke={narrow ? INK.surface : "none"}
                strokeWidth={4}
                paintOrder="stroke"
              >
                Avg <tspan fill={INK.primary}>{average.toFixed(1)}h</tspan>
              </text>
            </g>
          )}

          {/* Hit areas: the whole column, not just the bar. */}
          {weeks.map((week, i) => (
            <rect
              key={week.weekStart}
              x={M.left + band * i}
              y={M.top}
              width={band}
              height={HEIGHT - M.top - M.bottom}
              fill="transparent"
              onPointerEnter={() => setActive(i)}
              onPointerDown={() => setActive(i)}
            />
          ))}
        </svg>
      )}
      {width === 0 && <div style={{ height: HEIGHT }} />}

      {w && active !== null && (
        <Tooltip x={bx(active) + barWidth / 2} y={4} width={width}>
          <p className="mb-1 font-medium text-zinc-100">
            Week of {format(parseISO(w.weekStart), "d MMM yyyy")}
            {active === n - 1 && <span className="font-normal text-zinc-500"> · so far</span>}
          </p>
          <TooltipRow label="Total" value={formatDurationFromSeconds(w.total * 3600, 1)} />
          {ORDER.filter((s) => w.bySport[s] > 0).map((s) => (
            <TooltipRow key={s} label={s === "other" ? "Other" : sportLabel(s)} value={formatDurationFromSeconds(w.bySport[s] * 3600, 1)} />
          ))}
          <TooltipRow label="Sessions" value={w.sessions} />
        </Tooltip>
      )}
    </div>
  )
}

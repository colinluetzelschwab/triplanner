"use client"

import { useState } from "react"
import { differenceInCalendarDays, format, parseISO } from "date-fns"
import { TrendPoint, linear, niceTicks } from "@/lib/progress"
import { formatPace } from "@/lib/zones"
import { sportLabel } from "@/lib/sports"
import { Sport } from "@/lib/types"
import { INK, Tooltip, TooltipRow, useWidth } from "./chart"

const HEIGHT = 170
const M = { top: 10, right: 8, bottom: 24, left: 40 }

const UNIT: Record<Sport, string> = { swim: "/100m", bike: "W", run: "/km" }
const THRESHOLD_NAME: Record<Sport, string> = { swim: "CSS", bike: "FTP", run: "Threshold" }

const isPace = (sport: Sport) => sport !== "bike"
const fmt = (sport: Sport, v: number) => (isPace(sport) ? formatPace(v) : `${Math.round(v)}`)

function paceTicks(min: number, max: number) {
  const step = [5, 10, 15, 30, 60].find((s) => (max - min) / s <= 4) ?? 60
  const ticks: number[] = []
  for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t)
  return ticks
}

/**
 * One dot per session, a line through the five-session average, and the
 * current threshold for reference. Pace axes run fast-at-top so up is better
 * on all three charts.
 */
export function TrendChart({
  sport,
  points,
  start,
  end,
  threshold,
}: {
  sport: Sport
  points: TrendPoint[]
  start: Date
  end: Date
  threshold?: number
}) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)

  const values = points.map((p) => p.value).concat(threshold ?? [])
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const pad = Math.max((hi - lo) * 0.1, isPace(sport) ? 5 : 10)
  const d0 = lo - pad
  const d1 = hi + pad
  const ticks = isPace(sport) ? paceTicks(d0, d1) : niceTicks(d0, d1, 3)

  const span = Math.max(1, differenceInCalendarDays(end, start))
  const x = (day: string) => linear(0, span, M.left, width - M.right)(differenceInCalendarDays(parseISO(day), start))
  // Faster pace (fewer seconds) and more power both sit higher.
  const y = isPace(sport) ? linear(d0, d1, M.top, HEIGHT - M.bottom) : linear(d0, d1, HEIGHT - M.bottom, M.top)

  const rolling = points.map((p, i) => `${i ? "L" : "M"}${x(p.day).toFixed(1)},${y(p.rolling).toFixed(1)}`).join("")

  function pick(clientX: number, rect: DOMRect) {
    const rel = clientX - rect.left
    let best = 0
    points.forEach((p, i) => {
      if (Math.abs(x(p.day) - rel) < Math.abs(x(points[best].day) - rel)) best = i
    })
    setActive(best)
  }

  const p = active !== null ? points[active] : null

  return (
    <div ref={ref} className="relative min-w-0 overflow-hidden">
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`${sportLabel(sport)}: ${points.length} sessions, five-session average now ${fmt(sport, points[points.length - 1].rolling)} ${UNIT[sport]}.`}
          className="block touch-pan-y"
          onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke={INK.grid} strokeWidth={1} />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={INK.label} className="tabular-nums">
                {fmt(sport, t)}
              </text>
            </g>
          ))}
          <text x={M.left} y={HEIGHT - 6} fontSize={11} fill={INK.label}>
            {format(start, "MMM yyyy")}
          </text>
          <text x={width - M.right} y={HEIGHT - 6} textAnchor="end" fontSize={11} fill={INK.label}>
            Today
          </text>

          {threshold !== undefined && (
            <g>
              <line
                x1={M.left}
                x2={width - M.right}
                y1={y(threshold)}
                y2={y(threshold)}
                stroke={INK.label}
                strokeWidth={1.5}
                strokeDasharray="6 4"
              />
            </g>
          )}

          {points.map((pt, i) => (
            <circle
              key={`${pt.day}-${i}`}
              cx={x(pt.day)}
              cy={y(pt.value)}
              r={active === i ? 5 : 3.5}
              fill={active === i ? INK.primary : INK.muted}
              stroke={INK.surface}
              strokeWidth={1.5}
            />
          ))}
          <path d={rolling} fill="none" stroke={INK.primary} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {threshold !== undefined && (
            <text
              x={width - M.right}
              y={y(threshold) - 6}
              textAnchor="end"
              fontSize={11}
              fill={INK.label}
              stroke={INK.surface}
              strokeWidth={4}
              paintOrder="stroke"
            >
              {THRESHOLD_NAME[sport]} <tspan fill={INK.primary}>{fmt(sport, threshold)}</tspan>
            </text>
          )}
        </svg>
      )}
      {width === 0 && <div style={{ height: HEIGHT }} />}

      {p && active !== null && (
        <Tooltip x={x(p.day)} y={4} width={width}>
          <p className="truncate font-medium text-zinc-100">{p.title}</p>
          <p className="mb-1 text-zinc-500">{format(parseISO(p.day), "EEE d MMM yyyy")}</p>
          <TooltipRow label="Session" value={`${fmt(sport, p.value)} ${UNIT[sport]}`} swatch={INK.muted} />
          <TooltipRow label="5-session avg" value={`${fmt(sport, p.rolling)} ${UNIT[sport]}`} swatch={INK.primary} />
        </Tooltip>
      )}
    </div>
  )
}

/** "0:12 faster", "+18 W". Positive means better. */
export function trendChange(sport: Sport, points: TrendPoint[]) {
  if (points.length < 2) return null
  const first = points[0].rolling
  const last = points[points.length - 1].rolling
  if (isPace(sport)) {
    const diff = first - last
    if (Math.abs(diff) < 1) return { text: "no change", better: null }
    return { text: `${formatPace(Math.abs(diff))} ${diff > 0 ? "faster" : "slower"}`, better: diff > 0 }
  }
  const diff = Math.round(last - first)
  if (diff === 0) return { text: "no change", better: null }
  return { text: `${diff > 0 ? "+" : "−"}${Math.abs(diff)} W`, better: diff > 0 }
}

export function trendLatest(sport: Sport, points: TrendPoint[]) {
  const last = points[points.length - 1]
  return `${fmt(sport, last.rolling)} ${UNIT[sport]}`
}

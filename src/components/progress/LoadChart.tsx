"use client"

import { useState } from "react"
import { format, parseISO } from "date-fns"
import { LoadPoint, linear, niceTicks } from "@/lib/progress"
import { INK, Tooltip, TooltipRow, useWidth } from "./chart"

const HEIGHT = 220
const BASE = { top: 12, right: 76, bottom: 26, left: 32 }

/** Fitness and fatigue over the range, one shared axis. */
export function LoadChart({ points }: { points: LoadPoint[] }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)

  // Narrow screens drop the end labels and their margin; the legend names both lines.
  const M = width < 520 ? { ...BASE, right: 12 } : BASE
  const n = points.length
  const max = Math.max(10, ...points.map((p) => Math.max(p.fitness, p.fatigue)))
  const ticks = niceTicks(0, max * 1.05, 4)
  const top = ticks[ticks.length - 1]

  const x = linear(0, Math.max(1, n - 1), M.left, width - M.right)
  const y = linear(0, top, HEIGHT - M.bottom, M.top)

  const line = (key: "fitness" | "fatigue") =>
    points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join("")
  const area = n ? `${line("fitness")}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z` : ""

  // Month labels, thinned so they never sit closer than 44px.
  const months: { i: number; label: string }[] = []
  let lastX = -Infinity
  points.forEach((p, i) => {
    if (!p.day.endsWith("-01") || x(i) - lastX < 44) return
    const date = parseISO(p.day)
    months.push({ i, label: format(date, date.getMonth() === 0 ? "yyyy" : "MMM") })
    lastX = x(i)
  })

  const last = points[n - 1]
  const endGap = last ? Math.abs(y(last.fitness) - y(last.fatigue)) : 0

  function pick(clientX: number, rect: DOMRect) {
    const rel = clientX - rect.left
    const i = Math.round(((rel - M.left) / Math.max(1, width - M.left - M.right)) * (n - 1))
    setActive(Math.min(n - 1, Math.max(0, i)))
  }

  const p = active !== null ? points[active] : null

  return (
    <div ref={ref} className="relative min-w-0 overflow-hidden">
      {width > 0 && n > 1 && (
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Fitness ${Math.round(last.fitness)}, fatigue ${Math.round(last.fatigue)} on ${format(parseISO(last.day), "d MMM yyyy")}. Use arrow keys to read earlier days.`}
          tabIndex={0}
          className="block touch-pan-y outline-none focus-visible:ring-1 focus-visible:ring-zinc-500"
          onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
            e.preventDefault()
            const step = e.key === "ArrowLeft" ? -1 : 1
            setActive((i) => Math.min(n - 1, Math.max(0, (i ?? n - 1) + step * (e.shiftKey ? 7 : 1))))
          }}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke={INK.grid} strokeWidth={1} />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={INK.label} className="tabular-nums">
                {t}
              </text>
            </g>
          ))}
          {months.map((m) => (
            <text key={m.i} x={x(m.i)} y={HEIGHT - 6} textAnchor="middle" fontSize={11} fill={INK.label}>
              {m.label}
            </text>
          ))}

          <path d={area} fill={INK.primary} opacity={0.1} />
          <path d={line("fatigue")} fill="none" stroke={INK.secondary} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <path d={line("fitness")} fill="none" stroke={INK.primary} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <g aria-hidden="true">
            {points.map((point, i) => (
              <circle key={`fatigue-${point.day}`} cx={x(i)} cy={y(point.fatigue)} r={1.25} fill={INK.secondary} />
            ))}
            {points.map((point, i) => (
              <circle key={`fitness-${point.day}`} cx={x(i)} cy={y(point.fitness)} r={1.45} fill={INK.primary} />
            ))}
          </g>

          {endGap >= 14 && M.right > 12 &&
            (["fitness", "fatigue"] as const).map((key) => (
              <text key={key} x={width - M.right + 10} y={y(last[key])} dy="0.32em" fontSize={11} fill={INK.label}>
                {key === "fitness" ? "Fitness" : "Fatigue"}{" "}
                <tspan fill={INK.primary} className="tabular-nums">
                  {Math.round(last[key])}
                </tspan>
              </text>
            ))}

          {p && active !== null && (
            <g>
              <line x1={x(active)} x2={x(active)} y1={M.top} y2={HEIGHT - M.bottom} stroke={INK.muted} strokeWidth={1} />
              <circle cx={x(active)} cy={y(p.fatigue)} r={4} fill={INK.secondary} stroke={INK.surface} strokeWidth={2} />
              <circle cx={x(active)} cy={y(p.fitness)} r={4} fill={INK.primary} stroke={INK.surface} strokeWidth={2} />
            </g>
          )}
        </svg>
      )}
      {width === 0 && <div style={{ height: HEIGHT }} />}

      {p && active !== null && (
        <Tooltip x={x(active)} y={4} width={width}>
          <p className="mb-1 font-medium text-zinc-100">{format(parseISO(p.day), "EEE d MMM yyyy")}</p>
          <TooltipRow label="Fitness" value={Math.round(p.fitness)} swatch={INK.primary} />
          <TooltipRow label="Fatigue" value={Math.round(p.fatigue)} swatch={INK.secondary} />
          <TooltipRow label="Form" value={formatSigned(p.fitness - p.fatigue)} />
          <TooltipRow label="Load that day" value={Math.round(p.load)} />
        </Tooltip>
      )}
    </div>
  )
}

export function formatSigned(v: number) {
  const r = Math.round(v)
  return r > 0 ? `+${r}` : r < 0 ? `−${Math.abs(r)}` : "0"
}

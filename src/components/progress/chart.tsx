"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/** Width of an element, so charts draw at real pixels and text never scales. */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/** Chart colours. Monochrome on purpose: hue is reserved for intensity zones. */
export const INK = {
  primary: "#f4f4f5", // zinc-100
  secondary: "#71717a", // zinc-500
  muted: "#52525b", // zinc-600
  grid: "#27272a", // zinc-800
  label: "#a1a1aa", // zinc-400
  surface: "hsl(var(--card))",
}

export function ChartCard({
  title,
  subtitle,
  aside,
  children,
  className,
}: {
  title: string
  subtitle?: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-zinc-800 bg-card p-4 sm:p-5", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 className="text-sm font-medium text-zinc-200">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** Positioned inside a relative chart container, kept within its edges. */
export function Tooltip({
  x,
  y,
  width,
  children,
}: {
  x: number
  y: number
  width: number
  children: React.ReactNode
}) {
  const boxWidth = 176
  const left = Math.min(Math.max(x - boxWidth / 2, 0), Math.max(0, width - boxWidth))
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 rounded-md border border-zinc-700 bg-zinc-900/95 px-3 py-2 text-xs shadow-lg backdrop-blur"
      style={{ left, top: y, width: boxWidth }}
    >
      {children}
    </div>
  )
}

export function TooltipRow({ label, value, swatch }: { label: string; value: React.ReactNode; swatch?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-0.5">
      <span className="flex items-center gap-1.5 text-zinc-400">
        {swatch && <span className="h-0.5 w-3 rounded-full" style={{ background: swatch }} />}
        {label}
      </span>
      <span className="tabular-nums text-zinc-100">{value}</span>
    </div>
  )
}

/** A short line key beside a series name. */
export function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-zinc-400">
      <span className="h-0.5 w-4 rounded-full" style={{ background: color }} />
      {label}
    </span>
  )
}

/** Column with a 4px rounded top and a square base. */
export function barPath(x: number, y: number, w: number, h: number) {
  if (h <= 0) return ""
  const r = Math.min(4, w / 2, h)
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
}

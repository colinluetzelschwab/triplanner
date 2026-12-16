"use client"

import { useMemo, useState } from "react"
import { Page } from "@/components/shell/Page"
import { Skeleton } from "@/components/ui/skeleton"
import { ChartCard, INK, LegendItem } from "@/components/progress/chart"
import { LoadChart, formatSigned } from "@/components/progress/LoadChart"
import { WeeklyHoursChart } from "@/components/progress/WeeklyHoursChart"
import { TrendChart, trendChange, trendLatest } from "@/components/progress/TrendChart"
import { ConsistencyGrid } from "@/components/progress/ConsistencyGrid"
import { useActivities } from "@/hooks/useActivities"
import { useThresholds } from "@/hooks/useThresholds"
import { RANGES, Range, dailyHours, loadSeries, rangeStart, thresholdValue, trendPoints, weeklyHours } from "@/lib/progress"
import { SPORTS } from "@/lib/sports"
import { isoDay } from "@/lib/week"
import { formatDurationFromSeconds, cn } from "@/lib/utils"

const TREND_TITLE = { swim: "Swim pace", bike: "Bike power", run: "Run pace" } as const

export default function ProgressPage() {
  const { activities, loading } = useActivities()
  const { current } = useThresholds()
  const [range, setRange] = useState<Range>("26w")

  const today = useMemo(() => new Date(), [])
  const start = useMemo(() => rangeStart(range, activities, today), [range, activities, today])
  const startIso = isoDay(start)

  const inRange = useMemo(() => activities.filter((a) => a.date.slice(0, 10) >= startIso), [activities, startIso])
  const load = useMemo(() => loadSeries(activities, today).filter((p) => p.day >= startIso), [activities, today, startIso])
  const weeks = useMemo(() => weeklyHours(activities, start, today), [activities, start, today])
  const days = useMemo(() => dailyHours(activities), [activities])
  const trends = useMemo(
    () => SPORTS.map((s) => ({ ...s, points: trendPoints(activities, s.id).filter((p) => p.day >= startIso) })),
    [activities, startIso],
  )

  const seconds = inRange.reduce((t, a) => t + a.duration, 0)
  // Same definition as the average line on the weekly chart: finished weeks only.
  const finished = weeks.slice(0, -1)
  const weeklyAverage = finished.reduce((t, w) => t + w.total, 0) / Math.max(1, finished.length)
  const first = load[0]
  const last = load[load.length - 1]

  return (
    <Page
      title="Progress"
      description="Training load, volume and pace from the imported Garmin sessions"
      actions={<RangeFilter value={range} onChange={setRange} />}
    >
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-72" />
          <Skeleton className="h-64" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Training time" value={formatDurationFromSeconds(seconds, 60).replace(" 00m", "")} note={`${weeklyAverage.toFixed(1)}h a week`} />
            <Stat label="Sessions" value={inRange.length} note={`${weeks.length} weeks`} />
            <Stat
              label="Fitness"
              value={last ? Math.round(last.fitness) : "–"}
              note={first && last ? `${formatSigned(last.fitness - first.fitness)} in range` : undefined}
            />
          </div>

          <ChartCard
            title="Fitness and fatigue"
            subtitle="Load is time weighted by heart rate. Fitness averages it over six weeks, fatigue over one."
            aside={
              <div className="flex gap-4">
                <LegendItem color={INK.primary} label="Fitness" />
                <LegendItem color={INK.secondary} label="Fatigue" />
              </div>
            }
          >
            <LoadChart points={load} />
          </ChartCard>

          <ChartCard title="Weekly hours" subtitle="All sports. The grey column is the current week so far.">
            <WeeklyHoursChart weeks={weeks} />
          </ChartCard>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {trends.map(({ id, icon: Icon, points }) => {
              const change = trendChange(id, points)
              return (
                <ChartCard
                  key={id}
                  title={TREND_TITLE[id]}
                  subtitle={`${points.length} sessions`}
                  aside={
                    points.length > 0 && (
                      <div className="text-right">
                        <p className="flex items-center justify-end gap-1.5 text-sm tabular-nums text-zinc-100">
                          <Icon className="h-3.5 w-3.5 text-zinc-500" />
                          {trendLatest(id, points)}
                        </p>
                        {change && (
                          <p className={cn("text-xs", change.better === null ? "text-zinc-500" : "text-zinc-300")}>{change.text}</p>
                        )}
                      </div>
                    )
                  }
                >
                  {points.length >= 2 ? (
                    <TrendChart sport={id} points={points} start={start} end={today} threshold={thresholdValue(current[id])} />
                  ) : (
                    <p className="flex h-[170px] items-center justify-center text-sm text-zinc-500">Not enough sessions in this range.</p>
                  )}
                </ChartCard>
              )
            })}
          </div>

          <ChartCard title="Consistency" subtitle="Hours trained per day.">
            <ConsistencyGrid start={start} today={today} days={days} />
          </ChartCard>
        </>
      )}
    </Page>
  )
}

function Stat({ label, value, note }: { label: string; value: React.ReactNode; note?: string }) {
  return (
    <div className="border-t border-zinc-700 bg-zinc-950/60 px-3 py-4 sm:px-4">
      <p className="font-mono text-xs text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-normal leading-none tracking-[-0.06em] tabular-nums sm:text-4xl">{value}</p>
      {note && <p className="mt-2 truncate font-mono text-xs text-zinc-500">{note}</p>}
    </div>
  )
}

function RangeFilter({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div role="tablist" aria-label="Time range" className="flex gap-1">
      {RANGES.map((r) => {
        const active = value === r.id
        return (
          <button
            key={r.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(r.id)}
            className={cn(
              "h-8 rounded-full border px-3 text-sm transition-colors",
              active ? "border-zinc-100 bg-zinc-100 text-zinc-900" : "border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100",
            )}
          >
            {r.label}
          </button>
        )
      })}
    </div>
  )
}

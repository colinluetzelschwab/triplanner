"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { format, parseISO } from "date-fns"
import { ArrowRight } from "lucide-react"
import { Page, Section } from "@/components/shell/Page"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { WeekBoard } from "@/components/planner/WeekBoard"
import { WeekTotals } from "@/components/planner/WeekTotals"
import { ActivityRow } from "@/components/activities/ActivityRow"
import { THRESHOLD_LABEL } from "@/components/thresholds/ThresholdFormDialog"
import { WorkoutDetailsDialog } from "@/components/workouts/WorkoutDetailsDialog"
import { useWorkouts } from "@/hooks/useWorkouts"
import { useActivities } from "@/hooks/useActivities"
import { useThresholds } from "@/hooks/useThresholds"
import { Workout } from "@/lib/types"
import { SPORTS } from "@/lib/sports"
import { inWeek, isoDay, weekLabel, weekStartOf, weekTotals } from "@/lib/week"
import { getFormattedWorkoutDuration } from "@/lib/utils"

export default function OverviewPage() {
  const { scheduled, loading } = useWorkouts()
  const { activities } = useActivities()
  const { current } = useThresholds()
  const [viewing, setViewing] = useState<Workout | null>(null)

  const weekStart = useMemo(() => weekStartOf(new Date()), [])
  const today = isoDay(new Date())
  const week = useMemo(() => scheduled.filter((w) => inWeek(w.date!, weekStart)), [scheduled, weekStart])
  const weekActivities = useMemo(() => activities.filter((a) => inWeek(a.date.slice(0, 10), weekStart)), [activities, weekStart])
  const todays = week.filter((w) => w.date === today)

  return (
    <Page
      title="This week"
      description={weekLabel(weekStart)}
      actions={
        <Button asChild variant="outline" className="gap-1.5">
          <Link href="/planner">
            Plan week <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      }
    >
      <Section title="Today">
        {loading ? (
          <Skeleton className="h-16" />
        ) : todays.length === 0 ? (
          <p className="rounded-lg border border-zinc-800 px-4 py-4 text-sm text-zinc-400">Nothing planned. Rest day.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {todays.map((w) => {
              const Icon = SPORTS.find((s) => s.id === w.type)!.icon
              return (
                <li key={w.id}>
                  <button
                    onClick={() => setViewing(w)}
                    className="flex w-full items-center gap-3 rounded-lg border border-zinc-800 bg-card px-4 py-3 text-left transition-colors hover:border-zinc-600"
                  >
                    <Icon className="h-5 w-5 text-zinc-400" />
                    <span className="flex-1">
                      <span className="block font-medium">{w.title}</span>
                      <span className="block text-sm text-zinc-400">{w.description}</span>
                    </span>
                    <span className="text-sm tabular-nums text-zinc-300">{getFormattedWorkoutDuration(w)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      <Section title="Done so far">
        <WeekTotals totals={weekTotals(week, weekActivities, weekStart)} />
      </Section>

      <Section title="Week">
        {loading ? <Skeleton className="h-[220px]" /> : <WeekBoard weekStart={weekStart} workouts={week} activities={weekActivities} onOpenWorkout={setViewing} />}
      </Section>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <Section
          title="Recent activities"
          action={
            <Link href="/activities" className="text-xs text-zinc-400 hover:text-zinc-100">
              All activities
            </Link>
          }
        >
          <ul className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
            {activities.slice(0, 6).map((a) => (
              <ActivityRow key={a.id} activity={a} dense />
            ))}
          </ul>
        </Section>

        <Section
          title="Zones"
          action={
            <Link href="/thresholds" className="text-xs text-zinc-400 hover:text-zinc-100">
              Edit
            </Link>
          }
        >
          <ul className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
            {SPORTS.map(({ id, label, icon: Icon }) => {
              const t = current[id]
              return (
                <li key={id} className="flex items-center gap-3 py-3 text-sm">
                  <Icon className="h-4 w-4 text-zinc-500" />
                  <span className="flex-1 text-zinc-400">
                    {label} {THRESHOLD_LABEL[id].name}
                  </span>
                  {t ? (
                    <span className="text-right tabular-nums">
                      {t.value} <span className="text-zinc-500">{THRESHOLD_LABEL[id].unit}</span>
                      <span className="block text-xs text-zinc-500">{format(parseISO(t.date), "d MMM yyyy")}</span>
                    </span>
                  ) : (
                    <span className="text-zinc-500">–</span>
                  )}
                </li>
              )
            })}
          </ul>
        </Section>
      </div>

      <WorkoutDetailsDialog workout={viewing} open={!!viewing} onOpenChange={(open) => !open && setViewing(null)} />
    </Page>
  )
}

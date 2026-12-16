"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { format, parseISO } from "date-fns"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Page, Section } from "@/components/shell/Page"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { WeekBoard } from "@/components/planner/WeekBoard"
import { WeekTotals } from "@/components/planner/WeekTotals"
import { ActivityRow } from "@/components/activities/ActivityRow"
import { LoadSnapshot } from "@/components/progress/LoadSnapshot"
import { WorkoutIntensityGraph } from "@/components/workouts/WorkoutIntensityGraph"
import { THRESHOLD_LABEL } from "@/components/thresholds/ThresholdFormDialog"
import { WorkoutDetailsDialog } from "@/components/workouts/WorkoutDetailsDialog"
import { useWorkouts } from "@/hooks/useWorkouts"
import { useActivities } from "@/hooks/useActivities"
import { useThresholds } from "@/hooks/useThresholds"
import { Workout } from "@/lib/types"
import { sportIcon, sportLabel, SPORTS } from "@/lib/sports"
import { inWeek, isoDay, weekStartOf, weekTotals } from "@/lib/week"
import { loadSeries } from "@/lib/progress"
import { getFormattedWorkoutDuration } from "@/lib/utils"

export default function OverviewPage() {
  const { scheduled, loading: workoutsLoading } = useWorkouts()
  const { activities, loading: activitiesLoading } = useActivities()
  const { current } = useThresholds()
  const [viewing, setViewing] = useState<Workout | null>(null)

  const todayDate = useMemo(() => new Date(), [])
  const today = isoDay(todayDate)
  const weekStart = useMemo(() => weekStartOf(todayDate), [todayDate])
  const week = useMemo(() => scheduled.filter((w) => w.date && inWeek(w.date, weekStart)), [scheduled, weekStart])
  const weekActivities = useMemo(
    () => activities.filter((a) => inWeek(a.date.slice(0, 10), weekStart)),
    [activities, weekStart],
  )
  const todays = useMemo(() => week.filter((w) => w.date === today), [week, today])
  const todaysActivities = useMemo(
    () => activities.filter((a) => a.date.slice(0, 10) === today),
    [activities, today],
  )
  const nextSession = useMemo(
    () =>
      scheduled
        .filter((w) => w.date && w.date > today)
        .sort((a, b) => a.date!.localeCompare(b.date!))[0] ?? null,
    [scheduled, today],
  )
  const recentLoad = useMemo(() => loadSeries(activities, todayDate).slice(-29), [activities, todayDate])

  const loading = workoutsLoading || activitiesLoading

  return (
    <Page
      title="Today"
      description={format(todayDate, "EEEE, d MMMM")}
      actions={
        <Button asChild variant="outline" className="gap-1.5">
          <Link href="/planner">
            Plan week <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      }
    >
      <div className="grid gap-8 xl:grid-cols-[1.05fr_.95fr]">
        <Section title="Today's session" className="min-w-0">
          {loading ? (
            <Skeleton className="h-52" />
          ) : todays.length > 0 ? (
            <ul className="space-y-3">
              {todays.map((workout) => (
                <li key={workout.id}>
                  <SessionCard workout={workout} onOpen={setViewing} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="border border-zinc-800 bg-card p-4 sm:p-5">
              <p className="text-lg">No session planned today.</p>
              {nextSession ? (
                <button
                  type="button"
                  onClick={() => setViewing(nextSession)}
                  className="mt-5 flex w-full items-center gap-3 border-t border-zinc-800 pt-4 text-left"
                >
                  <span className="flex-1">
                    <span className="block font-mono text-xs text-zinc-500">
                      Next · {format(parseISO(nextSession.date!), "EEE d MMM")}
                    </span>
                    <span className="mt-1 block font-medium">{nextSession.title}</span>
                    <span className="block text-sm text-zinc-400">
                      {sportLabel(nextSession.type)} · {getFormattedWorkoutDuration(nextSession)}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500" />
                </button>
              ) : (
                <Link href="/planner" className="mt-4 inline-flex items-center gap-1 text-sm text-zinc-300 hover:text-zinc-50">
                  Add a session <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}

          {todaysActivities.length > 0 && (
            <div className="mt-5 border-t border-zinc-800 pt-3">
              <h3 className="mb-1 font-mono text-xs text-zinc-500">RECORDED TODAY</h3>
              <ul className="divide-y divide-zinc-800/70">
                {todaysActivities.map((activity) => (
                  <ActivityRow key={activity.id} activity={activity} dense />
                ))}
              </ul>
            </div>
          )}
        </Section>

        <LoadSnapshot points={recentLoad} loading={loading} />
      </div>

      <Section
        title="This week"
        action={
          <Link href="/planner" className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100">
            Edit plan <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      >
        {loading ? <Skeleton className="h-28" /> : <WeekTotals totals={weekTotals(week, weekActivities, weekStart)} />}
      </Section>

      <Section title="Week plan">
        {workoutsLoading ? (
          <Skeleton className="h-[220px]" />
        ) : (
          <WeekBoard weekStart={weekStart} workouts={week} activities={weekActivities} onOpenWorkout={setViewing} />
        )}
      </Section>

      <div className="grid gap-8 xl:grid-cols-[1.35fr_.65fr]">
        <Section
          title="Recent training"
          action={
            <Link href="/activities" className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100">
              All activities <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <ul className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
            {activities.slice(0, 5).map((activity) => (
              <ActivityRow key={activity.id} activity={activity} dense />
            ))}
          </ul>
        </Section>

        <Section
          title="Training benchmarks"
          action={
            <Link href="/thresholds" className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100">
              Zones <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <ul className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
            {SPORTS.map(({ id, label, icon: Icon }) => {
              const threshold = current[id]
              return (
                <li key={id} className="flex items-center gap-3 py-3 text-sm">
                  <Icon className="h-4 w-4 text-zinc-500" />
                  <span className="flex-1 text-zinc-400">{THRESHOLD_LABEL[id].name}</span>
                  {threshold ? (
                    <span className="text-right tabular-nums">
                      {threshold.value} <span className="text-zinc-500">{THRESHOLD_LABEL[id].unit}</span>
                      <span className="block font-mono text-xs text-zinc-500">{format(parseISO(threshold.date), "d MMM")}</span>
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

function SessionCard({ workout, onOpen }: { workout: Workout; onOpen: (workout: Workout) => void }) {
  const Icon = sportIcon(workout.type)

  return (
    <button
      type="button"
      onClick={() => onOpen(workout)}
      className="w-full border border-zinc-800 bg-card p-4 text-left transition-colors hover:border-zinc-600 sm:p-5"
    >
      <div className="flex items-start gap-4">
        <Icon className="mt-1 h-5 w-5 shrink-0 text-zinc-300" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-lg font-medium tracking-tight">{workout.title}</h3>
            <span className="font-mono text-sm tabular-nums text-zinc-300">{getFormattedWorkoutDuration(workout)}</span>
          </div>
          <p className="mt-1 text-sm text-zinc-400">{workout.description || sportLabel(workout.type)}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-500" />
      </div>
      <div className="mt-4 border-t border-zinc-800 pt-3">
        <p className="mb-2 font-mono text-xs text-zinc-500">SESSION PROFILE · ZONES 1–6</p>
        <WorkoutIntensityGraph blocks={workout.blocks} variant="profile" className="h-10" />
      </div>
    </button>
  )
}

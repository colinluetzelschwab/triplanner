"use client"

import { useMemo, useState } from "react"
import { Page } from "@/components/shell/Page"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { SportFilter, SportFilterValue } from "@/components/SportFilter"
import { ActivityRow } from "@/components/activities/ActivityRow"
import { useActivities } from "@/hooks/useActivities"

const PAGE_SIZE = 25

export default function ActivitiesPage() {
  const { activities, loading } = useActivities()
  const [filter, setFilter] = useState<SportFilterValue>("all")
  const [limit, setLimit] = useState(PAGE_SIZE)

  const shown = useMemo(
    () => (filter === "all" ? activities : activities.filter((a) => a.sport === filter)),
    [activities, filter],
  )
  const counts = useMemo(
    () =>
      activities.reduce<Record<string, number>>((acc, a) => ({ ...acc, [a.sport]: (acc[a.sport] ?? 0) + 1 }), {
        all: activities.length,
      }),
    [activities],
  )
  const totalSeconds = shown.reduce((t, a) => t + a.duration, 0)

  return (
    <Page
      title="Activities"
      description={
        loading ? "\u00a0" : `${shown.length} sessions, ${Math.round(totalSeconds / 3600)} hours, imported from Garmin`
      }
    >
      <SportFilter
        value={filter}
        onChange={(v) => {
          setFilter(v)
          setLimit(PAGE_SIZE)
        }}
        counts={counts}
        includeOther
      />

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : (
        <>
          <ul className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
            {shown.slice(0, limit).map((a) => (
              <ActivityRow key={a.id} activity={a} />
            ))}
          </ul>
          {shown.length > limit && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                Show more
              </Button>
            </div>
          )}
        </>
      )}
    </Page>
  )
}

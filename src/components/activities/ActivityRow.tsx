import { format, parseISO } from "date-fns"
import { Activity } from "@/lib/types"
import { formatClock } from "@/lib/utils"
import { sportIcon } from "@/lib/sports"

export function formatDistance(activity: Activity) {
  // Garmin logs a distance for tennis or strength too; it means nothing there.
  if (!activity.distance || activity.sport === "other") return null
  return activity.sport === "swim"
    ? `${activity.distance.toLocaleString("en")} m`
    : `${(activity.distance / 1000).toFixed(1)} km`
}

/** Moving pace for runs and swims, average power for rides. */
export function effortMetric(activity: Activity) {
  if (activity.sport === "bike") return activity.avgPower ? `${activity.avgPower} W` : null
  if (activity.avgPace) return `${activity.avgPace} ${activity.sport === "swim" ? "/100m" : "/km"}`
  return null
}

export function ActivityRow({ activity, dense = false }: { activity: Activity; dense?: boolean }) {
  const Icon = sportIcon(activity.sport)
  const distance = formatDistance(activity)
  const effort = effortMetric(activity)

  return (
    <li className="flex items-center gap-3 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-zinc-400">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm">{activity.title}</div>
        <div className="truncate text-xs text-zinc-500">
          {format(parseISO(activity.date), dense ? "EEE d MMM" : "EEE d MMM yyyy")}
          {!dense && ` · ${activity.activityType}`}
        </div>
      </div>
      <div className="text-right text-sm tabular-nums">
        <div>{distance ?? formatClock(activity.duration)}</div>
        <div className="text-xs text-zinc-500">{distance ? formatClock(activity.duration) : "\u00a0"}</div>
      </div>
      {!dense && (
        <div className="hidden w-28 text-right text-sm tabular-nums sm:block">
          <div>{effort ?? "–"}</div>
          <div className="text-xs text-zinc-500">{activity.avgHeartRate ? `${activity.avgHeartRate} bpm` : "\u00a0"}</div>
        </div>
      )}
    </li>
  )
}

import { formatDurationFromSeconds } from "@/lib/utils"
import { sportIcon, sportLabel } from "@/lib/sports"
import { SportTotals } from "@/lib/week"

/** Done against planned, per sport. */
export function WeekTotals({ totals }: { totals: SportTotals[] }) {
  return (
    <dl className="grid grid-cols-3 gap-3">
      {totals.map((t) => {
        const Icon = sportIcon(t.sport)
        const share = t.plannedSeconds ? Math.min(1, t.doneSeconds / t.plannedSeconds) : t.doneSeconds ? 1 : 0
        return (
          <div key={t.sport} className="rounded-lg border border-zinc-800 bg-card p-3 sm:p-4">
            <dt className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Icon className="h-3.5 w-3.5" />
              {sportLabel(t.sport)}
            </dt>
            <dd className="mt-2">
              <span className="text-lg font-medium tabular-nums sm:text-xl">
                {formatDurationFromSeconds(t.doneSeconds, 1)}
              </span>
              <span className="block text-xs tabular-nums text-zinc-500 sm:ml-1.5 sm:inline">
                of {formatDurationFromSeconds(t.plannedSeconds, 1)}
              </span>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full rounded-full bg-zinc-200" style={{ width: `${share * 100}%` }} />
              </div>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

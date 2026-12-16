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
          <div key={t.sport} className="border-t border-zinc-700 bg-zinc-950/60 px-3 pb-4 pt-4 sm:px-5 sm:pb-5">
            <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
              <Icon className="h-3.5 w-3.5" />
              {sportLabel(t.sport)}
            </dt>
            <dd className="mt-2">
              <span className="text-3xl font-normal leading-none tracking-[-0.06em] tabular-nums sm:text-4xl">
                {formatDurationFromSeconds(t.doneSeconds, 1)}
              </span>
              <span className="mt-1 block text-xs tabular-nums text-zinc-500 sm:ml-1.5 sm:mt-0 sm:inline">
                of {formatDurationFromSeconds(t.plannedSeconds, 1)}
              </span>
              <span className="mt-1 block font-mono text-xs text-zinc-500">
                {t.plannedCount > 0 ? `${t.doneCount}/${t.plannedCount} sessions` : `${t.doneCount} logged`}
              </span>
              <div className="mt-4 h-[2px] overflow-hidden bg-zinc-800">
                <div className="h-full bg-zinc-200" style={{ width: `${share * 100}%` }} />
              </div>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

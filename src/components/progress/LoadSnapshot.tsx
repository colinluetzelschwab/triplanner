import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { LoadPoint } from "@/lib/progress"
import { formatSigned, LoadChart } from "./LoadChart"

export function LoadSnapshot({ points, loading }: { points: LoadPoint[]; loading: boolean }) {
  const latest = points[points.length - 1]

  return (
    <section className="min-w-0 border border-zinc-800/80 bg-card px-4 py-4 sm:px-5 sm:py-5">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.02em]">Training load</h2>
          <p className="mt-1 font-mono text-xs text-zinc-500">42-DAY FITNESS · 7-DAY FATIGUE</p>
        </div>
        <Link href="/progress" className="flex shrink-0 items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100">
          Progress <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      {loading ? (
        <Skeleton className="mt-4 h-[220px]" />
      ) : latest && points.length > 1 ? (
        <>
          <div className="mt-3">
            <LoadChart points={points} />
          </div>
          <dl className="grid grid-cols-3 divide-x divide-zinc-800 border-t border-zinc-800 pt-3">
            <Metric label="Fitness" value={Math.round(latest.fitness)} period="42d" />
            <Metric label="Fatigue" value={Math.round(latest.fatigue)} period="7d" />
            <Metric label="Form" value={formatSigned(latest.fitness - latest.fatigue)} period="fitness − fatigue" />
          </dl>
        </>
      ) : (
        <p className="mt-8 border-t border-zinc-800 pt-4 text-sm text-zinc-400">
          Log a few activities to build your training-load trend.
        </p>
      )}
    </section>
  )
}

function Metric({ label, value, period }: { label: string; value: React.ReactNode; period: string }) {
  return (
    <div className="min-w-0 px-3 first:pl-0 last:pr-0">
      <dt className="font-mono text-xs text-zinc-500">{label}</dt>
      <dd className="mt-1 text-2xl font-normal leading-none tabular-nums tracking-[-0.04em]">{value}</dd>
      <dd className="mt-1 truncate font-mono text-[10px] text-zinc-600">{period}</dd>
    </div>
  )
}

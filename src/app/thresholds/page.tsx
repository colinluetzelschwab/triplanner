"use client"

import { useState } from "react"
import { format, parseISO } from "date-fns"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { Page, Section } from "@/components/shell/Page"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { ThresholdFormDialog, THRESHOLD_LABEL } from "@/components/thresholds/ThresholdFormDialog"
import { ZoneTable } from "@/components/thresholds/ZoneTable"
import { useThresholds } from "@/hooks/useThresholds"
import { Sport, Threshold } from "@/lib/types"
import { SPORTS } from "@/lib/sports"

export default function ThresholdsPage() {
  const { thresholds, current, loading, deleteThreshold } = useThresholds()
  const [form, setForm] = useState<{ threshold: Threshold | null; sport?: Sport } | null>(null)
  const [deleting, setDeleting] = useState<Threshold | null>(null)

  return (
    <Page
      title="Zones"
      description="Training zones follow your latest test in each sport."
      actions={
        <Button className="gap-1.5" onClick={() => setForm({ threshold: null })}>
          <Plus className="h-4 w-4" /> Log test
        </Button>
      }
    >
      <div className="grid gap-3 lg:grid-cols-3">
        {SPORTS.map(({ id, label, icon: Icon }) => {
          const t = current[id]
          return (
            <section key={id} className="rounded-lg border border-zinc-800 bg-card p-4">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Icon className="h-3.5 w-3.5" />
                {label} · {THRESHOLD_LABEL[id].name}
              </div>
              {loading ? (
                <Skeleton className="mt-3 h-40" />
              ) : t ? (
                <>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold tabular-nums tracking-tight">{t.value}</span>
                    <span className="text-sm text-zinc-500">{THRESHOLD_LABEL[id].unit}</span>
                  </div>
                  <div className="mb-4 mt-1 text-xs text-zinc-500">Tested {format(parseISO(t.date), "d MMM yyyy")}</div>
                  <ZoneTable sport={id} value={t.value} />
                </>
              ) : (
                <div className="mt-3 text-sm text-zinc-400">
                  No test yet.{" "}
                  <button className="text-zinc-100 underline underline-offset-4" onClick={() => setForm({ threshold: null, sport: id })}>
                    Log one
                  </button>
                </div>
              )}
            </section>
          )
        })}
      </div>

      <Section title="Test history">
        {thresholds.length === 0 && !loading ? (
          <p className="text-sm text-zinc-500">No tests logged.</p>
        ) : (
          <ul className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
            {thresholds.map((t) => {
              const Icon = SPORTS.find((s) => s.id === t.sport)!.icon
              return (
                <li key={t.id} className="group flex items-center gap-3 py-3">
                  <Icon className="h-4 w-4 shrink-0 text-zinc-500" />
                  <div className="w-24 shrink-0 text-sm tabular-nums text-zinc-400">{format(parseISO(t.date), "d MMM yyyy")}</div>
                  <div className="w-24 shrink-0 text-sm tabular-nums">
                    {t.value} <span className="text-zinc-500">{THRESHOLD_LABEL[t.sport].unit}</span>
                  </div>
                  <div className="min-w-0 flex-1 truncate text-sm text-zinc-400">{t.notes}</div>
                  <div className="flex gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500" aria-label="Edit" onClick={() => setForm({ threshold: t })}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-zinc-500 hover:text-rose-400"
                      aria-label="Delete"
                      onClick={() => setDeleting(t)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      <ThresholdFormDialog
        open={!!form}
        onOpenChange={(open) => !open && setForm(null)}
        threshold={form?.threshold ?? null}
        defaultSport={form?.sport}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this test?"
        description="If it is the latest one, zones fall back to the previous test."
        confirmLabel="Delete"
        onConfirm={() => deleting && deleteThreshold(deleting.id)}
      />
    </Page>
  )
}

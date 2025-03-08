"use client"

import { PageHeader } from "@/components/ui/page-header"
import { ProgressView } from "@/components/progress/ProgressView"

export default function ProgressPage() {
  return (
    <main className="p-8 lg:p-10">
      <div className="space-y-8">
        <PageHeader
          title="Progress"
          description="Track your fitness improvements over time."
        />
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <ProgressView />
        </div>
      </div>
    </main>
  )
} 
"use client"

import ThresholdsView from "@/components/thresholds/ThresholdsView"

export default function ThresholdsPage() {
  return (
    <main className="p-8 lg:p-10">
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
        <ThresholdsView />
      </div>
    </main>
  )
} 
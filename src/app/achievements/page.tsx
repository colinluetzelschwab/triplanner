"use client"

import { PageHeader } from "@/components/ui/page-header"
import { AchievementsView } from "@/components/achievements/AchievementsView"

export default function AchievementsPage() {
  return (
    <main className="p-8 lg:p-10">
      <div className="space-y-8">
        <PageHeader
          title="Achievements"
          description="Your completed challenges and milestones."
        />
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <AchievementsView />
        </div>
      </div>
    </main>
  )
} 
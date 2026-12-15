"use client"

import { useState } from "react"
import { WeeklySchedule } from "@/components/calendar/WeeklySchedule"

export default function PlannerPage() {
  const [selectedDate] = useState(new Date())
  return (
    <main className="p-8 lg:p-10">
      <h1 className="text-3xl font-bold text-white mb-8">Weekly Planner</h1>
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
        <WeeklySchedule selectedDate={selectedDate} />
      </div>
    </main>
  )
} 
"use client"

import { useState } from "react"
import { Calendar } from "@/components/calendar/Calendar"
import { WeeklySchedule } from "@/components/calendar/WeeklySchedule"
import { ThresholdsView } from "@/components/thresholds/ThresholdsView"
import { RecentActivities } from "@/components/dashboard/RecentActivities"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export default function Home() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())

  return (
    <div className="container py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Calendar 
            selectedDate={selectedDate} 
            onSelectDate={setSelectedDate}
          />
          <WeeklySchedule 
            selectedDate={selectedDate}
          />
        </div>
        <div className="space-y-6">
          <ThresholdsView />
          <RecentActivities />
        </div>
      </div>
    </div>
  )
}


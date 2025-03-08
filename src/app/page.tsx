"use client"

import { DashboardContent } from "@/components/dashboard/DashboardContent"
import { useEffect, useState } from "react"
import { getAllWorkouts } from "@/lib/db"
import { Workout } from "@/lib/types"

export default function DashboardPage() {
  const [upcomingWorkouts, setUpcomingWorkouts] = useState<Workout[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadWorkouts = async () => {
      try {
        const workouts = await getAllWorkouts()
        
        // Filter for upcoming workouts
        const today = new Date()
        const upcoming = workouts
          .filter(workout => workout.date && new Date(workout.date) >= today)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .slice(0, 5)
        
        setUpcomingWorkouts(upcoming)
      } catch (error) {
        console.error('Error loading workouts:', error)
      } finally {
        setLoading(false)
      }
    }

    loadWorkouts()
  }, [])

  if (loading) {
    return (
      <main className="p-8 lg:p-10">
        <div className="flex items-center justify-center h-[80vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      </main>
    )
  }

  return <DashboardContent upcomingWorkouts={upcomingWorkouts} />
}


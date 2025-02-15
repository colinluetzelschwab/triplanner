"use client"

import { useState, useEffect } from "react"
import { getAllWorkouts } from "@/lib/db"
import { DashboardContent } from "@/components/dashboard/DashboardContent"
import { Workout } from "@/lib/types"

export default function DashboardPage() {
  const [upcomingWorkouts, setUpcomingWorkouts] = useState<Workout[]>([])

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load workouts
        const workouts = await getAllWorkouts()
        const today = new Date()

        // Get upcoming workouts
        const upcoming = workouts
          .filter(workout => workout.date && new Date(workout.date) >= today)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .slice(0, 5)

        setUpcomingWorkouts(upcoming)
      } catch (error) {
        console.error('Error loading data:', error)
      }
    }

    loadData()
  }, [])

  return <DashboardContent upcomingWorkouts={upcomingWorkouts} />
}


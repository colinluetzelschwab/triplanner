"use client"

import { PageHeader } from "@/components/ui/page-header"
import { Card } from "@/components/ui/card"

export default function GarminPage() {
  return (
    <div className="container py-6 space-y-6">
      <PageHeader 
        title="Garmin Integration" 
        description="Sync your workouts with Garmin Connect"
      />
      
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center py-12">
          <h2 className="text-2xl font-semibold text-zinc-100 mb-2">Coming Soon</h2>
          <p className="text-zinc-400 text-center max-w-md">
            Garmin Connect integration is currently in development. Stay tuned for updates!
          </p>
        </div>
      </Card>
    </div>
  )
} 
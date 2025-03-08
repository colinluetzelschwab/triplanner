"use client"

import ThresholdSettings from "@/components/thresholds/ThresholdSettings"
import GarminSync from "@/components/garmin/GarminSync"
import { PageHeader } from "@/components/ui/page-header"

export default function SettingsPage() {
  return (
    <div className="container py-6 space-y-6">
      <PageHeader 
        title="Settings" 
        description="Configure your training zones and integrations"
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <h2 className="text-xl font-semibold text-white mb-4">Threshold Settings</h2>
          <ThresholdSettings />
        </div>
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <h2 className="text-xl font-semibold text-white mb-4">Garmin Sync</h2>
          <GarminSync />
        </div>
      </div>
    </div>
  )
} 
import ThresholdSettings from "@/components/thresholds/ThresholdSettings"
import GarminSync from "@/components/garmin/GarminSync"

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="pl-64">
        <main className="p-8 lg:p-10">
          <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>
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
        </main>
      </div>
    </div>
  )
} 
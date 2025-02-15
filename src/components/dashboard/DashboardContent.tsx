import { Button } from "../ui/button"
import RecentActivities from "../dashboard/RecentActivities"
import { ArrowRight, Plus, RefreshCw } from "lucide-react"

export default function DashboardContent() {
  return (
    <main className="p-8 lg:p-10">
      <h1 className="text-3xl font-bold text-white mb-2">Welcome to TriPlan</h1>
      <p className="text-zinc-400 mb-8">Your personal triathlon training dashboard</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center">This Week&apos;s Plan</h2>
          <p className="text-zinc-400 mb-6">You have 5 workouts scheduled this week.</p>
          <Button variant="outline" className="w-full justify-between group">
            View Planner
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Button>
        </div>

        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <h2 className="text-xl font-semibold text-white mb-4">Create Workout</h2>
          <p className="text-zinc-400 mb-6">Design a new workout for your training plan.</p>
          <Button variant="outline" className="w-full justify-between group">
            Create Workout
            <Plus className="h-4 w-4 group-hover:rotate-90 transition-transform" />
          </Button>
        </div>

        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <h2 className="text-xl font-semibold text-white mb-4">Sync to Garmin</h2>
          <p className="text-zinc-400 mb-6">Send your workouts to your Garmin device.</p>
          <Button variant="outline" className="w-full justify-between group">
            Sync Now
            <RefreshCw className="h-4 w-4 group-hover:rotate-180 transition-transform duration-500" />
          </Button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
        <h2 className="text-xl font-semibold text-white mb-6">Recent Activities</h2>
        <RecentActivities />
      </div>
    </main>
  )
}


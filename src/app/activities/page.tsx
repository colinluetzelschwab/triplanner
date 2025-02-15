import RecentActivities from "@/components/dashboard/RecentActivities"

export default function ActivitiesPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="pl-64">
        <main className="p-8 lg:p-10">
          <h1 className="text-3xl font-bold text-white mb-8">Activities</h1>
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
            <RecentActivities />
          </div>
        </main>
      </div>
    </div>
  )
} 
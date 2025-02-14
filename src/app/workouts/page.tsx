import Workouts from "@/components/workouts"

export default function WorkoutsPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="pl-64">
        <main className="p-8 lg:p-10">
          <h1 className="text-3xl font-bold text-white mb-8">Workouts</h1>
          <Workouts />
        </main>
      </div>
    </div>
  )
} 
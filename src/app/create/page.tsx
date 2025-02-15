import WorkoutCreator from "@/components/workouts/WorkoutCreator"

export default function CreatePage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="pl-64">
        <main className="p-8 lg:p-10">
          <h1 className="text-3xl font-bold text-white mb-8">Create Workout</h1>
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
            <WorkoutCreator />
          </div>
        </main>
      </div>
    </div>
  )
} 
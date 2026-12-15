"use client"

import { useState } from "react"
import { WorkoutFormDialog } from "@/components/workouts/WorkoutFormDialog"
import { Button } from "@/components/ui/button"

export default function CreatePage() {
  const [open, setOpen] = useState(true)

  return (
    <div className="min-h-screen bg-zinc-950">
      <main className="p-8 lg:p-10">
        <h1 className="text-3xl font-bold text-white mb-8">Create Workout</h1>
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <div className="mb-4">
            <Button onClick={() => setOpen(true)}>New Workout</Button>
          </div>
          <WorkoutFormDialog
            mode="create"
            workout={null}
            open={open}
            onOpenChange={setOpen}
            onSave={() => {}}
          />
        </div>
      </main>
    </div>
  )
}
"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { GarminService } from "@/lib/garmin"
import { workoutsDB } from "@/lib/db"
import { toast } from "sonner"

export default function GarminSync() {
  const [syncing, setSyncing] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  const handleSync = async () => {
    if (!username || !password) {
      toast.error("Please enter your Garmin credentials")
      return
    }

    setSyncing(true)
    try {
      const garmin = GarminService.getInstance()
      await garmin.authenticate({ username, password })
      
      const workouts = await workoutsDB.getAll()
      await garmin.syncWorkouts(workouts)
      
      toast.success("Workouts synced with Garmin successfully!")
    } catch (error) {
      toast.error("Failed to sync with Garmin")
      console.error(error)
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="space-y-4">
      <Input
        type="email"
        placeholder="Garmin Connect Email"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <Input
        type="password"
        placeholder="Garmin Connect Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button onClick={handleSync} disabled={syncing} className="w-full">
        {syncing ? "Syncing..." : "Sync with Garmin"}
      </Button>
    </div>
  )
}


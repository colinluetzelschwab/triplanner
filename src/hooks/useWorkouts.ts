import { useMemo } from 'react'
import { toast } from 'sonner'
import { workoutsDB } from '@/lib/db'
import { Workout } from '@/lib/types'
import { useCollection } from './useCollection'

const load = () => workoutsDB.getAll()

export function useWorkouts() {
  const { items: workouts, loading, error } = useCollection(load)

  const library = useMemo(
    () => workouts.filter((w) => !w.date).sort((a, b) => a.title.localeCompare(b.title)),
    [workouts],
  )
  const scheduled = useMemo(() => workouts.filter((w) => !!w.date), [workouts])

  const saveWorkout = async (workout: Workout) => {
    try {
      const now = new Date().toISOString()
      await workoutsDB.save({ ...workout, createdAt: workout.createdAt ?? now, updatedAt: now })
      return true
    } catch {
      toast.error("Couldn't save the workout")
      return false
    }
  }

  const deleteWorkout = async (id: string) => {
    try {
      await workoutsDB.delete(id)
      return true
    } catch {
      toast.error("Couldn't delete the workout")
      return false
    }
  }

  return { workouts, library, scheduled, loading, error, saveWorkout, deleteWorkout }
}

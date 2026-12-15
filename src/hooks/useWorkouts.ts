import { useState, useEffect, useCallback } from 'react'
import { workoutsDB } from '@/lib/db'
import { Workout } from '@/lib/types'
import { toast } from 'sonner'

export function useWorkouts() {
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    async function loadWorkouts() {
      try {
        setLoading(true)
        const data = await workoutsDB.getAll()
        setWorkouts(data || [])
      } catch (err) {
        console.error('Error loading workouts:', err)
        setError(err instanceof Error ? err : new Error('Failed to load workouts'))
      } finally {
        setLoading(false)
      }
    }

    loadWorkouts()
  }, [])

  // Memoize this function to prevent it from changing on every render
  const getWorkoutsByDate = useCallback(async (date: string): Promise<Workout[]> => {
    try {
      return await workoutsDB.getByDate(date)
    } catch (err) {
      console.error(`Error getting workouts for date ${date}:`, err)
      return []
    }
  }, [])

  const saveWorkout = async (workout: Workout): Promise<boolean> => {
    try {
      // Update timestamps
      const now = new Date().toISOString()
      const workoutToSave = {
        ...workout,
        updatedAt: now,
        createdAt: workout.createdAt || now
      }
      
      await workoutsDB.save(workoutToSave)
      
      // Update local state
      setWorkouts(prev => {
        const exists = prev.some(w => w.id === workout.id)
        if (exists) {
          return prev.map(w => w.id === workout.id ? workoutToSave : w)
        } else {
          return [...prev, workoutToSave]
        }
      })
      
      return true
    } catch (err) {
      console.error('Error saving workout:', err)
      toast.error('Failed to save workout')
      return false
    }
  }

  const deleteWorkout = async (id: string): Promise<boolean> => {
    try {
      await workoutsDB.delete(id)
      setWorkouts(prev => prev.filter(workout => workout.id !== id))
      return true
    } catch (err) {
      console.error('Error deleting workout:', err)
      toast.error('Failed to delete workout')
      return false
    }
  }

  return {
    workouts,
    loading,
    error,
    saveWorkout,
    deleteWorkout,
    getWorkoutsByDate
  }
} 
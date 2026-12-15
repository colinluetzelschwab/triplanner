import { useState, useEffect } from 'react'
import { workoutsDB } from '@/lib/db'
import { Workout } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'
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

    const saveWorkout = async (workout: Workout) => {
        try {
            // If creating a new workout (no ID), generate one
            const workoutToSave = {
                ...workout,
                id: workout.id || uuidv4()
            }

            await workoutsDB.save(workoutToSave)

            // Update local state
            setWorkouts(prev => {
                const index = prev.findIndex(w => w.id === workoutToSave.id)
                if (index >= 0) {
                    return [...prev.slice(0, index), workoutToSave, ...prev.slice(index + 1)]
                }
                return [...prev, workoutToSave]
            })

            return workoutToSave
        } catch (err) {
            console.error('Error saving workout:', err)
            toast.error('Failed to save workout')
            throw err
        }
    }

    const deleteWorkout = async (id: string) => {
        try {
            await workoutsDB.delete(id)
            setWorkouts(prev => prev.filter(w => w.id !== id))
            return true
        } catch (err) {
            console.error('Error deleting workout:', err)
            toast.error('Failed to delete workout')
            return false
        }
    }

    const getWorkoutsByDate = async (date: string) => {
        try {
            return await workoutsDB.getByDate(date)
        } catch (err) {
            console.error('Error getting workouts by date:', err)
            return []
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
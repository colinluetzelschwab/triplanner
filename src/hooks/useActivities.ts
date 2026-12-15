import { useState, useEffect } from 'react'
import { activitiesDB } from '@/lib/db'
import { Activity } from '@/lib/types'
import { toast } from 'sonner'

export function useActivities() {
    const [activities, setActivities] = useState<Activity[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)

    useEffect(() => {
        async function loadActivities() {
            try {
                setLoading(true)
                const data = await activitiesDB.getAll()
                setActivities(data || [])
            } catch (err) {
                console.error('Error loading activities:', err)
                setError(err instanceof Error ? err : new Error('Failed to load activities'))
            } finally {
                setLoading(false)
            }
        }

        loadActivities()
    }, [])

    const saveActivity = async (activity: Activity): Promise<boolean> => {
        try {
            // Update timestamps
            const now = new Date().toISOString()
            const activityToSave = {
                ...activity,
                updatedAt: now,
                createdAt: activity.createdAt || now
            }
            
            await activitiesDB.save(activityToSave)
            
            // Update local state
            setActivities(prev => {
                const exists = prev.some(a => a.id === activity.id)
                if (exists) {
                    return prev.map(a => a.id === activity.id ? activityToSave : a)
                } else {
                    return [...prev, activityToSave]
                }
            })
            
            return true
        } catch (err) {
            console.error('Error saving activity:', err)
            toast.error('Failed to save activity')
            return false
        }
    }

    const deleteActivity = async (id: string): Promise<boolean> => {
        try {
            await activitiesDB.delete(id)
            setActivities(prev => prev.filter(activity => activity.id !== id))
            return true
        } catch (err) {
            console.error('Error deleting activity:', err)
            toast.error('Failed to delete activity')
            return false
        }
    }

    const getRecentActivities = (limit: number = 5): Activity[] => {
        return [...activities]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, limit)
    }

    return {
        activities,
        loading,
        error,
        saveActivity,
        deleteActivity,
        getRecentActivities
    }
}
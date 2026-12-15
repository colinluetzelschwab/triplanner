import { useState, useEffect } from 'react'
import { thresholdsDB } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'
import { toast } from 'sonner'
import { Threshold, Sport } from '@/lib/types'

export function useThresholds() {
    const [thresholds, setThresholds] = useState<Threshold[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)

    useEffect(() => {
        async function loadThresholds() {
            try {
                setLoading(true)
                const data = await thresholdsDB.getAll()
                setThresholds(data || [])
            } catch (err) {
                console.error('Error loading thresholds:', err)
                setError(err instanceof Error ? err : new Error('Failed to load thresholds'))
            } finally {
                setLoading(false)
            }
        }

        loadThresholds()
    }, [])

    const addThreshold = async (threshold: Threshold) => {
        try {
            if (!threshold.id) {
                threshold.id = uuidv4()
            }
            
            await thresholdsDB.save(threshold)
            setThresholds(prev => [...prev, threshold])
            return true
        } catch (err) {
            console.error('Error adding threshold:', err)
            throw err
        }
    }

    const updateThreshold = async (threshold: Threshold) => {
        try {
            await thresholdsDB.save(threshold)
            setThresholds(prev => 
                prev.map(t => t.id === threshold.id ? threshold : t)
            )
            return true
        } catch (err) {
            console.error('Error updating threshold:', err)
            throw err
        }
    }

    const deleteThreshold = async (id: string) => {
        try {
            await thresholdsDB.delete(id)
            setThresholds(prev => prev.filter(t => t.id !== id))
            return true
        } catch (err) {
            console.error('Error deleting threshold:', err)
            throw err
        }
    }

    const getLatestThreshold = (sport: Sport) => {
        return thresholds
            .filter(t => t.sport === sport)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] || null
    }

    return {
        thresholds,
        loading,
        error,
        addThreshold,
        updateThreshold,
        deleteThreshold,
        getLatestThreshold
    }
}
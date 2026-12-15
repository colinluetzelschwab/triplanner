import { useMemo } from 'react'
import { thresholdsDB } from '@/lib/db'
import { Sport, Threshold } from '@/lib/types'
import { useCollection } from './useCollection'

const load = () => thresholdsDB.getAll()

export function useThresholds() {
  const { items, loading, error } = useCollection(load)

  // Newest first.
  const thresholds = useMemo(() => [...items].sort((a, b) => b.date.localeCompare(a.date)), [items])

  const current = useMemo(() => {
    const latest: Partial<Record<Sport, Threshold>> = {}
    for (const t of thresholds) if (!latest[t.sport]) latest[t.sport] = t
    return latest
  }, [thresholds])

  return {
    thresholds,
    current,
    loading,
    error,
    saveThreshold: (t: Threshold) => thresholdsDB.save(t),
    deleteThreshold: (id: string) => thresholdsDB.delete(id),
  }
}

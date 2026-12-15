import { useMemo } from 'react'
import { activitiesDB } from '@/lib/db'
import { useCollection } from './useCollection'

const load = () => activitiesDB.getAll()

export function useActivities() {
  const { items, loading, error } = useCollection(load)
  // Newest first everywhere.
  const activities = useMemo(() => [...items].sort((a, b) => b.date.localeCompare(a.date)), [items])
  return { activities, loading, error }
}

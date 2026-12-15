import { useCallback, useEffect, useState } from 'react'
import { onDataChange } from '@/lib/db'

/** Loads a list from the local database and reloads it whenever data changes. */
export function useCollection<T>(load: () => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const reload = useCallback(async () => {
    try {
      setItems(await load())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load data'))
    } finally {
      setLoading(false)
    }
  }, [load])

  useEffect(() => {
    reload()
    return onDataChange(reload)
  }, [reload])

  return { items, loading, error, reload }
}

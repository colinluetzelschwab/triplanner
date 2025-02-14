import { openDB, DBSchema, IDBPDatabase } from 'idb'

interface WorkoutDB extends DBSchema {
  workouts: {
    key: string
    value: Workout
  }
  activities: {
    key: string
    value: Activity
  }
}

export interface Workout {
  id: string
  title: string
  type: 'swim' | 'bike' | 'run'
  date: string
  intervals: {
    id: string
    type: 'warmup' | 'work' | 'rest' | 'cooldown'
    repeats?: number
    metrics: {
      time?: string
      distance?: string
      pace?: string
      power?: string
    }
  }[]
  description?: string
}

export interface WorkoutInterval {
  duration: string
  intensity: string
  description: string
}

export interface Activity {
  id: string
  type: string
  date: string
  title: string
  distance: number
  duration: string
  avgHR?: number
}

export interface ThresholdHistory {
  id: string
  thresholds: {
    swim: { threshold: string }
    bike: { ftp: string, thresholdHR: string }
    run: { threshold: string, thresholdHR: string }
  }
  vo2max: {
    running: number
    cycling: number
  }
  timestamp: string
}

const DB_NAME = 'triplanner'
const DB_VERSION = 2 // Increment version to trigger upgrade

let dbPromise: Promise<IDBPDatabase>

// Add check for browser environment
const isBrowser = typeof window !== 'undefined'

export async function initDB() {
  // Only initialize if we're in the browser
  if (!isBrowser) {
    return null
  }

  if (!dbPromise) {
    dbPromise = openDB<WorkoutDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, newVersion) {
        // Create workouts store if it doesn't exist
        if (!db.objectStoreNames.contains('workouts')) {
          db.createObjectStore('workouts')
        }
        
        // Create thresholds store if it doesn't exist
        if (!db.objectStoreNames.contains('thresholds')) {
          db.createObjectStore('thresholds')
        }
      },
    })
  }
  return dbPromise
}

// Initialize the database connection immediately
initDB()

export async function saveWorkout(workout: Workout) {
  if (!isBrowser) {
    return null
  }

  const db = await initDB()
  if (!db) return null

  try {
    return await db.put('workouts', workout, workout.id)
  } catch (error) {
    console.error('Error saving workout:', error)
    throw error
  }
}

export async function getWorkouts() {
  const db = await initDB()
  return db.getAll('workouts')
}

export async function getWorkoutsByDate(date: string) {
  if (!isBrowser) {
    return []
  }
  
  if (!date) {
    return []
  }

  const db = await initDB()
  if (!db) return []

  try {
    const workouts = await db.getAll('workouts')
    return workouts.filter(workout => workout.date === date) || []
  } catch (error) {
    console.error('Error getting workouts:', error)
    return []
  }
}

export async function deleteWorkout(id: string) {
  if (!isBrowser) return null
  
  const db = await initDB()
  if (!db) return null

  try {
    await db.delete('workouts', id)
  } catch (error) {
    console.error('Error deleting workout:', error)
    throw error
  }
}

export async function saveThresholds(thresholds: any) {
  const db = await initDB()
  await db.put('thresholds', thresholds, 'user-thresholds')
  return thresholds
}

export async function getThresholds() {
  const db = await initDB()
  return await db.get('thresholds', 'user-thresholds')
}

export async function deleteThresholdHistory(id: string) {
  const db = await initDB()
  const store = db.transaction('thresholds', 'readwrite').objectStore('thresholds')
  const current = await store.get('user-thresholds')
  
  if (current?.history) {
    current.history = current.history.filter((entry: ThresholdHistory) => entry.id !== id)
    await store.put(current, 'user-thresholds')
  }
}

export async function getAllWorkouts() {
  if (!isBrowser) return []
  
  const db = await initDB()
  if (!db) return []

  try {
    return await db.getAll('workouts')
  } catch (error) {
    console.error('Error getting all workouts:', error)
    return []
  }
} 
import { openDB, DBSchema, IDBPDatabase } from 'idb'
import { Activity, Threshold, Workout } from '@/lib/types'
import { buildDemoData, DEMO_VERSION } from './demo'

interface TriPlanDB extends DBSchema {
  workouts: {
    key: string
    value: Workout
    indexes: { 'by-date': string }
  }
  thresholds: {
    key: string
    value: Threshold
  }
  activities: {
    key: string
    value: Activity
    indexes: { 'by-date': string }
  }
  meta: {
    key: string
    value: { key: string; value: string }
  }
}

const DB_NAME = 'triplan-db'
const DB_VERSION = 4
const CHANGE_EVENT = 'triplan:change'

let dbPromise: Promise<IDBPDatabase<TriPlanDB>> | null = null

function openDatabase() {
  return openDB<TriPlanDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      // Before v4 thresholds were one nested record and workouts had two shapes.
      // Nothing there is worth migrating, so start clean.
      if (oldVersion < 4) {
        for (const name of Array.from(db.objectStoreNames)) db.deleteObjectStore(name)
      }
      db.createObjectStore('workouts', { keyPath: 'id' }).createIndex('by-date', 'date')
      db.createObjectStore('thresholds', { keyPath: 'id' })
      db.createObjectStore('activities', { keyPath: 'id' }).createIndex('by-date', 'date')
      db.createObjectStore('meta', { keyPath: 'key' })
    },
  })
}

async function seed(db: IDBPDatabase<TriPlanDB>) {
  const data = await buildDemoData()
  const tx = db.transaction(['workouts', 'thresholds', 'activities', 'meta'], 'readwrite')
  await Promise.all([
    tx.objectStore('workouts').clear(),
    tx.objectStore('thresholds').clear(),
    tx.objectStore('activities').clear(),
  ])
  await Promise.all([
    ...data.workouts.map((w) => tx.objectStore('workouts').put(w)),
    ...data.thresholds.map((t) => tx.objectStore('thresholds').put(t)),
    ...data.activities.map((a) => tx.objectStore('activities').put(a)),
    tx.objectStore('meta').put({ key: 'seeded', value: DEMO_VERSION }),
  ])
  await tx.done
}

/** Opens the database and fills it with demo data on the first visit. */
function getDB() {
  if (!dbPromise) {
    dbPromise = openDatabase().then(async (db) => {
      const seeded = await db.get('meta', 'seeded')
      if (seeded?.value !== DEMO_VERSION) await seed(db)
      return db
    })
  }
  return dbPromise
}

function notifyChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Calls `listener` whenever any store changes. Returns an unsubscribe function. */
export function onDataChange(listener: () => void) {
  window.addEventListener(CHANGE_EVENT, listener)
  return () => window.removeEventListener(CHANGE_EVENT, listener)
}

/** Throws away everything and loads the demo data again. */
export async function resetDemoData() {
  const db = await getDB()
  await seed(db)
  notifyChange()
}

export const workoutsLocalDB = {
  async getAll(): Promise<Workout[]> {
    return (await getDB()).getAll('workouts')
  },
  async getById(id: string): Promise<Workout | undefined> {
    return (await getDB()).get('workouts', id)
  },
  async getByDate(date: string): Promise<Workout[]> {
    return (await getDB()).getAllFromIndex('workouts', 'by-date', date)
  },
  async save(workout: Workout): Promise<string> {
    await (await getDB()).put('workouts', workout)
    notifyChange()
    return workout.id
  },
  async delete(id: string): Promise<void> {
    await (await getDB()).delete('workouts', id)
    notifyChange()
  },
}

export const thresholdsLocalDB = {
  async getAll(): Promise<Threshold[]> {
    return (await getDB()).getAll('thresholds')
  },
  async save(threshold: Threshold): Promise<void> {
    await (await getDB()).put('thresholds', threshold)
    notifyChange()
  },
  async delete(id: string): Promise<void> {
    await (await getDB()).delete('thresholds', id)
    notifyChange()
  },
}

export const activitiesLocalDB = {
  async getAll(): Promise<Activity[]> {
    return (await getDB()).getAll('activities')
  },
}

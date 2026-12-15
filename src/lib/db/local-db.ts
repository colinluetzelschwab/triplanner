import { openDB, DBSchema, IDBPDatabase } from 'idb'
import { Workout, Threshold, Activity } from '@/lib/types'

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
}

let dbPromise: Promise<IDBPDatabase<TriPlanDB>> | null = null

const getDB = () => {
    if (!dbPromise) {
        // Increment the version number to trigger the upgrade function
        dbPromise = openDB<TriPlanDB>('triplan-db', 3, {
            upgrade(db, oldVersion, newVersion, transaction) {
                // If this is a new database (version 1)
                if (oldVersion < 1) {
                    // Create stores for the first time
                    if (!db.objectStoreNames.contains('workouts')) {
                        const workoutStore = db.createObjectStore('workouts', { keyPath: 'id' })
                        workoutStore.createIndex('by-date', 'date')
                    }
                    
                    if (!db.objectStoreNames.contains('thresholds')) {
                        db.createObjectStore('thresholds', { keyPath: 'id' })
                    }
                    
                    if (!db.objectStoreNames.contains('activities')) {
                        const activityStore = db.createObjectStore('activities', { keyPath: 'id' })
                        activityStore.createIndex('by-date', 'date')
                    }
                }
                
                // If upgrading from version 1 to 2, add missing indexes
                if (oldVersion === 1 && newVersion >= 2) {
                    // Add indexes if they don't exist
                    if (db.objectStoreNames.contains('workouts')) {
                        const workoutStore = transaction.objectStore('workouts')
                        if (!workoutStore.indexNames.contains('by-date')) {
                            workoutStore.createIndex('by-date', 'date')
                        }
                    }
                    
                    if (db.objectStoreNames.contains('activities')) {
                        const activityStore = transaction.objectStore('activities')
                        if (!activityStore.indexNames.contains('by-date')) {
                            activityStore.createIndex('by-date', 'date')
                        }
                    }
                }
                
                // Version 3: Ensure thresholds store exists
                if (oldVersion < 3) {
                    if (!db.objectStoreNames.contains('thresholds')) {
                        db.createObjectStore('thresholds', { keyPath: 'id' })
                    }
                }
            }
        })
    }
    return dbPromise
}

// Workouts DB operations
const workoutsLocalDB = {
    async getAll(): Promise<Workout[]> {
        const db = await getDB()
        return db.getAll('workouts')
    },
    
    async getById(id: string): Promise<Workout | undefined> {
        const db = await getDB()
        return db.get('workouts', id)
    },
    
    async getByDate(date: string): Promise<Workout[]> {
        const db = await getDB()
        return db.getAllFromIndex('workouts', 'by-date', date)
    },
    
    async save(workout: Workout): Promise<string> {
        const db = await getDB()
        await db.put('workouts', workout)
        return workout.id
    },
    
    async delete(id: string): Promise<void> {
        const db = await getDB()
        await db.delete('workouts', id)
    }
}

// Thresholds DB operations
const thresholdsLocalDB = {
    async get(): Promise<Threshold> {
        try {
            const db = await getDB()
            // We're storing thresholds as a single object with ID 'thresholds'
            const thresholds = await db.get('thresholds', 'thresholds')
            
            if (!thresholds) {
                // If no thresholds object exists yet, create a default one
                const defaultThresholds = {
                    id: 'thresholds',
                    thresholds: {
                        swim: { threshold: "" },
                        bike: { ftp: "", thresholdHR: "" },
                        run: { threshold: "", thresholdHR: "" }
                    },
                    vo2max: {
                        running: 45,
                        cycling: 48,
                    },
                    history: []
                }
                
                // Save the default thresholds
                await db.put('thresholds', defaultThresholds)
                return defaultThresholds
            }
            
            return thresholds
        } catch (error) {
            console.error('Error getting thresholds:', error)
            // Return a default thresholds object if there's an error
            return {
                id: 'thresholds',
                thresholds: {
                    swim: { threshold: "" },
                    bike: { ftp: "", thresholdHR: "" },
                    run: { threshold: "", thresholdHR: "" }
                },
                vo2max: {
                    running: 45,
                    cycling: 48,
                },
                history: []
            }
        }
    },
    
    async getAll(): Promise<Threshold[]> {
        try {
            const db = await getDB()
            // For compatibility with the useThresholds hook
            const thresholdData = await this.get()
            
            // If there's history data, return it as an array
            if (thresholdData && Array.isArray(thresholdData.history)) {
                return thresholdData.history
            }
            
            // Otherwise return an empty array
            return []
        } catch (error) {
            console.error('Error getting all thresholds:', error)
            return []
        }
    },
    
    async save(threshold: Threshold): Promise<void> {
        try {
            const db = await getDB()
            
            // If this is a threshold with sport property, it's a history entry
            if (threshold.sport) {
                // Get the current thresholds object
                const thresholds = await this.get()
                
                // Initialize history array if it doesn't exist
                if (!thresholds.history) {
                    thresholds.history = []
                }
                
                // Check if we're updating an existing threshold
                const existingIndex = thresholds.history.findIndex((t: any) => t.id === threshold.id)
                
                if (existingIndex >= 0) {
                    // Update existing threshold
                    thresholds.history[existingIndex] = threshold
                } else {
                    // Add new threshold to history
                    thresholds.history.push(threshold)
                }
                
                // Save the updated thresholds object
                await db.put('thresholds', thresholds)
            } else {
                // This is the main thresholds object
                await db.put('thresholds', threshold)
            }
        } catch (error) {
            console.error('Error saving threshold:', error)
            throw error
        }
    },
    
    async deleteHistoryEntry(id: string): Promise<void> {
        const db = await getDB()
        const thresholds = await this.get()
        if (thresholds && thresholds.history) {
            thresholds.history = thresholds.history.filter((entry: any) => entry.id !== id)
            await this.save(thresholds)
        }
    },
    
    async delete(id: string): Promise<void> {
        // Implement delete method for compatibility with useThresholds hook
        await this.deleteHistoryEntry(id)
    }
}

// Activities DB operations
const activitiesLocalDB = {
    async getAll(): Promise<Activity[]> {
        const db = await getDB()
        return db.getAll('activities')
    },
    
    async getById(id: string): Promise<Activity | undefined> {
        const db = await getDB()
        return db.get('activities', id)
    },
    
    async getByDate(date: string): Promise<Activity[]> {
        const db = await getDB()
        return db.getAllFromIndex('activities', 'by-date', date)
    },
    
    async save(activity: Activity): Promise<string> {
        const db = await getDB()
        await db.put('activities', activity)
        return activity.id
    },
    
    async delete(id: string): Promise<void> {
        const db = await getDB()
        await db.delete('activities', id)
    }
}

export { workoutsLocalDB, thresholdsLocalDB, activitiesLocalDB }
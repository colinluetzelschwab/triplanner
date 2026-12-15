import { workoutsLocalDB, thresholdsLocalDB, activitiesLocalDB } from './local-db'
import localforage from 'localforage'
import { Threshold, Sport } from '@/lib/types'
// Later we'll import firebase implementations here

// Export the database interfaces
export const workoutsDB = workoutsLocalDB
export const thresholdsDB = thresholdsLocalDB
export const activitiesDB = activitiesLocalDB
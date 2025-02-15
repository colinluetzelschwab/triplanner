import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Block } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getTotalDuration = (blocks: Block[]): number => {
  let totalMinutes = 0
  blocks?.forEach(block => {
    block.intervals.forEach(interval => {
      const [hours, minutes] = interval.duration.split(':').map(Number)
      const intervalMinutes = (hours * 60) + minutes
      
      if (interval.repeats) {
        const recoveryTime = interval.repeats.recovery.duration.split(':').map(Number)
        const recoveryMinutes = (recoveryTime[0] * 60) + recoveryTime[1]
        totalMinutes += (intervalMinutes * interval.repeats.count) + 
                (recoveryMinutes * (interval.repeats.count - 1))
      } else {
        totalMinutes += intervalMinutes
      }
    })
  })
  
  return totalMinutes
}

export const formatDuration = (minutes: number): string => {
  if (!minutes) return ''
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
}

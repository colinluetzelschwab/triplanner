import { ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { Block } from "../types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getTotalMinutes = (blocks: Block[]): number => {
  if (!blocks?.length) return 0
  
  let totalMinutes = 0
  blocks.forEach(block => {
    if (!block?.intervals) return
    
    block.intervals.forEach(interval => {
      if (!interval?.duration) return
      
      const [hours, minutes] = interval.duration.split(':').map(Number)
      totalMinutes += (hours * 60) + minutes
      
      if (interval.repeats) {
        // Recovery duration is in seconds, convert to minutes
        const recoveryMinutes = interval.repeats.recovery.duration / 60
        totalMinutes += (recoveryMinutes * (interval.repeats.count - 1))
      }
    })

    // Handle block repeats if they exist
    if (block.repeats && block.repeats.recovery.unit === 'time') {
      const blockRecovery = block.repeats.recovery
      if (blockRecovery.duration) {
        // Block recovery duration is in MM:SS format
        const [hours, minutes] = blockRecovery.duration.split(':').map(Number)
        const recoveryMinutes = (hours * 60) + minutes
        totalMinutes += (recoveryMinutes * (block.repeats.count - 1))
      }
    }
  })
  
  return totalMinutes
}

export const formatDurationMMSS = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = Math.floor(totalMinutes % 60)
  return `${hours > 0 ? `${hours}:` : ''}${minutes.toString().padStart(2, '0')}`
}

export const formatDuration = (minutes: number): string => {
  if (!minutes) return ''
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
}

export * from './date-utils'
export * from './workout-utils'

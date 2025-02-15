import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getTotalDuration = (blocks: Block[]) => {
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
  
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
}

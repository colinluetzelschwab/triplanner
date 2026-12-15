import { ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, formatDistance } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a date to a readable string
 * @param date The date to format
 * @param formatStr Optional format string (defaults to 'MMM d, yyyy')
 */
export function formatDate(date: Date, formatStr: string = 'MMM d, yyyy'): string {
  try {
    return format(date, formatStr)
  } catch (error) {
    console.error('Error formatting date:', error)
    return 'Invalid date'
  }
}

/**
 * Format a duration in seconds to a readable string (HH:MM:SS)
 * @param seconds Duration in seconds
 * @param showSeconds Whether to show seconds (defaults to true)
 */
export function formatDuration(seconds: number, showSeconds: boolean = true): string {
  if (!seconds && seconds !== 0) return '--:--'
  
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  
  if (hours > 0) {
    return showSeconds
      ? `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
      : `${hours}:${minutes.toString().padStart(2, '0')}`
  }
  
  return showSeconds
    ? `${minutes}:${secs.toString().padStart(2, '0')}`
    : `${minutes} min`
}

/**
 * Calculate the total duration of a workout in seconds
 * @param blocks Array of workout blocks
 */
export function getTotalDuration(blocks: any[]): number {
  if (!blocks || !Array.isArray(blocks)) return 0
  
  return blocks.reduce((total, block) => {
    if (!block.intervals || !Array.isArray(block.intervals)) return total
    
    const blockDuration = block.intervals.reduce((blockTotal, interval) => {
      const duration = interval.duration || 0
      const repeat = interval.repeat || 1
      return blockTotal + (duration * repeat)
    }, 0)
    
    const blockRepeat = block.repeat || 1
    return total + (blockDuration * blockRepeat)
  }, 0)
}

/**
 * Calculate the total duration of a workout in minutes
 * @param blocks Array of workout blocks
 */
export function getTotalMinutes(blocks: any[]): number {
  const totalSeconds = getTotalDuration(blocks)
  return Math.ceil(totalSeconds / 60)
}

/**
 * Format a relative time (e.g., "2 days ago")
 * @param date The date to format
 * @param baseDate The base date to compare against (defaults to now)
 */
export function formatRelativeTime(date: Date, baseDate: Date = new Date()): string {
  try {
    return formatDistance(date, baseDate, { addSuffix: true })
  } catch (error) {
    console.error('Error formatting relative time:', error)
    return 'Unknown time'
  }
} 
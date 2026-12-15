import { format, formatDistance } from 'date-fns'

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
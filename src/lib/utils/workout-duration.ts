import { Block, Workout } from "@/lib/types";

// Define pace per 100m for each zone (in seconds)
const SWIM_PACE_PER_HUNDRED: Record<string, number> = {
  'z1': 150, // 2:30 per 100m
  'z2': 135, // 2:15 per 100m
  'z3': 120, // 2:00 per 100m
  'z4': 105, // 1:45 per 100m
  'z5': 90,  // 1:30 per 100m
  'z6': 75   // 1:15 per 100m
};

/**
 * Calculate the total duration of a workout in seconds
 */
export function calculateWorkoutDurationInSeconds(blocks: Block[]): number {
  let totalSeconds = 0;
  
  blocks.forEach(block => {
    // Apply block repeats if any
    const blockRepeats = block.repeats?.count || 1;
    
    for (let blockRepeat = 0; blockRepeat < blockRepeats; blockRepeat++) {
      block.intervals.forEach(interval => {
        // Handle time-based intervals
        if ('duration' in interval && interval.duration && (!('unit' in interval) || interval.unit === 'time')) {
          // Parse MM:SS format
          const [minutes, seconds] = interval.duration.split(':').map(Number);
          const durationSeconds = (minutes * 60) + (seconds || 0);
          
          if (interval.repeats) {
            // Main interval repeated
            totalSeconds += durationSeconds * interval.repeats.count;
            
            // Recovery between repeats
            const recoverySeconds = typeof interval.repeats.recovery.duration === 'number' 
              ? interval.repeats.recovery.duration 
              : parseInt(interval.repeats.recovery.duration || '0');
              
            totalSeconds += recoverySeconds * (interval.repeats.count - 1);
          } else {
            totalSeconds += durationSeconds;
          }
        }
        // Handle distance-based intervals (swim)
        else if ('unit' in interval && interval.unit === 'distance' && interval.distance) {
          const zone = interval.intensity.value;
          const pace = SWIM_PACE_PER_HUNDRED[zone] || 120; // Default to 2:00/100m if zone not found
          
          // Calculate time based on distance and pace
          const durationSeconds = (interval.distance / 100) * pace;
          
          if (interval.repeats) {
            // Main interval repeated
            totalSeconds += durationSeconds * interval.repeats.count;
            
            // Recovery between repeats
            const recoverySeconds = typeof interval.repeats.recovery.duration === 'number' 
              ? interval.repeats.recovery.duration 
              : parseInt(interval.repeats.recovery.duration || '0');
              
            totalSeconds += recoverySeconds * (interval.repeats.count - 1);
          } else {
            totalSeconds += durationSeconds;
          }
        }
      });
    }
  });
  
  return totalSeconds;
}

/**
 * Format duration in seconds to a human-readable string (Xh Ym)
 */
export function formatDurationFromSeconds(seconds: number, roundToNearest: number = 5): string {
  // Convert to minutes
  const totalMinutes = Math.round(seconds / 60);
  
  // Round to nearest X minutes (default 5)
  const roundedMinutes = Math.round(totalMinutes / roundToNearest) * roundToNearest;
  
  // Format as hours and minutes
  const hours = Math.floor(roundedMinutes / 60);
  const minutes = roundedMinutes % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
}

/**
 * Get formatted workout duration
 */
export function getFormattedWorkoutDuration(workout: Workout): string {
  if (!workout.blocks) return '';
  
  const durationSeconds = calculateWorkoutDurationInSeconds(workout.blocks);
  return formatDurationFromSeconds(durationSeconds);
} 
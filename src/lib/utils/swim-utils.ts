import { SwimInterval } from "@/lib/types/swim-types";

// Define pace per 100m for each zone (in seconds)
export const SWIM_PACE_PER_HUNDRED: Record<string, number> = {
  'z1': 150, // 2:30 per 100m
  'z2': 135, // 2:15 per 100m
  'z3': 120, // 2:00 per 100m
  'z4': 105, // 1:45 per 100m
  'z5': 90,  // 1:30 per 100m
  'z6': 75   // 1:15 per 100m
};

/**
 * Calculate duration in seconds for a swim interval based on distance and intensity
 */
export function calculateSwimIntervalDuration(interval: SwimInterval): number {
  const zone = interval.intensity.value;
  const pace = SWIM_PACE_PER_HUNDRED[zone] || 120; // Default to 2:00/100m if zone not found
  
  // Calculate time based on distance and pace
  return (interval.distance / 100) * pace;
}

/**
 * Format swim duration in seconds to MM:SS format
 */
export function formatSwimDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
} 
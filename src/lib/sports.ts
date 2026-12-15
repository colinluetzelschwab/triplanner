import { Activity as ActivityIcon, Bike, Footprints, LucideIcon, Waves } from 'lucide-react'
import { ActivitySport, Sport } from './types'

export const SPORTS: { id: Sport; label: string; icon: LucideIcon }[] = [
  { id: 'swim', label: 'Swim', icon: Waves },
  { id: 'bike', label: 'Bike', icon: Bike },
  { id: 'run', label: 'Run', icon: Footprints },
]

export function sportIcon(sport: ActivitySport): LucideIcon {
  return SPORTS.find((s) => s.id === sport)?.icon ?? ActivityIcon
}

export function sportLabel(sport: ActivitySport): string {
  return SPORTS.find((s) => s.id === sport)?.label ?? 'Other'
}

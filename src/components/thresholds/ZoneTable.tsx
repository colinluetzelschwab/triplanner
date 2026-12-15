import { Sport } from "@/lib/types"
import { cn } from "@/lib/utils"
import { personalZones, zoneName, zoneStyle } from "@/lib/zones"

export function ZoneTable({ sport, value }: { sport: Sport; value: string }) {
  const zones = personalZones(sport, value)
  if (!zones) return null
  return (
    <ul className="space-y-1 text-sm">
      {zones.map(({ zone, range }) => (
        <li key={zone} className="flex items-center gap-2">
          <span className={cn("h-2.5 w-2.5 shrink-0 rounded-sm", zoneStyle(zone).bar)} />
          <span className="w-6 text-xs text-zinc-500">{zone.toUpperCase()}</span>
          <span className="flex-1 truncate text-zinc-400">{zoneName(sport, zone)}</span>
          <span className="tabular-nums">{range}</span>
        </li>
      ))}
    </ul>
  )
}

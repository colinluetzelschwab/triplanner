import { ZoneType, ZONES, Sport } from "@/lib/types"

interface ZoneDisplayProps {
  zones: Record<string, string>
  type: ZoneType
  sport: Sport
}

export function ZoneDisplay({ zones = {}, type, sport }: ZoneDisplayProps) {
  if (!zones) return null

  return (
    <div className="space-y-1">
      {Object.entries(zones || {}).map(([zone, range]) => (
        <div key={zone} className="flex items-center justify-between">
          <div className="flex items-center">
            <div className={`
              px-2 py-1 rounded text-xs font-medium w-16
              ${zone === 'z1' ? 'bg-emerald-500/20 text-emerald-400' : ''}
              ${zone === 'z2' ? 'bg-cyan-500/20 text-cyan-400' : ''}
              ${zone === 'z3' ? 'bg-blue-500/20 text-blue-400' : ''}
              ${zone === 'z4' ? 'bg-violet-500/20 text-violet-400' : ''}
              ${zone === 'z5' ? 'bg-pink-500/20 text-pink-400' : ''}
              ${zone === 'z6' ? 'bg-red-500/20 text-red-400' : ''}
            `}>
              {zone.toUpperCase()}
            </div>
            <div className="ml-4 text-sm text-zinc-300">
              {range}
            </div>
          </div>
          <div className="text-xs text-zinc-500">
            {ZONES[sport][zone.toLowerCase()]?.name}
          </div>
        </div>
      ))}
    </div>
  )
} 
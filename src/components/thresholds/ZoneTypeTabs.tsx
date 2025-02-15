import { ZoneType } from "@/lib/types"

interface ZoneTypeTabsProps {
  activeType: ZoneType
  onChange: (type: ZoneType) => void
  showPower?: boolean
}

export function ZoneTypeTabs({ activeType, onChange, showPower = false }: ZoneTypeTabsProps) {
  return (
    <div className="flex space-x-2">
      {showPower ? (
        // Bike tabs (Power and HR)
        <>
          <button
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              activeType === 'power'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            onClick={() => onChange('power')}
          >
            Power
          </button>
          <button
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              activeType === 'hr'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            onClick={() => onChange('hr')}
          >
            Heart Rate
          </button>
        </>
      ) : (
        // Run tabs (Pace and HR)
        <>
          <button
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              activeType === 'pace'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            onClick={() => onChange('pace')}
          >
            Pace
          </button>
          <button
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              activeType === 'hr'
                ? 'bg-blue-600 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            onClick={() => onChange('hr')}
          >
            Heart Rate
          </button>
        </>
      )}
    </div>
  )
} 
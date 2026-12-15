import { Sport } from './types'

export const ZONE_KEYS = ['z1', 'z2', 'z3', 'z4', 'z5', 'z6'] as const
export type ZoneKey = (typeof ZONE_KEYS)[number]

export const ZONE_NAMES: Record<Sport, Record<ZoneKey, string>> = {
  swim: { z1: 'Easy', z2: 'Endurance', z3: 'Tempo', z4: 'Threshold', z5: 'VO2 max', z6: 'Sprint' },
  bike: { z1: 'Recovery', z2: 'Endurance', z3: 'Tempo', z4: 'Threshold', z5: 'VO2 max', z6: 'Anaerobic' },
  run: { z1: 'Recovery', z2: 'Endurance', z3: 'Tempo', z4: 'Threshold', z5: 'VO2 max', z6: 'Sprint' },
}

/**
 * Colour is reserved for intensity. Sports are told apart by icon and label,
 * so a zone colour always means the same thing wherever it appears.
 */
export const ZONE_STYLE: Record<ZoneKey, { bar: string }> = {
  z1: { bar: 'bg-zinc-400' },
  z2: { bar: 'bg-sky-400' },
  z3: { bar: 'bg-emerald-400' },
  z4: { bar: 'bg-yellow-300' },
  z5: { bar: 'bg-rose-500' },
  z6: { bar: 'bg-violet-400' },
}

export function zoneStyle(zone: string) {
  return ZONE_STYLE[(zone?.toLowerCase() as ZoneKey)] ?? ZONE_STYLE.z1
}

export function zoneName(sport: Sport, zone: string) {
  return ZONE_NAMES[sport][zone?.toLowerCase() as ZoneKey] ?? zone?.toUpperCase()
}

/** Default swim pace per 100 m, in seconds, used to estimate set durations. */
export const SWIM_PACE_PER_100: Record<ZoneKey, number> = {
  z1: 150,
  z2: 135,
  z3: 120,
  z4: 105,
  z5: 95,
  z6: 85,
}

/** "M:SS" to seconds. Returns NaN when it can't be read. */
export function parsePace(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return NaN
  return Number(match[1]) * 60 + Number(match[2])
}

export function formatPace(seconds: number): string {
  const s = Math.round(seconds)
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`
}

/**
 * Personal zone ranges from a threshold value.
 * Bike: percent of FTP. Run: percent of threshold pace. Swim: seconds off CSS pace.
 */
export function personalZones(sport: Sport, value: string): { zone: ZoneKey; range: string }[] | null {
  if (sport === 'bike') {
    const ftp = Number(value)
    if (!ftp) return null
    const bounds = [0, 0.55, 0.75, 0.9, 1.05, 1.2]
    return ZONE_KEYS.map((zone, i) => {
      const low = Math.round(ftp * bounds[i])
      const high = i < 5 ? Math.round(ftp * bounds[i + 1]) : null
      return { zone, range: high ? `${i === 0 ? 0 : low + 1}–${high} W` : `${low + 1} W +` }
    })
  }

  const threshold = parsePace(value)
  if (Number.isNaN(threshold)) return null

  if (sport === 'run') {
    // Multipliers on threshold pace; bigger means slower.
    const bounds = [1.29, 1.14, 1.06, 0.99, 0.9]
    return ZONE_KEYS.map((zone, i) => {
      if (i === 0) return { zone, range: `${formatPace(threshold * bounds[0])} /km +` }
      if (i === 5) return { zone, range: `< ${formatPace(threshold * bounds[4])} /km` }
      return { zone, range: `${formatPace(threshold * bounds[i])}–${formatPace(threshold * bounds[i - 1])} /km` }
    })
  }

  // Swim, seconds added to CSS pace per 100 m.
  const offsets = [15, 8, 3, -2, -5]
  return ZONE_KEYS.map((zone, i) => {
    if (i === 0) return { zone, range: `${formatPace(threshold + offsets[0])} /100m +` }
    if (i === 5) return { zone, range: `< ${formatPace(threshold + offsets[4])} /100m` }
    return {
      zone,
      range: `${formatPace(threshold + offsets[i])}–${formatPace(threshold + offsets[i - 1])} /100m`,
    }
  })
}

import { addDays, addWeeks, differenceInCalendarDays, format, parseISO, startOfWeek } from 'date-fns'
import { Activity, Block, BlockType, Interval, Sport, Threshold, Workout } from '@/lib/types'

/** Bump to reseed visitors who already have an older demo set. */
export const DEMO_VERSION = '4'

// ---------------------------------------------------------------------------
// Small builders so the library below reads like a coach's notes.

let counter = 0
const id = (prefix: string) => `${prefix}-${++counter}`

const time = (duration: string, zone: string, notes?: string): Interval => ({
  id: id('i'),
  unit: 'time',
  duration,
  intensity: { type: 'zone', value: zone },
  notes,
})

const swim = (distance: number, zone: string, notes?: string): Interval => ({
  id: id('i'),
  unit: 'distance',
  distance,
  intensity: { type: 'zone', value: zone },
  notes,
})

const reps = (count: number, rest: number, interval: Interval, restZone = 'z1'): Interval => ({
  ...interval,
  repeats: { count, recovery: { duration: rest, intensity: { type: 'zone', value: restZone } } },
})

const block = (type: BlockType, ...intervals: Interval[]): Block => ({ id: id('b'), type, intervals })

const rounds = (count: number, rest: string, b: Block): Block => ({
  ...b,
  repeats: { count, recovery: { unit: 'time', duration: rest, intensity: { type: 'zone', value: 'z1' } } },
})

const workout = (key: string, type: Sport, title: string, description: string, blocks: Block[]): Workout => ({
  id: `w-${key}`,
  title,
  type,
  description,
  blocks,
})

// ---------------------------------------------------------------------------
// Library: sessions I actually train, from the TriDot plan in the Garmin export.

function library(): Workout[] {
  return [
    workout('css-test', 'swim', 'CSS test 400/200', 'Sets swim threshold pace.', [
      block('warmup', swim(300, 'z1'), reps(4, 15, swim(50, 'z3', 'build'))),
      block('mainset', swim(400, 'z6', 'all out'), swim(200, 'z1', 'easy'), swim(200, 'z6', 'all out')),
      block('cooldown', swim(200, 'z1')),
    ]),
    workout('broken-300', 'swim', "Broken 300's", 'Threshold swim with short rest.', [
      block('warmup', swim(400, 'z1'), reps(4, 15, swim(50, 'z2', 'drill'))),
      block('mainset', reps(4, 30, swim(300, 'z4', 'hold CSS pace'))),
      block('cooldown', swim(200, 'z1')),
    ]),
    workout('sprint-50', 'swim', "Sprint 50's", 'Speed and turnover.', [
      block('warmup', swim(400, 'z1'), reps(4, 20, swim(50, 'z2', 'kick'))),
      block('mainset', reps(12, 30, swim(50, 'z6'))),
      block('cooldown', swim(300, 'z1')),
    ]),
    workout('building-100', 'swim', "Building 100's", 'Each 100 a little faster.', [
      block('warmup', swim(300, 'z1')),
      block('mainset', reps(8, 20, swim(100, 'z3', 'descend 1-4')), reps(4, 20, swim(100, 'z5'))),
      block('cooldown', swim(200, 'z1')),
    ]),
    workout('threshold-hold', 'bike', 'Threshold & hold', 'Two long efforts just under FTP.', [
      block('warmup', time('15:00', 'z2'), reps(3, 60, time('01:00', 'z4'))),
      block('mainset', reps(2, 300, time('20:00', 'z4'))),
      block('cooldown', time('10:00', 'z1')),
    ]),
    workout('power-intervals', 'bike', 'Power intervals', 'Short VO2 max work.', [
      block('warmup', time('15:00', 'z2')),
      rounds(2, '05:00', block('mainset', reps(5, 180, time('03:00', 'z5')))),
      block('cooldown', time('10:00', 'z1')),
    ]),
    workout('30-90', 'bike', '30-90s', '30 s hard, 90 s easy.', [
      block('warmup', time('15:00', 'z2')),
      rounds(3, '04:00', block('mainset', reps(6, 90, time('00:30', 'z6'), 'z2'))),
      block('cooldown', time('10:00', 'z1')),
    ]),
    workout('endurance-ride', 'bike', 'Endurance ride', 'Long and steady.', [
      block('warmup', time('15:00', 'z1')),
      block('mainset', time('90:00', 'z2', 'keep cadence above 85'), time('15:00', 'z3')),
      block('cooldown', time('10:00', 'z1')),
    ]),
    workout('easy-run', 'run', 'Easy run', 'Conversational pace.', [
      block('mainset', time('40:00', 'z2')),
    ]),
    workout('threshold-repeats', 'run', 'Threshold repeats', '5 × 5 min at threshold.', [
      block('warmup', time('15:00', 'z2')),
      block('mainset', reps(5, 90, time('05:00', 'z4'))),
      block('cooldown', time('10:00', 'z1')),
    ]),
    workout('long-run', 'run', 'Long run', 'Aerobic base, finish strong.', [
      block('mainset', time('70:00', 'z2'), time('15:00', 'z3')),
      block('cooldown', time('05:00', 'z1')),
    ]),
    workout('off-the-bike', 'run', 'Off-the-bike run', 'Straight after a ride.', [
      block('mainset', time('15:00', 'z3'), time('05:00', 'z2')),
    ]),
  ]
}

/** Which library workout goes on which day of the current week (0 = Monday). */
const WEEK_PLAN: [number, string][] = [
  [0, 'building-100'],
  [1, 'power-intervals'],
  [1, 'off-the-bike'],
  [2, 'threshold-repeats'],
  [3, 'broken-300'],
  [3, 'easy-run'],
  [5, 'endurance-ride'],
  [6, 'long-run'],
]

/**
 * Threshold tests found in the export; dates are the session dates. FTP comes
 * from the 20 min power the export records. Swim and run values are estimates,
 * because the export only has whole-session averages for those.
 */
const TESTS: Omit<Threshold, 'id'>[] = [
  { sport: 'run', value: '4:45', date: '2024-10-17', notes: 'Lactate threshold test' },
  { sport: 'swim', value: '1:52', date: '2024-11-28', notes: 'CSS test 400/200' },
  { sport: 'bike', value: '287', date: '2024-12-02', notes: 'Ramp test, 95% of 20 min best (302 W)' },
  { sport: 'run', value: '4:40', date: '2025-01-01', notes: 'From threshold repeats' },
  { sport: 'bike', value: '321', date: '2025-02-02', notes: '20 min test, 95% of 338 W' },
  { sport: 'swim', value: '1:45', date: '2025-02-05', notes: 'CSS test 400/200' },
]

// ---------------------------------------------------------------------------

export interface DemoData {
  workouts: Workout[]
  thresholds: Threshold[]
  activities: Activity[]
}

function withoutDateStamps(title: string) {
  return title
    .replace(/\s*-\s*\d{4}-\d{2}-\d{2}$/, '')
    .replace(/\d{4}-\d{2}-\d{2}\s*/g, '')
    .trim()
}

export async function buildDemoData(today = new Date()): Promise<DemoData> {
  counter = 0
  const now = today.toISOString()

  const raw: Activity[] = await fetch('/data/activities.json')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => [])

  // The export ends in February 2025. Shift everything by whole weeks so the
  // latest session lands in the past seven days and weekdays stay true.
  const latest = raw.reduce((max, a) => (a.date > max ? a.date : max), '')
  const weeks = latest ? Math.floor(differenceInCalendarDays(today, parseISO(latest)) / 7) : 0
  const shift = (iso: string) => addWeeks(parseISO(iso), weeks)

  // Garmin titles are kept as exported, minus the date stamps some apps add:
  // after the shift they would contradict the date shown next to them.
  const activities = raw.map((a) => ({
    ...a,
    title: withoutDateStamps(a.title),
    date: format(shift(a.date), "yyyy-MM-dd'T'HH:mm:ss"),
  }))

  const thresholds: Threshold[] = TESTS.map((t, i) => ({
    ...t,
    id: `t-${i + 1}`,
    date: format(shift(t.date), 'yyyy-MM-dd'),
  }))

  const templates = library().map((w) => ({ ...w, createdAt: now, updatedAt: now }))
  const monday = startOfWeek(today, { weekStartsOn: 1 })
  const scheduled: Workout[] = WEEK_PLAN.map(([day, key], i) => {
    const template = templates.find((w) => w.id === `w-${key}`)!
    return {
      ...structuredClone(template),
      id: `s-${i + 1}`,
      templateId: template.id,
      date: format(addDays(monday, day), 'yyyy-MM-dd'),
    }
  })

  return { workouts: [...templates, ...scheduled], thresholds, activities }
}

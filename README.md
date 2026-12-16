# TriPlan

A training planner for triathlon. You build swim, bike and run workouts from
blocks and intervals, put them into a week, and compare the plan with what you
actually did. Zones are worked out from your thresholds, and the Progress page
shows training load, weekly volume and pace or power over time.

**Live:** https://triplanner-nine.vercel.app

The demo runs on my own Garmin history: 173 sessions from August 2023 to
February 2025. Everything is stored in your browser, so you can edit freely,
and "Reset demo data" puts it back.

![Overview](docs/screenshots/overview-desktop.png)

![Progress](docs/screenshots/progress-desktop.png)

| Planner | Workouts |
|---|---|
| ![Planner](docs/screenshots/planner-desktop.png) | ![Workouts](docs/screenshots/workouts-desktop.png) |

<p>
  <img src="docs/screenshots/overview-mobile.png" width="260" alt="Overview on a phone">
  <img src="docs/screenshots/planner-mobile.png" width="260" alt="Planner on a phone">
  <img src="docs/screenshots/progress-mobile.png" width="260" alt="Progress on a phone">
</p>

## Design decisions

**Dark instrument.** The app pairs a near-black field with restrained panels, a soft grain,
and legible technical labels. Points in the load graph come from the daily training series.
Colour stays attached to workout intensity so zone meaning remains consistent.

**Colour means intensity, nothing else.** Zones 1 to 6 have a fixed colour
scale, used in the workout graphs, the editor and the zone tables. Sports are
told apart by icon and label, and the progress charts are monochrome, so a blue
bar always means zone 2.

**One workout model.** Library workouts and planned sessions are the same
shape. Adding a workout to the week copies it and keeps a link to the original,
so adjusting Tuesday's session doesn't change the template.

**Local first, no account.** Data lives in IndexedDB. The first visit seeds a
planned current week, a workout library, threshold tests and the activity
history. There is no backend to sign up for or keep running.

**Real data, moved to now.** The Garmin export is shifted by whole weeks so the
latest session lands in the current week and weekdays stay true. Titles are kept
as exported; only the date stamps some apps add are dropped, because they would
contradict the shifted date.

**Load from heart rate.** Each session's load is time weighted by heart rate
reserve (Banister TRIMP). Fitness is the 42-day weighted average, fatigue the
7-day one. The export has no resting heart rate, so it is assumed to be 50.

**Charts without a chart library.** The charts are plain SVG, sized to their
container in real pixels so text stays sharp at any width. Every chart shows
details on hover, and the load chart can be read with the arrow keys.

**Built for the phone too.** Below 1024px the sidebar becomes a bottom tab bar,
the week turns into rows, and the workout editor fits a 390px screen.

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Radix UI
primitives, date-fns and idb. Deployed on Vercel.

```bash
npm install
npm run dev
```

## How it was built

I designed and built this with [Claude Code](https://claude.com/claude-code):
I set the direction and made the design calls, Claude Code wrote most of the
code, and I reviewed each change. The commit history shows the steps.

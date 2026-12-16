import { Activity, CalendarDays, Gauge, LayoutDashboard, ListChecks, TrendingUp } from "lucide-react"

export const NAV_ITEMS = [
  { name: "Overview", href: "/", icon: LayoutDashboard },
  { name: "Planner", href: "/planner", icon: CalendarDays },
  { name: "Workouts", href: "/workouts", icon: ListChecks },
  { name: "Activities", href: "/activities", icon: Activity },
  { name: "Progress", href: "/progress", icon: TrendingUp },
  { name: "Zones", href: "/thresholds", icon: Gauge },
] as const

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href)
}

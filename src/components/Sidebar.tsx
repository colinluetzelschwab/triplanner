"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Calendar, Plus, RefreshCw, Activity, ListChecks } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Weekly Planner", href: "/planner", icon: Calendar },
  { name: "Workouts", href: "/workouts", icon: ListChecks },
  { name: "Thresholds", href: "/thresholds", icon: Activity },
  { name: "Sync to Garmin", href: "/sync", icon: RefreshCw },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-gradient-to-b from-zinc-900 to-zinc-950 h-screen fixed left-0 top-0 border-r border-zinc-800">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white mb-12 pl-4">TriPlan</h1>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                }`}
              >
                <Icon className={`h-5 w-5 transition-colors ${isActive ? "text-white" : "text-zinc-400"}`} />
                <span className="font-medium">{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}


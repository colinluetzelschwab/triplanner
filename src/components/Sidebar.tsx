"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Calendar, Plus, RefreshCw, Activity, ListChecks, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useEffect } from "react"
import { Button } from "./ui/button"

const navItems = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Weekly Planner", href: "/planner", icon: Calendar },
  { name: "Workouts", href: "/workouts", icon: ListChecks },
  { name: "Thresholds", href: "/thresholds", icon: Activity },
  { name: "Sync to Garmin", href: "/sync", icon: RefreshCw },
]

interface SidebarProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export default function Sidebar({ isOpen, onOpenChange }: SidebarProps) {
  const pathname = usePathname()
  const [isMobile, setIsMobile] = useState(false)

  // Handle window resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
    }

    // Initial check
    checkMobile()

    // Add event listener
    window.addEventListener('resize', checkMobile)

    // Cleanup
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => onOpenChange(!isOpen)}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </Button>

      {/* Backdrop for mobile */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => onOpenChange(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed top-0 left-0 z-40 h-screen bg-gradient-to-b from-zinc-900 to-zinc-950 border-r border-zinc-800 transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full",
        isMobile ? "w-[240px]" : "w-64"
      )}>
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
                  onClick={() => isMobile && onOpenChange(false)}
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
    </>
  )
}


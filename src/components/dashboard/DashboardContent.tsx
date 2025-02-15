"use client"

import Link from "next/link"
import { Button } from "../ui/button"
import { RecentActivities } from "./RecentActivities"
import { ArrowRight, Plus, RefreshCw, Calendar, Target, TrendingUp, Award } from "lucide-react"
import { Workout } from "@/lib/types"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { useState } from "react"
import { formatDistanceToNow } from "date-fns"
import { ActivityDetails } from "../activities/ActivityDetails"
import type { Activity } from "@/components/activities/ActivityDetails"

interface DashboardCardProps {
  href?: string
  title: string
  description: string
  buttonText: string
  icon: React.ComponentType<{ className?: string }>
  iconAnimation?: string
  variant?: 'default' | 'highlight'
}

const DashboardCard = ({
  href,
  title,
  description,
  buttonText,
  icon: Icon,
  iconAnimation = "translate-x-0.5",
  variant = 'default'
}: DashboardCardProps) => {
  const CardContent = () => (
    <div className={`
      bg-gradient-to-br p-6 rounded-xl border shadow-xl shadow-black/10 transition-all duration-200
      ${variant === 'highlight' 
        ? 'from-indigo-900/50 to-indigo-950/50 border-indigo-800/50 hover:border-indigo-700/50' 
        : 'from-zinc-900 to-zinc-950 border-zinc-800/50 hover:border-zinc-700/50'}
    `}>
      <h2 className="text-xl font-semibold text-white mb-4">{title}</h2>
      <p className="text-zinc-400 mb-6">{description}</p>
      <Button 
        variant={variant === 'highlight' ? 'default' : 'outline'} 
        className="w-full justify-between group"
      >
        {buttonText}
        <Icon className={`h-4 w-4 group-hover:${iconAnimation} transition-transform`} />
      </Button>
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="block">
        <CardContent />
      </Link>
    )
  }
  return <CardContent />
}

interface DashboardContentProps {
  upcomingWorkouts: Workout[]
}

export function DashboardContent({ upcomingWorkouts }: DashboardContentProps) {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null)

  return (
    <main className="p-8 lg:p-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Welcome to TriPlan</h1>
        <p className="text-zinc-400">Your personal triathlon training dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          href="/planner"
          title="Training Plan"
          description={`You have ${upcomingWorkouts.length} workout${upcomingWorkouts.length === 1 ? '' : 's'} scheduled this week.`}
          buttonText="View Plan"
          icon={Calendar}
          variant="highlight"
        />

        <DashboardCard
          href="/thresholds"
          title="Training Zones"
          description="View and update your thresholds and training zones."
          buttonText="View Zones"
          icon={Target}
        />

        <DashboardCard
          href="/progress"
          title="Progress"
          description="Track your fitness progress and achievements."
          buttonText="View Progress"
          icon={TrendingUp}
        />

        <DashboardCard
          href="/achievements"
          title="Achievements"
          description="See your completed challenges and milestones."
          buttonText="View Achievements"
          icon={Award}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <h2 className="text-xl font-semibold text-white mb-6">Recent Activities</h2>
          <RecentActivities 
            onActivityClick={(activity) => setSelectedActivity(activity)} 
          />
        </div>

        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-xl border border-zinc-800/50 shadow-xl shadow-black/10">
          <h2 className="text-xl font-semibold text-white mb-6">Weekly Summary</h2>
          <div className="space-y-4">
            <div className="bg-zinc-900/50 p-4 rounded-lg">
              <div className="text-sm text-zinc-400">Total Distance</div>
              <div className="text-2xl font-bold text-white">42.5 km</div>
            </div>
            <div className="bg-zinc-900/50 p-4 rounded-lg">
              <div className="text-sm text-zinc-400">Total Time</div>
              <div className="text-2xl font-bold text-white">4h 30m</div>
            </div>
            <div className="bg-zinc-900/50 p-4 rounded-lg">
              <div className="text-sm text-zinc-400">Training Load</div>
              <div className="text-2xl font-bold text-white">685</div>
            </div>
          </div>
        </div>
      </div>

      {selectedActivity && (
        <ActivityDetails 
          activity={selectedActivity} 
          onClose={() => setSelectedActivity(null)} 
        />
      )}
    </main>
  )
}


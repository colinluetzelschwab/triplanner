"use client"

import { useState, useEffect } from "react"
import { PlayIcon as Run, Bike, FishIcon as Swimming } from "lucide-react"
import Papa from 'papaparse'
import { formatDistanceToNow } from 'date-fns'

interface Activity {
  'Activity Type': string
  'Date': string
  'Title': string
  'Distance': string
  'Time': string
  'Average HR': string
  'Max HR': string
  'Avg Speed': string
  'Max Speed': string
  'Total Ascent': string
  'Total Descent': string
  'Moving Time': string
  'Elapsed Time': string
  'Calories': string
}

interface RecentActivitiesProps {
  onActivityClick?: (activity: any) => void
}

export function RecentActivities({ onActivityClick }: RecentActivitiesProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadActivities()
  }, [])

  const loadActivities = async () => {
    try {
      const response = await fetch('/data/activities.csv')
      if (!response.ok) {
        throw new Error(`Failed to fetch activities: ${response.status}`)
      }
      
      const csvText = await response.text()
      const { data } = Papa.parse<Activity>(csvText, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim(),
      })

      setActivities(data)
      setLoading(false)
    } catch (error) {
      console.error("Error loading activities:", error)
      setLoading(false)
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case "running":
        return <Run className="h-4 w-4 text-red-400" />
      case "cycling":
      case "road cycling":
      case "virtual cycling":
        return <Bike className="h-4 w-4 text-green-400" />
      case "swimming":
      case "pool swimming":
      case "open water swimming":
        return <Swimming className="h-4 w-4 text-blue-400" />
      default:
        return null
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true })
    } catch (error) {
      return dateString
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px]">
        <thead>
          <tr className="border-b border-zinc-800">
            <th className="text-left py-3 pl-6 text-zinc-400 font-medium">Activity</th>
            <th className="text-left py-3 text-zinc-400 font-medium">Date</th>
            <th className="text-left py-3 text-zinc-400 font-medium">Distance</th>
            <th className="text-left py-3 text-zinc-400 font-medium">Time</th>
            <th className="text-left py-3 pr-6 text-zinc-400 font-medium">Avg HR</th>
          </tr>
        </thead>
        <tbody>
          {activities.map((activity, index) => (
            <tr
              key={index}
              className="border-b border-zinc-800/50 hover:bg-zinc-800/30 cursor-pointer transition-colors"
              onClick={() => onActivityClick?.(activity)}
            >
              <td className="py-4 pl-6">
                <div className="flex items-center gap-3">
                  {getActivityIcon(activity["Activity Type"])}
                  <div>
                    <div className="font-medium text-zinc-100 line-clamp-1">
                      {activity["Title"]}
                    </div>
                    <div className="text-sm text-zinc-400">
                      {activity["Activity Type"]}
                    </div>
                  </div>
                </div>
              </td>
              <td className="py-4 text-zinc-300 whitespace-nowrap">
                {formatDistanceToNow(new Date(activity["Date"]), { addSuffix: true })}
              </td>
              <td className="py-4 text-zinc-300">{activity["Distance"]}</td>
              <td className="py-4 text-zinc-300">{activity["Time"]}</td>
              <td className="py-4 pr-6 text-zinc-300">{activity["Average HR"]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


"use client"

import { useState, useEffect } from "react"
import { PlayIcon as Run, Bike, FishIcon as Swimming } from "lucide-react"

export default function RecentActivities() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActivities()
  }, [])

  const fetchActivities = async () => {
    try {
      const response = await fetch(
        "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Activities-7-TMaQinF6ly2FBXyBsDKARAgJ7y94Tx.csv",
      )
      const csvText = await response.text()
      const parsedActivities = parseCSV(csvText)
      setActivities(parsedActivities)
      setLoading(false)
    } catch (error) {
      console.error("Error fetching activities:", error)
      setLoading(false)
    }
  }

  const parseCSV = (csvText) => {
    const lines = csvText.split("\n")
    const headers = lines[0].split(",")
    return lines.slice(1).map((line) => {
      const values = line.split(",")
      return headers.reduce((obj, header, index) => {
        obj[header.trim()] = values[index]
        return obj
      }, {})
    })
  }

  const getActivityIcon = (type) => {
    switch (type?.toLowerCase()) {
      case "running":
        return <Run className="h-4 w-4 text-red-400" />
      case "cycling":
      case "road cycling":
      case "virtual cycling":
        return <Bike className="h-4 w-4 text-green-400" />
      case "swimming":
        return <Swimming className="h-4 w-4 text-blue-400" />
      default:
        return null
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
    <div className="overflow-x-auto -mx-6">
      <table className="w-full">
        <thead>
          <tr className="text-left border-b border-zinc-800">
            <th className="pb-3 pl-6 text-zinc-400 font-medium">Type</th>
            <th className="pb-3 text-zinc-400 font-medium">Date</th>
            <th className="pb-3 text-zinc-400 font-medium">Title</th>
            <th className="pb-3 text-zinc-400 font-medium">Distance</th>
            <th className="pb-3 text-zinc-400 font-medium">Time</th>
            <th className="pb-3 pr-6 text-zinc-400 font-medium">Avg HR</th>
          </tr>
        </thead>
        <tbody>
          {activities.slice(0, 5).map((activity, index) => (
            <tr key={index} className="border-b border-zinc-800/50 hover:bg-zinc-800/20 transition-colors">
              <td className="py-4 pl-6">
                <div className="flex items-center">
                  {getActivityIcon(activity["Activity Type"])}
                  <span className="ml-2 text-zinc-300">{activity["Activity Type"]}</span>
                </div>
              </td>
              <td className="py-4 text-zinc-300">{activity["Date"]?.split(" ")[0]}</td>
              <td className="py-4 text-zinc-300">{activity["Title"]}</td>
              <td className="py-4 text-zinc-300">{activity["Distance"]} km</td>
              <td className="py-4 text-zinc-300">{activity["Time"]}</td>
              <td className="py-4 pr-6 text-zinc-300">{activity["Avg HR"]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


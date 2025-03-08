"use client"

import { PlayIcon as Run, Bike, FishIcon as Swimming } from "lucide-react"
import { Card } from "@/components/ui/card"
import { ChartContainer, ChartStyle as Chart } from "@/components/ui/chart"
import * as RechartsPrimitive from "recharts"

interface Activity {
  "Activity Type": string
  "Date": string
  "Title": string
  "Distance": string
  "Time": string
  "Average HR": string
  "Max HR": string
  "Avg Speed": string
  "Max Speed": string
  "Total Ascent": string
  "Total Descent": string
  "Moving Time": string
  "Elapsed Time": string
  "Calories": string
  "Normalized Power® (NP®)"?: string
  "Avg Power"?: string
  "Max Power"?: string
  "Training Stress Score®"?: string
  "Avg Bike Cadence"?: string
  "Max Bike Cadence"?: string
  "Avg Stride Length"?: string
  "Avg Ground Contact Time"?: string
  "Avg Vertical Oscillation"?: string
  "Total Strokes"?: string
  "Avg. Swolf"?: string
  "Avg Stroke Rate"?: string
}

const formatActivityDate = (dateString?: string) => {
  if (!dateString) return 'Unknown date'
  
  try {
    // Simple date formatting for now
    const date = new Date(dateString)
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
  } catch (error) {
    console.error('Error formatting date:', error)
    return dateString || 'Unknown date'
  }
}

interface ActivityDetailsProps {
  activity: Activity | null
  onClose: () => void
}

export function ActivityDetails({ activity, onClose }: ActivityDetailsProps) {
  if (!activity) return null

  const getActivityIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "swim":
        return <Swimming className="h-4 w-4 text-blue-400" />
      case "bike":
        return <Bike className="h-4 w-4 text-green-400" />
      case "run":
        return <Run className="h-4 w-4 text-red-400" />
      default:
        return null
    }
  }

  const isCycling = activity["Activity Type"]?.toLowerCase().includes('cycling')
  const isRunning = activity["Activity Type"]?.toLowerCase().includes('running')
  const isSwimming = activity["Activity Type"]?.toLowerCase().includes('swimming')

  const chartConfig: ChartConfig = {
    heartRate: {
      label: 'Heart Rate',
      color: '#ec4899'
    },
    speed: {
      label: 'Speed',
      color: '#22c55e'
    }
  }

  // Format data for the charts
  const hrData = {
    labels: ['Average', 'Max'],
    datasets: [{
      dataKey: 'heartRate',
      data: [activity["Average HR"], activity["Max HR"]].map(Number),
      fill: false,
      backgroundColor: chartConfig.heartRate.color,
      label: chartConfig.heartRate.label
    }]
  }

  const speedData = {
    labels: ['Average', 'Max'],
    datasets: [{
      dataKey: 'speed',
      data: [activity["Avg Speed"], activity["Max Speed"]].map(Number),
      fill: false,
      backgroundColor: chartConfig.speed.color,
      label: chartConfig.speed.label
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#27272a' },
        ticks: { color: '#71717a' }
      },
      x: {
        grid: { color: '#27272a' },
        ticks: { color: '#71717a' }
      }
    },
    plugins: {
      legend: { display: false }
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center">
      <div className="bg-zinc-950 max-h-[90vh] max-w-[95vw] w-full overflow-y-auto sm:max-w-2xl rounded-lg">
        {/* Header */}
        <div className="border-b border-zinc-800 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getActivityIcon(activity["Activity Type"])}
              <h2 className="text-lg sm:text-xl line-clamp-1">
                {activity["Title"]}
              </h2>
            </div>
            <button 
              onClick={onClose}
              className="text-zinc-400 hover:text-zinc-200"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Main content */}
        <div className="space-y-4 p-4">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Distance</div>
              <div className="text-lg sm:text-xl font-medium">{activity["Distance"] ? `${activity["Distance"]} km` : 'N/A'}</div>
            </Card>
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Time</div>
              <div className="text-lg sm:text-xl font-medium">{activity["Moving Time"] || activity["Time"] || 'N/A'}</div>
            </Card>
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Speed</div>
              <div className="text-lg sm:text-xl font-medium">{activity["Avg Speed"] ? (
                <>
                  {activity["Avg Speed"]} km/h
                  {activity["Max Speed"] && <span className="text-sm text-zinc-400 ml-1">(max {activity["Max Speed"]})</span>}
                </>
              ) : 'N/A'}</div>
            </Card>
          </div>

          {/* Stats Grid - make it responsive */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Heart Rate</div>
              <div className="text-xl font-semibold text-white">
                {activity["Average HR"] ? (
                  <>
                    {activity["Average HR"]} bpm
                    {activity["Max HR"] && <span className="text-sm text-zinc-400 ml-1">(max {activity["Max HR"]})</span>}
                  </>
                ) : 'N/A'}
              </div>
            </Card>
            <Card className="p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Calories</div>
              <div className="text-xl font-semibold text-white">
                {activity["Calories"] || 'N/A'}
              </div>
            </Card>
            <Card className="p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Elapsed Time</div>
              <div className="text-xl font-semibold text-white">
                {activity["Elapsed Time"] || 'N/A'}
              </div>
            </Card>
            {isCycling && (
              <>
                <Card className="p-4 rounded-lg border border-zinc-800">
                  <div className="text-sm text-zinc-400">Normalized Power</div>
                  <div className="text-xl font-semibold text-white">
                    {activity["Normalized Power® (NP®)"] ? `${activity["Normalized Power® (NP®)"]}w` : 'N/A'}
                  </div>
                </Card>
                <Card className="p-4 rounded-lg border border-zinc-800">
                  <div className="text-sm text-zinc-400">TSS</div>
                  <div className="text-xl font-semibold text-white">
                    {activity["Training Stress Score®"] || 'N/A'}
                  </div>
                </Card>
              </>
            )}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="p-4">
              <h3 className="text-sm font-medium mb-4">Heart Rate</h3>
              <div className="h-[200px]">
                <ChartContainer config={chartConfig}>
                  <RechartsPrimitive.BarChart data={hrData.datasets[0].data.map((value, index) => ({
                    name: hrData.labels[index],
                    heartRate: value
                  }))}>
                    <RechartsPrimitive.Bar dataKey="heartRate" fill={chartConfig.heartRate.color} />
                    <RechartsPrimitive.XAxis dataKey="name" />
                    <RechartsPrimitive.YAxis />
                  </RechartsPrimitive.BarChart>
                </ChartContainer>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="text-sm font-medium mb-4">Speed Overview</h3>
              <div className="h-[200px]">
                <ChartContainer config={chartConfig}>
                  <RechartsPrimitive.BarChart data={speedData.datasets[0].data.map((value, index) => ({
                    name: speedData.labels[index],
                    speed: value
                  }))}>
                    <RechartsPrimitive.Bar dataKey="speed" fill={chartConfig.speed.color} />
                    <RechartsPrimitive.XAxis dataKey="name" />
                    <RechartsPrimitive.YAxis />
                  </RechartsPrimitive.BarChart>
                </ChartContainer>
              </div>
            </Card>
          </div>

          {/* Sport-specific stats */}
          {isCycling && (
            <div className="grid grid-cols-4 gap-4">
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Power</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Power"] ? (
                    <>
                      {activity["Avg Power"]}w
                      {activity["Max Power"] && <span className="text-sm text-zinc-400 ml-1">(max {activity["Max Power"]})</span>}
                    </>
                  ) : 'N/A'}
                </div>
              </Card>
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Cadence</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Bike Cadence"] ? (
                    <>
                      {activity["Avg Bike Cadence"]} rpm
                      {activity["Max Bike Cadence"] && (
                        <span className="text-sm text-zinc-400 ml-1">(max {activity["Max Bike Cadence"]})</span>
                      )}
                    </>
                  ) : '--'}
                </div>
              </Card>
            </div>
          )}

          {isRunning && (
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Avg Stride Length</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Stride Length"] ? `${activity["Avg Stride Length"]}m` : 'N/A'}
                </div>
              </Card>
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Ground Contact Time</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Ground Contact Time"] ? `${activity["Avg Ground Contact Time"]}ms` : 'N/A'}
                </div>
              </Card>
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Vertical Oscillation</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Vertical Oscillation"] ? `${activity["Avg Vertical Oscillation"]}cm` : 'N/A'}
                </div>
              </Card>
            </div>
          )}

          {isSwimming && (
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Total Strokes</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Total Strokes"] || 'N/A'}
                </div>
              </Card>
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Avg Swolf</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg. Swolf"] || 'N/A'}
                </div>
              </Card>
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Stroke Rate</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Stroke Rate"] ? `${activity["Avg Stroke Rate"]}/min` : 'N/A'}
                </div>
              </Card>
            </div>
          )}

          {/* Elevation Stats */}
          {(activity["Total Ascent"] || activity["Total Descent"]) && (
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Total Ascent</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Total Ascent"] ? `${activity["Total Ascent"]}m` : 'N/A'}
                </div>
              </Card>
              <Card className="p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Total Descent</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Total Descent"] ? `${activity["Total Descent"]}m` : 'N/A'}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 
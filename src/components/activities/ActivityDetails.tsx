import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { PlayIcon as Run, Bike, FishIcon as Swimming } from "lucide-react"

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

const getActivityIcon = (type?: string) => {
  switch (type?.toLowerCase()) {
    case "running":
      return <Run className="h-5 w-5 text-red-400" />
    case "road cycling":
    case "virtual cycling":
      return <Bike className="h-5 w-5 text-green-400" />
    case "swimming":
    case "pool swimming":
      return <Swimming className="h-5 w-5 text-blue-400" />
    default:
      return null
  }
}

export function ActivityDetails({ activity, onClose }: { activity: Activity; onClose: () => void }) {
  if (!activity) return null

  const isCycling = activity["Activity Type"]?.toLowerCase().includes('cycling')
  const isRunning = activity["Activity Type"]?.toLowerCase().includes('running')
  const isSwimming = activity["Activity Type"]?.toLowerCase().includes('swimming')

  // Prepare data for pace/speed chart
  const paceData = [
    { name: 'Average', value: parseFloat(activity["Avg Speed"] || "0") },
    { name: 'Maximum', value: parseFloat(activity["Max Speed"] || "0") }
  ]

  // Prepare data for heart rate chart
  const hrData = [
    { name: 'Average', value: parseFloat(activity["Average HR"] || "0") },
    { name: 'Maximum', value: parseFloat(activity["Max HR"] || "0") }
  ]

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            {activity["Title"] || "Activity Details"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center space-x-3">
            {getActivityIcon(activity["Activity Type"])}
            <div>
              <h2 className="text-xl font-semibold text-white">
                {activity["Title"] || "Untitled Activity"}
              </h2>
              <div className="text-sm text-zinc-400">
                {activity["Date"] ? formatActivityDate(activity["Date"]) : 'Unknown date'}
              </div>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Distance</div>
              <div className="text-xl font-semibold text-white">
                {activity["Distance"] ? `${activity["Distance"]} km` : 'N/A'}
              </div>
            </div>
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Time</div>
              <div className="text-xl font-semibold text-white">
                {activity["Moving Time"] || activity["Time"] || 'N/A'}
              </div>
            </div>
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Heart Rate</div>
              <div className="text-xl font-semibold text-white">
                {activity["Average HR"] ? (
                  <>
                    {activity["Average HR"]}
                    {activity["Max HR"] && <span className="text-sm text-zinc-400 ml-1">(max {activity["Max HR"]})</span>}
                  </>
                ) : 'N/A'}
              </div>
            </div>
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Speed</div>
              <div className="text-xl font-semibold text-white">
                {activity["Avg Speed"] ? (
                  <>
                    {activity["Avg Speed"]} km/h
                    {activity["Max Speed"] && <span className="text-sm text-zinc-400 ml-1">(max {activity["Max Speed"]})</span>}
                  </>
                ) : 'N/A'}
              </div>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Calories</div>
              <div className="text-xl font-semibold text-white">
                {activity["Calories"] || 'N/A'}
              </div>
            </div>
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
              <div className="text-sm text-zinc-400">Elapsed Time</div>
              <div className="text-xl font-semibold text-white">
                {activity["Elapsed Time"] || 'N/A'}
              </div>
            </div>
            {isCycling && (
              <>
                <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                  <div className="text-sm text-zinc-400">Normalized Power</div>
                  <div className="text-xl font-semibold text-white">
                    {activity["Normalized Power® (NP®)"] ? `${activity["Normalized Power® (NP®)"]}w` : 'N/A'}
                  </div>
                </div>
                <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                  <div className="text-sm text-zinc-400">TSS</div>
                  <div className="text-xl font-semibold text-white">
                    {activity["Training Stress Score®"] || 'N/A'}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Charts section */}
          <div className="grid grid-cols-2 gap-6">
            {/* Speed/Pace Chart */}
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
              <h3 className="text-sm text-zinc-400 mb-4">Speed Overview</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={paceData}>
                  <XAxis dataKey="name" stroke="#71717a" />
                  <YAxis stroke="#71717a" />
                  <Tooltip 
                    contentStyle={{ background: '#18181b', border: 'none' }}
                    labelStyle={{ color: '#71717a' }}
                  />
                  <Bar dataKey="value" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Heart Rate Chart */}
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
              <h3 className="text-sm text-zinc-400 mb-4">Heart Rate Overview</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={hrData}>
                  <XAxis dataKey="name" stroke="#71717a" />
                  <YAxis stroke="#71717a" />
                  <Tooltip 
                    contentStyle={{ background: '#18181b', border: 'none' }}
                    labelStyle={{ color: '#71717a' }}
                  />
                  <Bar dataKey="value" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sport-specific stats */}
          {isCycling && (
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Power</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Power"] ? (
                    <>
                      {activity["Avg Power"]}w
                      {activity["Max Power"] && <span className="text-sm text-zinc-400 ml-1">(max {activity["Max Power"]})</span>}
                    </>
                  ) : 'N/A'}
                </div>
              </div>
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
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
              </div>
            </div>
          )}

          {isRunning && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Avg Stride Length</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Stride Length"] ? `${activity["Avg Stride Length"]}m` : 'N/A'}
                </div>
              </div>
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Ground Contact Time</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Ground Contact Time"] ? `${activity["Avg Ground Contact Time"]}ms` : 'N/A'}
                </div>
              </div>
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Vertical Oscillation</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Vertical Oscillation"] ? `${activity["Avg Vertical Oscillation"]}cm` : 'N/A'}
                </div>
              </div>
            </div>
          )}

          {isSwimming && (
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Total Strokes</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Total Strokes"] || 'N/A'}
                </div>
              </div>
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Avg Swolf</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg. Swolf"] || 'N/A'}
                </div>
              </div>
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Stroke Rate</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Avg Stroke Rate"] ? `${activity["Avg Stroke Rate"]}/min` : 'N/A'}
                </div>
              </div>
            </div>
          )}

          {/* Elevation Stats */}
          {(activity["Total Ascent"] || activity["Total Descent"]) && (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Total Ascent</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Total Ascent"] ? `${activity["Total Ascent"]}m` : 'N/A'}
                </div>
              </div>
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800">
                <div className="text-sm text-zinc-400">Total Descent</div>
                <div className="text-xl font-semibold text-white">
                  {activity["Total Descent"] ? `${activity["Total Descent"]}m` : 'N/A'}
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
} 
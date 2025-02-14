"use client"

import { Button } from "../ui/button"
import { Pencil } from "lucide-react"
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { EditingField } from "@/lib/types"

interface VO2MaxDialsProps {
  runningVO2Max: number
  cyclingVO2Max: number
  setShowDialog: (show: boolean) => void
  setEditingField: (field: EditingField) => void
}

const getVO2MaxColor = (value: number) => {
  if (value >= 60) return "#a855f7" // Purple
  if (value >= 52) return "#3b82f6" // Blue
  if (value >= 45) return "#22c55e" // Green
  if (value >= 37) return "#eab308" // Yellow
  return "#ef4444" // Red
}

const getVO2MaxLabel = (value: number) => {
  if (value >= 60) return "Superior"
  if (value >= 52) return "Excellent"
  if (value >= 45) return "Good"
  if (value >= 37) return "Fair"
  return "Poor"
}

export function VO2MaxDials({ 
  runningVO2Max, 
  cyclingVO2Max,
  setShowDialog,
  setEditingField 
}: VO2MaxDialsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      {[
        { type: 'running', label: 'Running VO2 Max', value: runningVO2Max },
        { type: 'cycling', label: 'Cycling VO2 Max', value: cyclingVO2Max }
      ].map(({ type, label, value }) => (
        <div key={type} className="relative bg-zinc-900/50 rounded-lg p-6">
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-4 right-4"
            onClick={() => {
              setShowDialog(true)
              setEditingField({ type: 'vo2max', sport: type, label })
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <h3 className="text-lg font-medium text-white mb-4">{label}</h3>
          <div className="w-32 h-32 mx-auto">
            <CircularProgressbar
              value={value}
              maxValue={75}
              text={`${value}`}
              styles={buildStyles({
                rotation: 0,
                strokeLinecap: 'round',
                textSize: '24px',
                pathTransitionDuration: 0.5,
                pathColor: getVO2MaxColor(value),
                textColor: 'white',
                trailColor: '#1a1a1a',
              })}
            />
            <div className="text-center mt-2 text-sm font-medium" style={{ color: getVO2MaxColor(value) }}>
              {getVO2MaxLabel(value)}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
} 
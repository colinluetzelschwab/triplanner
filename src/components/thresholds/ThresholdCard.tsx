"use client"

import { Button } from "../ui/button"
import { Pencil } from "lucide-react"
import { Sport, VO2MaxSport, EditingField } from "@/lib/types"
import { CircularProgressbar, buildStyles } from "react-circular-progressbar"
import 'react-circular-progressbar/dist/styles.css'

interface ThresholdCardProps {
  sport: Sport | VO2MaxSport
  label: string
  value: string
  unit: string
  setShowDialog: (show: boolean) => void
  setEditingField: (field: EditingField) => void
  isVO2Max?: boolean
}

export function ThresholdCard({
  sport,
  label,
  value,
  unit,
  setShowDialog,
  setEditingField,
  isVO2Max = false
}: ThresholdCardProps) {
  const getVO2MaxColor = (value: number) => {
    if (value >= 60) return "#ec4899" // Pink-500
    if (value >= 52) return "#f472b6" // Pink-400 
    if (value >= 45) return "#f9a8d4" // Pink-300
    if (value >= 37) return "#fbcfe8" // Pink-200
    return "#fce7f3" // Pink-100
  }

  const getVO2MaxLabel = (value: number) => {
    if (value >= 60) return "Superior"
    if (value >= 52) return "Excellent"
    if (value >= 45) return "Good"
    if (value >= 37) return "Fair"
    return "Poor"
  }

  return (
    <div className="relative bg-zinc-900/50 rounded-lg p-6 border border-zinc-800">
      <Button 
        variant="ghost" 
        size="icon" 
        className="absolute top-4 right-4"
        onClick={() => {
          setShowDialog(true)
          setEditingField({ 
            type: isVO2Max ? 'vo2max' : 'threshold', 
            sport, 
            label 
          })
        }}
      >
        <Pencil className="h-4 w-4" />
      </Button>
      <div className="text-2xl font-bold text-white mb-2">
        {sport.charAt(0).toUpperCase() + sport.slice(1)}
      </div>
      {isVO2Max ? (
        <>
          <div className="w-32 h-32 mx-auto mb-4">
            <CircularProgressbar
              value={Number(value)}
              maxValue={75}
              text={value || '-'}
              styles={buildStyles({
                rotation: 0,
                strokeLinecap: 'round',
                textSize: '24px',
                pathTransitionDuration: 0.5,
                pathColor: getVO2MaxColor(Number(value)),
                textColor: 'white',
                trailColor: '#1a1a1a',
              })}
            />
          </div>
          <div className="text-sm text-zinc-400 text-center">{label}</div>
          {value && (
            <div 
              className="text-sm font-medium mt-2 text-center" 
              style={{ color: getVO2MaxColor(Number(value)) }}
            >
              {getVO2MaxLabel(Number(value))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="text-5xl font-bold text-white mb-4">
            {value || '-'}{unit}
          </div>
          <div className="text-sm text-zinc-400">{label}</div>
        </>
      )}
    </div>
  )
} 
"use client"

import { Button } from "../ui/button"
import { Pencil } from "lucide-react"
import { EditingField } from "@/lib/types"

interface ThresholdCardProps {
  sport: string
  label: string
  value: string
  unit: string
  setShowDialog: (show: boolean) => void
  setEditingField: (field: EditingField) => void
}

export function ThresholdCard({
  sport,
  label,
  value,
  unit,
  setShowDialog,
  setEditingField
}: ThresholdCardProps) {
  return (
    <div className="relative p-6 rounded-lg border border-zinc-800 bg-zinc-900/50">
      <Button 
        variant="ghost" 
        size="icon" 
        className="absolute top-4 right-4"
        onClick={() => {
          setShowDialog(true)
          setEditingField({ type: 'threshold', sport, label })
        }}
      >
        <Pencil className="h-4 w-4" />
      </Button>
      <div className="text-2xl font-bold text-white mb-2">
        {sport.charAt(0).toUpperCase() + sport.slice(1)}
      </div>
      <div className="text-5xl font-bold text-white mb-4">
        {value || '-'}{unit}
      </div>
      <div className="text-sm text-zinc-400">{label}</div>
    </div>
  )
} 
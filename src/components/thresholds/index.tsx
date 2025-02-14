"use client"

import { useState, useEffect } from "react"
import { ThresholdCard } from "./ThresholdCard"
import { ThresholdDialog } from "./ThresholdDialog"
import { VO2MaxDials } from "./VO2MaxDials"
import { getThresholds, saveThresholds, deleteThresholdHistory } from "@/lib/db"
import { toast } from "sonner"
import { v4 as uuidv4 } from 'uuid'
import { Button } from "../ui/button"
import { Trash2 } from "lucide-react"
import { EditingField, ThresholdHistory } from "@/lib/types"

export default function Thresholds() {
  const [thresholds, setThresholds] = useState({
    swim: { threshold: "" },
    bike: { ftp: "", thresholdHR: "" },
    run: { threshold: "", thresholdHR: "" }
  })
  const [vo2max, setVo2max] = useState({
    running: 59,
    cycling: 66,
  })
  const [showDialog, setShowDialog] = useState(false)
  const [editingField, setEditingField] = useState<EditingField | null>(null)
  const [history, setHistory] = useState<ThresholdHistory[]>([])

  useEffect(() => {
    loadThresholds()
  }, [])

  const loadThresholds = async () => {
    const data = await getThresholds()
    if (data) {
      setThresholds(data.thresholds)
      setVo2max(data.vo2max)
      setHistory(data.history || [])
    }
  }

  const getEditingValue = () => {
    if (!editingField) return ''
    
    if (editingField.type === 'threshold') {
      switch (editingField.sport) {
        case 'swim': return thresholds.swim.threshold
        case 'bike': return thresholds.bike.ftp
        case 'run': return thresholds.run.threshold
      }
    }
    return editingField.sport === 'running' ? vo2max.running.toString() : vo2max.cycling.toString()
  }

  const handleValueChange = (value: string) => {
    if (!editingField) return

    if (editingField.type === 'threshold') {
      setThresholds(prev => ({
        ...prev,
        [editingField.sport]: editingField.sport === 'bike'
          ? { ...prev[editingField.sport], ftp: value }
          : { ...prev[editingField.sport], threshold: value }
      }))
    } else {
      setVo2max(prev => ({
        ...prev,
        [editingField.sport]: Number(value)
      }))
    }
  }

  const handleSave = async () => {
    try {
      await saveThresholds({
        thresholds,
        vo2max,
        history: [...history, {
          id: uuidv4(),
          timestamp: new Date().toISOString(),
          thresholds,
          vo2max
        }]
      })
      setShowDialog(false)
      toast.success("Value updated successfully!")
    } catch (error) {
      console.error('Error saving:', error)
      toast.error("Failed to update value")
    }
  }

  const handleDeleteHistory = async (id: string) => {
    try {
      await deleteThresholdHistory(id)
      setHistory(prev => prev.filter(entry => entry.id !== id))
      toast.success("History entry deleted successfully!")
    } catch (error) {
      console.error('Error deleting history:', error)
      toast.error("Failed to delete history entry")
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Thresholds</h1>
      </div>

      <VO2MaxDials
        runningVO2Max={vo2max.running}
        cyclingVO2Max={vo2max.cycling}
        setShowDialog={setShowDialog}
        setEditingField={setEditingField}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { sport: 'swim', label: 'Critical Swim Speed', value: thresholds.swim.threshold, unit: '/100m' },
          { sport: 'bike', label: 'Functional Threshold Power', value: thresholds.bike.ftp, unit: 'w' },
          { sport: 'run', label: 'Threshold Pace', value: thresholds.run.threshold, unit: '/km' }
        ].map((card) => (
          <ThresholdCard
            key={card.sport}
            {...card}
            setShowDialog={setShowDialog}
            setEditingField={setEditingField}
          />
        ))}
      </div>

      {history.length > 0 && (
        <div className="bg-zinc-900/50 rounded-lg p-6">
          <h3 className="text-lg font-medium text-white mb-4">Threshold History</h3>
          <div className="space-y-4">
            {history.map((entry) => (
              <div 
                key={entry.id}
                className="bg-zinc-800/50 rounded-lg p-4 flex items-start justify-between"
              >
                <div className="space-y-2">
                  <div className="text-sm text-zinc-400">
                    {new Date(entry.timestamp).toLocaleString()}
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-zinc-300">Swim: {entry.thresholds.swim.threshold}/100m</div>
                    </div>
                    <div>
                      <div className="text-zinc-300">Bike: {entry.thresholds.bike.ftp}w</div>
                      <div className="text-zinc-400">HR: {entry.thresholds.bike.thresholdHR}</div>
                    </div>
                    <div>
                      <div className="text-zinc-300">Run: {entry.thresholds.run.threshold}/km</div>
                      <div className="text-zinc-400">HR: {entry.thresholds.run.thresholdHR}</div>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteHistory(entry.id)}
                  className="text-zinc-400 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <ThresholdDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        editingField={editingField}
        onSave={handleSave}
        currentValue={getEditingValue()}
        onValueChange={handleValueChange}
      />
    </div>
  )
} 
"use client"

import { useState, useEffect } from "react"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Input } from "../ui/input"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { saveThresholds, getThresholds, deleteThresholdHistory } from "@/lib/db"
import { v4 as uuidv4 } from 'uuid'
import { Trash2, Plus, Pencil } from 'lucide-react'
import { EditingField, ThresholdHistory, Sport, ZoneType, ZONES, ThresholdZones, Workout } from "@/lib/types"
import { ThresholdCard } from "./ThresholdCard"
import { ThresholdDialog } from "./ThresholdDialog"
import { getAllWorkouts, saveWorkout } from "@/lib/db"
import { ZoneTypeTabs } from "./ZoneTypeTabs"
import { ZoneDisplay } from "./ZoneDisplay"

interface SportZones {
  [key: string]: {
    pace?: Record<string, string>
    power?: Record<string, string>
    hr?: Record<string, string>
  }
}

export default function ThresholdsView() {
  const [thresholds, setThresholds] = useState({
    swim: { threshold: "" },
    bike: { ftp: "", thresholdHR: "" },
    run: { threshold: "", thresholdHR: "" }
  })
  
  const [vo2max, setVo2max] = useState({
    running: 45,
    cycling: 48,
  })
  
  const [showDialog, setShowDialog] = useState(false)
  const [editingField, setEditingField] = useState<EditingField | null>(null)
  const [history, setHistory] = useState<ThresholdHistory[]>([])
  const [activeZoneTypes, setActiveZoneTypes] = useState({
    swim: 'pace' as ZoneType,
    bike: 'power' as ZoneType,
    run: 'pace' as ZoneType
  })

  const [zones, setZones] = useState<SportZones>({
    swim: { pace: {}, hr: {} },
    bike: { power: {}, hr: {} },
    run: { pace: {}, hr: {} }
  })

  useEffect(() => {
    loadThresholds()
  }, [])

  const loadThresholds = async () => {
    const data = await getThresholds()
    if (data) {
      setThresholds(data.thresholds)
      setVo2max(data.vo2max)
      setHistory(data.history || [])
      calculateZones(data.thresholds)
    }
  }

  const calculateZones = (currentThresholds: any) => {
    const newZones: SportZones = {
      swim: { pace: {}, hr: {} },
      bike: { power: {}, hr: {} },
      run: { pace: {}, hr: {} }
    }

    // Swimming Zones (based on CSS - Critical Swim Speed)
    if (currentThresholds.swim.threshold) {
      const css = convertToSeconds(currentThresholds.swim.threshold) // e.g., "1:34" -> 94 seconds
      newZones.swim.pace = {
        z1: formatPace(css * 1.20), // Recovery: CSS + 20%
        z2: formatPace(css * 1.15), // Endurance: CSS + 15%
        z3: formatPace(css * 1.10), // Tempo: CSS + 10%
        z4: formatPace(css * 1.05), // Threshold: CSS + 5%
        z5: formatPace(css * 0.95), // VO2: CSS - 5%
        z6: formatPace(css * 0.90), // Sprint: CSS - 10%
      }
    }

    // Cycling Zones (based on FTP and Threshold HR)
    if (currentThresholds.bike.ftp) {
      const ftp = Number(currentThresholds.bike.ftp)
      const thresholdHR = Number(currentThresholds.bike.thresholdHR)
      
      newZones.bike.power = {
        z1: `0-${Math.round(ftp * 0.55)}w`,
        z2: `${Math.round(ftp * 0.56)}-${Math.round(ftp * 0.75)}w`,
        z3: `${Math.round(ftp * 0.76)}-${Math.round(ftp * 0.90)}w`,
        z4: `${Math.round(ftp * 0.91)}-${Math.round(ftp * 1.05)}w`,
        z5: `${Math.round(ftp * 1.06)}-${Math.round(ftp * 1.20)}w`,
        z6: `${Math.round(ftp * 1.21)}w+`,
      }

      if (thresholdHR) {
        newZones.bike.hr = {
          z1: `0-${Math.round(thresholdHR * 0.68)}bpm`,
          z2: `${Math.round(thresholdHR * 0.69)}-${Math.round(thresholdHR * 0.83)}bpm`,
          z3: `${Math.round(thresholdHR * 0.84)}-${Math.round(thresholdHR * 0.94)}bpm`,
          z4: `${Math.round(thresholdHR * 0.95)}-${Math.round(thresholdHR * 1.05)}bpm`,
          z5: `${Math.round(thresholdHR * 1.06)}+bpm`,
          z6: 'max effort',
        }
      }
    }

    // Running Zones (based on Threshold Pace and HR)
    if (currentThresholds.run.threshold) {
      const thresholdPace = convertToSeconds(currentThresholds.run.threshold) // e.g., "4:12" -> 252 seconds
      const thresholdHR = Number(currentThresholds.run.thresholdHR)

      newZones.run.pace = {
        z1: formatPace(thresholdPace * 1.20), // Recovery: +20%
        z2: formatPace(thresholdPace * 1.15), // Endurance: +15%
        z3: formatPace(thresholdPace * 1.10), // Tempo: +10%
        z4: formatPace(thresholdPace * 1.05), // Threshold: +5%
        z5: formatPace(thresholdPace * 0.95), // VO2: -5%
        z6: formatPace(thresholdPace * 0.90), // Sprint: -10%
      }

      if (thresholdHR) {
        newZones.run.hr = {
          z1: `0-${Math.round(thresholdHR * 0.70)}bpm`,
          z2: `${Math.round(thresholdHR * 0.71)}-${Math.round(thresholdHR * 0.80)}bpm`,
          z3: `${Math.round(thresholdHR * 0.81)}-${Math.round(thresholdHR * 0.90)}bpm`,
          z4: `${Math.round(thresholdHR * 0.91)}-${Math.round(thresholdHR * 1.00)}bpm`,
          z5: `${Math.round(thresholdHR * 1.01)}+bpm`,
          z6: 'max effort',
        }
      }
    }

    setZones(newZones)
  }

  // Helper functions for time conversion
  const convertToSeconds = (timeStr: string): number => {
    const [minutes, seconds] = timeStr.split(':').map(Number)
    return minutes * 60 + seconds
  }

  const formatPace = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.round(seconds % 60)
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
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
      setThresholds(prev => {
        switch (editingField.sport) {
          case 'swim':
            return { ...prev, swim: { ...prev.swim, threshold: value } }
          case 'bike':
            return { ...prev, bike: { ...prev.bike, ftp: value } }
          case 'run':
            return { ...prev, run: { ...prev.run, threshold: value } }
          default:
            return prev
        }
      })
    } else if (editingField.type === 'vo2max') {
      setVo2max(prev => ({
        ...prev,
        [editingField.sport]: Number(value)
      }))
    }
  }

  const handleSave = async () => {
    try {
      // Save thresholds and update zones
      await saveThresholds({
        thresholds,
        vo2max,
        history: [
          ...history,
          {
            id: uuidv4(),
            thresholds,
            vo2max,
            timestamp: new Date().toISOString()
          }
        ]
      })

      setShowDialog(false)
      toast.success("Thresholds updated successfully!")
    } catch (error) {
      console.error('Error saving thresholds:', error)
      toast.error("Failed to update thresholds")
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white mb-8">Thresholds</h1>
      
      {/* VO2Max Cards in a 2-column grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ThresholdCard
          sport="running"
          label="Running VO2 Max"
          value={vo2max.running.toString()}
          unit=""
          setShowDialog={setShowDialog}
          setEditingField={setEditingField}
          isVO2Max
        />
        <ThresholdCard
          sport="cycling"
          label="Cycling VO2 Max"
          value={vo2max.cycling.toString()}
          unit=""
          setShowDialog={setShowDialog}
          setEditingField={setEditingField}
          isVO2Max
        />
      </div>
      
      {/* Threshold Cards in a 3-column grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ThresholdCard
          sport="swim"
          label="Threshold Pace /100m"
          value={thresholds.swim.threshold}
          unit="/100m"
          setShowDialog={setShowDialog}
          setEditingField={setEditingField}
        />
        <ThresholdCard
          sport="bike"
          label="FTP"
          value={thresholds.bike.ftp}
          unit="w"
          setShowDialog={setShowDialog}
          setEditingField={setEditingField}
        />
        <ThresholdCard
          sport="run"
          label="Threshold Pace /km"
          value={thresholds.run.threshold}
          unit="/km"
          setShowDialog={setShowDialog}
          setEditingField={setEditingField}
        />
      </div>

      {/* Zones Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Swim Zones */}
        <div>
          <div className="text-sm font-semibold text-white mb-4">Swim Zones</div>
          <ZoneDisplay
            zones={zones.swim.pace}
            type="pace"
            sport="swim"
          />
        </div>

        {/* Bike Zones */}
        <div>
          <div className="text-sm font-semibold text-white mb-4">Bike Zones</div>
          <div className="mb-4">
            <ZoneTypeTabs
              activeType={activeZoneTypes.bike}
              onChange={(type) => setActiveZoneTypes(prev => ({ ...prev, bike: type }))}
              showPower={true}
            />
          </div>
          <ZoneDisplay
            zones={zones.bike[activeZoneTypes.bike]}
            type={activeZoneTypes.bike}
            sport="bike"
          />
        </div>

        {/* Run Zones */}
        <div>
          <div className="text-sm font-semibold text-white mb-4">Run Zones</div>
          <div className="mb-4">
            <ZoneTypeTabs
              activeType={activeZoneTypes.run}
              onChange={(type) => setActiveZoneTypes(prev => ({ ...prev, run: type }))}
              showPower={false}
            />
          </div>
          <ZoneDisplay
            zones={zones.run[activeZoneTypes.run]}
            type={activeZoneTypes.run}
            sport="run"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">History</h2>
        <div className="space-y-2">
          {history.map((entry) => (
            <div key={entry.id} className="flex justify-between items-center p-4 bg-zinc-900/50 rounded-lg">
              <div>
                <div className="text-sm text-zinc-400">
                  {new Date(entry.timestamp).toLocaleDateString()}
                </div>
                <div className="text-white">
                  Swim: {entry.thresholds.swim.threshold}/100m | 
                  Bike: {entry.thresholds.bike.ftp}w | 
                  Run: {entry.thresholds.run.threshold}/km
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteThresholdHistory(entry.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <ThresholdDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        editingField={editingField}
        currentValue={getEditingValue()}
        onValueChange={handleValueChange}
        onSave={handleSave}
      />
    </div>
  )
} 
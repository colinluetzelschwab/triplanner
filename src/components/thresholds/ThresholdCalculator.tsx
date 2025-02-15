"use client"

import { useState, useEffect } from "react"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Input } from "../ui/input"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { saveThresholds, getThresholds, deleteThresholdHistory } from "@/lib/db"
import { v4 as uuidv4 } from 'uuid'
import { Trash2, Plus, Pencil } from 'lucide-react'

interface Zones {
  zone1: string
  zone2: string
  zone3: string
  zone4: string
  zone5: string
  zone6: string
}

interface ThresholdZones {
  hr: Zones
  power?: Zones
  pace?: Zones
}

type ZoneType = 'hr' | 'pace' | 'power'

interface ThresholdHistory {
  id: string
  thresholds: {
    swim: { threshold: string }
    bike: { ftp: string, thresholdHR: string }
    run: { threshold: string, thresholdHR: string }
  }
  vo2max: {
    running: number
    cycling: number
  }
  timestamp: string
}

// Add these utility functions at the top level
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

function ZoneDisplay({ zones, type }: { zones: Zones, type: string }) {
  if (!zones) {
    return null;
  }

  const zoneColors = {
    zone1: "bg-teal-400",
    zone2: "bg-cyan-400",
    zone3: "bg-blue-500",
    zone4: "bg-purple-500",
    zone5: "bg-pink-500",
    zone6: "bg-red-500",
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[80px_1fr] gap-2 items-center text-xs">
        <div className="text-zinc-400">Zone</div>
        <div className="text-zinc-400">Range</div>
      </div>
      {Object.entries(zones).map(([zone, value]) => (
        <div key={zone} className="grid grid-cols-[80px_1fr] gap-2 items-center">
          <div className={cn(
            "text-xs font-medium px-2 py-1 rounded text-zinc-900",
            zoneColors[zone]
          )}>
            {zone.toUpperCase()}
          </div>
          <div className={cn(
            "h-8 rounded flex items-center px-3 text-xs font-medium",
            zoneColors[zone],
            "bg-opacity-20 text-white"
          )}>
            {value}
          </div>
        </div>
      ))}
    </div>
  )
}

function ZoneTypeTabs({ activeType, onChange, showPower }: { 
  activeType: ZoneType, 
  onChange: (type: ZoneType) => void,
  showPower?: boolean 
}) {
  return (
    <div className="flex space-x-1 bg-zinc-800/30 rounded-lg p-1 mb-4">
      <button
        onClick={() => onChange('hr')}
        className={cn(
          "flex-1 text-xs px-3 py-1.5 rounded-md transition-colors",
          activeType === 'hr' 
            ? "bg-zinc-800 text-zinc-200" 
            : "text-zinc-400 hover:text-zinc-300"
        )}
      >
        Heart Rate
      </button>
      <button
        onClick={() => onChange(showPower ? 'power' : 'pace')}
        className={cn(
          "flex-1 text-xs px-3 py-1.5 rounded-md transition-colors",
          activeType === (showPower ? 'power' : 'pace')
            ? "bg-zinc-800 text-zinc-200" 
            : "text-zinc-400 hover:text-zinc-300"
        )}
      >
        {showPower ? 'Power' : 'Pace'}
      </button>
    </div>
  )
}

function VO2MaxDials({ 
  runningVO2Max, 
  cyclingVO2Max,
  setShowDialog,
  setEditingField 
}: { 
  runningVO2Max: number
  cyclingVO2Max: number
  setShowDialog: (show: boolean) => void
  setEditingField: (field: EditingField) => void
}) {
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

// Add this type for tracking what's being edited
type EditingField = {
  type: 'threshold' | 'vo2max'
  sport: string
  label: string
}

export default function ThresholdCalculator() {
  const [thresholds, setThresholds] = useState({
    swim: { threshold: "" },
    bike: { ftp: "", thresholdHR: "" },
    run: { threshold: "", thresholdHR: "" }
  })

  const [hasExistingThresholds, setHasExistingThresholds] = useState(false)

  const [activeZoneTypes, setActiveZoneTypes] = useState({
    swim: 'hr' as ZoneType,
    bike: 'hr' as ZoneType,
    run: 'hr' as ZoneType,
  })

  const [zones, setZones] = useState<Record<string, ThresholdZones>>({
    swim: { hr: {} as Zones, pace: {} as Zones },
    bike: { hr: {} as Zones, power: {} as Zones },
    run: { hr: {} as Zones, pace: {} as Zones },
  })

  const [vo2max, setVo2max] = useState({
    running: 59,
    cycling: 66,
  })

  const [history, setHistory] = useState<ThresholdHistory[]>([])

  const [showDialog, setShowDialog] = useState(false)

  // Add state for tracking what's being edited
  const [editingField, setEditingField] = useState<EditingField | null>(null)

  useEffect(() => {
    const loadSavedThresholds = async () => {
      try {
        const saved = await getThresholds()
        if (saved?.thresholds) {
          setThresholds(saved.thresholds)
          setVo2max(saved.vo2max)
          setHasExistingThresholds(true)
          // Recalculate zones if thresholds exist
          const newZones = {
            swim: calculateSwimZones(saved.thresholds.swim),
            bike: calculateBikeZones(saved.thresholds.bike),
            run: calculateRunZones(saved.thresholds.run),
          }
          setZones(newZones)
        }
        if (saved?.history) {
          setHistory(saved.history)
        }
      } catch (error) {
        console.error('Error loading thresholds:', error)
      }
    }

    loadSavedThresholds()
  }, [])

  const calculateZones = async () => {
    try {
      // Validate inputs
      if (!thresholds.swim.threshold || !thresholds.bike.ftp || !thresholds.run.threshold) {
        toast.error("Please fill in all threshold values")
        return
      }

      // Save thresholds and update zones
      await saveThresholds({
        thresholds,
        vo2max,
        history: [...history, {
          id: uuidv4(),
          timestamp: new Date().toISOString(),
          thresholds
        }]
      })

      // Calculate new zones
      const newZones = {
        swim: calculateSwimZones(thresholds.swim),
        bike: calculateBikeZones(thresholds.bike),
        run: calculateRunZones(thresholds.run),
      }
      setZones(newZones)
      setShowDialog(false)
      toast.success("Thresholds updated successfully!")
    } catch (error) {
      console.error('Error saving thresholds:', error)
      toast.error("Failed to update thresholds")
    }
  }

  const calculateHRZones = (thresholdHR: number): Zones => ({
    zone1: `${Math.round(thresholdHR * 0.6)} - ${Math.round(thresholdHR * 0.7)} bpm`,
    zone2: `${Math.round(thresholdHR * 0.7)} - ${Math.round(thresholdHR * 0.8)} bpm`,
    zone3: `${Math.round(thresholdHR * 0.8)} - ${Math.round(thresholdHR * 0.9)} bpm`,
    zone4: `${Math.round(thresholdHR * 0.9)} - ${Math.round(thresholdHR * 0.95)} bpm`,
    zone5: `${Math.round(thresholdHR * 0.95)} - ${Math.round(thresholdHR * 1.0)} bpm`,
    zone6: `>${Math.round(thresholdHR * 1.0)} bpm`,
  })

  const calculateSwimZones = ({ threshold }) => ({
    pace: {
      zone1: `${formatSwimPace(parseSwimPace(threshold) * 1.25)} - ${formatSwimPace(parseSwimPace(threshold) * 1.20)}/100m`,
      zone2: `${formatSwimPace(parseSwimPace(threshold) * 1.20)} - ${formatSwimPace(parseSwimPace(threshold) * 1.15)}/100m`,
      zone3: `${formatSwimPace(parseSwimPace(threshold) * 1.15)} - ${formatSwimPace(parseSwimPace(threshold) * 1.10)}/100m`,
      zone4: `${formatSwimPace(parseSwimPace(threshold) * 1.10)} - ${formatSwimPace(parseSwimPace(threshold) * 1.05)}/100m`,
      zone5: `${formatSwimPace(parseSwimPace(threshold) * 1.05)} - ${formatSwimPace(parseSwimPace(threshold))}/100m`,
      zone6: `<${formatSwimPace(parseSwimPace(threshold))}/100m`,
    }
  })

  const calculateBikeZones = ({ ftp, thresholdHR }) => ({
    hr: calculateHRZones(Number(thresholdHR)),
    power: {
      zone1: `${Math.round(Number(ftp) * 0.55)} - ${Math.round(Number(ftp) * 0.75)}w`,
      zone2: `${Math.round(Number(ftp) * 0.75)} - ${Math.round(Number(ftp) * 0.85)}w`,
      zone3: `${Math.round(Number(ftp) * 0.85)} - ${Math.round(Number(ftp) * 0.95)}w`,
      zone4: `${Math.round(Number(ftp) * 0.95)} - ${Math.round(Number(ftp) * 1.05)}w`,
      zone5: `${Math.round(Number(ftp) * 1.05)} - ${Math.round(Number(ftp) * 1.15)}w`,
      zone6: `>${Math.round(Number(ftp) * 1.15)}w`,
    },
  })

  const calculateRunZones = ({ threshold, thresholdHR }) => ({
    hr: calculateHRZones(Number(thresholdHR)),
    pace: {
      zone1: `${formatPace(parseRunPace(threshold) * 1.30)} - ${formatPace(parseRunPace(threshold) * 1.25)}/km`,
      zone2: `${formatPace(parseRunPace(threshold) * 1.25)} - ${formatPace(parseRunPace(threshold) * 1.15)}/km`,
      zone3: `${formatPace(parseRunPace(threshold) * 1.15)} - ${formatPace(parseRunPace(threshold) * 1.08)}/km`,
      zone4: `${formatPace(parseRunPace(threshold) * 1.08)} - ${formatPace(parseRunPace(threshold) * 1.03)}/km`,
      zone5: `${formatPace(parseRunPace(threshold) * 1.03)} - ${formatPace(parseRunPace(threshold))}/km`,
      zone6: `<${formatPace(parseRunPace(threshold))}/km`,
    },
  })

  const parseRunPace = (pace: string) => {
    const [minutes, seconds] = pace.split(':').map(Number)
    return minutes * 60 + seconds
  }

  const formatPace = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.round(seconds % 60)
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const parseSwimPace = (pace: string) => {
    const [minutes, seconds] = pace.split(':').map(Number)
    return minutes * 60 + seconds
  }

  const formatSwimPace = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.round(seconds % 60)
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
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

  // Add helper function to get the current value being edited
  const getEditingValue = () => {
    if (!editingField) return ''
    
    if (editingField.type === 'threshold') {
      switch (editingField.sport) {
        case 'swim': return thresholds.swim.threshold
        case 'bike': return thresholds.bike.ftp
        case 'run': return thresholds.run.threshold
      }
    }
    return editingField.sport === 'running' ? vo2max.running : vo2max.cycling
  }

  // Add helper function to handle value updates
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

  // Add helper function to handle saving
  const handleSave = async () => {
    try {
      await saveThresholds({
        thresholds,
        vo2max,
        history: [...history, {
          id: uuidv4(),
          timestamp: new Date().toISOString(),
          thresholds
        }]
      })
      setShowDialog(false)
      toast.success("Value updated successfully!")
    } catch (error) {
      console.error('Error saving:', error)
      toast.error("Failed to update value")
    }
  }

  // Add a handler for the Enter key
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave()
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
        ].map(({ sport, label, value, unit }) => (
          <div key={sport} className="relative p-6 rounded-lg border border-zinc-800 bg-zinc-900/50">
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
        ))}
      </div>

      {Object.keys(zones).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">Swim Zones</h3>
            {zones.swim.pace && (
              <ZoneDisplay 
                zones={zones.swim.pace} 
                type="pace" 
              />
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white">Bike Zones</h3>
            <ZoneTypeTabs
              activeType={activeZoneTypes.bike}
              onChange={(type) => setActiveZoneTypes(prev => ({ ...prev, bike: type }))}
              showPower
            />
            {zones.bike[activeZoneTypes.bike] && (
              <ZoneDisplay 
                zones={zones.bike[activeZoneTypes.bike]} 
                type={activeZoneTypes.bike} 
              />
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">Run Zones</h3>
            <ZoneTypeTabs
              activeType={activeZoneTypes.run}
              onChange={(type) => setActiveZoneTypes(prev => ({ ...prev, run: type }))}
            />
            {zones.run[activeZoneTypes.run] && (
              <ZoneDisplay 
                zones={zones.run[activeZoneTypes.run]} 
                type={activeZoneTypes.run} 
              />
            )}
          </div>
        </div>
      )}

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

      {/* Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Update {editingField?.label}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type={editingField?.type === 'vo2max' ? 'number' : 'text'}
              placeholder={editingField?.type === 'vo2max' ? '60' : 
                editingField?.sport === 'swim' ? '1:45' :
                editingField?.sport === 'bike' ? '250' : '4:30'}
              value={getEditingValue()}
              onChange={(e) => handleValueChange(e.target.value)}
              onKeyUp={handleKeyPress}
            />
            <div className="flex justify-end">
              <Button onClick={handleSave}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
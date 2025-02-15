"use client"

import { useState, useEffect } from "react"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Input } from "../ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { getThresholds, saveThresholds } from "@/lib/db"
import { toast } from "sonner"
import { Plus } from "lucide-react"

export function ThresholdsDisplay() {
  const [thresholds, setThresholds] = useState<any>(null)
  const [showDialog, setShowDialog] = useState(false)
  const [selectedSport, setSelectedSport] = useState<'swim' | 'bike' | 'run'>('bike')
  const [newThresholds, setNewThresholds] = useState({
    swim: '',
    bike: '',
    run: ''
  })

  useEffect(() => {
    loadThresholds()
  }, [])

  const loadThresholds = async () => {
    const data = await getThresholds()
    setThresholds(data)
  }

  const handleSave = async () => {
    try {
      const value = newThresholds[selectedSport]
      if (!value) {
        toast.error("Please enter a threshold value")
        return
      }

      const updatedThresholds = {
        ...thresholds,
        [selectedSport]: selectedSport === 'swim' 
          ? { css: value }
          : selectedSport === 'bike'
          ? { ftp: value }
          : { threshold_pace: value }
      }
      
      await saveThresholds(updatedThresholds)
      await loadThresholds()
      setShowDialog(false)
      toast.success("Threshold updated successfully")
    } catch (error) {
      toast.error("Failed to update threshold")
    }
  }

  const formatValue = (sport: string, value: any) => {
    if (!value) return '-'
    switch (sport) {
      case 'swim':
        return `${value.css}/100m`
      case 'bike':
        return `${value.ftp}w`
      case 'run':
        return `${value.threshold_pace}/km`
      default:
        return value
    }
  }

  return (
    <>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Training Thresholds</h1>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Set Threshold
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Training Threshold</DialogTitle>
            </DialogHeader>
            <Tabs value={selectedSport} onValueChange={(v: any) => setSelectedSport(v)}>
              <TabsList className="grid grid-cols-3">
                <TabsTrigger value="swim">Swim</TabsTrigger>
                <TabsTrigger value="bike">Bike</TabsTrigger>
                <TabsTrigger value="run">Run</TabsTrigger>
              </TabsList>
              <TabsContent value="swim" className="space-y-4">
                <div className="text-sm text-zinc-400">Critical Swim Speed (pace/100m)</div>
                <Input
                  placeholder="e.g., 1:45"
                  value={newThresholds.swim}
                  onChange={(e) => setNewThresholds({...newThresholds, swim: e.target.value})}
                />
              </TabsContent>
              <TabsContent value="bike" className="space-y-4">
                <div className="text-sm text-zinc-400">Functional Threshold Power (watts)</div>
                <Input
                  type="number"
                  placeholder="e.g., 250"
                  value={newThresholds.bike}
                  onChange={(e) => setNewThresholds({...newThresholds, bike: e.target.value})}
                />
              </TabsContent>
              <TabsContent value="run" className="space-y-4">
                <div className="text-sm text-zinc-400">Threshold Pace (min/km)</div>
                <Input
                  placeholder="e.g., 4:30"
                  value={newThresholds.run}
                  onChange={(e) => setNewThresholds({...newThresholds, run: e.target.value})}
                />
              </TabsContent>
            </Tabs>
            <div className="flex justify-end">
              <Button onClick={handleSave}>Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-8">
        {/* Display current thresholds */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {['swim', 'bike', 'run'].map((sport) => (
            <div key={sport} className="p-6 rounded-lg border border-zinc-800 bg-zinc-900/50">
              <div className="text-2xl font-bold text-white mb-2">
                {sport.charAt(0).toUpperCase() + sport.slice(1)}
              </div>
              <div className="text-4xl font-bold text-white mb-4">
                {thresholds && formatValue(sport, thresholds[sport])}
              </div>
              <div className="text-sm text-zinc-400">
                {sport === 'swim' ? 'Critical Swim Speed' :
                 sport === 'bike' ? 'Functional Threshold Power' :
                 'Threshold Pace'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
} 
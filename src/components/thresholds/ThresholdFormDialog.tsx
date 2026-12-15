"use client"

import { useEffect, useState } from "react"
import { v4 as uuidv4 } from "uuid"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sport, Threshold } from "@/lib/types"
import { SPORTS } from "@/lib/sports"
import { parsePace } from "@/lib/zones"
import { thresholdsDB } from "@/lib/db"

export const THRESHOLD_LABEL: Record<Sport, { name: string; unit: string; placeholder: string }> = {
  swim: { name: "CSS pace", unit: "/100m", placeholder: "1:45" },
  bike: { name: "FTP", unit: "W", placeholder: "280" },
  run: { name: "Threshold pace", unit: "/km", placeholder: "4:40" },
}

interface ThresholdFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  threshold: Threshold | null
  defaultSport?: Sport
}

export function ThresholdFormDialog({ open, onOpenChange, threshold, defaultSport = "run" }: ThresholdFormDialogProps) {
  const [sport, setSport] = useState<Sport>(defaultSport)
  const [value, setValue] = useState("")
  const [date, setDate] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (!open) return
    setSport(threshold?.sport ?? defaultSport)
    setValue(threshold?.value ?? "")
    setDate(threshold?.date ?? new Date().toISOString().slice(0, 10))
    setNotes(threshold?.notes ?? "")
  }, [open, threshold, defaultSport])

  const label = THRESHOLD_LABEL[sport]
  const valid = sport === "bike" ? Number(value) > 0 : !Number.isNaN(parsePace(value))

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid) {
      toast.error(sport === "bike" ? "Enter FTP in watts" : "Enter pace as m:ss")
      return
    }
    await thresholdsDB.save({ id: threshold?.id ?? uuidv4(), sport, value: value.trim(), date, notes: notes.trim() })
    toast.success("Zones updated")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>{threshold ? "Edit test result" : "Log a test result"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Sport</Label>
              <Select value={sport} onValueChange={(v) => setSport(v as Sport)} disabled={!!threshold}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SPORTS.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="threshold-date">Date</Label>
              <Input id="threshold-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="threshold-value">
              {label.name} <span className="text-zinc-500">({label.unit})</span>
            </Label>
            <Input
              id="threshold-value"
              inputMode={sport === "bike" ? "numeric" : "text"}
              placeholder={label.placeholder}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="threshold-notes">Notes</Label>
            <Input id="threshold-notes" placeholder="e.g. 20 min test, indoor" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

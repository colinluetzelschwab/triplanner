"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useThresholds } from "@/hooks/useThresholds"
import { Threshold, Sport } from "@/lib/types"
import { toast } from "sonner"
import { v4 as uuidv4 } from 'uuid'

interface ThresholdFormDialogProps {
  mode: 'create' | 'edit'
  threshold: Threshold | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: () => void
}

export function ThresholdFormDialog({
  mode,
  threshold,
  open,
  onOpenChange,
  onSave
}: ThresholdFormDialogProps) {
  const { thresholds, addThreshold, updateThreshold } = useThresholds()
  
  const [formData, setFormData] = useState<Partial<Threshold>>({
    id: threshold?.id || '',
    sport: threshold?.sport || 'swim',
    value: threshold?.value || '',
    date: threshold?.date || new Date().toISOString().split('T')[0],
    notes: threshold?.notes || ''
  })

  const handleChange = (field: keyof Threshold, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      // Validate form
      if (!formData.sport || !formData.value || !formData.date) {
        toast.error('Please fill in all required fields')
        return
      }
      
      // Create or update threshold
      const thresholdToSave: Threshold = {
        id: formData.id || uuidv4(),
        sport: formData.sport as Sport,
        value: formData.value,
        date: formData.date,
        notes: formData.notes || ''
      }
      
      if (mode === 'create') {
        await addThreshold(thresholdToSave)
      } else {
        await updateThreshold(thresholdToSave)
      }
      
      toast.success(`Threshold ${mode === 'create' ? 'created' : 'updated'} successfully`)
      onSave()
      onOpenChange(false)
    } catch (error) {
      console.error('Error saving threshold:', error)
      toast.error('Failed to save threshold')
    }
  }

  const getValueLabel = (sport: string): string => {
    switch (sport) {
      case 'swim':
        return 'Threshold Pace (min/100m)'
      case 'bike':
        return 'FTP (watts)'
      case 'run':
        return 'Threshold Pace (min/km)'
      default:
        return 'Threshold Value'
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add New Threshold' : 'Edit Threshold'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="sport">Sport</Label>
            <Select
              value={formData.sport}
              onValueChange={(value) => handleChange('sport', value)}
              disabled={mode === 'edit'} // Can't change sport when editing
            >
              <SelectTrigger>
                <SelectValue placeholder="Select sport" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="swim">Swimming</SelectItem>
                <SelectItem value="bike">Cycling</SelectItem>
                <SelectItem value="run">Running</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="value">{getValueLabel(formData.sport || 'swim')}</Label>
            <Input
              id="value"
              value={formData.value}
              onChange={(e) => handleChange('value', e.target.value)}
              placeholder="Enter threshold value"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="date">Test Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              max={new Date().toISOString().split('T')[0]} // Can't select future dates
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Add any notes about this test"
              rows={3}
            />
          </div>
          
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {mode === 'create' ? 'Create' : 'Update'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
} 
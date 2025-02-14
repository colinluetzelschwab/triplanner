"use client"

import { Button } from "../ui/button"
import { Input } from "../ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog"
import { EditingField } from "@/lib/types"

interface ThresholdDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingField: EditingField | null
  currentValue: string
  onValueChange: (value: string) => void
  onSave: () => void
}

export function ThresholdDialog({
  open,
  onOpenChange,
  editingField,
  currentValue,
  onValueChange,
  onSave
}: ThresholdDialogProps) {
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSave()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
            value={currentValue}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyUp={handleKeyPress}
          />
          <div className="flex justify-end">
            <Button onClick={onSave}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
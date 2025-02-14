"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog"
import { WorkoutForm, WorkoutFormData } from "./WorkoutForm"

interface WorkoutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: WorkoutFormData) => void
  initialData?: WorkoutFormData
  title: string
  submitLabel?: string
}

export function WorkoutDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  title,
  submitLabel
}: WorkoutDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <WorkoutForm
          onSubmit={onSubmit}
          initialData={initialData}
          submitLabel={submitLabel}
        />
      </DialogContent>
    </Dialog>
  )
} 
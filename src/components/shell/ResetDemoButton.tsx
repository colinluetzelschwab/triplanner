"use client"

import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { resetDemoData } from "@/lib/db"

export function ResetDemoButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false)

  const reset = async () => {
    await resetDemoData()
    toast.success("Demo data restored")
  }

  return (
    <>
      {compact ? (
        <Button variant="ghost" size="icon" aria-label="Reset demo data" onClick={() => setOpen(true)}>
          <RotateCcw className="h-4 w-4" />
        </Button>
      ) : (
        <Button variant="ghost" size="sm" className="w-full justify-start gap-3 px-2.5 text-zinc-400" onClick={() => setOpen(true)}>
          <RotateCcw className="h-4 w-4" />
          Reset demo data
        </Button>
      )}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
            <AlertDialogDescription>
              Your changes are stored in this browser only. Resetting brings back the sample week, workouts, zones and
              activities.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={reset}>Reset</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

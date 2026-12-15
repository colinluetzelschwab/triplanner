"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Activity } from "@/lib/types"
import { Card } from "../ui/card"
import { formatDate, formatDuration } from "@/lib/utils"

interface RecentActivitiesDialogProps {
  activity: Activity | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RecentActivitiesDialog({
  activity,
  open,
  onOpenChange
}: RecentActivitiesDialogProps) {
  if (!activity) return null

  const distanceKm = activity.distance ? (activity.distance / 1000).toFixed(2) : undefined
  const durationStr = activity.duration ? formatDuration(Math.round(activity.duration / 60)) : undefined

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-[95vw] w-full overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            {activity.title}
          </DialogTitle>
          <div className="text-sm text-zinc-400">
            {activity.date ? formatDate(new Date(activity.date)) : ''}
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Activity stats */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Distance</div>
              <div className="text-lg sm:text-xl font-medium">{distanceKm ? `${distanceKm} km` : 'N/A'}</div>
            </Card>
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Time</div>
              <div className="text-lg sm:text-xl font-medium">{durationStr || 'N/A'}</div>
            </Card>
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Type</div>
              <div className="text-lg sm:text-xl font-medium capitalize">{activity.sport}</div>
            </Card>
          </div>

          {/* Additional activity details */}
          <Card className="p-4">
            {/* Add your activity details here */}
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
} 
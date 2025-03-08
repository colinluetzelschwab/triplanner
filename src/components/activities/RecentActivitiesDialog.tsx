"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Activity } from "@/lib/types"
import { Card } from "../ui/card"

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-[95vw] w-full overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            {activity.name}
          </DialogTitle>
          <div className="text-sm text-zinc-400">
            {activity.date}
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Activity stats */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Distance</div>
              <div className="text-lg sm:text-xl font-medium">{activity.distance} km</div>
            </Card>
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Time</div>
              <div className="text-lg sm:text-xl font-medium">{activity.time}</div>
            </Card>
            <Card className="p-3 sm:p-4">
              <div className="text-sm sm:text-base text-zinc-400">Speed</div>
              <div className="text-lg sm:text-xl font-medium">{activity.speed} km/h</div>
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
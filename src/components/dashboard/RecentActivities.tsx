"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity } from "@/lib/types"
import { formatDate, formatDuration } from "@/lib/utils"
import { useActivities } from "@/hooks/useActivities"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { ErrorDisplay } from "@/components/ui/error-display"

export function RecentActivities({ onActivityClick }: { onActivityClick?: (activity: Activity) => void }) {
  const { activities, loading, error } = useActivities()

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <LoadingSpinner />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <ErrorDisplay message={error.message} />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activities</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-sm text-zinc-500">No activities found</p>
        ) : (
          <div className="space-y-4">
            {activities.slice(0, 5).map((activity) => (
              <ActivityItem key={activity.id} activity={activity} onClick={onActivityClick} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ActivityItem({ activity, onClick }: { activity: Activity, onClick?: (activity: Activity) => void }) {
  const getActivityIcon = (sport: string) => {
    switch (sport.toLowerCase()) {
      case "swim":
        return "🏊‍♂️"
      case "bike":
        return "🚴‍♂️"
      case "run":
        return "🏃‍♂️"
      default:
        return "🏋️‍♂️"
    }
  }

  return (
    <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onClick?.(activity)}>
      <div className="text-xl">{getActivityIcon(activity.sport)}</div>
      <div className="flex-1">
        <h4 className="text-sm font-medium">{activity.title}</h4>
        <p className="text-xs text-zinc-500">{activity.date ? formatDate(new Date(activity.date)) : ''}</p>
      </div>
      <div className="text-right">
        <p className="text-sm">{activity.distance ? `${(activity.distance/1000).toFixed(2)} km` : formatDuration(Math.round((activity.duration || 0)/60))}</p>
        <p className="text-xs text-zinc-500">{activity.sport}</p>
      </div>
    </div>
  )
}


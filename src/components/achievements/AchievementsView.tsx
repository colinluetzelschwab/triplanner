"use client"

import { Card } from "@/components/ui/card"
import { Award, Trophy, Target } from "lucide-react"

interface Achievement {
  id: string
  title: string
  description: string
  date: string
  type: 'milestone' | 'challenge' | 'badge'
  icon: 'award' | 'trophy' | 'target'
  completed: boolean
}

export function AchievementsView() {
  // Mock data - replace with real data later
  const achievements: Achievement[] = [
    {
      id: '1',
      title: '100km Club',
      description: 'Complete a 100km ride',
      date: '2024-02-10',
      type: 'milestone',
      icon: 'trophy',
      completed: true
    },
    // Add more achievements...
  ]

  const getIcon = (icon: Achievement['icon']) => {
    switch (icon) {
      case 'award':
        return <Award className="h-5 w-5" />
      case 'trophy':
        return <Trophy className="h-5 w-5" />
      case 'target':
        return <Target className="h-5 w-5" />
    }
  }

  return (
    <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
      {achievements.map((achievement) => (
        <Card key={achievement.id} className="p-6">
          <div className="flex items-start space-x-4">
            <div className={`p-2 rounded-lg ${
              achievement.completed ? 'bg-blue-500/20 text-blue-400' : 'bg-zinc-800 text-zinc-400'
            }`}>
              {getIcon(achievement.icon)}
            </div>
            <div>
              <h3 className="font-semibold text-lg">{achievement.title}</h3>
              <p className="text-sm text-zinc-400">{achievement.description}</p>
              {achievement.completed && (
                <p className="text-xs text-zinc-500 mt-2">
                  Completed on {new Date(achievement.date).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
} 
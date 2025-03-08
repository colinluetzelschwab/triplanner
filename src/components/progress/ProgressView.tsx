"use client"

import { useState } from "react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export function ProgressView() {
  const [period, setPeriod] = useState<'4w' | '3m' | '1y'>('4w')

  return (
    <div className="space-y-6">
      <Tabs defaultValue="fitness" className="w-full">
        <TabsList>
          <TabsTrigger value="fitness">Fitness</TabsTrigger>
          <TabsTrigger value="volume">Volume</TabsTrigger>
          <TabsTrigger value="thresholds">Thresholds</TabsTrigger>
        </TabsList>

        <div className="mt-4 flex justify-end space-x-2">
          <button
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              period === '4w' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            onClick={() => setPeriod('4w')}
          >
            4 Weeks
          </button>
          <button
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              period === '3m' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            onClick={() => setPeriod('3m')}
          >
            3 Months
          </button>
          <button
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              period === '1y' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            onClick={() => setPeriod('1y')}
          >
            1 Year
          </button>
        </div>

        <TabsContent value="fitness" className="mt-6">
          <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Fitness Score</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={[]}>
                  <XAxis dataKey="date" stroke="#71717a" />
                  <YAxis stroke="#71717a" />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#3b82f6" />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Training Load</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={[]}>
                  <XAxis dataKey="date" stroke="#71717a" />
                  <YAxis stroke="#71717a" />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#3b82f6" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </TabsContent>

        {/* Add other tab contents */}
      </Tabs>
    </div>
  )
} 
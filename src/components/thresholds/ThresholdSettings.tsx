"use client"

import { useState } from "react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"

export default function ThresholdSettings() {
  const [ftp, setFtp] = useState("")
  const [swimThreshold, setSwimThreshold] = useState("")
  const [runThreshold, setRunThreshold] = useState("")

  const handleSaveThresholds = () => {
    console.log("Saving thresholds:", { ftp, swimThreshold, runThreshold })
    // Here you would typically save these values to your backend or local storage
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <div>
          <label htmlFor="ftp" className="block text-sm font-medium text-gray-700">
            Functional Threshold Power (FTP)
          </label>
          <Input
            id="ftp"
            type="number"
            placeholder="FTP in watts"
            value={ftp}
            onChange={(e) => setFtp(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="swimThreshold" className="block text-sm font-medium text-gray-700">
            Swim Threshold Pace
          </label>
          <Input
            id="swimThreshold"
            type="text"
            placeholder="Swim threshold pace (e.g., 1:30/100m)"
            value={swimThreshold}
            onChange={(e) => setSwimThreshold(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="runThreshold" className="block text-sm font-medium text-gray-700">
            Run Threshold Pace
          </label>
          <Input
            id="runThreshold"
            type="text"
            placeholder="Run threshold pace (e.g., 4:30/km)"
            value={runThreshold}
            onChange={(e) => setRunThreshold(e.target.value)}
          />
        </div>
        <Button onClick={handleSaveThresholds}>Save Thresholds</Button>
      </form>
    </div>
  )
}


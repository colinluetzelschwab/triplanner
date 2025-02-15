import ThresholdCalculator from "@/components/thresholds/ThresholdCalculator"

export default function ThresholdsPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="pl-64">
        <main className="p-8 lg:p-10">
          <ThresholdCalculator />
        </main>
      </div>
    </div>
  )
} 
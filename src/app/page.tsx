import Sidebar from "../components/Sidebar"
import DashboardContent from "../components/dashboard/DashboardContent"

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Sidebar />
      <div className="pl-64">
        <DashboardContent />
      </div>
    </div>
  )
}


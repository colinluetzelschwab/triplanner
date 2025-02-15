import { ReactNode } from "react"
import { useRouter } from "next/router"
import Sidebar from "./Sidebar"

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-black">
      <Sidebar />
      <main className="pl-64 p-8">
        {children}
      </main>
    </div>
  )
}


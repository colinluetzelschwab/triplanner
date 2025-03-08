"use client"

import { ReactNode } from "react"
import Sidebar from "./Sidebar"
import { useState, useEffect } from "react"

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      const isMobileView = window.innerWidth < 1024
      setIsMobile(isMobileView)
      setIsSidebarOpen(!isMobileView) // Open on desktop, closed on mobile
    }

    // Initial check
    checkMobile()

    // Add event listener
    window.addEventListener('resize', checkMobile)

    // Cleanup
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleSidebarChange = (open: boolean) => {
    setIsSidebarOpen(open)
  }

  return (
    <div className="min-h-screen bg-black">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onOpenChange={handleSidebarChange}
      />
      <main 
        className={`transition-all duration-300 ${
          isSidebarOpen && !isMobile ? 'lg:pl-64' : ''
        } p-4 lg:p-8`}
      >
        {children}
      </main>
    </div>
  )
}


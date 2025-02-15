"use client"

import { Inter } from "next/font/google"
import "./globals.css"
import Sidebar from "../components/Sidebar"
import type React from "react" // Import React
import { Toaster } from 'sonner'
import { initDB } from '@/lib/db'
import "@/styles/cursors.css"

const inter = Inter({ subsets: ["latin"] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <div className="min-h-screen bg-zinc-950">
          <Sidebar />
          <main className="pl-64">
            {children}
          </main>
        </div>
        <Toaster />
      </body>
    </html>
  )
}


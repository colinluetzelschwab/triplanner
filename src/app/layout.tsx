"use client"

import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from 'sonner'
import { initDB } from '@/lib/db'
import "@/styles/cursors.css"
import { ReactNode } from 'react'
import Layout from '@/components/Layout'

const inter = Inter({ subsets: ["latin"] })

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <Layout>{children}</Layout>
        <Toaster />
      </body>
    </html>
  )
}


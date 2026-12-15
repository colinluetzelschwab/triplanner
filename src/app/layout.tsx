import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "sonner"
import { AppShell } from "@/components/shell/AppShell"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], display: "swap" })

export const metadata: Metadata = {
  title: { default: "TriPlan", template: "%s · TriPlan" },
  description: "A triathlon training planner: build workouts, plan the week, keep zones current.",
}

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  viewportFit: "cover",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <AppShell>{children}</AppShell>
        <Toaster theme="dark" position="bottom-center" offset={88} />
      </body>
    </html>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { NAV_ITEMS, isActive } from "./nav"
import { ResetDemoButton } from "./ResetDemoButton"

/**
 * Desktop: fixed sidebar. Below lg: a slim top bar and a bottom tab bar,
 * so every section is one thumb-tap away.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-zinc-800/80 bg-zinc-950 lg:flex">
        <Link href="/" className="px-5 pb-6 pt-6 text-[15px] font-semibold tracking-tight">
          TriPlan
        </Link>
        <nav className="flex flex-1 flex-col gap-0.5 px-3" aria-label="Main">
          {NAV_ITEMS.map(({ name, href, icon: Icon }) => {
            const active = isActive(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors",
                  active ? "bg-zinc-800/80 text-zinc-50" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100",
                )}
              >
                <Icon className="h-4 w-4" />
                {name}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-zinc-800/80 p-3">
          <ResetDemoButton />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <Link href="/" className="text-[15px] font-semibold tracking-tight">
          TriPlan
        </Link>
        <ResetDemoButton compact />
      </header>

      <main className="lg:pl-56">{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-zinc-800/80 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {NAV_ITEMS.map(({ name, href, icon: Icon }) => {
          const active = isActive(pathname, href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-14 flex-col items-center justify-center gap-1 text-[11px]",
                active ? "text-zinc-50" : "text-zinc-500",
              )}
            >
              <Icon className="h-5 w-5" />
              {name}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

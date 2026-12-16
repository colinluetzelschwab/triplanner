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
      <header className="sticky top-0 z-30 hidden h-16 items-center gap-10 border-b border-zinc-800/80 bg-zinc-950/90 px-8 backdrop-blur lg:flex 2xl:px-12">
        <Link href="/" className="shrink-0 text-lg font-semibold tracking-[-0.05em]">
          TriPlan
        </Link>
        <nav className="flex h-full flex-1 items-center gap-1" aria-label="Main">
          {NAV_ITEMS.map(({ name, href, icon: Icon }) => {
            const active = isActive(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full items-center gap-2 border-b-2 px-3 text-sm transition-colors",
                  active
                    ? "border-zinc-100 text-zinc-100"
                    : "border-transparent text-zinc-500 hover:text-zinc-100",
                )}
              >
                <Icon className="h-4 w-4" />
                {name}
              </Link>
            )
          })}
        </nav>
        <ResetDemoButton compact />
      </header>

      <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <Link href="/" className="text-base font-semibold tracking-[-0.05em]">
          TriPlan
        </Link>
        <ResetDemoButton compact />
      </header>

      <main>{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-zinc-800/80 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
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

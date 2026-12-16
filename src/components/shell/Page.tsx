import { cn } from "@/lib/utils"

interface PageProps {
  title: string
  description?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
}

/** Every page uses this, so padding, width and the header never drift. */
export function Page({ title, description, actions, children, className }: PageProps) {
  return (
    <div className="w-full px-4 pb-28 pt-7 sm:px-6 lg:px-8 lg:pb-16 lg:pt-9 2xl:px-12">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-8">
        <div className="min-w-0">
          <h1 className="text-4xl font-normal leading-[0.96] tracking-[-0.055em] sm:text-5xl">{title}</h1>
          {description && <p className="mt-2 font-mono text-xs leading-relaxed tracking-[0.025em] text-zinc-400">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>
      <div className={cn("space-y-7 xl:space-y-8", className)}>{children}</div>
    </div>
  )
}

export function Section({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={className}>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="text-[15px] font-semibold tracking-[-0.02em]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

import { forwardRef } from "react"
import { cn } from "@/lib/utils"

const Card = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-lg border border-zinc-800 bg-zinc-900/50 shadow-sm",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

export { Card } 
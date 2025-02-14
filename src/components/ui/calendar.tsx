"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  components: userComponents,
  ...props
}: CalendarProps) {
  const defaultClassNames = {
    months: "flex flex-col",
    month: "",
    caption: "flex justify-between items-center h-8 px-6",
    caption_label: "text-sm font-medium text-zinc-200",
    nav: "space-x-1",
    nav_button: cn(
      buttonVariants({ variant: "ghost" }),
      "h-7 w-7 bg-zinc-800/50 p-0 text-white hover:bg-zinc-800 hover:text-white border border-zinc-700"
    ),
    table: "w-full border-collapse space-y-1",
    head_row: "flex",
    head_cell: "text-xs w-8 font-medium text-zinc-500",
    row: "flex w-full mt-1",
    cell: "text-center relative p-0 focus-within:relative focus-within:z-20",
    day: cn(
      "h-8 w-8 p-0 font-normal text-sm text-zinc-400",
      "hover:bg-zinc-800 hover:text-zinc-200",
      "focus:outline-none focus:ring-0",
      "disabled:text-zinc-500/30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
    ),
    day_selected: "bg-zinc-800 text-zinc-50",
    day_today: "bg-zinc-800/30 text-zinc-200",
    day_outside: "opacity-30",
    day_disabled: "opacity-30",
    day_hidden: "invisible",
    ...classNames,
  }

  const defaultComponents = {
    IconLeft: () => <ChevronLeft className="h-5 w-5 text-white" />,
    IconRight: () => <ChevronRight className="h-5 w-5 text-white" />,
  }

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-1", className)}
      classNames={defaultClassNames}
      components={{ ...defaultComponents, ...userComponents }}
      weekStartsOn={1}
      disabled={{ before: new Date() }}
      {...props}
    />
  )
}

Calendar.displayName = "Calendar"

export { Calendar }


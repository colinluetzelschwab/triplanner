// Add a function to check if a date is today
const isToday = (date: Date) => {
  const today = new Date()
  return date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
}

// In the date cell rendering part
return (
  <div 
    key={date.toISOString()} 
    className={cn(
      "p-2 min-h-[120px] border-b border-r border-zinc-800/50 relative",
      // Add highlight for today's date
      isToday(date) && "bg-zinc-800/30 ring-2 ring-blue-500/50 ring-inset"
    )}
  >
    <div className={cn(
      "text-sm mb-1",
      isToday(date) && "font-semibold text-blue-400"  // Highlight today's date text
    )}>
      {date.getDate()}
    </div>
    
    {/* Rest of the cell content */}
  </div>
) 
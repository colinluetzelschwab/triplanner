interface ErrorDisplayProps {
  message: string
}

export function ErrorDisplay({ message }: ErrorDisplayProps) {
  return (
    <div className="bg-red-500/10 border border-red-500/20 rounded-md p-4 text-center">
      <p className="text-red-400 text-sm">{message}</p>
    </div>
  )
} 
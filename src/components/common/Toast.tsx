import * as React from "react"
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react"

export interface ToastProps {
  open: boolean
  onClose: () => void
  message: string
  variant?: "success" | "error" | "info"
  duration?: number
}

export function Toast({
  open,
  onClose,
  message,
  variant = "success",
  duration = 3000,
}: ToastProps) {
  React.useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => {
      onClose()
    }, duration)
    return () => clearTimeout(timer)
  }, [open, duration, onClose])

  if (!open) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-card text-foreground border border-border shadow-2xl rounded-xl animate-in fade-in-0 slide-in-from-bottom-4 duration-200 max-w-sm">
      {variant === "success" && (
        <CheckCircle2 className="size-4.5 text-emerald-600 shrink-0" />
      )}
      {variant === "error" && (
        <AlertCircle className="size-4.5 text-destructive shrink-0" />
      )}
      {variant === "info" && (
        <Info className="size-4.5 text-muted-foreground shrink-0" />
      )}
      <span className="text-xs font-medium leading-relaxed">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="p-1 -mr-1 text-muted-foreground hover:text-foreground rounded-md transition-colors cursor-pointer"
        aria-label="Tutup notifikasi"
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}

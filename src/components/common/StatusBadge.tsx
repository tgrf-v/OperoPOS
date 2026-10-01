import { cn } from "@/lib/utils"

export type StatusBadgeVariant = "success" | "warning" | "danger" | "neutral" | "info"

export interface StatusBadgeProps {
  variant?: StatusBadgeVariant
  children: React.ReactNode
  className?: string
}

const variantStyles: Record<StatusBadgeVariant, string> = {
  success: "bg-foreground text-background font-medium",
  warning: "border border-border bg-muted text-foreground font-medium",
  danger: "bg-red-600 text-white font-medium",
  neutral: "border border-border bg-muted/60 text-muted-foreground font-normal",
  info: "border border-border bg-secondary text-secondary-foreground font-medium",
}

export function StatusBadge({
  variant = "neutral",
  children,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-[11px] select-none transition-colors",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

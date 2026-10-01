import { cn } from "@/lib/utils"

export interface KeyValueRowProps {
  label: React.ReactNode
  value: React.ReactNode
  isTotal?: boolean
  isMono?: boolean
  borderBottom?: boolean
  className?: string
}

export function KeyValueRow({
  label,
  value,
  isTotal = false,
  isMono = false,
  borderBottom = true,
  className,
}: KeyValueRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between text-xs py-1.5",
        borderBottom && "border-b border-border/60",
        isTotal && "pt-2 text-sm font-semibold border-b-0",
        className
      )}
    >
      <span className={cn(isTotal ? "text-foreground font-semibold" : "text-muted-foreground")}>
        {label}
      </span>
      <span
        className={cn(
          "font-medium text-foreground",
          (isMono || isTotal) && "font-mono",
          isTotal && "text-sm font-semibold"
        )}
      >
        {value}
      </span>
    </div>
  )
}

import * as React from "react"
import { cn } from "@/lib/utils"

export interface FeatureCardProps {
  title: string
  description: string
  icon?: React.ComponentType<{ className?: string }>
  iconClassName?: string
  tag?: string
  onClick?: () => void
  className?: string
}

export function FeatureCard({
  title,
  description,
  icon: Icon,
  iconClassName,
  tag,
  onClick,
  className,
}: FeatureCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex flex-col justify-between rounded-lg border border-border p-3.5 bg-card hover:bg-muted/30 transition-colors",
        onClick && "cursor-pointer active:scale-[0.99]",
        className
      )}
    >
      <div>
        <div className="flex items-center justify-between mb-2">
          {Icon ? (
            <Icon className={cn("size-4 text-muted-foreground", iconClassName)} />
          ) : <div />}
          {tag && (
            <span className="font-mono text-[11px] text-muted-foreground border border-border px-1.5 py-0.5 rounded">
              {tag}
            </span>
          )}
        </div>
        <div className="text-xs font-semibold text-foreground">
          {title}
        </div>
        <div className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
          {description}
        </div>
      </div>
    </div>
  )
}

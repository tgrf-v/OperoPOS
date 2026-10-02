import * as React from "react"
import { ArrowRight } from "lucide-react"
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
        "flex flex-col justify-between rounded-lg border border-border p-3.5 bg-card hover:border-emerald-600/40 hover:bg-muted/20 transition-all group",
        onClick && "cursor-pointer active:scale-[0.98] hover:shadow-xs",
        className
      )}
    >
      <div>
        <div className="flex items-center justify-between mb-2">
          {Icon ? (
            <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground group-hover:text-emerald-600 group-hover:bg-emerald-600/10 transition-colors">
              <Icon className={cn("size-4 transition-transform group-hover:scale-105", iconClassName)} />
            </div>
          ) : <div />}
          {tag && (
            <span className="font-mono text-[11px] text-muted-foreground border border-border px-1.5 py-0.5 rounded group-hover:border-emerald-600/30 transition-colors">
              {tag}
            </span>
          )}
        </div>
        <div className="text-xs font-semibold text-foreground group-hover:text-foreground transition-colors">
          {title}
        </div>
        <div className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
          {description}
        </div>
      </div>
      {onClick && (
        <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="group-hover:text-emerald-600 transition-colors font-medium">Buka</span>
          <div className="size-5 rounded-full bg-muted border border-border/60 flex items-center justify-center text-muted-foreground group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-all duration-200">
            <ArrowRight className="size-2.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      )}
    </div>
  )
}

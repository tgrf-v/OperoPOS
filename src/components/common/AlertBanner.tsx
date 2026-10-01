import * as React from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Info, AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"

export type AlertBannerVariant = "default" | "warning" | "destructive" | "info" | "success"

export interface AlertBannerProps {
  variant?: AlertBannerVariant
  title?: React.ReactNode
  description: React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
  action?: React.ReactNode
  className?: string
}

const defaultIcons: Record<AlertBannerVariant, React.ComponentType<{ className?: string }>> = {
  default: Info,
  info: Info,
  warning: AlertTriangle,
  destructive: AlertCircle,
  success: CheckCircle2,
}

const variantStyles: Record<AlertBannerVariant, string> = {
  default: "border-border bg-muted/40 text-foreground",
  info: "border-border bg-muted/30 text-foreground",
  warning: "border-border bg-muted/50 text-foreground",
  destructive: "border-border bg-destructive/10 text-foreground",
  success: "border-border bg-muted/40 text-foreground",
}

export function AlertBanner({
  variant = "default",
  title,
  description,
  icon,
  action,
  className,
}: AlertBannerProps) {
  const IconComponent = icon || defaultIcons[variant]

  return (
    <Alert className={cn(variantStyles[variant], "flex items-start gap-3", className)}>
      {IconComponent && <IconComponent className="size-4 shrink-0 mt-0.5 text-foreground" />}
      <div className="flex-1">
        {title && <AlertTitle className="font-semibold text-xs text-foreground mb-0.5">{title}</AlertTitle>}
        <AlertDescription className="text-xs text-muted-foreground leading-relaxed">
          {description}
        </AlertDescription>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Alert>
  )
}

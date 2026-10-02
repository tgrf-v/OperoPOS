import * as React from "react"
import { cn } from "@/lib/utils"

export interface OperoLogoProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "full" | "icon"
  size?: "sm" | "md" | "lg" | "xl"
  showSubtitle?: boolean
  subtitle?: string
}

const sizeMap = {
  sm: { icon: 24, text: "text-base", sub: "text-[10px]" },
  md: { icon: 32, text: "text-lg", sub: "text-xs" },
  lg: { icon: 40, text: "text-xl", sub: "text-xs" },
  xl: { icon: 48, text: "text-2xl", sub: "text-sm" },
}

export function OperoIcon({
  size = 32,
  className,
  topColor = "#94a3b8",
}: {
  size?: number
  className?: string
  topColor?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="20 8 60 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 select-none", className)}
      aria-hidden="true"
    >
      {/* Top Half (Slate Charcoal / Light Slate on Dark) */}
      <path
        d="M 50 50 L 32 50 L 32 34 A 18 18 0 0 1 68 34 L 68 45"
        stroke={topColor}
        strokeWidth="7"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      {/* Bottom Half (Emerald Medical Green) */}
      <path
        d="M 50 50 L 68 50 L 68 66 A 18 18 0 0 1 32 66 L 32 55"
        stroke="#16a34a"
        strokeWidth="7"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      {/* Center Medical Cross Vertical Bar */}
      <line
        x1="50"
        y1="37"
        x2="50"
        y2="63"
        stroke="#16a34a"
        strokeWidth="7"
        strokeLinecap="butt"
      />
    </svg>
  )
}

export function OperoLogo({
  variant = "full",
  size = "md",
  showSubtitle = false,
  subtitle = "Sistem POS & Manajemen Apotek",
  className,
  ...props
}: OperoLogoProps) {
  const currentSize = sizeMap[size]

  if (variant === "icon") {
    return (
      <div className={cn("inline-flex items-center justify-center", className)} {...props}>
        <OperoIcon size={currentSize.icon} />
      </div>
    )
  }

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)} {...props}>
      <OperoIcon size={currentSize.icon} />
      <div className="flex flex-col">
        <div className={cn("font-bold tracking-tight leading-none flex items-center", currentSize.text)}>
          <span className="text-slate-700 dark:text-slate-200">Opero</span>
          <span className="text-emerald-600 dark:text-emerald-400">POS</span>
        </div>
        {showSubtitle && (
          <span className={cn("text-muted-foreground leading-tight mt-0.5", currentSize.sub)}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  )
}

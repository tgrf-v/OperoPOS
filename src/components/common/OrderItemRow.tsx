import { cn } from "@/lib/utils"

export interface OrderItemRowProps {
  title: string
  subtitle?: string
  price: string | number
  borderBottom?: boolean
  className?: string
}

export function OrderItemRow({
  title,
  subtitle,
  price,
  borderBottom = true,
  className,
}: OrderItemRowProps) {
  const formattedPrice =
    typeof price === "number"
      ? new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(price)
      : price

  return (
    <div
      className={cn(
        "flex items-center justify-between text-xs py-2.5",
        borderBottom && "border-b border-border/60",
        className
      )}
    >
      <div className="pr-3">
        <div className="font-medium text-foreground text-xs">{title}</div>
        {subtitle && (
          <div className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</div>
        )}
      </div>
      <div className="font-mono font-semibold text-foreground text-xs whitespace-nowrap">
        {formattedPrice}
      </div>
    </div>
  )
}

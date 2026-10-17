import * as React from "react"
import { Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type ActionModalSize =
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl"
  | "full"

const SIZE_CLASSES: Record<ActionModalSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
  "3xl": "sm:max-w-3xl",
  "4xl": "sm:max-w-4xl",
  "5xl": "sm:max-w-5xl",
  full: "sm:max-w-[95vw]",
}

export interface ActionModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  confirmIcon?: React.ReactNode
  confirmVariant?: "default" | "destructive" | "secondary"
  confirmDisabled?: boolean
  confirmLoading?: boolean
  onConfirm?: () => void
  onCancel?: () => void
  footer?: React.ReactNode
  footerClassName?: string
  className?: string
  size?: ActionModalSize
}

export function ActionModal({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = "Batal",
  confirmIcon,
  confirmVariant = "default",
  confirmDisabled,
  confirmLoading,
  onConfirm,
  onCancel,
  footer,
  footerClassName,
  className,
  size,
}: ActionModalProps) {
  // Ubah max-w-* tanpa prefiks menjadi sm:max-w-* agar dapat dioverride oleh tailwind-merge terhadap sm:max-w-sm
  const normalizedCustomClass = className
    ? className.replace(/(^|\s)max-w-([a-z0-9[\]-]+)/g, "$1sm:max-w-$2")
    : ""

  const resolvedSizeClass = size
    ? SIZE_CLASSES[size]
    : /(^|\s)sm:max-w-/.test(normalizedCustomClass)
    ? ""
    : "sm:max-w-md"

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    } else {
      onOpenChange?.(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger as React.ReactElement} />}
      <DialogContent className={cn("border-border bg-card overflow-hidden max-h-[90vh] flex flex-col", resolvedSizeClass, normalizedCustomClass)}>
        <DialogHeader className="shrink-0">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className="py-1 text-xs overflow-y-auto flex-1 min-h-0 pr-1">{children}</div>

        {footer ? (
          <DialogFooter className={cn("shrink-0", footerClassName)}>{footer}</DialogFooter>
        ) : (confirmLabel || onConfirm) ? (
          <DialogFooter className={cn("flex flex-col-reverse sm:flex-row gap-2 shrink-0", footerClassName)}>
            {cancelLabel && (
              <Button
                variant="outline"
                size="sm"
                disabled={confirmLoading}
                onClick={handleCancel}
                className="w-full sm:w-auto"
              >
                {cancelLabel}
              </Button>
            )}
            {confirmLabel && (
              <Button
                variant={confirmVariant}
                size="sm"
                disabled={confirmDisabled || confirmLoading}
                onClick={onConfirm}
                className={cn(
                  "w-full sm:w-auto",
                  confirmVariant === "default" && "bg-emerald-600 hover:bg-emerald-700 text-white"
                )}
              >
                {confirmLoading ? (
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                ) : confirmIcon ? (
                  confirmIcon
                ) : null}
                {confirmLabel}
              </Button>
            )}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

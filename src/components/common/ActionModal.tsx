import * as React from "react"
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
  onConfirm?: () => void
  onCancel?: () => void
  footer?: React.ReactNode
  className?: string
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
  onConfirm,
  onCancel,
  footer,
  className,
}: ActionModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger as React.ReactElement} />}
      <DialogContent className={cn("border-border sm:max-w-md", className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className="py-2 text-xs">{children}</div>

        {footer ? (
          <DialogFooter>{footer}</DialogFooter>
        ) : (confirmLabel || onConfirm) ? (
          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2">
            {cancelLabel && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
                className="w-full sm:w-auto"
              >
                {cancelLabel}
              </Button>
            )}
            {confirmLabel && (
              <Button
                variant={confirmVariant}
                size="sm"
                onClick={onConfirm}
                className={cn(
                  "w-full sm:w-auto",
                  confirmVariant === "default" && "bg-emerald-600 hover:bg-emerald-700 text-white"
                )}
              >
                {confirmIcon}
                {confirmLabel}
              </Button>
            )}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

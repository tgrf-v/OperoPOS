import { ShoppingBag } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { PosOrder } from "./types"

interface PosOrderDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: PosOrder | null
  sessionName?: string
  cashierName?: string
}

export function PosOrderDetailModal({
  open,
  onOpenChange,
  order,
  sessionName = "Shop Utama/00001",
  cashierName = "Administrator",
}: PosOrderDetailModalProps) {
  if (!order) return null

  // Format tanggal & waktu pesanan lengkap (DD/MM/YYYY HH:mm:ss)
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, "0")
  const fullDateTime = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`

  const receiptNumber = `POS/${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(
    now.getDate()
  )}-${order.orderNumber}`

  const isNew = order.items.length === 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-full sm:max-w-lg p-6 gap-5 bg-card border-border">
        {/* Header Modal: Detail Pesanan */}
        <DialogHeader className="pr-10">
          <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
            Detail Pesanan: {order.orderNumber}
          </DialogTitle>
        </DialogHeader>

        {/* Kotak Informasi Pesanan (Sesuai Standar Tampilan Odoo POS) */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-5">
          {/* Header Card dengan Icon ShoppingBag & Badge Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-foreground font-bold text-sm">
              <ShoppingBag className="size-4.5 text-foreground" />
              <span>Info Pesanan</span>
            </div>
            <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
              {isNew ? "Baru" : "Berlangsung"}
            </span>
          </div>

          {/* Grid Informasi Pesanan 2 Kolom */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs">
            {/* Kolom 1 */}
            <div className="space-y-1">
              <span className="text-muted-foreground block text-[11px]">Sesi</span>
              <span className="font-semibold text-foreground text-sm block">
                {sessionName}
              </span>
            </div>

            {/* Kolom 2 */}
            <div className="space-y-1">
              <span className="text-muted-foreground block text-[11px]">Referensi Pesanan</span>
              <span className="font-semibold text-foreground text-sm block">/</span>
            </div>

            {/* Kolom 1: Nomor Struk */}
            <div className="space-y-1">
              <span className="text-muted-foreground block text-[11px]">Nomor Struk</span>
              <span className="font-mono font-semibold text-foreground text-sm block">
                {receiptNumber}
              </span>
            </div>

            {/* Kolom 2: Dilayani oleh */}
            <div className="space-y-1">
              <span className="text-muted-foreground block text-[11px]">Dilayani oleh</span>
              <span className="font-semibold text-foreground text-sm block">
                {cashierName}
              </span>
            </div>

            {/* Kolom 1: Waktu Pesan */}
            <div className="space-y-1 sm:col-span-2">
              <span className="text-muted-foreground block text-[11px]">Waktu Pesan</span>
              <span className="font-mono font-semibold text-foreground text-sm block">
                {fullDateTime}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Tombol Tutup */}
        <div className="flex items-center justify-start pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-9 px-5 text-xs font-semibold cursor-pointer border-border hover:bg-muted text-foreground"
          >
            <span>Tutup</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

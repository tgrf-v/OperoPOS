import * as React from "react"
import {
  Banknote,
  QrCode,
  CreditCard,
  CheckCircle2,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export type PaymentMethod = "cash" | "qris" | "debit"

interface PosPaymentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  total: number
  customerName: string
  orderNumber: string
  pricingMode?: "non_resep" | "resep"
  paymentMethod: PaymentMethod
  onPaymentMethodChange: (method: PaymentMethod) => void
  cashTendered: number
  onCashTenderedChange: (val: number) => void
  onComplete: () => void
}

export function PosPaymentModal({
  open,
  onOpenChange,
  total,
  customerName,
  orderNumber,
  pricingMode = "non_resep",
  paymentMethod,
  onPaymentMethodChange,
  cashTendered,
  onCashTenderedChange,
  onComplete,
}: PosPaymentModalProps) {
  const isUnderpaid = paymentMethod === "cash" && cashTendered < total
  const changeDue = Math.max(0, cashTendered - total)
  const underpaidAmount = Math.max(0, total - cashTendered)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl p-6 sm:p-7 gap-5 border-border bg-card">
        {/* Header Modal Tanpa Subtitle / Deskripsi */}
        <DialogHeader className="flex flex-row items-center justify-between pb-3 border-b border-border">
          <DialogTitle className="text-xl font-bold text-foreground">
            Pembayaran Transaksi
          </DialogTitle>
          <div className="text-xs text-muted-foreground font-mono">
            Pesanan #{orderNumber} • {customerName}
          </div>
        </DialogHeader>

        {/* Ringkasan Total Tagihan Berukuran Besar */}
        <div className="p-5 rounded-xl border border-border bg-muted/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              Total Tagihan
            </span>
            <div className="text-3xl sm:text-4xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              Rp {total.toLocaleString("id-ID")}
            </div>
          </div>
          <div className="text-xs text-muted-foreground space-y-1 sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-border/60">
            <div>
              Jenis:{" "}
              <span className="font-semibold text-foreground">
                {pricingMode === "resep" ? "Dengan Resep Dokter" : "Non-Resep (Reguler)"}
              </span>
            </div>
            <div>
              Pelanggan:{" "}
              <span className="font-semibold text-foreground">{customerName}</span>
            </div>
          </div>
        </div>

        {/* Pilihan Metode Pembayaran Berukuran Besar: Tunai, QRIS, Kartu */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
            Metode Pembayaran
          </span>
          <div className="grid grid-cols-3 gap-3">
            {/* 1. Tunai */}
            <button
              type="button"
              onClick={() => onPaymentMethodChange("cash")}
              className={`h-20 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === "cash"
                  ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 font-bold shadow-sm"
                  : "border-border bg-card hover:bg-muted text-foreground font-medium"
              }`}
            >
              <Banknote className="size-6" />
              <span className="text-base font-bold">Tunai</span>
            </button>

            {/* 2. QRIS */}
            <button
              type="button"
              onClick={() => onPaymentMethodChange("qris")}
              className={`h-20 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === "qris"
                  ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:text-slate-900 font-bold shadow-sm"
                  : "border-border bg-card hover:bg-muted text-foreground font-medium"
              }`}
            >
              <QrCode className="size-6" />
              <span className="text-base font-bold">QRIS</span>
            </button>

            {/* 3. Kartu */}
            <button
              type="button"
              onClick={() => onPaymentMethodChange("debit")}
              className={`h-20 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === "debit"
                  ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:text-slate-900 font-bold shadow-sm"
                  : "border-border bg-card hover:bg-muted text-foreground font-medium"
              }`}
            >
              <CreditCard className="size-6" />
              <span className="text-base font-bold">Kartu</span>
            </button>
          </div>
        </div>

        {/* Panel Konten Berdasarkan Metode Pembayaran */}
        {paymentMethod === "cash" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {/* Input Uang Diterima Kasir Berukuran Besar */}
            <div className="p-4 rounded-xl border border-border bg-card space-y-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                Uang Diterima
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-lg font-mono font-bold text-muted-foreground">
                  Rp
                </span>
                <Input
                  type="number"
                  min={0}
                  value={cashTendered === 0 ? "" : cashTendered}
                  onChange={(e) => onCashTenderedChange(Number(e.target.value) || 0)}
                  placeholder="0"
                  className="h-14 pl-12 pr-4 text-2xl font-mono font-bold text-right border-border"
                  autoFocus
                />
              </div>
            </div>

            {/* Angka Kembalian / Kurang Bayar Berukuran Besar */}
            <div
              className={`p-4 rounded-xl border flex flex-col justify-center space-y-1 ${
                isUnderpaid
                  ? "border-destructive/40 bg-destructive/10 text-destructive"
                  : "border-border bg-muted/20 text-foreground"
              }`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider">
                {isUnderpaid ? "Uang Diterima Kurang" : "Kembalian"}
              </span>
              <div className="text-2xl sm:text-3xl font-mono font-bold">
                Rp{" "}
                {isUnderpaid
                  ? underpaidAmount.toLocaleString("id-ID")
                  : changeDue.toLocaleString("id-ID")}
              </div>
            </div>
          </div>
        )}

        {paymentMethod === "qris" && (
          <div className="p-5 rounded-xl border border-border bg-muted/10 flex flex-col items-center justify-center text-center space-y-3">
            <div className="p-3 rounded-xl bg-card border border-border shadow-2xs">
              <QrCode className="size-36 sm:size-44 text-foreground stroke-[1.5]" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total Tagihan QRIS
              </div>
              <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                Rp {total.toLocaleString("id-ID")}
              </div>
              <p className="text-xs text-muted-foreground pt-0.5">
                Scan kode QRIS di atas menggunakan aplikasi e-wallet atau mobile banking pelanggan.
              </p>
            </div>
          </div>
        )}

        {paymentMethod === "debit" && (
          <div className="p-6 rounded-xl border border-border bg-muted/10 flex flex-col items-center justify-center text-center space-y-3">
            <div className="size-16 rounded-full border border-border bg-card flex items-center justify-center shadow-2xs">
              <CreditCard className="size-8 text-foreground stroke-[1.5]" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Nominal Input Mesin EDC Bank
              </div>
              <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                Rp {total.toLocaleString("id-ID")}
              </div>
              <p className="text-xs text-muted-foreground max-w-sm pt-0.5">
                Gesek atau masukkan kartu debit/kredit pelanggan pada terminal EDC, lalu verifikasi pembayaran.
              </p>
            </div>
          </div>
        )}

        {/* Footer Tombol Aksi Berukuran Besar */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-12 px-6 text-sm font-semibold rounded-xl border-border hover:bg-muted cursor-pointer"
          >
            Batal
          </Button>
          <Button
            type="button"
            disabled={isUnderpaid}
            onClick={onComplete}
            className="h-12 px-8 text-base font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl shadow-xs flex items-center gap-2 cursor-pointer transition-colors"
          >
            <CheckCircle2 className="size-5" />
            <span>Selesaikan Transaksi</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

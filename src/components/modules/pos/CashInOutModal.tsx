import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"
import { cashBankService } from "@/services/cashBankService"
import { useAuth } from "@/contexts/AuthContext"

export type CashInOutType = "in" | "out"

interface CashInOutModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: CashInOutType
  currentDrawerBalance: number
  onSuccess: (type: CashInOutType, amount: number, notes: string) => void
}

export function CashInOutModal({
  open,
  onOpenChange,
  type,
  currentDrawerBalance,
  onSuccess,
}: CashInOutModalProps) {
  const { user } = useAuth()
  const [amountStr, setAmountStr] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      setAmountStr("")
      setNotes("")
      setIsSubmitting(false)
    }
  }, [open, type])

  const isOut = type === "out"
  const amount = Number(amountStr) || 0
  const isExceedingBalance = isOut && amount > currentDrawerBalance

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)

  const quickOutReasons = [
    "Beli Galon Air",
    "Kantong Kresek",
    "Ongkir Kurir Obat",
    "ATK & Lakban",
  ]

  const quickInReasons = [
    "Modal Kembalian",
    "Setoran Tambahan Kasir",
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (amount <= 0 || isExceedingBalance || isSubmitting) return

    try {
      setIsSubmitting(true)
      const reason = notes.trim() || (isOut ? "Tarik Kas Kasir" : "Setor Modal Kasir")
      await cashBankService.recordPettyCash(
        type,
        amount,
        reason,
        user?.name || "Kasir Apotek"
      )
      onSuccess(type, amount, reason)
      onOpenChange(false)
    } catch (err) {
      console.error("Gagal memproses mutasi kas:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card">
        <DialogHeader>
          <DialogTitle>{isOut ? "Tarik Kas" : "Setor Kas"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Informasi Saldo Kas Laci Saat Ini (Text Polos Tanpa Kotak Abu-Abu) */}
          <div className="space-y-0.5">
            <span className="text-xs font-medium text-muted-foreground block">
              Saldo Kas Laci Berjalan
            </span>
            <div className="text-xl font-bold font-mono text-foreground">
              {formatRupiah(currentDrawerBalance)}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {isOut
                ? "Pengeluaran uang tunai dari laci kasir untuk kebutuhan mendesak."
                : "Penambahan uang tunai modal kembalian ke dalam laci kasir."}
            </p>
          </div>

          {/* Input Nominal */}
          <div className="space-y-1.5">
            <label htmlFor="cash-amount-input" className="text-xs font-semibold text-foreground">
              Nominal (Rp)
            </label>
            <Input
              id="cash-amount-input"
              type="number"
              min="1000"
              step="500"
              required
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="Contoh: 50000"
              className="bg-card font-mono text-base"
              autoFocus
            />
            {isExceedingBalance && (
              <p className="text-[11px] text-destructive font-medium">
                Nominal penarikan melebihi saldo kas laci berjalan (tersedia {formatRupiah(currentDrawerBalance)}).
              </p>
            )}
          </div>

          {/* Quick preset pills for reason */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Pilihan Cepat Keterangan
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(isOut ? quickOutReasons : quickInReasons).map((reason) => (
                <button
                  type="button"
                  key={reason}
                  onClick={() => setNotes(reason)}
                  className={`text-xs px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                    notes === reason
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold"
                      : "border-border bg-card hover:bg-muted text-muted-foreground"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
          </div>

          {/* Input Keterangan Bebas */}
          <div className="space-y-1.5">
            <label htmlFor="cash-notes-input" className="text-xs font-semibold text-foreground">
              Keterangan
            </label>
            <Input
              id="cash-notes-input"
              type="text"
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isOut ? "Contoh: Beli air mineral galon toko" : "Contoh: Pecahan 2.000 dan 5.000"}
              className="bg-card text-xs"
            />
          </div>

          {/* Proyeksi Saldo Setelah Transaksi */}
          {amount > 0 && !isExceedingBalance && (
            <div className="p-3 rounded-lg border border-border bg-card flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Perkiraan Saldo Baru:</span>
              <span className="font-mono font-bold text-foreground">
                {formatRupiah(
                  isOut
                    ? currentDrawerBalance - amount
                    : currentDrawerBalance + amount
                )}
              </span>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="cursor-pointer text-xs"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={amount <= 0 || isExceedingBalance || isSubmitting}
              className={`text-white cursor-pointer text-xs ${
                isOut
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </span>
              ) : isOut ? (
                "Tarik Kas"
              ) : (
                "Setor Kas"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

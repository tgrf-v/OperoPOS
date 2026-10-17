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
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { FormSelect } from "@/components/common"
import {
  cashBankService,
  type CashAccountType,
  type CashBankBalances,
} from "@/services/cashBankService"
import { useAuth } from "@/contexts/AuthContext"

interface CashReconcileModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialAccount?: CashAccountType
  balances: CashBankBalances
  onReconciled: () => void
}

export function CashReconcileModal({
  open,
  onOpenChange,
  initialAccount = "drawer",
  balances,
  onReconciled,
}: CashReconcileModalProps) {
  const { user } = useAuth()
  const [selectedAccount, setSelectedAccount] = React.useState<CashAccountType>(initialAccount)
  const [physicalAmountStr, setPhysicalAmountStr] = React.useState<string>("")
  const [notes, setNotes] = React.useState<string>("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  // Sync initial account when opened
  React.useEffect(() => {
    if (open) {
      setSelectedAccount(initialAccount)
      const currentSystemVal = balances[initialAccount] || 0
      setPhysicalAmountStr(String(currentSystemVal))
      setNotes("")
    }
  }, [open, initialAccount, balances])

  const systemBalance = balances[selectedAccount] || 0
  const physicalBalance = Number(physicalAmountStr) || 0
  const difference = physicalBalance - systemBalance

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    try {
      setIsSubmitting(true)
      await cashBankService.reconcileAccount(
        selectedAccount,
        physicalBalance,
        notes,
        user?.name || "Kasir Apotek"
      )
      onReconciled()
      onOpenChange(false)
    } catch (err) {
      console.error("Gagal melakukan rekonsiliasi kas/bank:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const accountLabels: Record<CashAccountType, string> = {
    drawer: "Kas Laci POS",
    bank: "Bank Operasional",
    qris: "QRIS / EDC",
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card">
        <DialogHeader>
          <DialogTitle>Cocokkan Saldo</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Pilihan Kantong Uang */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Kantong Uang
            </label>
            <FormSelect
              value={selectedAccount}
              onValueChange={(val) => {
                const acc = val as CashAccountType
                setSelectedAccount(acc)
                setPhysicalAmountStr(String(balances[acc] || 0))
              }}
              options={[
                { value: "drawer", label: "Kas Laci POS" },
                { value: "bank", label: "Bank Operasional (BCA/Mandiri)" },
                { value: "qris", label: "QRIS / EDC" },
              ]}
              className="bg-card text-xs"
            />
          </div>

          {/* Saldo Sistem (Read-Only Text Polos) */}
          <div className="space-y-1">
            <span className="text-xs font-medium text-muted-foreground block">
              Saldo Menurut Sistem
            </span>
            <div className="text-lg font-bold font-mono text-foreground">
              {formatRupiah(systemBalance)}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Total mutasi pencatatan komputer untuk {accountLabels[selectedAccount]}.
            </p>
          </div>

          {/* Input Saldo Fisik Riil / Rekening Koran */}
          <div className="space-y-1.5">
            <label htmlFor="physical-balance-input" className="text-xs font-semibold text-foreground">
              Saldo Riil / Fisik (Rp)
            </label>
            <Input
              id="physical-balance-input"
              type="number"
              min="0"
              step="1"
              required
              value={physicalAmountStr}
              onChange={(e) => setPhysicalAmountStr(e.target.value)}
              placeholder="Masukkan hitungan fisik uang..."
              className="bg-card font-mono text-sm"
            />
            <p className="text-[11px] text-muted-foreground">
              {selectedAccount === "drawer"
                ? "Total uang tunai hasil penghitungan fisik di dalam laci kasir."
                : "Saldo akhir rekening koran internet banking saat ini."}
            </p>
          </div>

          {/* Kalkulasi Selisih Otomatis */}
          <div className="p-3 rounded-lg border border-border bg-card space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Status Selisih:</span>
              <span
                className={`font-bold font-mono ${
                  difference === 0
                    ? "text-emerald-600"
                    : difference > 0
                    ? "text-emerald-600"
                    : "text-rose-600"
                }`}
              >
                {difference === 0
                  ? "Cocok (Seimbang)"
                  : difference > 0
                  ? `Lebih Kas (+${formatRupiah(difference)})`
                  : `Kurang Kas (${formatRupiah(difference)})`}
              </span>
            </div>
            {difference !== 0 && (
              <p className="text-[11px] text-muted-foreground pt-1 border-t border-border/50">
                Sistem akan mencatat mutasi penyesuaian otomatis sebesar{" "}
                <span className="font-semibold text-foreground font-mono">
                  {formatRupiah(Math.abs(difference))}
                </span>{" "}
                agar saldo sistem seimbang dengan fisik riil.
              </p>
            )}
          </div>

          {/* Catatan Rekonsiliasi */}
          <div className="space-y-1.5">
            <label htmlFor="reconcile-notes-input" className="text-xs font-semibold text-foreground">
              Catatan Penyesuaian
            </label>
            <Textarea
              id="reconcile-notes-input"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Keterangan pencocokan saldo (opsional)..."
              className="bg-card text-xs resize-none"
            />
          </div>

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
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer text-xs"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </span>
              ) : (
                "Simpan"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

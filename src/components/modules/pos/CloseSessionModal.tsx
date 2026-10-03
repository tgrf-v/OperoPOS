import * as React from "react"
import { LogOut } from "lucide-react"
import { ActionModal } from "@/components/common"
import { Input } from "@/components/ui/input"
import type { PosRegister } from "./types"

interface CloseSessionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  register: PosRegister | null
  onConfirmClose: (registerId: string, closingBalance: number) => void
}

export function CloseSessionModal({
  open,
  onOpenChange,
  register,
  onConfirmClose,
}: CloseSessionModalProps) {
  const [closingBalance, setClosingBalance] = React.useState<number>(
    (register?.currentOpeningBalance || 200000) + 98000
  )

  React.useEffect(() => {
    if (register) {
      setClosingBalance((register.currentOpeningBalance || 200000) + 98000)
    }
  }, [register])

  if (!register) return null

  const handleClose = () => {
    onConfirmClose(register.id, closingBalance)
    onOpenChange(false)
  }

  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Tutup Sesi - ${register.name}`}
      description="Hitung fisik uang tunai di laci kasir dan simpan saldo penutupan sesi."
      confirmLabel="Tutup Sesi & Rekonsiliasi"
      confirmVariant="destructive"
      confirmIcon={<LogOut className="size-4 mr-1.5" />}
      onConfirm={handleClose}
      onCancel={() => onOpenChange(false)}
    >
      <div className="space-y-4 pt-1">
        <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Register:</span>
            <span className="font-semibold text-foreground">{register.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Kasir Bertugas:</span>
            <span className="font-medium text-foreground">{register.responsibleName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Saldo Awal Kas:</span>
            <span className="font-mono font-medium text-foreground">
              Rp {(register.currentOpeningBalance || 200000).toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">
            Total Uang Fisik Kas Penutupan (Rp)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-muted-foreground">
              Rp
            </span>
            <Input
              type="number"
              value={closingBalance}
              onChange={(e) => setClosingBalance(Number(e.target.value))}
              placeholder="Saldo akhir"
              className="h-9 text-xs pl-9 font-mono"
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Jumlahkan seluruh uang pecahan di laci kasir untuk verifikasi rekonsiliasi akhir shift.
          </p>
        </div>
      </div>
    </ActionModal>
  )
}

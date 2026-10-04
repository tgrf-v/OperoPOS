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

interface CloseSessionFormProps {
  register: PosRegister
  onConfirmClose: (registerId: string, closingBalance: number) => void
  onClose: () => void
}

function CloseSessionForm({
  register,
  onConfirmClose,
  onClose,
}: CloseSessionFormProps) {
  const [closingBalance, setClosingBalance] = React.useState<number>(
    (register.currentOpeningBalance || 200000) + 98000
  )

  const handleClose = () => {
    onConfirmClose(register.id, closingBalance)
    onClose()
  }

  return (
    <>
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
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-base font-mono font-bold text-muted-foreground select-none">
              Rp
            </span>
            <Input
              type="number"
              value={closingBalance}
              onChange={(e) => setClosingBalance(Number(e.target.value))}
              placeholder="Saldo akhir"
              className="h-11 sm:h-12 pl-12 pr-3.5 text-base sm:text-lg md:text-lg font-mono font-bold border-border"
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Jumlahkan seluruh uang pecahan di laci kasir untuk verifikasi rekonsiliasi akhir shift.
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
        <button
          type="button"
          onClick={onClose}
          className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-lg border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleClose}
          className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-lg bg-destructive hover:bg-destructive/90 text-white shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <LogOut className="size-4" />
          <span>Tutup Sesi & Rekonsiliasi</span>
        </button>
      </div>
    </>
  )
}

export function CloseSessionModal({
  open,
  onOpenChange,
  register,
  onConfirmClose,
}: CloseSessionModalProps) {
  if (!register) return null

  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Tutup Sesi - ${register.name}`}
      footer={null}
    >
      <CloseSessionForm
        key={register.id}
        register={register}
        onConfirmClose={onConfirmClose}
        onClose={() => onOpenChange(false)}
      />
    </ActionModal>
  )
}

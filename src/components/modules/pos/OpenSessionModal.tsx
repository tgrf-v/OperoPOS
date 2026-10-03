import * as React from "react"
import { Play } from "lucide-react"
import { ActionModal, FormSelect } from "@/components/common"
import { Input } from "@/components/ui/input"
import type { PosRegister } from "./types"

interface OpenSessionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  register: PosRegister | null
  onConfirmOpen: (
    registerId: string,
    openingBalance: number,
    responsibleName: string
  ) => void
}

const employeeOptions = [
  { value: "Dewi Lestari, A.Md.Farm", label: "Dewi Lestari, A.Md.Farm (Kasir Senior)" },
  { value: "apt. Budi Santoso, S.Farm", label: "apt. Budi Santoso, S.Farm (Apoteker Pendamping)" },
  { value: "Ahmad Rizky", label: "Ahmad Rizky (Kasir & Staff Gudang)" },
  { value: "apt. Nurul Aini, S.Farm", label: "apt. Nurul Aini, S.Farm (Apoteker Pengelola)" },
]

export function OpenSessionModal({
  open,
  onOpenChange,
  register,
  onConfirmOpen,
}: OpenSessionModalProps) {
  const [openingBalance, setOpeningBalance] = React.useState<number>(
    register?.lastClosingBalance || 200000
  )
  const [cashierName, setCashierName] = React.useState<string>(
    register?.responsibleName || employeeOptions[0].value
  )

  React.useEffect(() => {
    if (register) {
      setOpeningBalance(register.lastClosingBalance || 200000)
      setCashierName(register.responsibleName || employeeOptions[0].value)
    }
  }, [register])

  if (!register) return null

  const handleOpen = () => {
    onConfirmOpen(register.id, openingBalance, cashierName)
    onOpenChange(false)
  }

  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Buka Sesi - ${register.name}`}
      description="Verifikasi saldo kas fisik di laci kasir sebelum memulai sesi penjualan."
      confirmLabel="Buka Sesi & Mulai Menjual"
      confirmIcon={<Play className="size-4 mr-1.5" />}
      onConfirm={handleOpen}
      onCancel={() => onOpenChange(false)}
    >
      <div className="space-y-4 pt-1">
        <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1">
          <div className="text-[11px] text-muted-foreground">Register Toko</div>
          <div className="font-semibold text-xs text-foreground">{register.name}</div>
          <div className="text-[11px] text-muted-foreground pt-1">
            Penutupan Terakhir: {register.lastClosingDate} (Rp{" "}
            {register.lastClosingBalance.toLocaleString("id-ID")})
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">
            Kasir Bertugas Saat Ini
          </label>
          <FormSelect
            value={cashierName}
            onValueChange={setCashierName}
            options={employeeOptions}
            placeholder="Pilih kasir yang login..."
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">
            Saldo Kas Awal / Modal di Laci (Rp)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-muted-foreground">
              Rp
            </span>
            <Input
              type="number"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(Number(e.target.value))}
              placeholder="200000"
              className="h-9 text-xs pl-9 font-mono"
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Pastikan jumlah uang tunai di laci kasir sesuai dengan saldo awal yang diinput.
          </p>
        </div>
      </div>
    </ActionModal>
  )
}

import * as React from "react"
import { Play } from "lucide-react"
import { ActionModal, FormSelect } from "@/components/common"
import { Input } from "@/components/ui/input"
import type { PosRegister } from "./types"

import { employeesService } from "@/services/employeesService"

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

const defaultEmployeeOptions = [
  { value: "Administrator", label: "Administrator (Administrator Sistem)" },
]

interface FormContentProps {
  register: PosRegister
  onConfirmOpen: (
    registerId: string,
    openingBalance: number,
    responsibleName: string
  ) => void
  onClose: () => void
}

function OpenSessionForm({ register, onConfirmOpen, onClose }: FormContentProps) {
  const [openingBalance, setOpeningBalance] = React.useState<number>(
    register.lastClosingBalance || 200000
  )
  const [options, setOptions] = React.useState(defaultEmployeeOptions)
  const [cashierName, setCashierName] = React.useState<string>(
    register.responsibleName || "Administrator"
  )

  React.useEffect(() => {
    async function load() {
      try {
        const emps = await employeesService.getEmployees()
        if (emps && emps.length > 0) {
          const mapped = emps.map((e) => ({
            value: e.name,
            label: `${e.name} (${e.jobTitle || "Kasir"})`,
          }))
          setOptions(mapped)
          if (!register.responsibleName || !mapped.some((m) => m.value === register.responsibleName)) {
            setCashierName(mapped[0].value)
          }
        }
      } catch (err) {
        console.error("Gagal memuat opsi kasir sesi:", err)
      }
    }
    load()
  }, [register.responsibleName])

  const handleOpen = () => {
    onConfirmOpen(register.id, openingBalance, cashierName)
    onClose()
  }

  return (
    <>
      <div className="space-y-4 pt-1">
        <div className="p-3 rounded-lg border border-border bg-card space-y-1">
          <div className="text-[11px] text-muted-foreground">Register Toko</div>
          <div className="font-semibold text-xs text-foreground">{register.name}</div>
          <div className="text-[11px] text-muted-foreground pt-1">
            Penutupan Terakhir: {register.lastClosingDate} (Rp{" "}
            {register.lastClosingBalance.toLocaleString("id-ID")})
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-foreground">
            Kasir Bertugas Saat Ini
          </label>
          <FormSelect
            value={cashierName}
            onValueChange={setCashierName}
            className="h-10"
            options={options}
            placeholder="Pilih kasir yang login..."
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-foreground">
            Saldo Kas Awal / Modal di Laci (Rp)
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-base font-mono font-bold text-muted-foreground select-none">
              Rp
            </span>
            <Input
              type="number"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(Number(e.target.value))}
              placeholder="200000"
              className="h-11 sm:h-12 pl-12 pr-3.5 text-base sm:text-lg md:text-lg font-mono font-bold border-border bg-card [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Pastikan jumlah uang tunai di laci kasir sesuai dengan saldo awal yang diinput.
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
        <button
          type="button"
          onClick={onClose}
          className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-lg border border-border bg-card hover:bg-muted text-foreground transition-colors cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleOpen}
          className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Play className="size-4" />
          <span>Buka Sesi & Mulai Menjual</span>
        </button>
      </div>
    </>
  )
}

export function OpenSessionModal({
  open,
  onOpenChange,
  register,
  onConfirmOpen,
}: OpenSessionModalProps) {
  if (!register) return null

  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Buka Sesi - ${register.name}`}
      footer={null}
    >
      <OpenSessionForm
        key={register.id}
        register={register}
        onConfirmOpen={onConfirmOpen}
        onClose={() => onOpenChange(false)}
      />
    </ActionModal>
  )
}

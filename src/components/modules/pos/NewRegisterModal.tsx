import * as React from "react"
import { Plus } from "lucide-react"
import { ActionModal, FormSelect } from "@/components/common"
import { Input } from "@/components/ui/input"
import type { PosRegister } from "./types"

interface NewRegisterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddRegister: (newRegister: PosRegister) => void
}

const employeeOptions = [
  { value: "emp-2", label: "apt. Budi Santoso, S.Farm (Apoteker Pendamping)" },
  { value: "emp-3", label: "Dewi Lestari, A.Md.Farm (Kasir Senior)" },
  { value: "emp-4", label: "Ahmad Rizky (Kasir & Staff Gudang)" },
  { value: "emp-1", label: "apt. Nurul Aini, S.Farm (Apoteker Pengelola)" },
]

export function NewRegisterModal({
  open,
  onOpenChange,
  onAddRegister,
}: NewRegisterModalProps) {
  const [name, setName] = React.useState("")
  const [responsibleId, setResponsibleId] = React.useState("emp-3")
  const [defaultCash, setDefaultCash] = React.useState<number>(200000)

  const handleSubmit = () => {
    if (!name.trim()) return

    const selectedEmployee = employeeOptions.find(
      (opt) => opt.value === responsibleId
    )
    const responsibleName = selectedEmployee
      ? selectedEmployee.label.split(" (")[0]
      : "Kasir Bertugas"

    const newRegister: PosRegister = {
      id: `pos-${Date.now()}`,
      name: name.trim(),
      status: "closed",
      responsibleId,
      responsibleName,
      lastClosingDate: "Belum pernah dibuka",
      lastClosingBalance: defaultCash,
      todaySales: 0,
      todayOrdersCount: 0,
      salesHistory: [
        { date: "27 Sep", amount: 0 },
        { date: "28 Sep", amount: 0 },
        { date: "29 Sep", amount: 0 },
        { date: "30 Sep", amount: 0 },
        { date: "01 Okt", amount: 0 },
        { date: "02 Okt", amount: 0 },
        { date: "03 Okt", amount: 0 },
      ],
    }

    onAddRegister(newRegister)
    setName("")
    setDefaultCash(200000)
    onOpenChange(false)
  }

  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      title="Tambah Kasir Baru"
      description="Konfigurasikan register / kasir baru untuk melayani transaksi kasir apotek."
      confirmLabel="Simpan & Tambah Kasir"
      confirmIcon={<Plus className="size-4 mr-1.5" />}
      onConfirm={handleSubmit}
      onCancel={() => onOpenChange(false)}
    >
      <div className="space-y-4 pt-1">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">
            Nama Register / Kasir <span className="text-destructive">*</span>
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Kasir Apotek 2, Kasir Resep, dll."
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">
            Kasir Penanggung Jawab Default
          </label>
          <FormSelect
            value={responsibleId}
            onValueChange={setResponsibleId}
            options={employeeOptions}
            placeholder="Pilih staf kasir..."
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">
            Saldo Kas Awal Standar (Rp)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-muted-foreground">
              Rp
            </span>
            <Input
              type="number"
              value={defaultCash}
              onChange={(e) => setDefaultCash(Number(e.target.value))}
              placeholder="200000"
              className="h-9 text-xs pl-9 font-mono"
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Nominal uang modal awal yang lazim disediakan di laci kasir saat pembukaan sesi.
          </p>
        </div>
      </div>
    </ActionModal>
  )
}

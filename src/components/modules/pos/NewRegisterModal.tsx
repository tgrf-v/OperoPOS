import * as React from "react"
import { Plus } from "lucide-react"
import { ActionModal, FormSelect } from "@/components/common"
import { Input } from "@/components/ui/input"
import type { PosRegister } from "./types"

import { employeesService } from "@/services/employeesService"

interface NewRegisterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddRegister: (newRegister: PosRegister) => void
}

const defaultEmployeeOptions = [
  { value: "Administrator", label: "Administrator (Administrator Sistem)" },
]

export function NewRegisterModal({
  open,
  onOpenChange,
  onAddRegister,
}: NewRegisterModalProps) {
  const [name, setName] = React.useState("")
  const [responsibleId, setResponsibleId] = React.useState("Administrator")
  const [defaultCash, setDefaultCash] = React.useState<number>(200000)
  const [options, setOptions] = React.useState(defaultEmployeeOptions)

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
          if (!mapped.some((m) => m.value === responsibleId)) {
            setResponsibleId(mapped[0].value)
          }
        }
      } catch (err) {
        console.error("Gagal memuat opsi karyawan register:", err)
      }
    }
    load()
  }, [])

  const handleSubmit = () => {
    if (!name.trim()) return

    const selectedEmployee = options.find(
      (opt) => opt.value === responsibleId
    )
    const responsibleName = selectedEmployee
      ? selectedEmployee.label.split(" (")[0]
      : "Administrator"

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
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-foreground">
            Nama Register / Kasir <span className="text-destructive">*</span>
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Kasir Apotek 2, Kasir Resep, dll."
            className="h-9.5 text-xs bg-card"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-foreground">
            Kasir Penanggung Jawab Default
          </label>
          <FormSelect
            value={responsibleId}
            onValueChange={setResponsibleId}
            className="h-9.5"
            options={options}
            placeholder="Pilih staf kasir..."
          />
        </div>

        <div className="flex flex-col gap-2">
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
              className="h-9.5 text-xs pl-9 font-mono bg-card [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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

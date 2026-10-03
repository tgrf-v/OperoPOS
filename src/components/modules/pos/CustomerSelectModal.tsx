import * as React from "react"
import { Users, Check } from "lucide-react"
import { ActionModal } from "@/components/common"
import { Input } from "@/components/ui/input"

interface CustomerSelectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentCustomer: string
  onSelectCustomer: (customerName: string) => void
}

const mockCustomers = [
  { id: "cust-1", name: "Pelanggan Umum", phone: "-", type: "Walk-in" },
  { id: "cust-2", name: "Ibu Siti Aminah", phone: "0812-3456-7890", type: "Member Apotek" },
  { id: "cust-3", name: "Bpk. Bambang Sutrisno", phone: "0813-9876-5432", type: "Pasien Prolanis" },
  { id: "cust-4", name: "dr. Hendra Kusuma, Sp.A", phone: "0811-2233-4455", type: "Klinik Rekanan" },
  { id: "cust-5", name: "Ny. Ratna Dewi", phone: "0856-7788-9900", type: "Member Apotek" },
]

export function CustomerSelectModal({
  open,
  onOpenChange,
  currentCustomer,
  onSelectCustomer,
}: CustomerSelectModalProps) {
  const [search, setSearch] = React.useState("")

  const filtered = mockCustomers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  )

  const handleChoose = (name: string) => {
    onSelectCustomer(name)
    onOpenChange(false)
  }

  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      title="Pilih Pelanggan"
      description="Pilih atau cari kontak pelanggan untuk transaksi resep atau faktur ini."
      footer={null}
    >
      <div className="space-y-3 pt-1">
        <Input
          placeholder="Cari nama pelanggan atau nomor telepon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 text-xs"
        />

        <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
          {filtered.map((cust) => {
            const isSelected = cust.name === currentCustomer
            return (
              <button
                type="button"
                key={cust.id}
                onClick={() => handleChoose(cust.name)}
                className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left transition-colors text-xs ${
                  isSelected
                    ? "border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/20 text-foreground"
                    : "border-border hover:bg-muted text-foreground"
                }`}
              >
                <div>
                  <div className="font-semibold text-foreground flex items-center gap-1.5">
                    <Users className="size-3.5 text-muted-foreground" />
                    <span>{cust.name}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {cust.type} &bull; {cust.phone}
                  </div>
                </div>

                {isSelected && (
                  <Check className="size-4 text-emerald-600 shrink-0" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </ActionModal>
  )
}

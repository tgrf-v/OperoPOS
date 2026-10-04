import * as React from "react"
import { Users, Check } from "lucide-react"
import { ActionModal } from "@/components/common"
import { Input } from "@/components/ui/input"

import { contactsService } from "@/services/contactsService"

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
  const [customers, setCustomers] = React.useState(mockCustomers)
  const [search, setSearch] = React.useState("")

  React.useEffect(() => {
    async function loadCustomers() {
      try {
        const data = await contactsService.getContacts()
        if (data && data.length > 0) {
          const mapped = data
            .filter((c) => c.role === "customer" || c.role === "both")
            .map((c) => ({
              id: c.id,
              name: c.name,
              phone: c.phone || "-",
              type: c.isCompany ? "Perusahaan" : "Pelanggan",
            }))
          if (mapped.length > 0) {
            setCustomers(mapped)
          }
        }
      } catch (err) {
        console.error("Gagal memuat kontak dari Supabase:", err)
      }
    }
    loadCustomers()
  }, [])

  const filtered = customers.filter((c) =>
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
      footer={null}
    >
      <div className="space-y-3 pt-1">
        <Input
          placeholder="Cari nama pelanggan atau nomor telepon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 px-3 text-sm md:text-sm"
        />

        <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1">
          {filtered.map((cust) => {
            const isSelected = cust.name === currentCustomer
            return (
              <button
                type="button"
                key={cust.id}
                onClick={() => handleChoose(cust.name)}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/20 text-foreground shadow-2xs"
                    : "border-border hover:bg-muted text-foreground"
                }`}
              >
                <div>
                  <div className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
                    <Users className="size-4 text-muted-foreground" />
                    <span>{cust.name}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 font-mono">
                    {cust.type} &bull; {cust.phone}
                  </div>
                </div>

                {isSelected && (
                  <Check className="size-5 text-emerald-600 shrink-0" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </ActionModal>
  )
}

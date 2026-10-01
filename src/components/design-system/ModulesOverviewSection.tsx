import {
  Users,
  BarChart3,
  ShoppingCart,
  Receipt,
  Truck,
  Boxes,
  Briefcase,
  Layers,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export function ModulesOverviewSection() {
  const modules = [
    {
      id: "contacts",
      name: "Kontak & Rekanan",
      icon: Users,
      description: "Direktori tunggal pelanggan, pemasok, dan multi-alamat penagihan.",
      status: "Fase 1",
    },
    {
      id: "pos",
      name: "Point of Sale (POS)",
      icon: ShoppingCart,
      description: "Kasir layar sentuh cepat, pembulatan tunai, dan mode offline IndexedDB.",
      status: "Fase 4",
    },
    {
      id: "purchasing",
      name: "Pengadaan (Purchasing)",
      icon: Truck,
      description: "Siklus RFQ, PO resmi, pemicu penerimaan, dan kontrol 3-way matching.",
      status: "Fase 2",
    },
    {
      id: "inventory",
      name: "Stok Persediaan",
      icon: Boxes,
      description: "Perpindahan buku-ganda, opname fisik, scrap, dan pencegahan stok minus.",
      status: "Fase 2",
    },
    {
      id: "invoicing",
      name: "Faktur & Penagihan",
      icon: Receipt,
      description: "Faktur pelanggan, tagihan vendor, pencatatan pembayaran kas/bank.",
      status: "Fase 3",
    },
    {
      id: "employees",
      name: "Karyawan (HR)",
      icon: Briefcase,
      description: "Profil staf, bagan organisasi, privasi data, dan autentikasi PIN kasir.",
      status: "Fase 5",
    },
    {
      id: "dashboard",
      name: "Dashboard & Analitik",
      icon: BarChart3,
      description: "Kartu KPI omzet harian, peringatan stok kritis, dan grafik agregasi.",
      status: "Fase 6",
    },
  ]

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-foreground" />
          <CardTitle>Arsitektur 7 Modul Inti (Sesuai PRD & Roadmap)</CardTitle>
        </div>
        <CardDescription>
          Seluruh modul di bawah ini akan menggunakan token dan komponen dari Design System yang telah terstandarisasi.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {modules.map((m) => {
            const Icon = m.icon
            return (
              <div
                key={m.id}
                className="flex flex-col justify-between rounded-lg border border-border p-3.5 bg-card hover:bg-muted/30 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex size-8 items-center justify-center rounded-md border border-border bg-muted/60 text-foreground">
                      <Icon className="size-4" />
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground border border-border px-1.5 py-0.5 rounded">
                      {m.status}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-foreground">
                    {m.name}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                    {m.description}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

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
import { FeatureCard } from "@/components/common"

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
      description: "Profil staf, bagan organisasi, privasi data, dan otorisasi hak akses peran.",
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
          {modules.map((m) => (
            <FeatureCard
              key={m.id}
              title={m.name}
              description={m.description}
              icon={m.icon}
              tag={m.status}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

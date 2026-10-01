import * as React from "react"
import {
  DollarSign,
  Package,
  AlertTriangle,
  FileText,
  ShoppingCart,
  TrendingUp,
  Plus,
  ArrowRight,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatusBadge, AlertBanner } from "@/components/common"
import { initialInvoices } from "@/data/mockData"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardModuleProps {
  onNavigate: (page: PageId) => void
}

export function DashboardModule({ onNavigate }: DashboardModuleProps) {
  const [timeRange, setTimeRange] = React.useState<"today" | "week" | "month">("today")

  const kpis = [
    {
      title: "Omzet Penjualan Kasir",
      value: timeRange === "today" ? "Rp 14.850.000" : timeRange === "week" ? "Rp 98.420.000" : "Rp 342.150.000",
      subtext: timeRange === "today" ? "+14.2% vs kemarin" : "+8.5% vs periode lalu",
      icon: DollarSign,
      action: () => onNavigate("pos"),
    },
    {
      title: "Nilai Aset Stok Farmasi",
      value: "Rp 182.400.000",
      subtext: "12 SKU aktif di gudang",
      icon: Package,
      action: () => onNavigate("inventory"),
    },
    {
      title: "Hutang Vendor Jatuh Tempo",
      value: "Rp 4.250.000",
      subtext: "2 tagihan jatuh tempo pekan ini",
      icon: FileText,
      action: () => onNavigate("invoicing"),
    },
    {
      title: "Peringatan Stok Kritis",
      value: "3 Produk",
      subtext: "Perlu restock segera ke PBF",
      icon: AlertTriangle,
      critical: true,
      action: () => onNavigate("products"),
    },
  ]

  const topProducts = [
    { name: "Paracetamol 500mg Tablet", sold: 184, revenue: 1196000, category: "Obat Bebas", share: 88 },
    { name: "Amoxicillin 500mg Kapsul", sold: 92, revenue: 1656000, category: "Obat Keras", share: 64 },
    { name: "Antasida Doen Tablet", sold: 85, revenue: 425000, category: "Obat Bebas", share: 55 },
    { name: "Sanmol Sirup Anak 60ml", sold: 48, revenue: 1176000, category: "Sirup", share: 42 },
    { name: "Betadine Antiseptik 30ml", sold: 34, revenue: 1088000, category: "Obat Bebas Terbatas", share: 30 },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Top Banner & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Ringkasan Operasional Apotek
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Visibilitas transaksi kasir, inventaris gudang, dan keuangan terkini secara terintegrasi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-border p-1 bg-muted/30">
            <button
              onClick={() => setTimeRange("today")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                timeRange === "today"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Hari Ini
            </button>
            <button
              onClick={() => setTimeRange("week")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                timeRange === "week"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              7 Hari
            </button>
            <button
              onClick={() => setTimeRange("month")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                timeRange === "month"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Bulan Ini
            </button>
          </div>

          <Button
            size="sm"
            onClick={() => onNavigate("pos")}
            className="h-8 text-xs bg-foreground text-background font-medium hover:bg-foreground/90"
          >
            <ShoppingCart className="size-3.5 mr-1.5" />
            Buka Kasir
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <Card
              key={index}
              onClick={kpi.action}
              className="cursor-pointer border-border hover:border-foreground/40 transition-all hover:shadow-xs group"
            >
              <CardContent className="p-4 flex flex-col justify-between h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    {kpi.title}
                  </span>
                  <div
                    className={`flex size-8 items-center justify-center rounded-md border border-border ${
                      kpi.critical
                        ? "bg-red-600/10 text-red-600 border-red-600/20"
                        : "bg-muted/60 text-foreground"
                    }`}
                  >
                    <Icon className="size-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-xl font-bold font-mono tracking-tight text-foreground">
                    {kpi.value}
                  </div>
                  <div className="flex items-center justify-between mt-1 text-[11px] text-muted-foreground">
                    <span>{kpi.subtext}</span>
                    <ArrowRight className="size-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* 3-Way Matching & Critical Alerts */}
      <AlertBanner
        variant="warning"
        icon={ShieldCheck}
        title="Verifikasi Pengadaan & Stok Gudang Aktif"
        description="Sistem 3-Way Matching secara otomatis memblokir pembuatan tagihan vendor jika kuantitas barang belum diverifikasi masuk oleh tim gudang. 2 penerimaan barang sedang menunggu validasi hari ini."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("purchasing")}
            className="h-7 text-xs bg-background shrink-0"
          >
            Lihat PO Terkait
          </Button>
        }
      />

      {/* Main Content Split: Top Products & Recent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Top Products */}
        <Card className="lg:col-span-2 border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">5 Obat Terlaris Periode Ini</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Berdasarkan volume penjualan kasir dan kontribusi omzet tertinggi.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("products")}
                className="text-xs h-7 text-muted-foreground hover:text-foreground"
              >
                Lihat Semua
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {topProducts.map((prod, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-muted-foreground font-semibold w-4">#{idx + 1}</span>
                    <span className="font-medium text-foreground">{prod.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded border border-border text-muted-foreground">
                      {prod.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-muted-foreground">{prod.sold} strip</span>
                    <span className="font-semibold text-foreground">
                      Rp {prod.revenue.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
                {/* Visual Progress Bar */}
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                    style={{ width: `${prod.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Right Column (1 Col): Quick Status & Recent Invoices */}
        <div className="flex flex-col gap-6">
          <Card className="border-border">
            <CardHeader className="p-4 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Aksi Cepat Operasional</CardTitle>
            </CardHeader>
            <CardContent className="p-3 grid grid-cols-2 gap-2 text-xs">
              <Button
                variant="outline"
                onClick={() => onNavigate("pos")}
                className="h-16 flex flex-col items-center justify-center gap-1.5 border-border hover:bg-muted/40"
              >
                <ShoppingCart className="size-4 text-emerald-600" />
                <span className="text-[11px] font-medium">Buka Kasir</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => onNavigate("purchasing")}
                className="h-16 flex flex-col items-center justify-center gap-1.5 border-border hover:bg-muted/40"
              >
                <Plus className="size-4 text-foreground" />
                <span className="text-[11px] font-medium">Draf PO Baru</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => onNavigate("products")}
                className="h-16 flex flex-col items-center justify-center gap-1.5 border-border hover:bg-muted/40"
              >
                <Package className="size-4 text-foreground" />
                <span className="text-[11px] font-medium">Katalog Obat</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => onNavigate("inventory")}
                className="h-16 flex flex-col items-center justify-center gap-1.5 border-border hover:bg-muted/40"
              >
                <TrendingUp className="size-4 text-foreground" />
                <span className="text-[11px] font-medium">Stock Opname</span>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border flex-1">
            <CardHeader className="p-4 border-b border-border/60">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Faktur Terbaru</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate("invoicing")}
                  className="text-xs h-7 text-muted-foreground hover:text-foreground"
                >
                  Detail
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-3 space-y-2">
              {initialInvoices.slice(0, 3).map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-2 rounded-md border border-border/60 text-xs bg-muted/20"
                >
                  <div>
                    <div className="font-mono font-semibold text-foreground text-[11px]">
                      {inv.invoiceNumber}
                    </div>
                    <div className="text-muted-foreground text-[11px] truncate max-w-[140px]">
                      {inv.partnerName}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-semibold text-foreground text-[11px]">
                      Rp {inv.totalAmount.toLocaleString("id-ID")}
                    </div>
                    <StatusBadge
                      variant={
                        inv.status === "paid"
                          ? "success"
                          : inv.status === "partial"
                          ? "warning"
                          : "neutral"
                      }
                      className="text-[10px] px-1.5 py-0"
                    >
                      {inv.status === "paid" ? "Lunas" : inv.status === "partial" ? "Parsial" : "Posted"}
                    </StatusBadge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

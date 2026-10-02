import * as React from "react"
import {
  Boxes,
  Truck,
  AlertTriangle,
  RotateCw,
  Plus,
  ArrowRight,
  PackageCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatusBadge } from "@/components/common"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardInventoryReportProps {
  onNavigate: (page: PageId) => void
}

export function DashboardInventoryReport({ onNavigate }: DashboardInventoryReportProps) {
  const [period, setPeriod] = React.useState<"month" | "quarter" | "year">("month")

  const pbfAllocations = [
    { name: "PT Kimia Farma Trading & Distribution", total: 48500000, percent: 38 },
    { name: "PT Enseval Putera Megatrading", total: 39200000, percent: 31 },
    { name: "PT Anugrah Argon Medica (AAM)", total: 24800000, percent: 20 },
    { name: "PT Mensa Bina Sukses", total: 14300000, percent: 11 },
  ]

  const reorderRecommendations = [
    {
      sku: "MED-00103",
      name: "Antasida Doen Suspensi 60ml",
      currentStock: 3,
      minStock: 15,
      suggestedOrder: 25,
      unitPrice: 7000,
      uom: "Botol",
      priority: "high",
    },
    {
      sku: "MED-00104",
      name: "Amoxicillin 500mg Kapsul",
      currentStock: 8,
      minStock: 20,
      suggestedOrder: 50,
      unitPrice: 18000,
      uom: "Strip",
      priority: "high",
    },
    {
      sku: "MED-00109",
      name: "Ibuprofen 400mg Tablet",
      currentStock: 5,
      minStock: 15,
      suggestedOrder: 30,
      unitPrice: 9500,
      uom: "Strip",
      priority: "medium",
    },
  ]

  const stockVelocity = [
    { label: "Fast-Moving (Habis < 7 Hari)", count: 6, share: 50, color: "bg-emerald-600" },
    { label: "Normal-Moving (8 - 30 Hari)", count: 4, share: 33, color: "bg-slate-700 dark:bg-slate-300" },
    { label: "Slow-Moving / Dead Stock (> 60 Hari)", count: 2, share: 17, color: "bg-amber-500" },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Analisis Pengadaan & Manajemen Stok
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Monitoring efisiensi pembelian PBF, rasio perputaran gudang, dan otomatisasi peringatan restock.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-border p-1 bg-muted/30">
            <button
              onClick={() => setPeriod("month")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                period === "month"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Bulan Ini
            </button>
            <button
              onClick={() => setPeriod("quarter")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                period === "quarter"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Kuartal Ini
            </button>
            <button
              onClick={() => setPeriod("year")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                period === "year"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Tahun Berjalan
            </button>
          </div>

          <Button
            size="sm"
            onClick={() => onNavigate("purchasing")}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
          >
            <Plus className="size-3.5 mr-1.5" />
            Buat Draf Pesanan (PO)
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Total Belanja PBF</span>
              <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                <Truck className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              Rp 126.800.000
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Dari 8 pesanan pembelian resmi
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Perputaran Stok (Turnover)</span>
              <div className="size-7 rounded-md bg-emerald-600/10 flex items-center justify-center text-emerald-600">
                <RotateCw className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              4.8x <span className="text-xs font-normal text-muted-foreground">/ tahun</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Siklus persediaan rata-rata 25 hari
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Produk Kritis (Buffer)</span>
              <div className="size-7 rounded-md bg-red-600/10 flex items-center justify-center text-red-600">
                <AlertTriangle className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              3 SKU Obat
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Di bawah batas stok minimum
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Dead-Stock / Slow-Moving</span>
              <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                <Boxes className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              Rp 3.450.000
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              2 SKU tidak bergerak &gt; 60 hari
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown: PBF Allocation & Velocity Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PBF Allocation */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center gap-2">
              <PackageCheck className="size-4 text-muted-foreground" />
              <div>
                <CardTitle className="text-sm font-semibold">Alokasi Belanja ke Distributor PBF</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Distribusi nilai pesanan PO ke distributor farmasi resmi.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {pbfAllocations.map((pbf, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground truncate max-w-[220px]">
                    {pbf.name}
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-muted-foreground">{pbf.percent}%</span>
                    <span className="font-semibold text-foreground">
                      Rp {pbf.total.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${pbf.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Stock Velocity Analysis */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Kecepatan Perputaran Stok Gudang</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Klasifikasi item berdasarkan tingkat perputaran penjualan kasir.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {stockVelocity.map((sv, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{sv.label}</span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-muted-foreground">{sv.count} SKU</span>
                    <span className="font-semibold text-foreground">{sv.share}%</span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${sv.color}`}
                    style={{ width: `${sv.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Reorder Point Recommendations Table */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Rekomendasi Pemesanan Ulang (Reorder Point)</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Daftar obat yang stok fisiknya berada di bawah batas aman dan perlu dibuatkan PO ke distributor.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("purchasing")}
            className="text-xs h-7"
          >
            Buka Modul Pembelian
            <ArrowRight className="size-3 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 border-b border-border/60 text-muted-foreground font-medium text-left">
              <tr>
                <th className="p-3">SKU</th>
                <th className="p-3">Nama Produk Obat</th>
                <th className="p-3 text-right">Stok Fisik</th>
                <th className="p-3 text-right">Batas Minimum</th>
                <th className="p-3 text-right">Saran Order</th>
                <th className="p-3 text-right">Estimasi Biaya</th>
                <th className="p-3 text-center">Prioritas</th>
                <th className="p-3 text-center">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {reorderRecommendations.map((rec) => (
                <tr key={rec.sku} className="hover:bg-muted/20">
                  <td className="p-3 font-mono font-medium text-foreground">{rec.sku}</td>
                  <td className="p-3 font-medium text-foreground">{rec.name}</td>
                  <td className="p-3 text-right font-mono font-bold text-red-600">
                    {rec.currentStock} {rec.uom}
                  </td>
                  <td className="p-3 text-right font-mono text-muted-foreground">
                    {rec.minStock} {rec.uom}
                  </td>
                  <td className="p-3 text-right font-mono font-semibold text-foreground">
                    {rec.suggestedOrder} {rec.uom}
                  </td>
                  <td className="p-3 text-right font-mono font-medium text-foreground">
                    Rp {(rec.suggestedOrder * rec.unitPrice).toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-center">
                    <StatusBadge
                      variant={rec.priority === "high" ? "danger" : "warning"}
                      className="text-[10px]"
                    >
                      {rec.priority === "high" ? "Mendesak" : "Waspada"}
                    </StatusBadge>
                  </td>
                  <td className="p-3 text-center">
                    <Button
                      size="sm"
                      onClick={() => onNavigate("purchasing")}
                      className="h-6 text-[10px] px-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      Pesan PO
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

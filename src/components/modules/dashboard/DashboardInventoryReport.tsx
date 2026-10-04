import * as React from "react"
import {
  Boxes,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  Plus,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common"
import type { Product } from "@/data/mockData"
import { productsService } from "@/services/productsService"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardInventoryReportProps {
  timeRange: "today" | "week" | "month"
  onNavigate: (page: PageId) => void
}

export function DashboardInventoryReport({ timeRange, onNavigate }: DashboardInventoryReportProps) {
  const [products, setProducts] = React.useState<Product[]>([])

  React.useEffect(() => {
    async function fetchProducts() {
      const data = await productsService.getProducts()
      if (data && data.length > 0) setProducts(data)
    }
    fetchProducts()
  }, [])

  const criticalProducts = products.filter(
    (p) => p.status === "low_stock" || p.status === "out_of_stock"
  )
  const metrics = [
    {
      title: "Total Stok di Tangan (On Hand)",
      value:
        timeRange === "today"
          ? "1.480 Unit"
          : timeRange === "week"
          ? "1.520 Unit"
          : "1.650 Unit",
      subtext: "Tersebar di rak apotek & gudang",
      icon: Boxes,
    },
    {
      title: "Stok Direservasi (Reserved)",
      value: "120 Unit",
      subtext: "Dialokasikan untuk resep & pesanan",
      icon: RotateCcw,
    },
    {
      title: "Nilai Aset Persediaan Fisik",
      value: "Rp 182.400.000",
      subtext: "12 SKU aktif tercatat di rak",
      icon: Boxes,
    },
    {
      title: "Item Butuh Restock Segera",
      value: "3 SKU",
      subtext: "Di bawah batas stok minimum",
      icon: AlertTriangle,
    },
  ]

  const movementAnalysis = [
    {
      type: "Fast-Moving (Perputaran Cepat)",
      desc: "Laku habis dalam < 14 hari kerja",
      skuCount: 6,
      percentage: 50,
      badge: "Laris Tinggi",
      color: "bg-emerald-600",
      examples: "Paracetamol, Amoxicillin, Antasida, Sanmol",
    },
    {
      type: "Slow-Moving (Perputaran Sedang)",
      desc: "Laku dalam 15 - 60 hari kerja",
      skuCount: 4,
      percentage: 33,
      badge: "Normal",
      color: "bg-slate-700 dark:bg-slate-300",
      examples: "Betadine 30ml, Cefixime 100mg, Ambroxol",
    },
    {
      type: "Dead-Stock / Non-Moving",
      desc: "Tidak ada transaksi > 90 hari (risiko ED)",
      skuCount: 2,
      percentage: 17,
      badge: "Perlu Evaluasi",
      color: "bg-amber-600",
      examples: "Salep Khusus Kulit, Vitamin Impor",
    },
  ]

  const incomingShipments = [
    {
      poNo: "PO/2026/10/0045",
      vendor: "PT Kimia Farma Trading & Distribution",
      expectedDate: "03 Okt 2026",
      itemsSummary: "Paracetamol 500mg (100 strip), Amoxicillin (50 strip)",
      status: "Menunggu Truk",
    },
    {
      poNo: "PO/2026/10/0042",
      vendor: "PT Kalbe Farma Tbk",
      expectedDate: "05 Okt 2026",
      itemsSummary: "Sanmol Sirup 60ml (40 botol), Promag Tablet (80 strip)",
      status: "Dalam Perjalanan",
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => {
          const Icon = m.icon
          return (
            <Card key={idx} className="border-border bg-card">
              <CardContent className="p-3.5 flex flex-col justify-between h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{m.title}</span>
                  <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                    <Icon className="size-4" />
                  </div>
                </div>
                <div className="mt-2.5">
                  <div className="text-lg font-bold font-mono tracking-tight text-foreground">
                    {m.value}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1 truncate">
                    {m.subtext}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Movement Analysis & Reorder Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Drug Movement Classification */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Klasifikasi Kecepatan Perputaran Obat (ABC Analysis)</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {movementAnalysis.map((item, idx) => (
              <div key={idx} className="space-y-1.5 p-3 rounded-md border border-border/60 bg-muted/10">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-foreground">{item.type}</span>
                    <span className="text-[11px] text-muted-foreground block">{item.desc}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-semibold text-foreground">{item.skuCount} SKU</span>
                    <span className="text-[11px] text-muted-foreground block">{item.percentage}% portofolio</span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden my-1">
                  <div
                    className={`h-full ${item.color} rounded-full`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  Contoh produk: <span className="text-foreground">{item.examples}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Incoming Shipments from PBF */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Pengiriman Masuk PBF Terjadwal</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("inventory")}
                className="text-xs h-7 text-muted-foreground hover:text-foreground"
              >
                Penerimaan
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3">
            {incomingShipments.map((ship, idx) => (
              <div key={idx} className="p-3 rounded-md border border-border/60 bg-muted/20 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-foreground">{ship.poNo}</span>
                  <StatusBadge variant="neutral" className="text-[10px]">
                    {ship.status}
                  </StatusBadge>
                </div>
                <div className="text-xs text-foreground font-medium">{ship.vendor}</div>
                <div className="text-[11px] text-muted-foreground line-clamp-1">
                  Item: {ship.itemsSummary}
                </div>
                <div className="text-[10px] text-muted-foreground font-mono pt-1 border-t border-border/40">
                  Estimasi Tiba: {ship.expectedDate}
                </div>
              </div>
            ))}

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate("purchasing")}
              className="w-full text-xs h-8"
            >
              Lihat Seluruh Siklus PO & Penerimaan
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Critical Reorder Point Table */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-semibold">Rekomendasi Pemesanan Ulang (Reorder Point)</CardTitle>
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
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
              <tr>
                <th className="p-3 text-left">SKU</th>
                <th className="p-3 text-left">Nama Obat / Produk Farmasi</th>
                <th className="p-3 text-left">Kategori</th>
                <th className="p-3 text-right">Stok Fisik</th>
                <th className="p-3 text-right">Batas Min</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Aksi Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {criticalProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-xs text-muted-foreground">
                    Semua stok obat dalam kondisi aman di atas batas minimum.
                  </td>
                </tr>
              ) : (
                criticalProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                    <td className="p-3 font-mono text-muted-foreground">{p.sku}</td>
                    <td className="p-3 font-medium text-foreground">{p.name}</td>
                    <td className="p-3 text-muted-foreground">{p.category}</td>
                    <td className="p-3 text-right font-mono font-bold text-red-600">
                      {p.stock} {p.uom}
                    </td>
                    <td className="p-3 text-right font-mono text-muted-foreground">
                      {p.minStock} {p.uom}
                    </td>
                    <td className="p-3 text-center">
                      <StatusBadge
                        variant={p.status === "low_stock" ? "warning" : "danger"}
                        className="text-[10px]"
                      >
                        {p.status === "low_stock" ? "Stok Kritis" : "Habis"}
                      </StatusBadge>
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onNavigate("purchasing")}
                        className="h-6 text-[11px] text-foreground hover:bg-muted"
                      >
                        Order PBF
                        <ArrowRight className="size-3 ml-1" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

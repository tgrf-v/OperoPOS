import * as React from "react"
import {
  Truck,
  FileCheck2,
  Clock,
  CheckCircle2,
  DollarSign,
  ArrowRight,
  Plus,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common"
import type { Product, PurchaseOrder } from "@/data/mockData"
import { productsService } from "@/services/productsService"
import { purchasesService } from "@/services/purchasesService"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardPurchaseReportProps {
  timeRange: "today" | "week" | "month"
  onNavigate: (page: PageId) => void
}

export function DashboardPurchaseReport({ timeRange, onNavigate }: DashboardPurchaseReportProps) {
  const [products, setProducts] = React.useState<Product[]>([])
  const [orders, setOrders] = React.useState<PurchaseOrder[]>([])

  React.useEffect(() => {
    async function fetchData() {
      const [prods, pos] = await Promise.all([
        productsService.getProducts(),
        purchasesService.getPurchaseOrders(),
      ])
      if (prods && prods.length > 0) setProducts(prods)
      if (pos && pos.length > 0) setOrders(pos)
    }
    fetchData()
  }, [])

  const criticalProducts = products.filter(
    (p) => p.status === "low_stock" || p.status === "out_of_stock"
  )
  const metrics = [
    {
      title: "Total Pengeluaran Pengadaan (PO)",
      value:
        timeRange === "today"
          ? "Rp 12.400.000"
          : timeRange === "week"
          ? "Rp 48.600.000"
          : "Rp 142.800.000",
      subtext: timeRange === "today" ? "2 PO terbit hari ini" : "+6.4% efisiensi belanja obat",
      icon: DollarSign,
    },
    {
      title: "Rata-rata Nilai Pesanan PO",
      value: "Rp 6.200.000",
      subtext: "Standar batch order distributor",
      icon: FileCheck2,
    },
    {
      title: "PO Menunggu Pengiriman",
      value: "3 Pesanan",
      subtext: "Dijadwalkan tiba pekan ini",
      icon: Clock,
    },
    {
      title: "Hari Pemesanan (Days to Order)",
      value: "2,4 Hari",
      subtext: "Standar approval hingga terbit PO",
      icon: CheckCircle2,
    },
  ]

  const purchaseSpendTrends = [
    { period: "Mei 2026", amount: 128400000, orders: 18, share: 75 },
    { period: "Juni 2026", amount: 135200000, orders: 21, share: 82 },
    { period: "Juli 2026", amount: 142800000, orders: 24, share: 88 },
    { period: "Agustus 2026", amount: 139500000, orders: 22, share: 85 },
    { period: "September 2026", amount: 146100000, orders: 25, share: 92 },
    { period: "Oktober 2026 (Berjalan)", amount: 48600000, orders: 8, share: 45 },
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

      {/* Monthly Purchase Spend & Pending Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Spend */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Pembelian berdasarkan Bulan</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3.5">
            {purchaseSpendTrends.map((pst, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{pst.period}</span>
                  <div className="text-right font-mono">
                    <span className="font-semibold text-foreground">
                      Rp {pst.amount.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[11px] text-muted-foreground ml-2">({pst.orders} PO)</span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${pst.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* PO Status & Actions */}
        <Card className="border-border flex flex-col justify-between">
          <div>
            <CardHeader className="p-4 sm:p-5 border-b border-border/60">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Top Pesanan Pembelian</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => onNavigate("purchasing")}
                  className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
                >
                  <Plus className="size-3.5 mr-1.5" />
                  Buat PO Baru
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-3 space-y-2">
              {orders.length === 0 ? (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  Belum ada pesanan pembelian (PO).
                </div>
              ) : (
                orders.slice(0, 4).map((po) => (
                  <div
                    key={po.id}
                    className="flex items-center justify-between p-2.5 rounded-md border border-border/60 text-xs bg-muted/20"
                  >
                    <div>
                      <div className="font-mono font-semibold text-foreground text-[11px]">
                        {po.orderNumber}
                      </div>
                      <div className="text-muted-foreground text-[11px] truncate max-w-[180px]">
                        {po.vendorName}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-semibold text-foreground text-[11px]">
                        Rp {po.totalAmount.toLocaleString("id-ID")}
                      </div>
                      <StatusBadge
                        variant={
                          po.status === "done"
                            ? "success"
                            : po.status === "po_confirmed"
                            ? "neutral"
                            : "warning"
                        }
                        className="text-[10px] px-1.5 py-0"
                      >
                        {po.status === "done" ? "Selesai" : po.status === "po_confirmed" ? "Dikonfirmasi" : "Draf"}
                      </StatusBadge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </div>
          <div className="p-4 border-t border-border/60">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate("purchasing")}
              className="w-full text-xs h-8"
            >
              Lihat Seluruh Siklus PO & Validasi 3-Way
            </Button>
          </div>
        </Card>
      </div>

      {/* Critical Reorder Recommendations */}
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
              <Truck className="size-3.5 mr-1.5" />
              Proses Pemesanan PO
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
              <tr>
                <th className="p-3 text-left">Kode SKU</th>
                <th className="p-3 text-left">Nama Produk Obat</th>
                <th className="p-3 text-left">Kategori</th>
                <th className="p-3 text-right">Stok Fisik</th>
                <th className="p-3 text-right">Batas Minimum</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Tindakan</th>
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
                        variant="ghost"
                        size="sm"
                        onClick={() => onNavigate("purchasing")}
                        className="h-6 text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        Buat PO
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

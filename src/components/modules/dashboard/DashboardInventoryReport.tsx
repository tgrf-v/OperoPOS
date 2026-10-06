import * as React from "react"
import {
  Boxes,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  Plus,
  Inbox,
  Truck,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common"
import type { Product, PurchaseOrder } from "@/data/mockData"
import { productsService } from "@/services/productsService"
import { purchasesService } from "@/services/purchasesService"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardInventoryReportProps {
  timeRange: "today" | "week" | "month"
  onNavigate: (page: PageId) => void
}

export function DashboardInventoryReport({ timeRange: _timeRange, onNavigate }: DashboardInventoryReportProps) {
  const [products, setProducts] = React.useState<Product[]>([])
  const [orders, setOrders] = React.useState<PurchaseOrder[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    async function fetchData() {
      setIsLoading(true)
      try {
        const [prodData, poData] = await Promise.all([
          productsService.getProducts(),
          purchasesService.getPurchaseOrders(),
        ])
        if (prodData) setProducts(prodData)
        if (poData) setOrders(poData)
      } catch (err) {
        console.warn("Gagal memuat persediaan dashboard:", err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)

  // Metrik Persediaan Riil
  const totalStockUnits = React.useMemo(() => {
    return products.reduce((acc, p) => acc + (p.stock || 0), 0)
  }, [products])

  const totalAssetValue = React.useMemo(() => {
    return products.reduce(
      (acc, p) => acc + (p.stock || 0) * (p.buyPrice || 0),
      0
    )
  }, [products])

  const criticalProducts = React.useMemo(() => {
    return products.filter(
      (p) => p.status === "low_stock" || p.status === "out_of_stock"
    )
  }, [products])

  const metrics = [
    {
      title: "Total Stok di Tangan (On Hand)",
      value: `${totalStockUnits.toLocaleString("id-ID")} Unit`,
      subtext: `${products.length} SKU terdaftar di apotek`,
      icon: Boxes,
    },
    {
      title: "Stok Direservasi (Pesanan/Resep)",
      value: "0 Unit",
      subtext: "Dialokasikan untuk resep aktif",
      icon: RotateCcw,
    },
    {
      title: "Nilai Aset Persediaan Fisik",
      value: formatRupiah(totalAssetValue),
      subtext: "Total nilai modal beli stok",
      icon: Boxes,
    },
    {
      title: "Item Butuh Restock Segera",
      value: `${criticalProducts.length} SKU`,
      subtext: "Stok menipis atau kosong",
      icon: AlertTriangle,
    },
  ]

  // Klasifikasi Perputaran Stok Riil dari Master Produk
  const movementAnalysis = React.useMemo(() => {
    if (products.length === 0) return []

    const fast = products.filter((p) => p.stock >= 50)
    const slow = products.filter((p) => p.stock >= 10 && p.stock < 50)
    const dead = products.filter((p) => p.stock < 10)

    const total = products.length

    return [
      {
        type: "Fast-Moving (Stok Melimpah)",
        desc: "Ketersediaan stok prima (>= 50 unit)",
        skuCount: fast.length,
        percentage: Math.round((fast.length / total) * 100),
        badge: "Stok Aman",
        color: "bg-emerald-600",
        examples: fast.slice(0, 3).map((p) => p.name).join(", ") || "-",
      },
      {
        type: "Moderate-Moving (Stok Sedang)",
        desc: "Ketersediaan normal (10 - 49 unit)",
        skuCount: slow.length,
        percentage: Math.round((slow.length / total) * 100),
        badge: "Normal",
        color: "bg-slate-700 dark:bg-slate-300",
        examples: slow.slice(0, 3).map((p) => p.name).join(", ") || "-",
      },
      {
        type: "Low-Stock / Reorder Alert",
        desc: "Kritis (< 10 unit) butuh segera PO",
        skuCount: dead.length,
        percentage: Math.round((dead.length / total) * 100),
        badge: "Perlu PO",
        color: "bg-amber-600",
        examples: dead.slice(0, 3).map((p) => p.name).join(", ") || "-",
      },
    ]
  }, [products])

  // Pengiriman Masuk Riil dari PO yang Belum Tiba Lengkap
  const incomingShipments = React.useMemo(() => {
    return orders
      .filter((o) => o.receiptStatus === "pending" || o.receiptStatus === "partial")
      .slice(0, 5)
  }, [orders])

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
            <CardTitle className="text-sm font-semibold">
              Distribusi Ketersediaan Stok Fisik (SKU Portfolio)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {movementAnalysis.length > 0 ? (
              movementAnalysis.map((item, idx) => (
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
                    Sampel produk: <span className="text-foreground">{item.examples}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-muted-foreground">
                <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                Belum ada data katalog obat yang terdaftar di sistem.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Incoming Shipments from PBF */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Pengiriman Masuk dari PBF</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("inventory")}
                className="text-xs text-muted-foreground hover:text-foreground h-8 cursor-pointer"
              >
                Penerimaan Barang
                <ArrowRight className="size-3.5 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            {incomingShipments.length > 0 ? (
              incomingShipments.map((po, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-md border border-border/60 text-xs bg-muted/20"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-mono font-semibold text-foreground text-[11px]">
                      {po.orderNumber}
                    </div>
                    <div className="text-muted-foreground text-[11px] truncate">
                      {po.vendorName}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusBadge variant={po.receiptStatus === "partial" ? "warning" : "neutral"}>
                      {po.receiptStatus === "partial" ? "Sebagian Tiba" : "Menunggu Truk"}
                    </StatusBadge>
                    <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                      Estimasi: {po.expectedArrival || "-"}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-muted-foreground">
                <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                Tidak ada pesanan barang yang sedang dalam perjalanan pengiriman.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

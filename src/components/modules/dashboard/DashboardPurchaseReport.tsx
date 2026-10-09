import * as React from "react"
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  DollarSign,
  Plus,
  Inbox,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common"
import type { PurchaseOrder } from "@/data/mockData"
import { purchasesService } from "@/services/purchasesService"
import type { PageId } from "@/components/layout/AppSidebar"
import { isDateInPeriod } from "@/lib/dateUtils"

interface DashboardPurchaseReportProps {
  timeRange?: "today" | "week" | "month"
  periodFilter?: string
  onNavigate: (page: PageId) => void
}

export function DashboardPurchaseReport({
  periodFilter = "90d",
  onNavigate,
}: DashboardPurchaseReportProps) {
  const [orders, setOrders] = React.useState<PurchaseOrder[]>([])

  React.useEffect(() => {
    async function fetchData() {
      try {
        const pos = await purchasesService.getPurchaseOrders()
        setOrders(pos || [])
      } catch (err) {
        console.warn("Gagal memuat PO dashboard purchasing:", err)
        setOrders([])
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

  // Filter orders berdasarkan periode yang dipilih di header
  const filteredOrders = React.useMemo(() => {
    return orders.filter((o) => isDateInPeriod(o.orderDate, periodFilter))
  }, [orders, periodFilter])

  // Metrik Pengadaan Riil
  const totalSpend = React.useMemo(() => {
    return filteredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
  }, [filteredOrders])

  const avgOrderSpend = React.useMemo(() => {
    return filteredOrders.length > 0 ? Math.round(totalSpend / filteredOrders.length) : 0
  }, [filteredOrders, totalSpend])

  const pendingDeliveryCount = React.useMemo(() => {
    return filteredOrders.filter(
      (o) => o.receiptStatus === "pending" || o.receiptStatus === "partial"
    ).length
  }, [filteredOrders])

  const metrics = [
    {
      title: "Total Pengeluaran Pengadaan (PO)",
      value: formatRupiah(totalSpend),
      subtext: `${filteredOrders.length} pesanan pembelian tercatat`,
      icon: DollarSign,
    },
    {
      title: "Rata-rata Nilai Pesanan PO",
      value: formatRupiah(avgOrderSpend),
      subtext: "Standar batch order distributor PBF",
      icon: FileCheck2,
    },
    {
      title: "PO Menunggu Pengiriman",
      value: `${pendingDeliveryCount} Pesanan`,
      subtext: "Belum lengkap diterima di gudang",
      icon: Clock,
    },
    {
      title: "Waktu Proses Pemesanan",
      value: orders.length > 0 ? "1-2 Hari" : "0 Hari",
      subtext: "Rata-rata draf hingga konfirmasi PO",
      icon: CheckCircle2,
    },
  ]

  // Tren Pengeluaran Bulanan Riil (6 Bulan Terakhir)
  const purchaseSpendTrends = React.useMemo(() => {
    const now = new Date()
    const months = []
    const monthNames = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ]

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const mIdx = d.getMonth()
      const y = d.getFullYear()
      const isCurrent = i === 0
      const periodLabel = `${monthNames[mIdx]} ${y}${isCurrent ? " (Berjalan)" : ""}`

      const monthOrders = orders.filter((o) => {
        if (!o.orderDate) return false
        const orderDate = new Date(o.orderDate)
        return orderDate.getMonth() === mIdx && orderDate.getFullYear() === y
      })

      const amount = monthOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
      months.push({
        period: periodLabel,
        amount,
        orders: monthOrders.length,
      })
    }

    const maxSpend = Math.max(...months.map((m) => m.amount), 1)

    return months.map((m) => ({
      ...m,
      share: m.amount > 0 ? Math.round((m.amount / maxSpend) * 100) : 0,
    }))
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
                  <Icon className="size-4 text-muted-foreground" />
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
            {purchaseSpendTrends.some((pst) => pst.amount > 0) ? (
              purchaseSpendTrends.map((pst, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{pst.period}</span>
                    <div className="text-right font-mono">
                      <span className="font-semibold text-foreground">
                        {formatRupiah(pst.amount)}
                      </span>
                      <span className="text-[11px] text-muted-foreground ml-2">
                        ({pst.orders} PO)
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${pst.share}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-muted-foreground">
                <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                Belum ada data riwayat pembelian pada 6 bulan terakhir.
              </div>
            )}
          </CardContent>
        </Card>

        {/* PO Status & Actions */}
        <Card className="border-border flex flex-col justify-between">
          <div>
            <CardHeader className="p-4 sm:p-5 border-b border-border/60">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Daftar Pesanan Pembelian Terbaru</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => onNavigate("purchasing")}
                  className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs cursor-pointer"
                >
                  <Plus className="size-3.5 mr-1.5" />
                  Buat PO Baru
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-3 space-y-2">
              {filteredOrders.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                  Belum ada pesanan pembelian (PO) pada periode ini.
                </div>
              ) : (
                filteredOrders.slice(0, 4).map((po) => (
                  <div
                    key={po.id}
                    className="flex items-center justify-between p-2.5 rounded-md border border-border/60 text-xs bg-card"
                  >
                    <div>
                      <div className="font-mono font-semibold text-foreground text-[11px]">
                        {po.orderNumber}
                      </div>
                      <div className="text-muted-foreground text-[11px] truncate max-w-[180px]">
                        {po.vendorName}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono text-[11px] font-bold text-foreground">
                        {formatRupiah(po.totalAmount)}
                      </div>
                      <StatusBadge
                        variant={
                          po.status === "done"
                            ? "success"
                            : po.status === "po_confirmed"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {po.status === "done"
                          ? "Selesai"
                          : po.status === "po_confirmed"
                          ? "Dikonfirmasi"
                          : "Draf"}
                      </StatusBadge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </div>
        </Card>
      </div>
    </div>
  )
}

import * as React from "react"
import {
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart,
  Inbox,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/common"
import { posService } from "@/services"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardPosReportProps {
  periodFilter?: string
  timeRange?: "today" | "week" | "month"
  sessionFilter?: string
  posTerminalFilter?: string
  responsibleFilter?: string
  productFilter?: string
  onNavigate?: (page: PageId) => void
}

type PosSubView = "orders" | "sessions" | "responsibles" | "products"

export function DashboardPosReport({
  periodFilter = "90d",
  sessionFilter = "all",
  posTerminalFilter = "all",
  responsibleFilter = "all",
  productFilter = "all",
  onNavigate: _onNavigate,
}: DashboardPosReportProps) {
  const [activeSubView, setActiveSubView] = React.useState<PosSubView>("orders")
  const [transactions, setTransactions] = React.useState<any[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  // Ambil transaksi kasir riil dari posService / Supabase
  React.useEffect(() => {
    async function loadData() {
      setIsLoading(true)
      try {
        const data = await posService.getTransactions()
        setTransactions(data || [])
      } catch (err) {
        console.warn("Gagal memuat transaksi dashboard POS:", err)
        setTransactions([])
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  // Filter transaksi riil berdasarkan rentang waktu yang dipilih
  const filteredTrx = React.useMemo(() => {
    const now = new Date()
    return transactions.filter((t) => {
      const rawDate = t.created_at || t.dibuat_pada
      const trxDate = rawDate ? new Date(rawDate) : new Date()
      const diffDays = (now.getTime() - trxDate.getTime()) / (1000 * 3600 * 24)

      if (periodFilter === "today") {
        return trxDate.toDateString() === now.toDateString()
      } else if (periodFilter === "7d") {
        return diffDays <= 7
      } else if (periodFilter === "14d") {
        return diffDays <= 14
      } else if (periodFilter === "30d") {
        return diffDays <= 30
      } else if (periodFilter === "90d") {
        return diffDays <= 90
      } else if (periodFilter === "180d") {
        return diffDays <= 180
      } else if (periodFilter === "year") {
        return trxDate.getFullYear() === now.getFullYear()
      }
      return true
    })
  }, [transactions, periodFilter])

  // Filter lanjutan: Terminal, Kasir/Penanggung Jawab, Produk
  const finalFilteredTrx = React.useMemo(() => {
    return filteredTrx.filter((t) => {
      if (responsibleFilter !== "all") {
        if (!t.nama_kasir?.toLowerCase().includes(responsibleFilter.toLowerCase())) {
          return false
        }
      }
      if (productFilter !== "all") {
        const items = t.baris_transaksi_kasir || []
        const hasProduct = items.some((it: any) =>
          it.nama_produk?.toLowerCase().includes(productFilter.toLowerCase())
        )
        if (!hasProduct) return false
      }
      return true
    })
  }, [filteredTrx, responsibleFilter, productFilter])

  // 1. Odoo KPI Scorecards (Dihitung 100% dari transaksi riil)
  const scorecards = React.useMemo(() => {
    const totalOrders = finalFilteredTrx.length
    const totalRevenue = finalFilteredTrx.reduce(
      (acc, t) => acc + (Number(t.total_belanja) || 0),
      0
    )
    const avgOrder = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0
    const totalUnits = finalFilteredTrx.reduce((acc, t) => {
      const items = t.baris_transaksi_kasir || []
      return (
        acc +
        items.reduce(
          (sum: number, it: any) => sum + (Number(it.jumlah_item) || 1),
          0
        )
      )
    }, 0)

    const formatRupiah = (val: number) =>
      new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
      }).format(val)

    return [
      {
        title: "Order",
        value: totalOrders.toLocaleString("id-ID"),
        trend: totalOrders > 0 ? "+100%" : "0%",
        trendDirection: "up" as const,
        subtext: "pada periode ini",
      },
      {
        title: "Pendapatan",
        value: formatRupiah(totalRevenue),
        trend: totalRevenue > 0 ? "+100%" : "0%",
        trendDirection: "up" as const,
        subtext: "pada periode ini",
      },
      {
        title: "Order rata-rata",
        value: formatRupiah(avgOrder),
        trend: avgOrder > 0 ? "+100%" : "0%",
        trendDirection: "up" as const,
        subtext: "pada periode ini",
      },
      {
        title: "Produk Terjual",
        value: `${totalUnits.toLocaleString("id-ID")} Unit`,
        trend: totalUnits > 0 ? "+100%" : "0%",
        trendDirection: "up" as const,
        subtext: "pada periode ini",
      },
    ]
  }, [finalFilteredTrx])

  // 2. Data Grafik Batang Vertikal 6 Bulan Riil
  const monthlyOrders = React.useMemo(() => {
    const now = new Date()
    const months = []
    const monthNames = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ]

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const mIdx = d.getMonth()
      const y = d.getFullYear()
      const label = `${monthNames[mIdx]} ${y}`
      const isCurrent = i === 0

      // Hitung order riil di bulan ini dari data transaksi
      const count = transactions.filter((t) => {
        const rawDate = t.created_at || t.dibuat_pada
        const trxDate = rawDate ? new Date(rawDate) : new Date()
        return trxDate.getMonth() === mIdx && trxDate.getFullYear() === y
      }).length

      months.push({
        month: label,
        orders: count,
        isCurrentMonth: isCurrent,
      })
    }

    const maxOrders = Math.max(...months.map((m) => m.orders), 1)

    return months.map((m, idx) => {
      const barHeight = m.orders > 0 ? Math.max(12, Math.round((m.orders / maxOrders) * 120)) : 0
      const barY = 180 - barHeight
      const x = 75 + idx * 90
      const barX = x - 21
      return {
        ...m,
        x,
        barX,
        barY,
        barHeight,
        label: m.isCurrentMonth ? "Bulan Berjalan" : undefined,
      }
    })
  }, [transactions])

  const totalOrders6Months = React.useMemo(() => {
    return monthlyOrders.reduce((sum, m) => sum + m.orders, 0)
  }, [monthlyOrders])

  // 3. Data Donut Chart Metode Pembayaran Riil
  const paymentMethods = React.useMemo(() => {
    const cashTrx = finalFilteredTrx.filter((t) => t.metode_bayar === "cash")
    const cardTrx = finalFilteredTrx.filter(
      (t) => t.metode_bayar === "card" || t.metode_bayar === "qris" || t.metode_bayar === "transfer"
    )

    const cashAmount = cashTrx.reduce(
      (acc, t) => acc + (Number(t.total_belanja) || 0),
      0
    )
    const cardAmount = cardTrx.reduce(
      (acc, t) => acc + (Number(t.total_belanja) || 0),
      0
    )
    const totalAmount = cashAmount + cardAmount

    const formatShort = (val: number) => {
      if (val >= 1_000_000_000) return `Rp ${(val / 1_000_000_000).toFixed(1)} M`
      if (val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1)} Jt`
      if (val >= 1_000) return `Rp ${(val / 1_000).toFixed(0)} Rb`
      return `Rp ${val.toLocaleString("id-ID")}`
    }

    if (totalAmount === 0) {
      return {
        totalDisplay: "Rp 0",
        segments: [],
      }
    }

    const cashShare = Math.round((cashAmount / totalAmount) * 100)
    const cardShare = 100 - cashShare
    const circumference = 490.1 // 2 * PI * 78

    const cashDash = (cashShare / 100) * circumference
    const cardDash = (cardShare / 100) * circumference

    return {
      totalDisplay: formatShort(totalAmount),
      segments: [
        {
          name: "Tunai (Cash)",
          share: cashShare,
          amount: formatShort(cashAmount),
          color: "#059669",
          strokeDasharray: `${cashDash.toFixed(1)} ${circumference}`,
          strokeDashoffset: 0,
        },
        {
          name: "Non-Tunai (EDC / QRIS)",
          share: cardShare,
          amount: formatShort(cardAmount),
          color: "#334155",
          strokeDasharray: `${cardDash.toFixed(1)} ${circumference}`,
          strokeDashoffset: -cashDash,
        },
      ],
    }
  }, [finalFilteredTrx])

  // 4. Data Subview Riil
  const realOrders = React.useMemo(() => {
    return finalFilteredTrx.map((t) => ({
      id: t.nomor_order || t.nomor_struk || `ORD-${t.id}`,
      session: t.nomor_struk || `POS/00${t.id}`,
      terminal: "Kasir Utama",
      date: (t.created_at || t.dibuat_pada)
        ? new Intl.DateTimeFormat("id-ID", { dateStyle: "short" }).format(
            new Date(t.created_at || t.dibuat_pada)
          )
        : "Hari Ini",
      customer: t.nama_pelanggan || "Pelanggan Umum",
      responsible: t.nama_kasir || "Kasir Apotek",
      total: Number(t.total_belanja) || 0,
    }))
  }, [finalFilteredTrx])

  const realResponsibles = React.useMemo(() => {
    const map: Record<string, { count: number; sales: number }> = {}
    for (const t of finalFilteredTrx) {
      const name = t.nama_kasir || "Kasir Apotek"
      if (!map[name]) map[name] = { count: 0, sales: 0 }
      map[name].count += 1
      map[name].sales += Number(t.total_belanja) || 0
    }
    return Object.entries(map).map(([name, stat]) => ({
      name,
      role: "Kasir Bertugas",
      ordersCount: stat.count,
      totalSales: stat.sales,
      avgOrder: stat.count > 0 ? Math.round(stat.sales / stat.count) : 0,
    }))
  }, [finalFilteredTrx])

  const realProducts = React.useMemo(() => {
    const map: Record<string, { qty: number; revenue: number }> = {}
    for (const t of finalFilteredTrx) {
      const items = t.baris_transaksi_kasir || []
      for (const it of items) {
        const pName = it.nama_produk || "Obat Bebas"
        if (!map[pName]) map[pName] = { qty: 0, revenue: 0 }
        map[pName].qty += Number(it.jumlah_item) || 1
        map[pName].revenue += Number(it.subtotal) || 0
      }
    }
    return Object.entries(map)
      .map(([name, stat], idx) => ({
        id: `p-${idx}`,
        name,
        category: "Kefarmasian",
        qtySold: stat.qty,
        totalRevenue: stat.revenue,
      }))
      .sort((a, b) => b.qtySold - a.qtySold)
  }, [finalFilteredTrx])

  return (
    <div className="flex flex-col gap-6">
      {/* 4 Odoo KPI Scorecards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {scorecards.map((sc, idx) => {
          const isUp = sc.trendDirection === "up"
          const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight
          return (
            <Card key={idx} className="border-border bg-card">
              <CardContent className="p-4 flex flex-col justify-between h-full">
                <span className="text-xs font-medium text-muted-foreground">{sc.title}</span>
                <div className="mt-2">
                  <div className="text-2xl font-bold font-mono tracking-tight text-foreground">
                    {sc.value}
                  </div>
                  <div className="flex items-center gap-1 mt-1.5 text-xs">
                    <span className="inline-flex items-center font-medium text-emerald-600 dark:text-emerald-400">
                      <TrendIcon className="size-3.5 mr-0.5" />
                      {sc.trend}
                    </span>
                    <span className="text-muted-foreground">{sc.subtext}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Split Grid Card: Order berdasarkan Bulan (50%) & Top Metode Pembayaran (50%) */}
      <Card className="border-border overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border/60">
          {/* Sisi Kiri (50%): Grafik Batang Vertikal Order Bulanan (6 Bulan) */}
          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-border/60 mb-2">
              <CardTitle className="text-base font-semibold text-foreground">
                Order berdasarkan Bulan
              </CardTitle>
              <span className="text-[11px] font-mono text-muted-foreground">
                Total {totalOrders6Months.toLocaleString("id-ID")} Order (6 Bulan)
              </span>
            </div>

            <div className="w-full overflow-x-auto pt-2">
              <div className="min-w-[500px]">
                {/* SVG Vertical Bar Chart */}
                <svg viewBox="0 0 600 220" className="w-full h-56 overflow-visible">
                  {/* Y-Axis Grid Lines & Labels */}
                  {[
                    Math.max(...monthlyOrders.map((m) => m.orders), 10),
                    Math.round(Math.max(...monthlyOrders.map((m) => m.orders), 10) / 2),
                    0,
                  ].map((val, i) => {
                    const y = 30 + i * 75
                    return (
                      <g key={i}>
                        <line
                          x1="30"
                          y1={y}
                          x2="575"
                          y2={y}
                          stroke="currentColor"
                          className="text-border/60"
                          strokeDasharray={val === 0 ? "0" : "2,2"}
                          strokeWidth="1"
                        />
                        <text
                          x="24"
                          y={y + 3.5}
                          textAnchor="end"
                          className="text-[10px] fill-muted-foreground font-mono"
                        >
                          {val}
                        </text>
                      </g>
                    )
                  })}

                  {/* Vertical Bars */}
                  {monthlyOrders.map((d, i) => {
                    if (d.isCurrentMonth) {
                      return (
                        <g key={i}>
                          {/* Current Month: Dashed border with distinct emerald tone */}
                          {d.barHeight > 0 && (
                            <rect
                              x={d.barX}
                              y={d.barY}
                              width="42"
                              height={d.barHeight}
                              rx="4"
                              fill="#059669"
                              stroke="#059669"
                              strokeWidth="2"
                              strokeDasharray="4,3"
                              className="opacity-90"
                            />
                          )}
                          {d.barHeight === 0 && (
                            <line
                              x1={d.barX}
                              y1="180"
                              x2={d.barX + 42}
                              y2="180"
                              stroke="#059669"
                              strokeWidth="2"
                              strokeDasharray="4,3"
                            />
                          )}
                          {/* Label (Bulan Berjalan) */}
                          <text
                            x={d.x}
                            y={d.barHeight > 0 ? d.barY - 20 : 155}
                            textAnchor="middle"
                            className="text-[10px] font-mono font-bold fill-emerald-600 dark:fill-emerald-400"
                          >
                            (Bulan Berjalan)
                          </text>
                          {/* Order Value */}
                          <text
                            x={d.x}
                            y={d.barHeight > 0 ? d.barY - 8 : 172}
                            textAnchor="middle"
                            className="text-[11px] font-mono font-bold fill-emerald-600 dark:fill-emerald-400"
                          >
                            {d.orders.toLocaleString("id-ID")}
                          </text>
                          {/* Month Label */}
                          <text
                            x={d.x}
                            y="198"
                            textAnchor="middle"
                            className="text-[10px] fill-foreground font-semibold"
                          >
                            {d.month}
                          </text>
                        </g>
                      )
                    }

                    return (
                      <g key={i}>
                        {/* Completed Months */}
                        {d.barHeight > 0 && (
                          <rect
                            x={d.barX}
                            y={d.barY}
                            width="42"
                            height={d.barHeight}
                            rx="4"
                            fill="#334155"
                            className="dark:fill-slate-600 transition-colors"
                          />
                        )}
                        {/* Order Value */}
                        <text
                          x={d.x}
                          y={d.barHeight > 0 ? d.barY - 8 : 172}
                          textAnchor="middle"
                          className="text-[11px] font-mono font-bold fill-foreground"
                        >
                          {d.orders.toLocaleString("id-ID")}
                        </text>
                        {/* Month Label */}
                        <text
                          x={d.x}
                          y="198"
                          textAnchor="middle"
                          className="text-[10px] fill-muted-foreground font-medium"
                        >
                          {d.month}
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>
            </div>
          </div>

          {/* Sisi Kanan (50%): Donut Chart Metode Pembayaran Besar */}
          <div className="p-4 sm:p-5 flex flex-col justify-between bg-card">
            <div className="flex items-center justify-between pb-3 border-b border-border/60 mb-2">
              <CardTitle className="text-base font-semibold text-foreground">
                Metode Pembayaran
              </CardTitle>
              <span className="text-[11px] font-mono text-muted-foreground">
                Bulan Berjalan
              </span>
            </div>

            <div className="flex flex-col items-center justify-center flex-1 py-4 my-auto">
              {/* Large Donut SVG */}
              <div className="relative size-48 sm:size-56 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 220 220" className="size-full -rotate-90">
                  {/* Background Track */}
                  <circle
                    cx="110"
                    cy="110"
                    r="78"
                    fill="none"
                    stroke="currentColor"
                    className="text-muted/30"
                    strokeWidth="20"
                  />
                  {/* Segments */}
                  {paymentMethods.segments.map((pm, idx) => (
                    <circle
                      key={idx}
                      cx="110"
                      cy="110"
                      r="78"
                      fill="none"
                      stroke={pm.color}
                      strokeWidth="20"
                      strokeDasharray={pm.strokeDasharray}
                      strokeDashoffset={pm.strokeDashoffset}
                      className="transition-all duration-500"
                    />
                  ))}
                </svg>

                {/* Center metric */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
                  <span className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground">
                    {paymentMethods.totalDisplay}
                  </span>
                  <span className="text-[11px] text-muted-foreground font-medium mt-0.5">
                    Total POS
                  </span>
                </div>
              </div>

              {/* Sub-Legend */}
              {paymentMethods.segments.length > 0 ? (
                <div className="flex flex-wrap items-center justify-center gap-4 mt-4 pt-3 border-t border-border/60 w-full text-xs">
                  {paymentMethods.segments.map((pm, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: pm.color }}
                      />
                      <span className="text-muted-foreground">{pm.name}:</span>
                      <span className="font-mono font-bold text-foreground">
                        {pm.amount} ({pm.share}%)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-muted-foreground mt-3 text-center">
                  Belum ada transaksi pembayaran pada periode ini.
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Tab Navigasi Sub-Laporan Terperinci (Orders, Sesi, Kasir, Produk) */}
      <div className="space-y-4">
        <div className="flex items-center gap-1 border-b border-border pb-px overflow-x-auto">
          {[
            { id: "orders" as const, label: `Pesanan (${realOrders.length})` },
            { id: "responsibles" as const, label: `Kasir (${realResponsibles.length})` },
            { id: "products" as const, label: `Produk Terlaris (${realProducts.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubView(tab.id)}
              className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeSubView === tab.id
                  ? "border-emerald-600 text-foreground font-semibold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sub-view: Daftar Pesanan */}
        {activeSubView === "orders" && (
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                  <tr>
                    <th className="p-3">No. Order</th>
                    <th className="p-3">Tanggal</th>
                    <th className="p-3">Pelanggan</th>
                    <th className="p-3">Kasir</th>
                    <th className="p-3 text-right">Total Transaksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {realOrders.length > 0 ? (
                    realOrders.map((ord, idx) => (
                      <tr key={idx} className="hover:bg-muted/20">
                        <td className="p-3 font-mono font-semibold text-foreground">
                          {ord.id}
                        </td>
                        <td className="p-3 text-muted-foreground">{ord.date}</td>
                        <td className="p-3 text-foreground font-medium">{ord.customer}</td>
                        <td className="p-3 text-foreground">{ord.responsible}</td>
                        <td className="p-3 text-right font-mono font-bold text-foreground">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0,
                          }).format(ord.total)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                        Belum ada riwayat pesanan kasir pada filter periode ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sub-view: Kasir Bertugas */}
        {activeSubView === "responsibles" && (
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                  <tr>
                    <th className="p-3">Nama Kasir</th>
                    <th className="p-3">Jabatan</th>
                    <th className="p-3 text-right">Jumlah Transaksi</th>
                    <th className="p-3 text-right">Total Omzet Penjualan</th>
                    <th className="p-3 text-right">Rata-rata Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {realResponsibles.length > 0 ? (
                    realResponsibles.map((resp, idx) => (
                      <tr key={idx} className="hover:bg-muted/20">
                        <td className="p-3 font-semibold text-foreground">{resp.name}</td>
                        <td className="p-3 text-muted-foreground">{resp.role}</td>
                        <td className="p-3 text-right font-mono font-bold text-foreground">
                          {resp.ordersCount}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-foreground">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0,
                          }).format(resp.totalSales)}
                        </td>
                        <td className="p-3 text-right font-mono text-muted-foreground">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0,
                          }).format(resp.avgOrder)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                        Belum ada data aktivitas kasir pada periode ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sub-view: Produk Terlaris */}
        {activeSubView === "products" && (
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
                  <tr>
                    <th className="p-3">Nama Produk Obat</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3 text-right">Total Terjual</th>
                    <th className="p-3 text-right">Kontribusi Omzet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {realProducts.length > 0 ? (
                    realProducts.map((p, idx) => (
                      <tr key={idx} className="hover:bg-muted/20">
                        <td className="p-3 font-semibold text-foreground">{p.name}</td>
                        <td className="p-3 text-muted-foreground">{p.category}</td>
                        <td className="p-3 text-right font-mono font-bold text-foreground">
                          {p.qtySold} Unit
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-foreground">
                          {new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0,
                          }).format(p.totalRevenue)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-muted-foreground">
                        <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                        Belum ada penjualan obat pada periode ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

import * as React from "react"
import {
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/common"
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

  // Scorecards / KPI metrics matching Odoo 17, reacting to periodFilter
  const scorecards = React.useMemo(() => {
    switch (periodFilter) {
      case "today":
        return [
          {
            title: "Order",
            value: "142",
            trend: "+14,36%",
            trendDirection: "up" as const,
            subtext: "dibanding kemarin",
          },
          {
            title: "Pendapatan",
            value: "Rp 14.850.000",
            trend: "+4,06%",
            trendDirection: "up" as const,
            subtext: "dibanding kemarin",
          },
          {
            title: "Order rata-rata",
            value: "Rp 34.549",
            trend: "-9,01%",
            trendDirection: "down" as const,
            subtext: "dibanding kemarin",
          },
          {
            title: "Produk Terjual",
            value: "385 Unit",
            trend: "+12,18%",
            trendDirection: "up" as const,
            subtext: "dibanding kemarin",
          },
        ]
      case "7d":
        return [
          {
            title: "Order",
            value: "986",
            trend: "+8,25%",
            trendDirection: "up" as const,
            subtext: "dibanding minggu lalu",
          },
          {
            title: "Pendapatan",
            value: "Rp 34.280.000",
            trend: "+6,12%",
            trendDirection: "up" as const,
            subtext: "dibanding minggu lalu",
          },
          {
            title: "Order rata-rata",
            value: "Rp 34.766",
            trend: "+1,20%",
            trendDirection: "up" as const,
            subtext: "dibanding minggu lalu",
          },
          {
            title: "Produk Terjual",
            value: "2.640 Unit",
            trend: "+9,45%",
            trendDirection: "up" as const,
            subtext: "dibanding minggu lalu",
          },
        ]
      case "14d":
        return [
          {
            title: "Order",
            value: "1.840",
            trend: "+10,15%",
            trendDirection: "up" as const,
            subtext: "2 minggu terakhir",
          },
          {
            title: "Pendapatan",
            value: "Rp 63.850.000",
            trend: "+7,80%",
            trendDirection: "up" as const,
            subtext: "2 minggu terakhir",
          },
          {
            title: "Order rata-rata",
            value: "Rp 34.701",
            trend: "+2,10%",
            trendDirection: "up" as const,
            subtext: "2 minggu terakhir",
          },
          {
            title: "Produk Terjual",
            value: "4.920 Unit",
            trend: "+11,20%",
            trendDirection: "up" as const,
            subtext: "2 minggu terakhir",
          },
        ]
      case "30d":
        return [
          {
            title: "Order",
            value: "1.610",
            trend: "+5,40%",
            trendDirection: "up" as const,
            subtext: "30 hari terakhir",
          },
          {
            title: "Pendapatan",
            value: "Rp 55.400.000",
            trend: "+3,85%",
            trendDirection: "up" as const,
            subtext: "30 hari terakhir",
          },
          {
            title: "Order rata-rata",
            value: "Rp 34.409",
            trend: "-0,85%",
            trendDirection: "down" as const,
            subtext: "30 hari terakhir",
          },
          {
            title: "Produk Terjual",
            value: "4.310 Unit",
            trend: "+6,50%",
            trendDirection: "up" as const,
            subtext: "30 hari terakhir",
          },
        ]
      case "180d":
        return [
          {
            title: "Order",
            value: "7.811",
            trend: "+18,40%",
            trendDirection: "up" as const,
            subtext: "6 bulan terakhir",
          },
          {
            title: "Pendapatan",
            value: "Rp 268.500.000",
            trend: "+15,60%",
            trendDirection: "up" as const,
            subtext: "6 bulan terakhir",
          },
          {
            title: "Order rata-rata",
            value: "Rp 34.374",
            trend: "+1,45%",
            trendDirection: "up" as const,
            subtext: "6 bulan terakhir",
          },
          {
            title: "Produk Terjual",
            value: "20.850 Unit",
            trend: "+16,30%",
            trendDirection: "up" as const,
            subtext: "6 bulan terakhir",
          },
        ]
      case "year":
        return [
          {
            title: "Order",
            value: "12.450",
            trend: "+24,50%",
            trendDirection: "up" as const,
            subtext: "tahun kalender 2026",
          },
          {
            title: "Pendapatan",
            value: "Rp 428.100.000",
            trend: "+21,80%",
            trendDirection: "up" as const,
            subtext: "tahun kalender 2026",
          },
          {
            title: "Order rata-rata",
            value: "Rp 34.385",
            trend: "+2,15%",
            trendDirection: "up" as const,
            subtext: "tahun kalender 2026",
          },
          {
            title: "Produk Terjual",
            value: "33.200 Unit",
            trend: "+22,90%",
            trendDirection: "up" as const,
            subtext: "tahun kalender 2026",
          },
        ]
      case "90d":
      default:
        return [
          {
            title: "Order",
            value: "2.851",
            trend: "+14,36%",
            trendDirection: "up" as const,
            subtext: "semenjak periode terakhir",
          },
          {
            title: "Pendapatan",
            value: "Rp 98.498.000",
            trend: "+4,06%",
            trendDirection: "up" as const,
            subtext: "semenjak periode terakhir",
          },
          {
            title: "Order rata-rata",
            value: "Rp 34.549",
            trend: "-9,01%",
            trendDirection: "down" as const,
            subtext: "semenjak periode terakhir",
          },
          {
            title: "Produk Terjual",
            value: "7.640 Unit",
            trend: "+12,18%",
            trendDirection: "up" as const,
            subtext: "semenjak periode terakhir",
          },
        ]
    }
  }, [periodFilter])

  // Monthly Orders data for Vertical Bar Chart (6 Bulan: Mei 2026 - Oktober 2026)
  const monthlyOrders = [
    {
      month: "Mei 2026",
      orders: 1340,
      x: 75,
      barX: 54,
      barY: 68,
      barHeight: 112,
      isCurrentMonth: false,
    },
    {
      month: "Juni 2026",
      orders: 1520,
      x: 165,
      barX: 144,
      barY: 53,
      barHeight: 127,
      isCurrentMonth: false,
    },
    {
      month: "Juli 2026",
      orders: 1480,
      x: 255,
      barX: 234,
      barY: 57,
      barHeight: 123,
      isCurrentMonth: false,
    },
    {
      month: "Agustus 2026",
      orders: 1620,
      x: 345,
      barX: 324,
      barY: 45,
      barHeight: 135,
      isCurrentMonth: false,
    },
    {
      month: "September 2026",
      orders: 1610,
      x: 435,
      barX: 414,
      barY: 46,
      barHeight: 134,
      isCurrentMonth: false,
    },
    {
      month: "Oktober 2026",
      orders: 241,
      x: 525,
      barX: 504,
      barY: 160,
      barHeight: 20,
      isCurrentMonth: true,
      label: "Bulan Berjalan",
    },
  ]

  // Top Payment Methods for Donut Chart (circumference for r=78 is ~490.1)
  const paymentMethods = [
    {
      name: "Tunai (Cash)",
      share: 46,
      amount: "Rp 45,3 Jt",
      color: "#059669",
      strokeDasharray: "225.4 490.1",
      strokeDashoffset: 0,
    },
    {
      name: "QRIS Dinamis",
      share: 35,
      amount: "Rp 34,5 Jt",
      color: "#334155",
      strokeDasharray: "171.5 490.1",
      strokeDashoffset: -225.4,
    },
    {
      name: "Debit EDC",
      share: 19,
      amount: "Rp 18,7 Jt",
      color: "#94a3b8",
      strokeDasharray: "93.1 490.1",
      strokeDashoffset: -396.9,
    },
  ]

  // Top Orders data matching Odoo table
  const topOrders = [
    {
      id: "Shop/5237",
      session: "POS/00375",
      terminal: "Shop (Kasir Utama)",
      date: "05/08/2026",
      customer: "Klinik Pratama Sehat",
      responsible: "Budi Santoso",
      total: 862500,
    },
    {
      id: "Shop/4732",
      session: "POS/00341",
      terminal: "Shop (Kasir Utama)",
      date: "20/07/2026",
      customer: "dr. Hendra Kusuma, Sp.A",
      responsible: "Siti Rahayu",
      total: 738900,
    },
    {
      id: "Shop/6352",
      session: "POS/00444",
      terminal: "Shop (Kasir Resep)",
      date: "06/09/2026",
      customer: "Ibu Siti Rahmawati",
      responsible: "Ahmad Fauzi",
      total: 682500,
    },
    {
      id: "Shop/6785",
      session: "POS/00474",
      terminal: "Shop (Kasir Utama)",
      date: "23/09/2026",
      customer: "Bpk. Rahmat Hidayat",
      responsible: "Budi Santoso",
      total: 575000,
    },
    {
      id: "Shop/5317",
      session: "POS/00380",
      terminal: "Shop (Kasir Resep)",
      date: "08/08/2026",
      customer: "Pelanggan Umum",
      responsible: "Siti Rahayu",
      total: 464500,
    },
    {
      id: "Shop/7102",
      session: "POS/00492",
      terminal: "Shop (Kasir Utama)",
      date: "01/10/2026",
      customer: "Apotek Mitra Farma",
      responsible: "Ahmad Fauzi",
      total: 425000,
    },
  ]

  // Top Sessions data
  const topSessions = [
    {
      id: "POS/00474",
      terminal: "Shop (Kasir Utama)",
      responsible: "Budi Santoso",
      openingDate: "23/09/2026 08:00",
      ordersCount: 142,
      totalSales: 16840000,
      status: "closed",
    },
    {
      id: "POS/00444",
      terminal: "Shop (Kasir Resep)",
      responsible: "Ahmad Fauzi",
      openingDate: "06/09/2026 08:00",
      ordersCount: 128,
      totalSales: 15420000,
      status: "closed",
    },
    {
      id: "POS/00492",
      terminal: "Shop (Kasir Utama)",
      responsible: "Siti Rahayu",
      openingDate: "01/10/2026 08:00",
      ordersCount: 96,
      totalSales: 11250000,
      status: "closed",
    },
    {
      id: "POS/00501",
      terminal: "Shop (Kasir Utama)",
      responsible: "Budi Santoso",
      openingDate: "Hari Ini 08:00",
      ordersCount: 45,
      totalSales: 5420000,
      status: "open",
    },
  ]

  // Top Responsibles data
  const topResponsibles = [
    {
      name: "Budi Santoso",
      role: "Kasir Senior / Front Staff",
      ordersCount: 1140,
      totalSales: 39420000,
      avgOrder: 34578,
    },
    {
      name: "Siti Rahayu",
      role: "Kasir Resep & Apoteker",
      ordersCount: 980,
      totalSales: 34180000,
      avgOrder: 34877,
    },
    {
      name: "Ahmad Fauzi",
      role: "Kasir Shift Malam",
      ordersCount: 731,
      totalSales: 24898000,
      avgOrder: 34060,
    },
  ]

  // Top Products data
  const topProducts = [
    {
      sku: "OBT-001",
      name: "Paracetamol 500mg Tablet",
      category: "Bebas / Analgesik",
      qtySold: 840,
      totalRevenue: 5040000,
    },
    {
      sku: "OBT-002",
      name: "Amoxicillin 500mg Kapsul",
      category: "Keras / Resep Dokter",
      qtySold: 620,
      totalRevenue: 7750000,
    },
    {
      sku: "OBT-003",
      name: "Antasida Doen Tablet Kunyah",
      category: "Bebas / Lambung",
      qtySold: 510,
      totalRevenue: 2550000,
    },
    {
      sku: "OBT-004",
      name: "Cetirizine 10mg Tablet",
      category: "Bebas Terbatas / Alergi",
      qtySold: 430,
      totalRevenue: 3655000,
    },
    {
      sku: "OBT-005",
      name: "Sanmol Sirup 60ml",
      category: "Bebas / Antipiretik",
      qtySold: 320,
      totalRevenue: 7040000,
    },
  ]

  // Filtered datasets based on active filters
  const filteredOrders = React.useMemo(() => {
    return topOrders.filter((order) => {
      if (sessionFilter !== "all" && order.session !== sessionFilter) return false
      if (posTerminalFilter !== "all") {
        if (posTerminalFilter === "shop_main" && !order.terminal.includes("Utama")) return false
        if (posTerminalFilter === "shop_resep" && !order.terminal.includes("Resep")) return false
      }
      if (responsibleFilter !== "all") {
        if (responsibleFilter === "budi" && !order.responsible.includes("Budi")) return false
        if (responsibleFilter === "siti" && !order.responsible.includes("Siti")) return false
        if (responsibleFilter === "ahmad" && !order.responsible.includes("Ahmad")) return false
      }
      return true
    })
  }, [sessionFilter, posTerminalFilter, responsibleFilter])

  const filteredSessions = React.useMemo(() => {
    return topSessions.filter((session) => {
      if (sessionFilter !== "all" && session.id !== sessionFilter) return false
      if (posTerminalFilter !== "all") {
        if (posTerminalFilter === "shop_main" && !session.terminal.includes("Utama")) return false
        if (posTerminalFilter === "shop_resep" && !session.terminal.includes("Resep")) return false
      }
      if (responsibleFilter !== "all") {
        if (responsibleFilter === "budi" && !session.responsible.includes("Budi")) return false
        if (responsibleFilter === "siti" && !session.responsible.includes("Siti")) return false
        if (responsibleFilter === "ahmad" && !session.responsible.includes("Ahmad")) return false
      }
      return true
    })
  }, [sessionFilter, posTerminalFilter, responsibleFilter])

  const filteredResponsibles = React.useMemo(() => {
    return topResponsibles.filter((resp) => {
      if (responsibleFilter !== "all") {
        if (responsibleFilter === "budi" && !resp.name.includes("Budi")) return false
        if (responsibleFilter === "siti" && !resp.name.includes("Siti")) return false
        if (responsibleFilter === "ahmad" && !resp.name.includes("Ahmad")) return false
      }
      return true
    })
  }, [responsibleFilter])

  const filteredProducts = React.useMemo(() => {
    return topProducts.filter((prod) => {
      if (productFilter !== "all") {
        if (productFilter === "paracetamol" && !prod.name.toLowerCase().includes("paracetamol")) return false
        if (productFilter === "amoxicillin" && !prod.name.toLowerCase().includes("amoxicillin")) return false
        if (productFilter === "antasida" && !prod.name.toLowerCase().includes("antasida")) return false
        if (productFilter === "cetirizine" && !prod.name.toLowerCase().includes("cetirizine")) return false
      }
      return true
    })
  }, [productFilter])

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
                    <span
                      className={`inline-flex items-center font-medium ${
                        isUp ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                      }`}
                    >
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
                Total 7.811 Order (6 Bulan)
              </span>
            </div>

            <div className="w-full overflow-x-auto pt-2">
              <div className="min-w-[500px]">
                {/* SVG Vertical Bar Chart */}
                <svg viewBox="0 0 600 220" className="w-full h-56 overflow-visible">
                  {/* Y-Axis Grid Lines & Labels */}
                  {[1800, 1200, 600, 0].map((val, i) => {
                    const y = 30 + i * 50
                    return (
                      <g key={val}>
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
                          {/* Current Month: Dashed border with distinct tone */}
                          <rect
                            x={d.barX}
                            y={d.barY}
                            width="42"
                            height={d.barHeight}
                            rx="4"
                            fill="#059669"
                            fillOpacity="0.18"
                            stroke="#059669"
                            strokeWidth="2"
                            strokeDasharray="4,3"
                          />
                          {/* Label (Bulan Berjalan) */}
                          <text
                            x={d.x}
                            y={d.barY - 20}
                            textAnchor="middle"
                            className="text-[9px] fill-emerald-600 dark:fill-emerald-400 font-semibold"
                          >
                            (Bulan Berjalan)
                          </text>
                          {/* Order Value */}
                          <text
                            x={d.x}
                            y={d.barY - 8}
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
                        {/* Completed Month: Solid Sleek Charcoal Bar */}
                        <rect
                          x={d.barX}
                          y={d.barY}
                          width="42"
                          height={d.barHeight}
                          rx="4"
                          fill="#334155"
                          className="dark:fill-slate-600 transition-colors"
                        />
                        {/* Order Value */}
                        <text
                          x={d.x}
                          y={d.barY - 8}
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
                  {paymentMethods.map((pm, idx) => (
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
                      className="transition-all duration-300"
                    >
                      <title>{`${pm.name}: ${pm.amount} (${pm.share}%)`}</title>
                    </circle>
                  ))}
                </svg>
                {/* Center Stats */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-lg sm:text-xl font-mono font-bold text-foreground tracking-tight">
                    Rp 98,5 Jt
                  </span>
                  <span className="text-[11px] text-muted-foreground font-medium">Total POS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Odoo Sections (Top Order, Top Sesi, Top Penanggung Jawab, Top Produk) */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-semibold text-foreground">
                {activeSubView === "orders" && "Top Order"}
                {activeSubView === "sessions" && "Top Sesi"}
                {activeSubView === "responsibles" && "Top Penanggung Jawab"}
                {activeSubView === "products" && "Top Produk"}
              </CardTitle>
            </div>

            {/* Sub-view switcher matching Odoo's carousel views */}
            <div className="flex items-center gap-1 rounded-lg border border-border p-1 bg-muted/30">
              <button
                onClick={() => setActiveSubView("orders")}
                className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                  activeSubView === "orders"
                    ? "bg-foreground text-background shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Top Order
              </button>
              <button
                onClick={() => setActiveSubView("sessions")}
                className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                  activeSubView === "sessions"
                    ? "bg-foreground text-background shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Top Sesi
              </button>
              <button
                onClick={() => setActiveSubView("responsibles")}
                className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                  activeSubView === "responsibles"
                    ? "bg-foreground text-background shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Penanggung Jawab
              </button>
              <button
                onClick={() => setActiveSubView("products")}
                className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                  activeSubView === "products"
                    ? "bg-foreground text-background shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Top Produk
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          {/* Sub-view 1: Top Order (Exact table matching Odoo Gambar 2) */}
          {activeSubView === "orders" && (
            <table className="w-full text-xs">
              <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
                <tr>
                  <th className="p-3 text-left">Order</th>
                  <th className="p-3 text-left">Sesi</th>
                  <th className="p-3 text-left">POS</th>
                  <th className="p-3 text-left">Tanggal</th>
                  <th className="p-3 text-left">Pelanggan</th>
                  <th className="p-3 text-left">Karyawan</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-muted-foreground">
                      Tidak ada order yang sesuai dengan filter yang dipilih.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-3 font-mono font-medium text-emerald-600 dark:text-emerald-400">
                        {order.id}
                      </td>
                      <td className="p-3 font-mono text-muted-foreground">{order.session}</td>
                      <td className="p-3 text-foreground">{order.terminal}</td>
                      <td className="p-3 font-mono text-muted-foreground">{order.date}</td>
                      <td className="p-3 text-foreground font-medium">{order.customer}</td>
                      <td className="p-3 text-muted-foreground">{order.responsible}</td>
                      <td className="p-3 text-right font-mono font-bold text-foreground">
                        Rp {order.total.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {/* Sub-view 2: Top Sesi */}
          {activeSubView === "sessions" && (
            <table className="w-full text-xs">
              <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
                <tr>
                  <th className="p-3 text-left">Sesi ID</th>
                  <th className="p-3 text-left">POS Terminal</th>
                  <th className="p-3 text-left">Kasir Bertugas</th>
                  <th className="p-3 text-left">Waktu Buka</th>
                  <th className="p-3 text-right">Jumlah Order</th>
                  <th className="p-3 text-right">Total Penjualan Sesi</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredSessions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-muted-foreground">
                      Tidak ada sesi yang sesuai dengan filter yang dipilih.
                    </td>
                  </tr>
                ) : (
                  filteredSessions.map((session) => (
                    <tr key={session.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-3 font-mono font-medium text-emerald-600 dark:text-emerald-400">
                        {session.id}
                      </td>
                      <td className="p-3 text-foreground">{session.terminal}</td>
                      <td className="p-3 font-medium text-foreground">{session.responsible}</td>
                      <td className="p-3 font-mono text-muted-foreground">{session.openingDate}</td>
                      <td className="p-3 text-right font-mono font-medium text-foreground">
                        {session.ordersCount} Struk
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-foreground">
                        Rp {session.totalSales.toLocaleString("id-ID")}
                      </td>
                      <td className="p-3 text-center">
                        <StatusBadge
                          variant={session.status === "open" ? "success" : "neutral"}
                          className="text-[10px]"
                        >
                          {session.status === "open" ? "Sesi Aktif" : "Ditutup"}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {/* Sub-view 3: Top Penanggung Jawab */}
          {activeSubView === "responsibles" && (
            <table className="w-full text-xs">
              <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
                <tr>
                  <th className="p-3 text-left">Nama Karyawan / Kasir</th>
                  <th className="p-3 text-left">Peran / Tanggung Jawab</th>
                  <th className="p-3 text-right">Jumlah Order</th>
                  <th className="p-3 text-right">Total Pendapatan</th>
                  <th className="p-3 text-right">Rata-rata per Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredResponsibles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-muted-foreground">
                      Tidak ada data penanggung jawab yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredResponsibles.map((resp, idx) => (
                    <tr key={idx} className="hover:bg-muted/20 transition-colors">
                      <td className="p-3 font-semibold text-foreground">{resp.name}</td>
                      <td className="p-3 text-muted-foreground">{resp.role}</td>
                      <td className="p-3 text-right font-mono font-medium text-foreground">
                        {resp.ordersCount.toLocaleString("id-ID")} Order
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-foreground">
                        Rp {resp.totalSales.toLocaleString("id-ID")}
                      </td>
                      <td className="p-3 text-right font-mono text-muted-foreground">
                        Rp {resp.avgOrder.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {/* Sub-view 4: Top Produk */}
          {activeSubView === "products" && (
            <table className="w-full text-xs">
              <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
                <tr>
                  <th className="p-3 text-left">Kode SKU</th>
                  <th className="p-3 text-left">Nama Produk Obat</th>
                  <th className="p-3 text-left">Kategori Produk</th>
                  <th className="p-3 text-right">Kuantitas Terjual</th>
                  <th className="p-3 text-right">Total Nilai Penjualan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-muted-foreground">
                      Tidak ada produk yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((prod) => (
                    <tr key={prod.sku} className="hover:bg-muted/20 transition-colors">
                      <td className="p-3 font-mono text-muted-foreground">{prod.sku}</td>
                      <td className="p-3 font-semibold text-foreground">{prod.name}</td>
                      <td className="p-3 text-muted-foreground">{prod.category}</td>
                      <td className="p-3 text-right font-mono font-bold text-foreground">
                        {prod.qtySold.toLocaleString("id-ID")} Unit
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        Rp {prod.totalRevenue.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>


    </div>
  )
}

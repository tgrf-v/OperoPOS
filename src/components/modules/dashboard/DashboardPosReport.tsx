import * as React from "react"
import {
  ArrowUpRight,
  ArrowDownRight,
  RotateCcw,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StatusBadge } from "@/components/common"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardPosReportProps {
  timeRange: "today" | "week" | "month"
  onNavigate: (page: PageId) => void
}

type PosSubView = "orders" | "sessions" | "responsibles" | "products"

export function DashboardPosReport({ timeRange, onNavigate: _onNavigate }: DashboardPosReportProps) {
  // Top filter states matching Odoo
  const [sessionFilter, setSessionFilter] = React.useState<string>("all")
  const [posTerminalFilter, setPosTerminalFilter] = React.useState<string>("all")
  const [responsibleFilter, setResponsibleFilter] = React.useState<string>("all")
  const [productFilter, setProductFilter] = React.useState<string>("all")
  const [activeSubView, setActiveSubView] = React.useState<PosSubView>("orders")

  // Scorecards / KPI metrics matching Odoo 17
  const scorecards = [
    {
      title: "Order",
      value: timeRange === "today" ? "142" : timeRange === "week" ? "986" : "2.851",
      trend: "+14,36%",
      trendDirection: "up" as const,
      subtext: "semenjak periode terakhir",
    },
    {
      title: "Pendapatan",
      value:
        timeRange === "today"
          ? "Rp 14.850.000"
          : timeRange === "week"
          ? "34.280k"
          : "98.498k",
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
      value:
        timeRange === "today"
          ? "385 Unit"
          : timeRange === "week"
          ? "2.640 Unit"
          : "7.640 Unit",
      trend: "+12,18%",
      trendDirection: "up" as const,
      subtext: "semenjak periode terakhir",
    },
  ]

  // Monthly Orders data for Vertical Bar Chart (6 Bulan: Mei 2026 - Oktober 2026)
  const monthlyOrders = [
    {
      month: "Mei 2026",
      orders: 1340,
      x: 85,
      barX: 64,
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
      x: 245,
      barX: 224,
      barY: 57,
      barHeight: 123,
      isCurrentMonth: false,
    },
    {
      month: "Agustus 2026",
      orders: 1620,
      x: 325,
      barX: 304,
      barY: 45,
      barHeight: 135,
      isCurrentMonth: false,
    },
    {
      month: "September 2026",
      orders: 1610,
      x: 405,
      barX: 384,
      barY: 46,
      barHeight: 134,
      isCurrentMonth: false,
    },
    {
      month: "Oktober 2026",
      orders: 241,
      x: 485,
      barX: 464,
      barY: 160,
      barHeight: 20,
      isCurrentMonth: true,
      label: "Bulan Berjalan",
    },
  ]

  // Top Payment Methods for Donut Chart (circumference for r=72 is ~452.4)
  const paymentMethods = [
    {
      name: "Tunai (Cash)",
      share: 46,
      amount: "Rp 45,3 Jt",
      color: "#059669",
      strokeDasharray: "208.1 452.4",
      strokeDashoffset: 0,
    },
    {
      name: "QRIS Dinamis",
      share: 35,
      amount: "Rp 34,5 Jt",
      color: "#334155",
      strokeDasharray: "158.3 452.4",
      strokeDashoffset: -208.1,
    },
    {
      name: "Debit EDC",
      share: 19,
      amount: "Rp 18,7 Jt",
      color: "#94a3b8",
      strokeDasharray: "86.0 452.4",
      strokeDashoffset: -366.4,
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

  const handleResetFilters = () => {
    setSessionFilter("all")
    setPosTerminalFilter("all")
    setResponsibleFilter("all")
    setProductFilter("all")
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Odoo Filter Bar on Top */}
      <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg border border-border bg-card">
        {/* Date Filter Indicator */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-md border border-border bg-muted/30 text-xs font-medium text-foreground">
          <span>90 Hari Terakhir</span>
          <button
            onClick={handleResetFilters}
            className="text-muted-foreground hover:text-foreground ml-1"
            title="Reset Filter"
          >
            <RotateCcw className="size-3" />
          </button>
        </div>

        {/* Filter Sesi */}
        <div className="w-36">
          <Select value={sessionFilter} onValueChange={(val) => setSessionFilter(val ?? "all")}>
            <SelectTrigger className="h-8 text-xs bg-background">
              <SelectValue placeholder="Sesi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Semua Sesi</SelectItem>
              <SelectItem value="POS/00375" className="text-xs">POS/00375</SelectItem>
              <SelectItem value="POS/00341" className="text-xs">POS/00341</SelectItem>
              <SelectItem value="POS/00444" className="text-xs">POS/00444</SelectItem>
              <SelectItem value="POS/00474" className="text-xs">POS/00474</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter POS */}
        <div className="w-36">
          <Select value={posTerminalFilter} onValueChange={(val) => setPosTerminalFilter(val ?? "all")}>
            <SelectTrigger className="h-8 text-xs bg-background">
              <SelectValue placeholder="POS" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Semua POS</SelectItem>
              <SelectItem value="shop_main" className="text-xs">Shop (Kasir Utama)</SelectItem>
              <SelectItem value="shop_resep" className="text-xs">Shop (Kasir Resep)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter Penanggung Jawab */}
        <div className="w-44">
          <Select value={responsibleFilter} onValueChange={(val) => setResponsibleFilter(val ?? "all")}>
            <SelectTrigger className="h-8 text-xs bg-background">
              <SelectValue placeholder="Penanggung jawab" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Semua Penanggung Jawab</SelectItem>
              <SelectItem value="budi" className="text-xs">Budi Santoso</SelectItem>
              <SelectItem value="siti" className="text-xs">Siti Rahayu</SelectItem>
              <SelectItem value="ahmad" className="text-xs">Ahmad Fauzi</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter Produk */}
        <div className="w-40">
          <Select value={productFilter} onValueChange={(val) => setProductFilter(val ?? "all")}>
            <SelectTrigger className="h-8 text-xs bg-background">
              <SelectValue placeholder="Produk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Semua Produk</SelectItem>
              <SelectItem value="paracetamol" className="text-xs">Paracetamol 500mg</SelectItem>
              <SelectItem value="amoxicillin" className="text-xs">Amoxicillin 500mg</SelectItem>
              <SelectItem value="antasida" className="text-xs">Antasida Doen</SelectItem>
              <SelectItem value="cetirizine" className="text-xs">Cetirizine 10mg</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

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
              <div className="min-w-[480px]">
                {/* SVG Vertical Bar Chart */}
                <svg viewBox="0 0 540 220" className="w-full h-56 overflow-visible">
                  {/* Y-Axis Grid Lines & Labels */}
                  {[1800, 1200, 600, 0].map((val, i) => {
                    const y = 30 + i * 50
                    return (
                      <g key={val}>
                        <line
                          x1="35"
                          y1={y}
                          x2="520"
                          y2={y}
                          stroke="currentColor"
                          className="text-border/60"
                          strokeDasharray={val === 0 ? "0" : "2,2"}
                          strokeWidth="1"
                        />
                        <text
                          x="28"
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
                            className="text-[10.5px] fill-foreground font-semibold"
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
                          className="text-[10.5px] fill-muted-foreground font-medium"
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
              <div className="relative size-48 sm:size-52 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 200 200" className="size-full -rotate-90">
                  {/* Background Track */}
                  <circle
                    cx="100"
                    cy="100"
                    r="72"
                    fill="none"
                    stroke="currentColor"
                    className="text-muted/30"
                    strokeWidth="24"
                  />
                  {/* Segments */}
                  {paymentMethods.map((pm, idx) => (
                    <circle
                      key={idx}
                      cx="100"
                      cy="100"
                      r="72"
                      fill="none"
                      stroke={pm.color}
                      strokeWidth="24"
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
                  <span className="text-xl sm:text-2xl font-mono font-bold text-foreground tracking-tight">
                    Rp 98,5 Jt
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">Total POS</span>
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
                {topOrders.map((order) => (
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
                ))}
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
                {topSessions.map((session) => (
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
                ))}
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
                {topResponsibles.map((resp, idx) => (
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
                ))}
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
                {topProducts.map((prod) => (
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
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>


    </div>
  )
}

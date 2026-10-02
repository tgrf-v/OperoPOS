import * as React from "react"
import {
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart,
  RotateCcw,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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

export function DashboardPosReport({ timeRange, onNavigate }: DashboardPosReportProps) {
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

  // Monthly Orders data for SVG line chart matching Odoo
  const monthlyOrders = [
    { month: "Juli 2026", orders: 1480, x: 50, y: 55 },
    { month: "Agustus 2026", orders: 1620, x: 250, y: 35 },
    { month: "September 2026", orders: 1610, x: 450, y: 36 },
    { month: "Oktober 2026", orders: 241, x: 650, y: 170 },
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

      {/* Order berdasarkan Bulan (Line Chart Odoo) */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60">
          <CardTitle className="text-base font-semibold text-foreground">
            Order berdasarkan Bulan
          </CardTitle>
          <CardDescription className="text-xs mt-0.5">
            Tren volume transaksi penjualan kasir Point of Sale per bulan.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[680px]">
              {/* SVG Line Chart */}
              <svg viewBox="0 0 720 220" className="w-full h-52 overflow-visible">
                {/* Y-Axis Grid Lines & Labels */}
                {[1800, 1600, 1400, 1200, 1000, 800, 600, 400, 200, 0].map((val, i) => {
                  const y = 20 + i * 19
                  return (
                    <g key={val}>
                      <line
                        x1="45"
                        y1={y}
                        x2="685"
                        y2={y}
                        stroke="currentColor"
                        className="text-border/60"
                        strokeDasharray={val === 0 ? "0" : "2,2"}
                        strokeWidth="1"
                      />
                      <text
                        x="38"
                        y={y + 3.5}
                        textAnchor="end"
                        className="text-[10px] fill-muted-foreground font-mono"
                      >
                        {val}
                      </text>
                    </g>
                  )
                })}

                {/* Connecting Line */}
                <polyline
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="2.5"
                  points={monthlyOrders.map((d) => `${d.x},${d.y}`).join(" ")}
                />

                {/* Data Points on Line */}
                {monthlyOrders.map((d, i) => (
                  <g key={i}>
                    <circle
                      cx={d.x}
                      cy={d.y}
                      r="4.5"
                      fill="#0284c7"
                      className="stroke-background stroke-2"
                    />
                    <text
                      x={d.x}
                      y={d.y - 10}
                      textAnchor="middle"
                      className="text-[11px] font-mono font-semibold fill-foreground"
                    >
                      {d.orders.toLocaleString("id-ID")}
                    </text>
                  </g>
                ))}

                {/* X-Axis Month Labels */}
                {monthlyOrders.map((d, i) => (
                  <text
                    key={i}
                    x={d.x}
                    y="210"
                    textAnchor="middle"
                    className="text-[11px] fill-muted-foreground font-medium"
                  >
                    {d.month}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </CardContent>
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
              <CardDescription className="text-xs mt-0.5">
                Rincian transaksi, sesi kerja kasir, dan performa staf penjualan.
              </CardDescription>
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

      {/* Quick Action Footer */}
      <div className="flex items-center justify-between p-3.5 rounded-lg border border-border bg-card">
        <div>
          <div className="text-xs font-semibold text-foreground">
            Buka Antrean & Terminal Kasir
          </div>
          <div className="text-[11px] text-muted-foreground">
            Mulai shift baru kasir, kontrol uang tunai awal (*opening cash*), dan cetak struk transaksi.
          </div>
        </div>
        <Button
          size="sm"
          onClick={() => onNavigate("pos")}
          className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
        >
          <ShoppingCart className="size-3.5 mr-1.5" />
          Masuk ke Operasional POS
        </Button>
      </div>
    </div>
  )
}

import {
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  ArrowRight,
  Plus,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardFinanceReportProps {
  timeRange: "today" | "week" | "month"
  onNavigate: (page: PageId) => void
}

export function DashboardFinanceReport({ timeRange, onNavigate }: DashboardFinanceReportProps) {
  // Scorecards matching Odoo Invoicing dashboard
  const scorecards = [
    {
      title: "Difakturkan (Invoiced)",
      value:
        timeRange === "today"
          ? "Rp 6.850.000"
          : timeRange === "week"
          ? "Rp 38.400.000"
          : "Rp 148.600.000",
      trend: "+8,24%",
      trendDirection: "up" as const,
      subtext: "semenjak periode terakhir",
    },
    {
      title: "Rata-rata Faktur (Average Invoice)",
      value: "Rp 4.245.000",
      trend: "+3,12%",
      trendDirection: "up" as const,
      subtext: "semenjak periode terakhir",
    },
    {
      title: "DSO (Days Sales Outstanding)",
      value: "18,4 Hari",
      trend: "-2,10%",
      trendDirection: "up" as const, // Faster DSO is good
      subtext: "rata-rata tempo pelunasan piutang",
    },
  ]

  // Monthly Invoiced Trend matching Odoo
  const monthlyInvoiced = [
    { month: "Juli 2026", amount: 132400000, invoices: 32, x: 50, y: 70 },
    { month: "Agustus 2026", amount: 145800000, invoices: 35, x: 250, y: 45 },
    { month: "September 2026", amount: 148600000, invoices: 36, x: 450, y: 40 },
    { month: "Oktober 2026", amount: 38400000, invoices: 9, x: 650, y: 160 },
  ]

  // Top Invoices matching Odoo
  const topInvoices = [
    {
      invoiceNo: "INV/2026/10/0014",
      customer: "Klinik Pratama Sehat Mandiri",
      date: "01/10/2026",
      dueDate: "15/10/2026",
      amount: 14250000,
      status: "posted",
    },
    {
      invoiceNo: "INV/2026/09/0088",
      customer: "Puskesmas Kelurahan Kemayoran",
      date: "28/09/2026",
      dueDate: "12/10/2026",
      amount: 11800000,
      status: "posted",
    },
    {
      invoiceNo: "INV/2026/09/0074",
      customer: "dr. Hendra Kusuma, Sp.A",
      date: "22/09/2026",
      dueDate: "06/10/2026",
      amount: 9450000,
      status: "paid",
    },
    {
      invoiceNo: "INV/2026/09/0065",
      customer: "Laboratorium Prodia Mitra",
      date: "18/09/2026",
      dueDate: "02/10/2026",
      amount: 8200000,
      status: "paid",
    },
    {
      invoiceNo: "INV/2026/09/0052",
      customer: "Klinik Bersalin Bunda",
      date: "14/09/2026",
      dueDate: "28/09/2026",
      amount: 6750000,
      status: "paid",
    },
  ]

  // Top Categories matching Odoo
  const topCategories = [
    {
      category: "Obat Keras & Resep Dokter (Ethical)",
      amount: 65400000,
      share: 44,
      invoiceCount: 42,
    },
    {
      category: "Obat Bebas & OTC (Over The Counter)",
      amount: 51200000,
      share: 34,
      invoiceCount: 38,
    },
    {
      category: "Sirup & Suplemen Anak",
      amount: 19800000,
      share: 13,
      invoiceCount: 19,
    },
    {
      category: "Alat Kesehatan & Medis",
      amount: 12200000,
      share: 9,
      invoiceCount: 14,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* 3 Odoo Invoicing Scorecards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

      {/* Faktur berdasarkan Bulan (Chart) */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60">
          <CardTitle className="text-base font-semibold text-foreground">
            Faktur berdasarkan Bulan
          </CardTitle>
          <CardDescription className="text-xs mt-0.5">
            Tren total nominal faktur penjualan dan tagihan pelanggan yang diterbitkan per bulan.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[680px]">
              <svg viewBox="0 0 720 220" className="w-full h-52 overflow-visible">
                {/* Y-Axis Grid Lines & Labels */}
                {[160, 120, 80, 40, 0].map((val, i) => {
                  const y = 25 + i * 38
                  return (
                    <g key={val}>
                      <line
                        x1="55"
                        y1={y}
                        x2="685"
                        y2={y}
                        stroke="currentColor"
                        className="text-border/60"
                        strokeDasharray={val === 0 ? "0" : "2,2"}
                        strokeWidth="1"
                      />
                      <text
                        x="48"
                        y={y + 3.5}
                        textAnchor="end"
                        className="text-[10px] fill-muted-foreground font-mono"
                      >
                        {val} Jt
                      </text>
                    </g>
                  )
                })}

                {/* Connecting Line */}
                <polyline
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  points={monthlyInvoiced.map((d) => `${d.x},${d.y}`).join(" ")}
                />

                {/* Data Points */}
                {monthlyInvoiced.map((d, i) => (
                  <g key={i}>
                    <circle
                      cx={d.x}
                      cy={d.y}
                      r="4.5"
                      fill="#059669"
                      className="stroke-background stroke-2"
                    />
                    <text
                      x={d.x}
                      y={d.y - 10}
                      textAnchor="middle"
                      className="text-[11px] font-mono font-semibold fill-foreground"
                    >
                      Rp {(d.amount / 1000000).toFixed(1)} Jt
                    </text>
                  </g>
                ))}

                {/* X-Axis Month Labels */}
                {monthlyInvoiced.map((d, i) => (
                  <text
                    key={i}
                    x={d.x}
                    y="205"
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

      {/* Grid: Top Invoices & Top Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Invoices Table */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Top Faktur</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Faktur penjualan terbesar yang diterbitkan kepada pelanggan atau faskes.
                </CardDescription>
              </div>
              <Button
                size="sm"
                onClick={() => onNavigate("invoicing")}
                className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
              >
                <Plus className="size-3.5 mr-1.5" />
                Buat Faktur
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
                <tr>
                  <th className="p-3 text-left">Faktur</th>
                  <th className="p-3 text-left">Pelanggan</th>
                  <th className="p-3 text-left">Jatuh Tempo</th>
                  <th className="p-3 text-right">Total</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {topInvoices.map((inv) => (
                  <tr key={inv.invoiceNo} className="hover:bg-muted/20 transition-colors">
                    <td className="p-3 font-mono font-medium text-emerald-600 dark:text-emerald-400">
                      {inv.invoiceNo}
                    </td>
                    <td className="p-3 text-foreground font-medium truncate max-w-[140px]">
                      {inv.customer}
                    </td>
                    <td className="p-3 font-mono text-muted-foreground">{inv.dueDate}</td>
                    <td className="p-3 text-right font-mono font-bold text-foreground">
                      Rp {inv.amount.toLocaleString("id-ID")}
                    </td>
                    <td className="p-3 text-center">
                      <StatusBadge
                        variant={inv.status === "paid" ? "success" : "warning"}
                        className="text-[10px]"
                      >
                        {inv.status === "paid" ? "Lunas" : "Belum Lunas"}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Top Categories */}
        <Card className="border-border flex flex-col justify-between">
          <div>
            <CardHeader className="p-4 sm:p-5 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Top Kategori</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Kontribusi kategori produk terhadap total pendapatan yang difakturkan.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4">
              {topCategories.map((cat, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-foreground">{cat.category}</span>
                      <span className="text-[11px] text-muted-foreground ml-2">
                        ({cat.invoiceCount} transaksi)
                      </span>
                    </div>
                    <span className="font-mono font-bold text-foreground">
                      Rp {cat.amount.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${cat.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </div>

          <div className="p-4 border-t border-border/60">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate("invoicing")}
              className="w-full text-xs h-8"
            >
              Lihat Seluruh Buku Piutang & Faktur Pelanggan
              <ArrowRight className="size-3 ml-1.5" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Quick Action Footer */}
      <div className="flex items-center justify-between p-3.5 rounded-lg border border-border bg-card">
        <div>
          <div className="text-xs font-semibold text-foreground">
            Manajemen Buku Piutang & Penagihan
          </div>
          <div className="text-[11px] text-muted-foreground">
            Kelola pembayaran bertahap (*partial payment*), faktur pajak elektronik, dan surat peringatan jatuh tempo.
          </div>
        </div>
        <Button
          size="sm"
          onClick={() => onNavigate("invoicing")}
          className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
        >
          <Receipt className="size-3.5 mr-1.5" />
          Buka Modul Penagihan
        </Button>
      </div>
    </div>
  )
}

import * as React from "react"
import {
  TrendingUp,
  Receipt,
  CreditCard,
  AlertCircle,
  ArrowRight,
  Scale,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatusBadge } from "@/components/common"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardFinanceReportProps {
  onNavigate: (page: PageId) => void
}

export function DashboardFinanceReport({ onNavigate }: DashboardFinanceReportProps) {
  const [period, setPeriod] = React.useState<"month" | "quarter" | "year">("month")

  const agingReceivables = [
    { label: "Lancar (0 - 30 Hari)", amount: 24500000, percent: 70, status: "safe" },
    { label: "Jatuh Tempo 1 - 30 Hari", amount: 8200000, percent: 24, status: "warning" },
    { label: "Jatuh Tempo > 30 Hari", amount: 2100000, percent: 6, status: "danger" },
  ]

  const categoryRevenues = [
    { category: "Obat Bebas & OTC", revenue: 148500000, margin: "28.5%", share: 43 },
    { category: "Obat Keras & Resep Dokter", revenue: 124200000, margin: "24.0%", share: 36 },
    { category: "Alat Kesehatan Medis", revenue: 45100000, margin: "32.0%", share: 13 },
    { category: "Vitamin & Suplemen", revenue: 24350000, margin: "30.0%", share: 8 },
  ]

  const outstandingInvoices = [
    {
      id: "INV/2026/09/0088",
      partner: "Klinik Pratama Sehat Mandiri",
      dueDate: "2026-10-05",
      amount: 14200000,
      paid: 0,
      due: 14200000,
      status: "unpaid",
    },
    {
      id: "INV/2026/09/0064",
      partner: "Puskesmas Sukamaju",
      dueDate: "2026-09-28",
      amount: 8500000,
      paid: 3000000,
      due: 5500000,
      status: "overdue",
    },
    {
      id: "INV/2026/09/0042",
      partner: "dr. Hendra Setiawan, Sp.A",
      dueDate: "2026-10-12",
      amount: 4800000,
      paid: 0,
      due: 4800000,
      status: "unpaid",
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Analitik Penjualan, Margin & Tagihan
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Visibilitas margin laba kotor, komposisi pendapatan kategori obat, dan manajemen umur piutang apotek.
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
            onClick={() => onNavigate("invoicing")}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
          >
            <Receipt className="size-3.5 mr-1.5" />
            Kelola Faktur
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Total Omzet Penjualan</span>
              <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                <TrendingUp className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              Rp 342.150.000
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              +11.4% dibanding bulan sebelumnya
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Estimasi Margin Kotor</span>
              <div className="size-7 rounded-md bg-emerald-600/10 flex items-center justify-center text-emerald-600">
                <Scale className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              26.8% <span className="text-xs font-normal text-muted-foreground">(Rp 91.6M)</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Rata-rata markup harga HET obat
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Total Piutang Faskes</span>
              <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                <Receipt className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              Rp 34.800.000
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Dari 3 rekanan faskes & klinik
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Hutang Dagang PBF</span>
              <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                <CreditCard className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              Rp 18.250.000
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Jatuh tempo dalam 14 hari ke depan
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown: Aging Receivables & Category Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Aging Receivables */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 text-muted-foreground" />
              <div>
                <CardTitle className="text-sm font-semibold">Umur Piutang Faskes (Aging Report)</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Distribusi jatuh tempo tagihan rekanan untuk menjaga arus kas likuiditas.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {agingReceivables.map((ar, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{ar.label}</span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-muted-foreground">{ar.percent}%</span>
                    <span className="font-semibold text-foreground">
                      Rp {ar.amount.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      ar.status === "safe"
                        ? "bg-emerald-600"
                        : ar.status === "warning"
                        ? "bg-amber-500"
                        : "bg-red-600"
                    }`}
                    style={{ width: `${ar.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Revenue by Category */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Komposisi Pendapatan per Kategori</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Kontribusi penjualan dan rerata margin keuntungan tiap lini produk.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {categoryRevenues.map((cr, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{cr.category}</span>
                    <span className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.2 rounded font-mono">
                      Margin {cr.margin}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-muted-foreground">{cr.share}%</span>
                    <span className="font-semibold text-foreground">
                      Rp {cr.revenue.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-700 dark:bg-slate-300 rounded-full"
                    style={{ width: `${cr.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Top Outstanding Invoices */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Daftar Piutang Rekanan Utama</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Faktur terbuka dengan nilai tagihan terbesar yang memerlukan konfirmasi penagihan.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("invoicing")}
            className="text-xs h-7"
          >
            Lihat Semua Faktur
            <ArrowRight className="size-3 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 border-b border-border/60 text-muted-foreground font-medium text-left">
              <tr>
                <th className="p-3">Nomor Faktur</th>
                <th className="p-3">Nama Rekanan / Faskes</th>
                <th className="p-3">Jatuh Tempo</th>
                <th className="p-3 text-right">Nilai Faktur</th>
                <th className="p-3 text-right">Terbayar</th>
                <th className="p-3 text-right">Sisa Tagihan</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {outstandingInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-muted/20">
                  <td className="p-3 font-mono font-medium text-foreground">{inv.id}</td>
                  <td className="p-3 font-medium text-foreground">{inv.partner}</td>
                  <td className="p-3 font-mono text-muted-foreground">{inv.dueDate}</td>
                  <td className="p-3 text-right font-mono text-muted-foreground">
                    Rp {inv.amount.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-right font-mono text-muted-foreground">
                    Rp {inv.paid.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-foreground">
                    Rp {inv.due.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-center">
                    <StatusBadge
                      variant={inv.status === "overdue" ? "danger" : "warning"}
                      className="text-[10px]"
                    >
                      {inv.status === "overdue" ? "Jatuh Tempo" : "Belum Lunas"}
                    </StatusBadge>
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

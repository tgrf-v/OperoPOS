import * as React from "react"
import {
  ShoppingCart,
  Banknote,
  QrCode,
  CreditCard,
  Clock,
  ArrowRight,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatusBadge } from "@/components/common"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardPosReportProps {
  onNavigate: (page: PageId) => void
}

export function DashboardPosReport({ onNavigate }: DashboardPosReportProps) {
  const [period, setPeriod] = React.useState<"today" | "week" | "month">("today")

  const cashierSessions = [
    {
      id: "POS/2026/10/001",
      cashier: "Budi Santoso",
      role: "Kasir Front Desk",
      openedAt: "08:00 WIB",
      openingCash: 500000,
      cashSales: 3450000,
      digitalSales: 4120000,
      closingCash: 3950000,
      status: "closed",
    },
    {
      id: "POS/2026/10/002",
      cashier: "apt. Nurul Aini",
      role: "Apoteker Pengelola",
      openedAt: "13:30 WIB",
      openingCash: 500000,
      cashSales: 2800000,
      digitalSales: 4480000,
      closingCash: 3300000,
      status: "active",
    },
  ]

  const paymentMethods = [
    { name: "Uang Tunai (Cash Laci)", amount: 6250000, percent: 42, icon: Banknote },
    { name: "QRIS Dinamis (GoPay / BCA)", amount: 5643000, percent: 38, icon: QrCode },
    { name: "Kartu Debit / EDC", amount: 2957000, percent: 20, icon: CreditCard },
  ]

  const peakHours = [
    { label: "Pagi (08:00 - 12:00)", transactions: 28, revenue: 2680000, share: 18 },
    { label: "Siang (12:00 - 16:00)", transactions: 22, revenue: 2150000, share: 15 },
    { label: "Sore / Malam (16:00 - 21:00)", transactions: 92, revenue: 10020000, share: 67 },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Laporan & Analitik POS Kasir
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Analisis detail performa penjualan kasir, perputaran kas register, dan tren jam transaksi farmasi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-border p-1 bg-muted/30">
            <button
              onClick={() => setPeriod("today")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                period === "today"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Hari Ini
            </button>
            <button
              onClick={() => setPeriod("week")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                period === "week"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              7 Hari
            </button>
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
          </div>

          <Button
            size="sm"
            onClick={() => onNavigate("pos")}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
          >
            <ShoppingCart className="size-3.5 mr-1.5" />
            Buka Kasir Sekarang
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Total Omzet Kasir</span>
              <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                <Banknote className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              Rp 14.850.000
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Dari 2 sesi kasir yang beroperasi
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Volume Transaksi</span>
              <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                <ShoppingCart className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              142 Struk
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Total 443 strip/unit obat terjual
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Rata-rata Keranjang (Basket)</span>
              <div className="size-7 rounded-md bg-muted/40 flex items-center justify-center text-muted-foreground">
                <TrendingUp className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              Rp 104.577
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Per transaksi pelanggan
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Uang Fisik di Laci</span>
              <div className="size-7 rounded-md bg-emerald-600/10 flex items-center justify-center text-emerald-600">
                <Banknote className="size-4" />
              </div>
            </div>
            <div className="text-xl font-bold font-mono tracking-tight text-foreground mt-2">
              Rp 3.800.000
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Saldo kas aktif saat ini
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown: Payment Methods & Peak Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Breakdown */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Breakdown Metode Pembayaran</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Komposisi transaksi tunai vs pembayaran digital QRIS dan mesin EDC.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {paymentMethods.map((pm, idx) => {
              const Icon = pm.icon
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Icon className="size-3.5 text-muted-foreground" />
                      <span className="font-medium text-foreground">{pm.name}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-muted-foreground">{pm.percent}%</span>
                      <span className="font-semibold text-foreground">
                        Rp {pm.amount.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${pm.percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Peak Hours Analysis */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-muted-foreground" />
              <div>
                <CardTitle className="text-sm font-semibold">Distribusi Jam Sibuk Apotek</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Waktu konsentrasi pembelian obat bebas dan penebusan resep dokter.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {peakHours.map((ph, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{ph.label}</span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-muted-foreground">{ph.transactions} struk</span>
                    <span className="font-semibold text-foreground">
                      Rp {ph.revenue.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-700 dark:bg-slate-300 rounded-full"
                    style={{ width: `${ph.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Cashier Sessions Table */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Daftar Sesi Kas Register Apotek</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Riwayat buka-tutup shift laci kasir dan rekonsiliasi penerimaan harian.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate("pos")}
            className="text-xs h-7"
          >
            Lihat Kasir POS
            <ArrowRight className="size-3 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 border-b border-border/60 text-muted-foreground font-medium text-left">
              <tr>
                <th className="p-3">Nomor Sesi</th>
                <th className="p-3">Kasir Bertugas</th>
                <th className="p-3">Waktu Buka</th>
                <th className="p-3 text-right">Modal Awal</th>
                <th className="p-3 text-right">Penjualan Tunai</th>
                <th className="p-3 text-right">Non-Tunai</th>
                <th className="p-3 text-right">Saldo Akhir</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {cashierSessions.map((session) => (
                <tr key={session.id} className="hover:bg-muted/20">
                  <td className="p-3 font-mono font-medium text-foreground">{session.id}</td>
                  <td className="p-3">
                    <div className="font-medium text-foreground">{session.cashier}</div>
                    <div className="text-[10px] text-muted-foreground">{session.role}</div>
                  </td>
                  <td className="p-3 text-muted-foreground font-mono">{session.openedAt}</td>
                  <td className="p-3 text-right font-mono text-muted-foreground">
                    Rp {session.openingCash.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-right font-mono font-medium text-foreground">
                    Rp {session.cashSales.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-right font-mono font-medium text-foreground">
                    Rp {session.digitalSales.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-foreground">
                    Rp {session.closingCash.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-center">
                    <StatusBadge variant={session.status === "active" ? "success" : "neutral"} className="text-[10px]">
                      {session.status === "active" ? "Shift Berjalan" : "Tutup Shift"}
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

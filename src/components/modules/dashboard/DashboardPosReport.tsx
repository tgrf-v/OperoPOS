import {
  ShoppingCart,
  Banknote,
  QrCode,
  CreditCard,
  Clock,
  CheckCircle2,
  TrendingUp,
  Receipt,
  User,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardPosReportProps {
  timeRange: "today" | "week" | "month"
  onNavigate: (page: PageId) => void
}

export function DashboardPosReport({ timeRange, onNavigate }: DashboardPosReportProps) {
  // Metrics calculated based on timeRange
  const metrics = [
    {
      title: "Total Transaksi POS",
      value: timeRange === "today" ? "142 Struk" : timeRange === "week" ? "986 Struk" : "4.120 Struk",
      subtext: timeRange === "today" ? "+18 transaksi vs kemarin" : "+11.4% vs periode lalu",
      icon: ShoppingCart,
    },
    {
      title: "Rata-rata Nilai Belanja (AOV)",
      value: "Rp 104.577",
      subtext: "Rata-rata 2.7 item per transaksi",
      icon: TrendingUp,
    },
    {
      title: "Unit Obat Terjual",
      value: timeRange === "today" ? "385 Strip/Pcs" : timeRange === "week" ? "2.640 Strip/Pcs" : "11.120 Strip/Pcs",
      subtext: "Dari 82 jenis SKU obat",
      icon: Receipt,
    },
    {
      title: "Setoran Kas Tunai Masuk",
      value: timeRange === "today" ? "Rp 6.850.000" : timeRange === "week" ? "Rp 45.280.000" : "Rp 157.390.000",
      subtext: "Sudah diverifikasi di laci kas",
      icon: Banknote,
    },
  ]

  const paymentMethods = [
    {
      name: "Tunai (Cash IDR)",
      share: 46,
      amount: timeRange === "today" ? 6850000 : 45280000,
      transactions: timeRange === "today" ? 65 : 453,
      icon: Banknote,
    },
    {
      name: "QRIS Dinamis (BCA/Gopay)",
      share: 35,
      amount: timeRange === "today" ? 5200000 : 34450000,
      transactions: timeRange === "today" ? 50 : 345,
      icon: QrCode,
    },
    {
      name: "Kartu Debit EDC (BCA/Mandiri)",
      share: 19,
      amount: timeRange === "today" ? 2800000 : 18690000,
      transactions: timeRange === "today" ? 27 : 188,
      icon: CreditCard,
    },
  ]

  const peakHours = [
    {
      label: "Pagi (08:00 - 12:00)",
      sublabel: "Obat rutin & resep kronis",
      count: 45,
      percentage: 32,
    },
    {
      label: "Siang (12:00 - 16:00)",
      sublabel: "Konsultasi obat bebas (OTC)",
      count: 38,
      percentage: 27,
    },
    {
      label: "Sore & Malam (16:00 - 21:00)",
      sublabel: "Tebus resep klinik & jam sibuk",
      count: 59,
      percentage: 41,
    },
  ]

  const cashierSessions = [
    {
      id: "SES-20261002-01",
      cashier: "Siti Rahmawati",
      terminal: "POS Terminal 01 (Front)",
      openedAt: "08:00 WIB",
      openingCash: 500000,
      totalSales: 8450000,
      countedCash: 4250000,
      discrepancy: 0,
      status: "open",
    },
    {
      id: "SES-20261001-02",
      cashier: "Budi Santoso",
      terminal: "POS Terminal 02 (Resep)",
      openedAt: "Kemarin, 14:00 WIB",
      openingCash: 500000,
      totalSales: 6400000,
      countedCash: 3100000,
      discrepancy: 0,
      status: "closed",
    },
    {
      id: "SES-20261001-01",
      cashier: "Siti Rahmawati",
      terminal: "POS Terminal 01 (Front)",
      openedAt: "Kemarin, 08:00 WIB",
      openingCash: 500000,
      totalSales: 7920000,
      countedCash: 3850000,
      discrepancy: 0,
      status: "closed",
    },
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

      {/* Payment Method Split & Peak Hours Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Distribusi Metode Pembayaran Kasir</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Proporsi transaksi tunai laci vs non-tunai digital periode ini.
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
                    <div className="flex items-center gap-3 font-mono">
                      <span className="text-muted-foreground">{pm.transactions} struk ({pm.share}%)</span>
                      <span className="font-semibold text-foreground">
                        Rp {pm.amount.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                      style={{ width: `${pm.share}%` }}
                    />
                  </div>
                </div>
              )
            })}

            <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs font-semibold">
              <span className="text-muted-foreground">Total Penjualan POS:</span>
              <span className="font-mono text-emerald-600 text-sm">
                Rp{" "}
                {paymentMethods
                  .reduce((acc, p) => acc + p.amount, 0)
                  .toLocaleString("id-ID")}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Jam Transaksi Tersibuk (Peak Hours)</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Pola kedatangan pelanggan apotek untuk penjadwalan shift staf kasir.
                </CardDescription>
              </div>
              <Clock className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {peakHours.map((ph, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-medium text-foreground">{ph.label}</span>
                    <span className="text-muted-foreground text-[11px] block">{ph.sublabel}</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-semibold text-foreground">{ph.count} struk</span>
                    <span className="text-muted-foreground text-[11px] block">{ph.percentage}% beban</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-800 dark:bg-slate-300 rounded-full transition-all duration-500"
                    style={{ width: `${ph.percentage}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="p-3 rounded-md border border-border/60 bg-muted/20 text-xs text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
              <span>Shift sore (16:00 - 21:00) membutuhkan 2 petugas aktif untuk melayani tebus resep.</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cashier Sessions & Drawer Reconciliation */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-semibold">Rekap Sesi Kasir & Rekonsiliasi Kas Laci</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Pencatatan kas modal awal, total omzet sesi, dan audit selisih kas fisik.
              </CardDescription>
            </div>
            <Button
              size="sm"
              onClick={() => onNavigate("pos")}
              className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
            >
              <ShoppingCart className="size-3.5 mr-1.5" />
              Buka Terminal Kasir
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
              <tr>
                <th className="p-3 text-left">Kode Sesi</th>
                <th className="p-3 text-left">Kasir Petugas</th>
                <th className="p-3 text-left">Terminal</th>
                <th className="p-3 text-left">Waktu Buka</th>
                <th className="p-3 text-right">Modal Awal</th>
                <th className="p-3 text-right">Total Transaksi</th>
                <th className="p-3 text-right">Fisik Kas Laci</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {cashierSessions.map((session) => (
                <tr key={session.id} className="hover:bg-muted/20 transition-colors">
                  <td className="p-3 font-mono font-semibold text-foreground">{session.id}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="size-5 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                        <User className="size-3" />
                      </div>
                      <span className="font-medium text-foreground">{session.cashier}</span>
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground">{session.terminal}</td>
                  <td className="p-3 text-muted-foreground font-mono">{session.openedAt}</td>
                  <td className="p-3 text-right font-mono text-muted-foreground">
                    Rp {session.openingCash.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-right font-mono font-semibold text-foreground">
                    Rp {session.totalSales.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-right font-mono font-semibold text-emerald-600">
                    Rp {session.countedCash.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-center">
                    <StatusBadge
                      variant={session.status === "open" ? "success" : "neutral"}
                      className="text-[10px]"
                    >
                      {session.status === "open" ? "Sesi Aktif" : "Selesai (Balance)"}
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

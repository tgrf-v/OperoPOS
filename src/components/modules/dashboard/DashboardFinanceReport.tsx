import {
  Receipt,
  CreditCard,
  Building2,
  Calendar,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Percent,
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
  const metrics = [
    {
      title: "Estimasi Margin Laba Kotor",
      value: "28.4%",
      subtext: timeRange === "today" ? "Laba Rp 4.217.400" : "Laba Rp 97.190.000",
      icon: Percent,
    },
    {
      title: "Total Piutang Belum Tertagih",
      value: "Rp 28.500.000",
      subtext: "Dari 8 mitra faskes & klinik",
      icon: Receipt,
    },
    {
      title: "Hutang Tagihan Pemasok PBF",
      value: "Rp 42.100.000",
      subtext: "5 faktur jatuh tempo bulan ini",
      icon: CreditCard,
    },
    {
      title: "Rasio Kolektibilitas Tagihan",
      value: "92.6%",
      subtext: "+3.2% efisiensi penagihan",
      icon: ShieldCheck,
    },
  ]

  const categoryMargins = [
    {
      category: "Obat Keras & Resep Dokter (Ethical)",
      revenue: timeRange === "today" ? 6534000 : 150546000,
      margin: "34.5%",
      share: 44,
      desc: "Antibiotik, kardiovaskular, antidiabetes",
    },
    {
      category: "Obat Bebas & OTC (Over The Counter)",
      revenue: timeRange === "today" ? 5643000 : 130017000,
      margin: "24.2%",
      share: 38,
      desc: "Analgesik, flu/batuk, maag, vitamin",
    },
    {
      category: "Sirup & Suplemen Anak",
      revenue: timeRange === "today" ? 1782000 : 41058000,
      margin: "26.0%",
      share: 12,
      desc: "Multivitamin, sirup demam & batuk",
    },
    {
      category: "Alat Kesehatan & Medis Dasar",
      revenue: timeRange === "today" ? 891000 : 20529000,
      margin: "21.5%",
      share: 6,
      desc: "Perban, kassa steril, termometer",
    },
  ]

  const agingReceivables = [
    { bucket: "Lancar (0 - 30 Hari)", amount: 21200000, percentage: 74, color: "bg-emerald-600" },
    { bucket: "Tempo Ringan (31 - 60 Hari)", amount: 5800000, percentage: 20, color: "bg-amber-600" },
    { bucket: "Menunggak (> 60 Hari)", amount: 1500000, percentage: 6, color: "bg-red-600" },
  ]

  const topDebtors = [
    {
      partner: "Klinik Pratama Sehat Bersama",
      invoiceNo: "INV/2026/09/0012",
      dueDate: "05 Okt 2026",
      amount: 12450000,
      status: "posted",
    },
    {
      partner: "Puskesmas Kelurahan Kemayoran",
      invoiceNo: "INV/2026/09/0018",
      dueDate: "10 Okt 2026",
      amount: 8650000,
      status: "posted",
    },
    {
      partner: "Klinik Gigi & Umum Dr. Handoko",
      invoiceNo: "INV/2026/08/0091",
      dueDate: "25 Sep 2026",
      amount: 4200000,
      status: "partial",
    },
    {
      partner: "Laboratorium Kimia Medika",
      invoiceNo: "INV/2026/08/0084",
      dueDate: "15 Sep 2026",
      amount: 3200000,
      status: "partial",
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

      {/* Margin Breakdown & Aging Receivables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Margin by Category */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Kontribusi Omzet & Margin per Kategori Obat</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Analisis margin kotor dari masing-masing golongan produk farmasi.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {categoryMargins.map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-medium text-foreground">{item.category}</span>
                    <span className="text-[11px] text-muted-foreground block">{item.desc}</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-semibold text-foreground">
                      Rp {item.revenue.toLocaleString("id-ID")}
                    </span>
                    <span className="text-[11px] text-emerald-600 block font-medium">
                      Margin {item.margin}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                    style={{ width: `${item.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Aging Receivables */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Analisis Umur Piutang (Aging Report)</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Klasifikasi tanggal jatuh tempo tagihan invoice ke faskes dan rekanan.
                </CardDescription>
              </div>
              <Calendar className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {agingReceivables.map((ar, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{ar.bucket}</span>
                  <div className="text-right font-mono">
                    <span className="font-semibold text-foreground">
                      Rp {ar.amount.toLocaleString("id-ID")}
                    </span>
                    <span className="text-muted-foreground text-[11px] block">{ar.percentage}% dari piutang</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${ar.color} rounded-full transition-all duration-500`}
                    style={{ width: `${ar.percentage}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="p-3 rounded-md border border-border/60 bg-muted/20 text-xs text-muted-foreground flex items-center gap-2">
              <AlertCircle className="size-4 text-amber-600 shrink-0" />
              <span>Terdapat Rp 1.500.000 piutang menunggak &gt; 60 hari yang memerlukan rekonsiliasi faktur.</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Outstanding Invoices */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-semibold">Tagihan & Piutang Terbesar Butuh Follow-Up</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Daftar rekanan dengan nilai invoice tertinggi untuk jadwal penagihan.
              </CardDescription>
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
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
              <tr>
                <th className="p-3 text-left">Nama Rekanan / Faskes</th>
                <th className="p-3 text-left">Nomor Dokumen</th>
                <th className="p-3 text-left">Jatuh Tempo</th>
                <th className="p-3 text-right">Nilai Tagihan</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {topDebtors.map((debtor, idx) => (
                <tr key={idx} className="hover:bg-muted/20 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="size-5 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                        <Building2 className="size-3" />
                      </div>
                      <span className="font-medium text-foreground">{debtor.partner}</span>
                    </div>
                  </td>
                  <td className="p-3 font-mono text-muted-foreground">{debtor.invoiceNo}</td>
                  <td className="p-3 font-mono text-muted-foreground">{debtor.dueDate}</td>
                  <td className="p-3 text-right font-mono font-semibold text-foreground">
                    Rp {debtor.amount.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 text-center">
                    <StatusBadge
                      variant={debtor.status === "partial" ? "warning" : "neutral"}
                      className="text-[10px]"
                    >
                      {debtor.status === "partial" ? "Jatuh Tempo" : "Posted"}
                    </StatusBadge>
                  </td>
                  <td className="p-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onNavigate("invoicing")}
                      className="h-6 text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Detail
                      <ArrowRight className="size-3 ml-1" />
                    </Button>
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

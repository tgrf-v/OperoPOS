import * as React from "react"
import {
  Building2,
  DollarSign,
  Clock,
  CreditCard,
  Phone,
  Mail,
  ArrowRight,
  ShieldCheck,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common"
import type { Contact } from "@/data/mockData"
import { contactsService } from "@/services/contactsService"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardVendorsReportProps {
  timeRange: "today" | "week" | "month"
  onNavigate: (page: PageId) => void
}

export function DashboardVendorsReport({ timeRange, onNavigate }: DashboardVendorsReportProps) {
  const [contacts, setContacts] = React.useState<Contact[]>([])

  React.useEffect(() => {
    async function fetchContacts() {
      const data = await contactsService.getContacts()
      if (data && data.length > 0) setContacts(data)
    }
    fetchContacts()
  }, [])

  const vendorContacts = contacts.filter((c) => c.role === "vendor" || c.role === "both")

  const metrics = [
    {
      title: "Mitra PBF & Vendor Aktif",
      value: `${vendorContacts.length} Distributor`,
      subtext: "Terverifikasi CDOB & Kemenkes",
      icon: Building2,
    },
    {
      title: "Total Tagihan Pemasok (Hutang)",
      value:
        timeRange === "today"
          ? "Rp 4.500.000"
          : timeRange === "week"
          ? "Rp 18.250.000"
          : "Rp 36.400.000",
      subtext: "Hutang dagang berjalan",
      icon: CreditCard,
    },
    {
      title: "Rata-rata Lead Time Pengiriman",
      value: "2,3 Hari",
      subtext: "Dari PO terbit hingga barang tiba",
      icon: Clock,
    },
    {
      title: "Tingkat Kepatuhan CDOB / Faktur",
      value: "98,8%",
      subtext: "Kesesuaian no batch & tanggal ED",
      icon: ShieldCheck,
    },
  ]

  const topVendors = [
    {
      name: "PT Kimia Farma Trading & Distribution",
      category: "BUMN Farmasi / Generik",
      spend: 54200000,
      share: 38,
      ordersCount: 14,
      onTimeRate: "98%",
      pic: "Bpk. Bambang Sutrisno",
      phone: "021-3847700",
    },
    {
      name: "PT Kalbe Farma Tbk",
      category: "Etikal & OTC Premium",
      spend: 42100000,
      share: 30,
      ordersCount: 11,
      onTimeRate: "96%",
      pic: "Ibu Ratna Dewi",
      phone: "021-4287388",
    },
    {
      name: "PT Sanbe Farma",
      category: "Antibiotik & Injeksi",
      spend: 28300000,
      share: 20,
      ordersCount: 8,
      onTimeRate: "95%",
      pic: "Bpk. Dedi Supriyadi",
      phone: "022-6011400",
    },
    {
      name: "PT Enseval Putera Megatrading",
      category: "Distributor Multinasional",
      spend: 18200000,
      share: 12,
      ordersCount: 5,
      onTimeRate: "97%",
      pic: "Ibu Lilis Suryani",
      phone: "021-4609042",
    },
  ]

  // Bills due soon
  const pendingVendorBills = [
    {
      billNumber: "BILL/2026/10/004",
      vendor: "PT Kimia Farma Trading & Distribution",
      dueDate: "2026-10-10",
      amount: 6250000,
      status: "unpaid",
    },
    {
      billNumber: "BILL/2026/10/008",
      vendor: "PT Kalbe Farma Tbk",
      dueDate: "2026-10-14",
      amount: 4800000,
      status: "unpaid",
    },
    {
      billNumber: "BILL/2026/10/012",
      vendor: "PT Sanbe Farma",
      dueDate: "2026-10-18",
      amount: 3400000,
      status: "unpaid",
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

      {/* Top Vendors by Spend & Vendor Bills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Vendors List */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Pemasok Terbesar Berdasarkan Belanja</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {topVendors.map((vendor, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-foreground">{vendor.name}</div>
                    <div className="text-[11px] text-muted-foreground">{vendor.category} &bull; OTD: {vendor.onTimeRate}</div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-semibold text-foreground">
                      Rp {vendor.spend.toLocaleString("id-ID")}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {vendor.ordersCount} Pesanan
                    </div>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${vendor.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Vendor Bills Due Soon */}
        <Card className="border-border flex flex-col justify-between">
          <div>
            <CardHeader className="p-4 sm:p-5 border-b border-border/60">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Tagihan Pemasok Mendekati Jatuh Tempo</CardTitle>
                </div>
                <Button
                  size="sm"
                  onClick={() => onNavigate("invoicing")}
                  className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
                >
                  <DollarSign className="size-3.5 mr-1.5" />
                  Bayar Tagihan
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-3 space-y-2">
              {pendingVendorBills.map((bill, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-md border border-border/60 text-xs bg-muted/20"
                >
                  <div>
                    <div className="font-mono font-semibold text-foreground text-[11px]">
                      {bill.billNumber}
                    </div>
                    <div className="text-muted-foreground text-[11px] truncate max-w-[200px]">
                      {bill.vendor}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      Jatuh Tempo: {bill.dueDate}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-semibold text-foreground text-[11px]">
                      Rp {bill.amount.toLocaleString("id-ID")}
                    </div>
                    <StatusBadge variant="warning" className="text-[10px] px-1.5 py-0 mt-0.5">
                      Belum Lunas
                    </StatusBadge>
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
              Lihat Seluruh Buku Hutang Pemasok
            </Button>
          </div>
        </Card>
      </div>

      {/* Verified Vendor Directory */}
      <Card className="border-border">
        <CardHeader className="p-4 sm:p-5 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-sm font-semibold">Direktori Kontak & Rekening Bank Pemasok</CardTitle>
            </div>
            <Button
              size="sm"
              onClick={() => onNavigate("contacts")}
              className="h-8 text-xs bg-foreground text-background font-medium hover:bg-foreground/90 shadow-xs"
            >
              <Building2 className="size-3.5 mr-1.5" />
              Kelola Kontak Rekanan
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground font-medium">
              <tr>
                <th className="p-3 text-left">Nama Distributor / PBF</th>
                <th className="p-3 text-left">Kota Operasional</th>
                <th className="p-3 text-left">Kontak Perusahaan</th>
                <th className="p-3 text-left">Rekening Bank</th>
                <th className="p-3 text-right">Total Transaksi</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {vendorContacts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-xs text-muted-foreground">
                    Belum ada distributor atau vendor PBF yang terdaftar.
                  </td>
                </tr>
              ) : (
                vendorContacts.map((v) => (
                  <tr key={v.id} className="hover:bg-muted/20 transition-colors">
                    <td className="p-3">
                      <div className="font-medium text-foreground">{v.name}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{v.taxId || "NPWP Terlampir"}</div>
                    </td>
                    <td className="p-3 text-muted-foreground">{v.city}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
                        <Phone className="size-3" />
                        <span>{v.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground text-[11px]">
                        <Mail className="size-3" />
                        <span className="truncate max-w-[140px]">{v.email}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-foreground text-[11px]">{v.bankName || "BCA"}</div>
                      <div className="font-mono text-muted-foreground text-[11px]">{v.bankAccount || "-"}</div>
                    </td>
                    <td className="p-3 text-right font-mono font-medium text-foreground">
                      {v.totalTransactions} Transaksi
                    </td>
                    <td className="p-3 text-center">
                      <StatusBadge variant="success" className="text-[10px]">
                        Aktif
                      </StatusBadge>
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onNavigate("contacts")}
                        className="h-6 text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        Detail
                        <ArrowRight className="size-3 ml-1" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

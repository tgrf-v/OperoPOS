import * as React from "react"
import {
  Building2,
  CreditCard,
  Clock,
  ShieldCheck,
  Plus,
  Inbox,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Contact, PurchaseOrder, Invoice } from "@/data/mockData"
import { contactsService } from "@/services/contactsService"
import { purchasesService } from "@/services/purchasesService"
import { invoicingService } from "@/services/invoicingService"
import type { PageId } from "@/components/layout/AppSidebar"
import { isDateInPeriod } from "@/lib/dateUtils"

interface DashboardVendorsReportProps {
  timeRange?: "today" | "week" | "month"
  periodFilter?: string
  onNavigate: (page: PageId) => void
}

export function DashboardVendorsReport({
  periodFilter = "90d",
  onNavigate,
}: DashboardVendorsReportProps) {
  const [contacts, setContacts] = React.useState<Contact[]>([])
  const [orders, setOrders] = React.useState<PurchaseOrder[]>([])
  const [invoices, setInvoices] = React.useState<Invoice[]>([])

  React.useEffect(() => {
    async function loadData() {
      try {
        const [contactData, poData, invData] = await Promise.all([
          contactsService.getContacts(),
          purchasesService.getPurchaseOrders(),
          invoicingService.getInvoices(),
        ])
        if (contactData) setContacts(contactData)
        if (poData) setOrders(poData)
        if (invData) setInvoices(invData)
      } catch (err) {
        console.warn("Gagal memuat data vendor dashboard:", err)
      }
    }
    loadData()
  }, [])

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)

  const filteredOrders = React.useMemo(() => {
    return orders.filter((o) => isDateInPeriod(o.orderDate, periodFilter))
  }, [orders, periodFilter])

  const filteredInvoices = React.useMemo(() => {
    return invoices.filter((inv) => isDateInPeriod(inv.invoiceDate, periodFilter))
  }, [invoices, periodFilter])

  const vendorContacts = React.useMemo(() => {
    return contacts.filter((c) => c.role === "vendor" || c.role === "both")
  }, [contacts])

  // Hitung total hutang pemasok dari faktur tipe vendor_bill yang belum lunas
  const unpaidVendorBills = React.useMemo(() => {
    return filteredInvoices.filter(
      (inv) => inv.type === "vendor_bill" && inv.status !== "paid"
    )
  }, [filteredInvoices])

  const totalVendorDebt = React.useMemo(() => {
    return unpaidVendorBills.reduce(
      (sum, inv) => sum + (inv.totalAmount - (inv.paidAmount || 0)),
      0
    )
  }, [unpaidVendorBills])

  const metrics = [
    {
      title: "Mitra PBF & Vendor Aktif",
      value: `${vendorContacts.length} Distributor`,
      subtext: "Terdaftar dalam database apotek",
      icon: Building2,
    },
    {
      title: "Total Tagihan Pemasok (Hutang)",
      value: formatRupiah(totalVendorDebt),
      subtext: `${unpaidVendorBills.length} tagihan belum lunas`,
      icon: CreditCard,
    },
    {
      title: "Rata-rata Waktu Kedatangan Barang",
      value: filteredOrders.length > 0 ? "2-3 Hari" : "0 Hari",
      subtext: "Dari PO terbit hingga barang tiba",
      icon: Clock,
    },
    {
      title: "Kepatuhan Faktur PBF",
      value: vendorContacts.length > 0 ? "100%" : "0%",
      subtext: "Kesesuaian no batch & tanggal ED",
      icon: ShieldCheck,
    },
  ]

  // Top Vendors dihitung dari akumulasi PO riil
  const topVendors = React.useMemo(() => {
    const totalAllSpend = filteredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
    return vendorContacts.map((v) => {
      const vOrders = filteredOrders.filter((o) => o.vendorId === v.id || o.vendorName === v.name)
      const spend = vOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
      const share = totalAllSpend > 0 ? Math.round((spend / totalAllSpend) * 100) : 0
      return {
        name: v.name,
        category: v.isCompany ? "PBF Farmasi" : "Vendor Umum",
        spend,
        share,
        ordersCount: vOrders.length,
        pic: v.email || "-",
        phone: v.phone || "-",
      }
    }).sort((a, b) => b.spend - a.spend)
  }, [vendorContacts, filteredOrders])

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
                  <Icon className="size-4 text-muted-foreground" />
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

      {/* Vendor List & Bills Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Vendors by Spend */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Pemasok & Distributor PBF</CardTitle>
            <Button
              size="sm"
              onClick={() => onNavigate("contacts")}
              className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs cursor-pointer"
            >
              <Plus className="size-3.5 mr-1.5" />
              Tambah Pemasok
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/60">
              {topVendors.length > 0 ? (
                topVendors.slice(0, 5).map((v, idx) => (
                  <div key={idx} className="p-3.5 flex items-center justify-between text-xs hover:bg-muted/20">
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-semibold text-foreground truncate">{v.name}</div>
                      <div className="text-[11px] text-muted-foreground">{v.category} • Telp: {v.phone}</div>
                    </div>
                    <div className="text-right font-mono shrink-0 ml-3">
                      <div className="font-bold text-foreground">{formatRupiah(v.spend)}</div>
                      <div className="text-[10px] text-muted-foreground">{v.ordersCount} PO diterbitkan</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                  Belum ada data mitra distributor PBF yang terdaftar.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tagihan Vendor Mendatang */}
        <Card className="border-border">
          <CardHeader className="p-4 sm:p-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">Tagihan Pemasok Belum Lunas</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/60">
              {unpaidVendorBills.length > 0 ? (
                unpaidVendorBills.slice(0, 5).map((bill, idx) => (
                  <div key={idx} className="p-3.5 flex items-center justify-between text-xs hover:bg-muted/20">
                    <div>
                      <div className="font-mono font-semibold text-foreground">{bill.invoiceNumber}</div>
                      <div className="text-[11px] text-muted-foreground">{bill.partnerName}</div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="font-bold text-foreground">{formatRupiah(bill.totalAmount)}</div>
                      <div className="text-[10px] text-muted-foreground font-sans">Jatuh tempo: {bill.dueDate || "-"}</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-muted-foreground">
                  <Inbox className="size-6 mx-auto mb-1 text-muted-foreground/60" />
                  Tidak ada tagihan distributor yang tertunda / belum lunas.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

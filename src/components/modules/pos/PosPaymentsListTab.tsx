import * as React from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/common"
import { posService } from "@/services/posService"
import type { PosPaymentRecord, PaymentMethodType } from "./types"

export function PosPaymentsListTab() {
  const [payments, setPayments] = React.useState<PosPaymentRecord[]>([])
  const [searchQuery, setSearchQuery] = React.useState("")
  const [methodFilter, setMethodFilter] = React.useState<string>("all")

  React.useEffect(() => {
    async function loadPayments() {
      const data = await posService.getPayments()
      setPayments(data)
    }
    loadPayments()
  }, [])

  const filteredPayments = payments.filter((pay) => {
    const matchesSearch =
      pay.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.cashierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.methodLabel.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesMethod = methodFilter === "all" || pay.method === methodFilter
    return matchesSearch && matchesMethod
  })

  // Hitung total per channel pembayaran
  const totalCash = payments.filter((p) => p.method === "cash").reduce((s, p) => s + p.amount, 0)
  const totalQris = payments.filter((p) => p.method === "qris").reduce((s, p) => s + p.amount, 0)
  const totalTransfer = payments.filter((p) => p.method === "transfer").reduce((s, p) => s + p.amount, 0)
  const totalPlatforms = payments
    .filter((p) => ["halodoc", "bu_doctor", "bu_apotek"].includes(p.method))
    .reduce((s, p) => s + p.amount, 0)
  const grandTotalPayments = filteredPayments.reduce((s, p) => s + p.amount, 0)

  const getMethodBadge = (method: PaymentMethodType, label: string) => {
    if (method === "cash") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border border-border bg-muted text-foreground">
          {label}
        </span>
      )
    }
    if (method === "qris") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
          {label}
        </span>
      )
    }
    if (method === "transfer") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border border-blue-500/30 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
          {label}
        </span>
      )
    }
    // halodoc / bu_doctor / bu_apotek
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border border-purple-500/30 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
        {label}
      </span>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Buku Pembayaran POS (POS Payments)
          </h2>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
            Total Pembayaran Terfilter
          </span>
          <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
            Rp {grandTotalPayments.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* KPI 4 Kotak Ringkasan Metode Bayar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3 rounded-lg border border-border bg-card">
          <div className="text-[10px] text-muted-foreground font-semibold uppercase">Tunai (Laci Kas)</div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">
            Rp {totalCash.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="p-3 rounded-lg border border-border bg-card">
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase">QRIS Apotek</div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">
            Rp {totalQris.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="p-3 rounded-lg border border-border bg-card">
          <div className="text-[10px] text-muted-foreground font-semibold uppercase">Transfer Bank</div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">
            Rp {totalTransfer.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="p-3 rounded-lg border border-border bg-card">
          <div className="text-[10px] text-muted-foreground font-semibold uppercase">Platform Online (Halodoc/Bu Doc)</div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">
            Rp {totalPlatforms.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no order, struk, kasir..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-lg border border-border bg-card self-start sm:self-auto overflow-x-auto text-xs">
          {[
            { id: "all", label: "Semua" },
            { id: "cash", label: "Tunai" },
            { id: "qris", label: "QRIS" },
            { id: "transfer", label: "Transfer" },
            { id: "halodoc", label: "Halodoc" },
            { id: "bu_doctor", label: "Bu Doctor" },
            { id: "bu_apotek", label: "Bu Apotek" },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMethodFilter(m.id)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                methodFilter === m.id
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabel Pembayaran Odoo */}
      <div className="border border-border rounded-lg overflow-hidden bg-background">
        <table className="w-full text-xs">
          <thead className="bg-muted/40 border-b border-border text-muted-foreground font-semibold select-none">
            <tr>
              <th className="py-2.5 px-3 text-left">Waktu Pembayaran</th>
              <th className="py-2.5 px-3 text-left">Referensi Order</th>
              <th className="py-2.5 px-3 text-left">Nomor Struk</th>
              <th className="py-2.5 px-3 text-left">Kasir</th>
              <th className="py-2.5 px-3 text-left">Metode Pembayaran</th>
              <th className="py-2.5 px-3 text-right">Jumlah Uang Masuk</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {filteredPayments.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-muted-foreground">
                  Tidak ada catatan pembayaran yang sesuai filter.
                </td>
              </tr>
            ) : (
              filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                  <td className="py-2.5 px-3 font-mono text-muted-foreground">
                    {p.paymentDate}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {p.orderNumber}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-foreground">
                    {p.receiptNumber}
                  </td>
                  <td className="py-2.5 px-3 text-foreground font-medium">
                    {p.cashierName}
                  </td>
                  <td className="py-2.5 px-3">
                    {getMethodBadge(p.method, p.methodLabel)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                    Rp {p.amount.toLocaleString("id-ID")}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <StatusBadge variant="success">Berhasil</StatusBadge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

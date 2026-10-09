import * as React from "react"
import {
  ArrowLeft,
  Printer,
  ShoppingCart,
  CreditCard,
  Building2,
  Coins,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/common/StatusBadge"
import { DocumentChatter, ActionModal, type ChatterLogItem } from "@/components/common"
import type { PosSession, PosPaymentRecord } from "./types"
import { posService } from "@/services/posService"
import { GENERATED_ORDERS_DATA, type OrderRowData } from "./PosOrdersListTab"
import { PosZReportThermalReceipt } from "./PosZReportThermalReceipt"
import { useSettings } from "@/hooks/useSettings"

interface PosSessionFormViewProps {
  session: PosSession
  onBack: () => void
  onContinueSelling?: (registerId: string) => void
  onCloseSession?: (registerId: string) => void
}

export function PosSessionFormView({
  session,
  onBack,
  onContinueSelling,
  onCloseSession,
}: PosSessionFormViewProps) {
  const settings = useSettings()
  const [activeTab, setActiveTab] = React.useState<"orders" | "payments" | "notes">("orders")
  const [orders, setOrders] = React.useState<OrderRowData[]>([])
  const [payments, setPayments] = React.useState<PosPaymentRecord[]>([])
  const [isZReportModalOpen, setIsZReportModalOpen] = React.useState(false)

  React.useEffect(() => {
    async function loadData() {
      try {
        const allPayments = await posService.getPayments()
        const allOrders = GENERATED_ORDERS_DATA

        // Filter order terkait sesi ini atau fallback kasir terkait
        let sessOrders = allOrders.filter(
          (o: OrderRowData) => o.sessionId === session.id || o.sessionId === session.sessionNumber
        )
        if (sessOrders.length === 0) {
          sessOrders = allOrders.filter((o: OrderRowData) => o.cashierName === session.responsibleName)
        }
        if (sessOrders.length === 0) {
          sessOrders = allOrders.slice(0, Math.min(session.ordersCount || 12, allOrders.length))
        }

        // Filter pembayaran terkait sesi ini
        let sessPayments = allPayments.filter(
          (p: PosPaymentRecord) => p.sessionId === session.id || p.cashierName === session.responsibleName
        )
        if (sessPayments.length === 0) {
          sessPayments = allPayments.slice(0, Math.min(session.ordersCount || 12, allPayments.length))
        }

        setOrders(sessOrders)
        setPayments(sessPayments)
      } catch (err) {
        console.error("Error loading session orders & payments:", err)
      }
    }

    loadData()
  }, [session])

  // Total pembayaran masuk
  const totalPaymentsAmount = React.useMemo(() => {
    if (payments.length > 0) {
      return payments.reduce((sum, p) => sum + p.amount, 0)
    }
    return session.totalSales
  }, [payments, session.totalSales])

  // Hitung saldo akhir sistem
  const theoreticalClosing = session.openingBalance + session.cashSales
  const actualClosing = session.closingBalance ?? theoreticalClosing
  const difference = session.difference ?? (actualClosing - theoreticalClosing)

  // Log awal Chatter
  const initialChatterLogs = React.useMemo<ChatterLogItem[]>(() => {
    const logs: ChatterLogItem[] = []
    if (session.status === "closed") {
      logs.push({
        id: `log-closed-${session.id}`,
        author: session.responsibleName,
        timestamp: session.closingDate || "Waktu Penutupan",
        dateGroup: "Penutupan Sesi & Rekonsiliasi",
        type: "status_change",
        content: `Sesi ${session.sessionNumber} resmi ditutup. Saldo akhir fisik kas: Rp ${actualClosing.toLocaleString("id-ID")}.${
          difference === 0
            ? " Rekonsiliasi kas pas (Rp 0)."
            : ` Selisih kas fisik: ${difference > 0 ? "+" : ""}Rp ${difference.toLocaleString("id-ID")}.`
        }`,
      })
    }
    logs.push({
      id: `log-opened-${session.id}`,
      author: session.responsibleName,
      timestamp: session.openingDate,
      dateGroup: "Pembukaan Shift Kasir",
      type: "status_change",
      content: `Sesi kasir dibuka di register ${session.registerName} dengan modal kas awal Rp ${session.openingBalance.toLocaleString("id-ID")}.`,
    })
    return logs
  }, [session, actualClosing, difference])

  return (
    <div className="flex flex-col gap-5 animate-in fade-in-0 duration-200 ease-out">
      {/* Baris 1: Breadcrumb Navigasi & Statusbar Chevron Ala Odoo */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-border">
        {/* Breadcrumb Kiri */}
        <div className="flex items-center gap-2 text-sm">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            className="h-8 px-2.5 text-xs font-semibold cursor-pointer border-border hover:bg-muted"
          >
            <ArrowLeft className="size-3.5 mr-1" />
            <span>Riwayat Sesi Kasir</span>
          </Button>
          <span className="text-muted-foreground">/</span>
          <span className="font-mono font-bold text-foreground text-xs sm:text-sm">
            {session.sessionNumber}
          </span>
        </div>

        {/* Chevron Alur Tahapan Sesi Odoo (Opened -> Closing Control -> Closed) */}
        <div className="inline-flex items-center self-start lg:self-auto rounded-md overflow-hidden border border-border bg-background p-0.5 select-none">
          {/* Stage 1: Aktif Berjalan (Opened) */}
          <div
            className={`relative h-8 px-4 text-xs font-semibold flex items-center justify-center transition-all ${
              session.status === "opened"
                ? "bg-emerald-600 text-white z-20 font-bold shadow-xs"
                : "bg-transparent text-muted-foreground z-10"
            }`}
            style={{
              clipPath: "polygon(0% 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 0% 100%)",
            }}
          >
            Aktif Berjalan (Opened)
          </div>

          {/* Stage 2: Selesai Ditutup (Closed) */}
          <div
            className={`relative -ml-2.5 h-8 pl-5 pr-4 text-xs font-semibold flex items-center justify-center transition-all ${
              session.status === "closed"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 z-20 shadow-xs font-bold"
                : "bg-transparent text-muted-foreground z-10"
            }`}
            style={{
              clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 10px 50%)",
            }}
          >
            Selesai Ditutup (Closed)
          </div>
        </div>
      </div>

      {/* Baris 2: Tombol Aksi Sesi (Action Buttons) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {session.status === "opened" && onContinueSelling && (
            <Button
              type="button"
              size="sm"
              onClick={() => onContinueSelling(session.registerId)}
              className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
            >
              <ShoppingCart className="size-3.5 mr-1.5" />
              <span>Lanjutkan Kasir (Continue Selling)</span>
            </Button>
          )}

          {session.status === "opened" && onCloseSession && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onCloseSession(session.registerId)}
              className="h-8 text-xs font-semibold cursor-pointer border-border hover:bg-muted"
            >
              <Coins className="size-3.5 mr-1.5" />
              <span>Tutup Sesi (Close Session)</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsZReportModalOpen(true)}
            className="h-8 text-xs font-medium cursor-pointer border-border hover:bg-muted"
          >
            <Printer className="size-3.5 mr-1.5" />
            <span>Cetak Laporan Sesi (Z-Report)</span>
          </Button>
        </div>

        <div className="text-xs text-muted-foreground font-mono">
          ID: {session.id}
        </div>
      </div>

      {/* Sheet / Formulir Utama Sesi Ala Odoo */}
      <div className="bg-card border border-border rounded-lg p-5 sm:p-7 shadow-xs space-y-6">
        {/* Header Sheet: Judul Sesi & Smart Buttons Kanan Atas */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-6 border-b border-border">
          <div>
            <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase block mb-1">
              Lembar Sesi Kasir & Rekonsiliasi Kas
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold font-mono text-foreground tracking-tight">
              {session.sessionNumber}
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge variant={session.status === "opened" ? "success" : "neutral"}>
                {session.status === "opened" ? "Shift Sedang Aktif" : "Shift Telah Ditutup"}
              </StatusBadge>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">{session.registerName}</span>
            </div>
          </div>

          {/* Odoo Smart Buttons Box (Stat Buttons Kanan Atas) */}
          <div className="flex items-center gap-2 self-start flex-wrap">
            {/* Stat Button: Pesanan */}
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`flex items-center gap-3 px-3.5 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                activeTab === "orders"
                  ? "border-emerald-600 bg-card shadow-xs ring-1 ring-emerald-600/30"
                  : "border-border bg-card hover:bg-muted/10"
              }`}
            >
              <ShoppingCart className="size-4 text-emerald-600" />
              <div>
                <div className="text-sm font-bold font-mono text-foreground leading-tight">
                  {session.ordersCount || orders.length}
                </div>
                <div className="text-[10px] text-muted-foreground font-medium uppercase">
                  Pesanan (Orders)
                </div>
              </div>
            </button>

            {/* Stat Button: Pembayaran Masuk */}
            <button
              type="button"
              onClick={() => setActiveTab("payments")}
              className={`flex items-center gap-3 px-3.5 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                activeTab === "payments"
                  ? "border-emerald-600 bg-card shadow-xs ring-1 ring-emerald-600/30"
                  : "border-border bg-card hover:bg-muted/10"
              }`}
            >
              <CreditCard className="size-4 text-foreground" />
              <div>
                <div className="text-sm font-bold font-mono text-foreground leading-tight">
                  Rp {totalPaymentsAmount.toLocaleString("id-ID")}
                </div>
                <div className="text-[10px] text-muted-foreground font-medium uppercase">
                  Total Bayar (Payments)
                </div>
              </div>
            </button>

            {/* Stat Button: Register Info */}
            <div className="flex items-center gap-3 px-3.5 py-2 rounded-lg border border-border bg-card">
              <Building2 className="size-4 text-muted-foreground" />
              <div>
                <div className="text-xs font-semibold text-foreground leading-tight">
                  Reg #{session.registerId}
                </div>
                <div className="text-[10px] text-muted-foreground font-medium uppercase">
                  Pos Register
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Informasi Finansial Kas (Grid 2 Kolom Odoo) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-2">
          {/* Kolom Kiri: Metadata Operasional Sesi */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-foreground uppercase tracking-wider">
              Informasi Operasional Shift
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-muted-foreground block text-[11px] mb-0.5">
                  Kasir Penanggung Jawab
                </span>
                <span className="font-semibold text-foreground">
                  {session.responsibleName}
                </span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px] mb-0.5">
                  Point of Sale (Register)
                </span>
                <span className="text-foreground">
                  {session.registerName}
                </span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px] mb-0.5">
                  Waktu Pembukaan Sesi
                </span>
                <span className="font-mono text-foreground">
                  {session.openingDate}
                </span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px] mb-0.5">
                  Waktu Penutupan Sesi
                </span>
                <span className="font-mono text-foreground">
                  {session.closingDate || "Masih berlangsung (Aktif)"}
                </span>
              </div>

              {session.notes && (
                <div>
                  <span className="text-muted-foreground block text-[11px] mb-0.5">
                    Catatan Shift Sesi
                  </span>
                  <span className="text-muted-foreground italic">
                    "{session.notes}"
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Kolom Kanan: Rekonsiliasi Kas (Cash Control Matrix) */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-foreground uppercase tracking-wider">
              Rekonsiliasi Kas & Kontrol Saldo
            </h2>

            <div className="rounded-lg border border-border/80 p-4 bg-card space-y-2.5 text-xs font-mono shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Modal Kas Awal (Opening Balance):</span>
                <span className="font-semibold text-foreground">
                  Rp {session.openingBalance.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">+ Transaksi Tunai (Cash Sales):</span>
                <span className="font-semibold text-foreground">
                  Rp {session.cashSales.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="flex items-center justify-between text-muted-foreground">
                <span>+ Transaksi Non-Tunai (QRIS / Bank / App):</span>
                <span>Rp {session.nonCashSales.toLocaleString("id-ID")}</span>
              </div>

              <div className="border-t border-border/80 pt-2 flex items-center justify-between">
                <span className="text-muted-foreground font-sans">Total Seluruh Omzet Penjualan:</span>
                <span className="font-bold text-foreground">
                  Rp {session.totalSales.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="border-t border-border/80 pt-2 flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Saldo Kas Fisik Seharusnya:</span>
                <span className="font-medium text-foreground">
                  Rp {theoreticalClosing.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Saldo Kas Fisik Dihitung Kasir:</span>
                <span className="font-bold text-foreground">
                  Rp {actualClosing.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="border-t border-border pt-2 flex items-center justify-between font-semibold">
                <span className="font-sans">Selisih Kas Fisik (Difference):</span>
                {difference === 0 ? (
                  <span className="text-muted-foreground">Pas (Rp 0)</span>
                ) : difference < 0 ? (
                  <span className="text-destructive">
                    -Rp {Math.abs(difference).toLocaleString("id-ID")}
                  </span>
                ) : (
                  <span className="text-foreground">
                    +Rp {difference.toLocaleString("id-ID")}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Notebook / Tab Rincian Bawah Ala Odoo */}
        <div className="pt-2">
          {/* Tab Navigation */}
          <div className="flex items-center gap-6 border-b border-border">
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`pb-2.5 text-xs font-semibold transition-colors cursor-pointer border-b-2 ${
                activeTab === "orders"
                  ? "border-emerald-600 text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Daftar Pesanan ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("payments")}
              className={`pb-2.5 text-xs font-semibold transition-colors cursor-pointer border-b-2 ${
                activeTab === "payments"
                  ? "border-emerald-600 text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Mutasi Pembayaran ({payments.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("notes")}
              className={`pb-2.5 text-xs font-semibold transition-colors cursor-pointer border-b-2 ${
                activeTab === "notes"
                  ? "border-emerald-600 text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Catatan Rekonsiliasi & Serah Terima
            </button>
          </div>

          {/* Konten Tab Orders */}
          {activeTab === "orders" && (
            <div className="pt-4 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-border text-muted-foreground font-medium">
                  <tr>
                    <th className="py-2.5 px-3">Nomor Order</th>
                    <th className="py-2.5 px-3">Waktu</th>
                    <th className="py-2.5 px-3">Kasir</th>
                    <th className="py-2.5 px-3">Pelanggan</th>
                    <th className="py-2.5 px-3">Metode</th>
                    <th className="py-2.5 px-3 text-right">Total Transaksi</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-muted-foreground">
                        Belum ada pesanan transaksi pada sesi ini.
                      </td>
                    </tr>
                  ) : (
                    orders.map((o) => (
                      <tr key={o.id} className="hover:bg-muted/20">
                        <td className="py-2.5 px-3 font-mono font-semibold text-foreground">
                          {o.orderNumber}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-muted-foreground">
                          {o.createdAt}
                        </td>
                        <td className="py-2.5 px-3 text-foreground font-medium">
                          {o.cashierName || session.responsibleName}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground">
                          {o.customerName}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border border-border bg-muted/60 text-foreground">
                            {o.paymentMethod || "cash"}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-foreground">
                          Rp {(o.totalAmount || 0).toLocaleString("id-ID")}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <StatusBadge variant="success">Lunas</StatusBadge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Konten Tab Payments */}
          {activeTab === "payments" && (
            <div className="pt-4 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-border text-muted-foreground font-medium">
                  <tr>
                    <th className="py-2.5 px-3">Waktu Transaksi</th>
                    <th className="py-2.5 px-3">Nomor Order</th>
                    <th className="py-2.5 px-3">Nomor Struk</th>
                    <th className="py-2.5 px-3">Metode Kasir</th>
                    <th className="py-2.5 px-3">Kasir</th>
                    <th className="py-2.5 px-3 text-right">Jumlah Masuk</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-muted-foreground">
                        Belum ada mutasi pembayaran tercatat pada sesi ini.
                      </td>
                    </tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.id} className="hover:bg-muted/20">
                        <td className="py-2.5 px-3 font-mono text-muted-foreground">
                          {p.paymentDate}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-foreground">
                          {p.orderNumber}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-muted-foreground">
                          {p.receiptNumber}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border border-border bg-muted/60 text-foreground">
                            {p.methodLabel}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-foreground font-medium">
                          {p.cashierName}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-foreground">
                          Rp {p.amount.toLocaleString("id-ID")}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <StatusBadge variant="success">Lunas</StatusBadge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Konten Tab Notes */}
          {activeTab === "notes" && (
            <div className="pt-4 space-y-3">
              <div className="p-4 rounded-lg border border-border/80 bg-card text-xs space-y-2 shadow-2xs">
                <span className="font-semibold text-foreground block">
                  Catatan Rekonsiliasi Kasir & Shift:
                </span>
                <p className="text-muted-foreground">
                  {session.notes || "Tidak ada catatan khusus yang dilampirkan pada sesi shift ini."}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chatter Log Aktivitas & Catatan Internal Odoo */}
      <div className="bg-card border border-border rounded-lg p-4 sm:p-6 shadow-xs">
        <DocumentChatter
          documentId={session.id}
          documentType="pos_session"
          initialLogs={initialChatterLogs}
        />
      </div>

      {/* Modal Pratinjau Cetak Struk Thermal Z-Report */}
      <ActionModal
        open={isZReportModalOpen}
        onOpenChange={setIsZReportModalOpen}
        title="Laporan Penutupan Kasir (Z-Report)"
        confirmLabel="Cetak Struk Thermal"
        onConfirm={() => window.print()}
        cancelLabel="Tutup"
        size="md"
      >
        <div className="flex flex-col items-center">
          <div className="w-full max-h-[70vh] overflow-y-auto p-3 bg-neutral-100 dark:bg-neutral-900 rounded-lg flex justify-center">
            <PosZReportThermalReceipt
              session={session}
              orders={orders}
              payments={payments}
              pharmacyName={settings.receipt?.headerLine || settings.company?.name || "OperoPOS Farma"}
              pharmacyAddress={settings.company?.address || "Jalan Wonorejo Selatan I Kav 102"}
              pharmacyPhone={settings.company?.phone || "081245712002"}
            />
          </div>
          <p className="text-[11px] text-muted-foreground pt-3 text-center">
            Format cetak roll thermal kasir (58mm/80mm). Klik tombol Cetak untuk mengirim dokumen ke mesin pencetak struk kasir.
          </p>
        </div>
      </ActionModal>
    </div>
  )
}

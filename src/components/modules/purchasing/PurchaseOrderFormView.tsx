import * as React from "react"
import {
  ArrowLeft,
  FileText,
  Send,
  Printer,
  XCircle,
  Truck,
  Receipt,
  Plus,
  Trash2,
  Star,
  Check,
  ShoppingCart,
  Lock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormSelect, DatePicker, DocumentChatter, type ChatterLogItem } from "@/components/common"
import type { PurchaseOrder, Contact, Product } from "@/data/mockData"
import { settingsService } from "@/services/settingsService"

interface PurchaseOrderFormViewProps {
  order: PurchaseOrder | null
  vendors: Contact[]
  products: Product[]
  onBack: () => void
  onSave?: (order: PurchaseOrder) => void
  onCreateBill?: (order: PurchaseOrder) => void
  onConfirmPo?: (order: PurchaseOrder) => void
}

interface FormLineItem {
  id: string
  productId: string
  productName: string
  quantity: number
  receivedQty: number
  billedQty: number
  uom: string
  unitPrice: number
  taxRate: number
  subtotal: number
}

const UOM_OPTIONS = [
  { value: "Strip", label: "Strip" },
  { value: "Box", label: "Box" },
  { value: "Botol", label: "Botol" },
  { value: "Tablet", label: "Tablet" },
  { value: "Kapsul", label: "Kapsul" },
  { value: "Tube", label: "Tube" },
  { value: "Sachet", label: "Sachet" },
  { value: "Fls", label: "Fls (Flask)" },
  { value: "Vial", label: "Vial" },
  { value: "Ampul", label: "Ampul" },
  { value: "Pcs", label: "Pcs" },
]

const normalizeDate = (d?: string) => {
  if (!d) return new Date().toISOString().slice(0, 10)
  if (d.includes("/")) {
    const parts = d.split("/")
    if (parts.length === 3) return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`
  }
  return d
}

export function PurchaseOrderFormView({
  order,
  vendors,
  products,
  onBack,
  onSave,
  onCreateBill,
  onConfirmPo,
}: PurchaseOrderFormViewProps) {
  // Metadata form
  const [vendorId, setVendorId] = React.useState(() => {
    if (!order) return vendors[0]?.id || ""
    const matched = vendors.find((v) => v.id === order.vendorId || v.name === order.vendorName)
    return matched ? matched.id : order.vendorId || vendors[0]?.id || ""
  })
  const [vendorRef, setVendorRef] = React.useState(
    order?.id ? `REF-${order.orderNumber.replace(/[^0-9]/g, "").slice(-4)}` : ""
  )
  const [orderDate, setOrderDate] = React.useState(() => normalizeDate(order?.orderDate))
  const [expectedArrival, setExpectedArrival] = React.useState(() =>
    normalizeDate(order?.expectedArrival || new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10))
  )
  const [isStarred, setIsStarred] = React.useState(false)
  const [status, setStatus] = React.useState<"draft" | "sent" | "po_confirmed" | "done" | "cancelled">(
    order?.status || "draft"
  )
  const isLocked =
    status === "po_confirmed" ||
    status === "done" ||
    order?.receiptStatus === "received" ||
    order?.billingStatus === "billed"
  const [activeTab, setActiveTab] = React.useState<"products" | "other">("products")
  const [emailNotice, setEmailNotice] = React.useState(false)

  // Dynamic default purchase tax rate from settings
  const defaultPurchaseTaxRate = React.useMemo(() => {
    try {
      return settingsService.getSettings().purchasing?.defaultPurchaseTaxRate ?? 11
    } catch {
      return 11
    }
  }, [])

  // Line items
  const [lines, setLines] = React.useState<FormLineItem[]>(() => {
    const initialTax = (() => {
      try {
        return settingsService.getSettings().purchasing?.defaultPurchaseTaxRate ?? 11
      } catch {
        return 11
      }
    })()
    if (order && order.items.length > 0) {
      return order.items.map((it) => {
        const matched = products.find((p) => p.id === it.productId || p.name === it.productName)
        return {
          id: it.id,
          productId: matched ? matched.id : it.productId,
          productName: it.productName,
          quantity: it.orderedQty,
          receivedQty: it.receivedQty,
          billedQty: it.billedQty,
          uom: it.uom,
          unitPrice: it.unitPrice,
          taxRate: initialTax,
          subtotal: it.subtotal,
        }
      })
    }
    const defaultProd = products[0]
    return [
      {
        id: `line-${Date.now()}-1`,
        productId: defaultProd?.id || "prod-1",
        productName: defaultProd?.name || "Paracetamol 500mg Tablet",
        quantity: 50,
        receivedQty: 0,
        billedQty: 0,
        uom: defaultProd?.uom || "Strip",
        unitPrice: defaultProd?.buyPrice || 4500,
        taxRate: initialTax,
        subtotal: 50 * (defaultProd?.buyPrice || 4500),
      },
    ]
  })

  // Log catatan & audit trail untuk Chatter
  const [chatterLogs, setChatterLogs] = React.useState<ChatterLogItem[]>(() => {
    if (!order) {
      return [
        {
          id: `log-init-${Date.now()}`,
          author: "Apoteker Dewi",
          timestamp: "Baru saja",
          dateGroup: "Hari ini",
          type: "status_change",
          content: "Draft Permintaan Penawaran (RFQ) baru dibuat",
        },
      ]
    }

    const logs: ChatterLogItem[] = []

    // Jika sudah ada status po_confirmed
    if (order.status === "po_confirmed" || order.status === "done") {
      logs.push({
        id: "log-1",
        author: "Cahya",
        timestamp: "2 hari yang lalu",
        dateGroup: "Riwayat Aktivitas",
        type: "status_change",
        content: "Permintaan Penawaran disetujui -> Order Pembelian Resmi (PO)",
      })
    }

    // Jika barang diterima sebagian atau penuh
    if (order.receiptStatus !== "pending") {
      logs.push({
        id: "log-2",
        author: "Budi (Gudang)",
        timestamp: "3 hari yang lalu",
        dateGroup: "Riwayat Aktivitas",
        type: "audit",
        title: "Kuantitas yang diterima telah diupdate",
        changes: order.items.map((it) => ({
          field: `${it.productName}`,
          oldVal: "0",
          newVal: `${it.receivedQty} ${it.uom}`,
        })),
      })
    }

    // Log pembuatan awal
    logs.push({
      id: "log-3",
      author: "Cahya",
      timestamp: "4 hari yang lalu",
      dateGroup: "01 Oktober 2026",
      type: "status_change",
      content: `Order Pembelian ${order.orderNumber} dibuat untuk ${order.vendorName}`,
    })

    return logs
  })

  // Kalkulasi total
  const subtotalBeforeTax = lines.reduce((sum, line) => sum + line.subtotal, 0)
  const taxAmount = lines.reduce(
    (sum, line) => sum + Math.round(line.subtotal * ((line.taxRate ?? defaultPurchaseTaxRate) / 100)),
    0
  )
  const grandTotal = subtotalBeforeTax + taxAmount

  // Handle baris obat
  const handleAddLine = () => {
    const prod = products[0]
    const newLine: FormLineItem = {
      id: `line-${Date.now()}-${Math.random()}`,
      productId: prod?.id || "",
      productName: prod?.name || "Produk Obat Baru",
      quantity: 10,
      receivedQty: 0,
      billedQty: 0,
      uom: prod?.uom || "Strip",
      unitPrice: prod?.buyPrice || 10000,
      taxRate: defaultPurchaseTaxRate,
      subtotal: 10 * (prod?.buyPrice || 10000),
    }
    setLines([...lines, newLine])
  }

  const handleUpdateLine = (index: number, field: keyof FormLineItem, val: any) => {
    const next = [...lines]
    const current = { ...next[index] }

    if (field === "productId") {
      const p = products.find((pr) => pr.id === val)
      if (p) {
        current.productId = p.id
        current.productName = p.name
        current.uom = p.uom
        current.unitPrice = p.buyPrice
        current.subtotal = current.quantity * p.buyPrice
      }
    } else if (field === "quantity") {
      const q = Math.max(1, Number(val) || 1)
      current.quantity = q
      current.subtotal = q * current.unitPrice
    } else if (field === "unitPrice") {
      const pr = Math.max(0, Number(val) || 0)
      current.unitPrice = pr
      current.subtotal = current.quantity * pr
    } else if (field === "uom") {
      current.uom = String(val)
    }

    next[index] = current
    setLines(next)
  }

  const handleRemoveLine = (index: number) => {
    if (lines.length <= 1) return
    setLines(lines.filter((_, i) => i !== index))
  }

  // Aksi Konfirmasi PO Resmi
  const handleConfirmOrder = () => {
    setStatus("po_confirmed")
    const newLog: ChatterLogItem = {
      id: `log-confirm-${Date.now()}`,
      author: "Apoteker (Admin)",
      timestamp: "Baru saja",
      dateGroup: "Hari ini",
      type: "status_change",
      content: "Permintaan Penawaran dikonfirmasi menjadi Order Pembelian Resmi (PO)",
    }
    setChatterLogs([newLog, ...chatterLogs])

    if (order && onConfirmPo) {
      onConfirmPo({
        ...order,
        status: "po_confirmed",
        totalAmount: grandTotal,
      })
    }
  }

  // Aksi Kirim Email
  const handleSendEmail = () => {
    setEmailNotice(true)
    const newLog: ChatterLogItem = {
      id: `log-email-${Date.now()}`,
      author: "Apoteker (Admin)",
      timestamp: "Baru saja",
      dateGroup: "Hari ini",
      type: "note",
      title: "Email Terkirim",
      content: `Dokumen PO dikirim via email ke ${currentVendor?.email || "sales@" + (currentVendor?.name.toLowerCase().replace(/\s+/g, "") || "vendor") + ".com"}`,
    }
    setChatterLogs([newLog, ...chatterLogs])
    setTimeout(() => setEmailNotice(false), 3000)
  }

  // Aksi Simpan PO
  const handleSaveDocument = () => {
    const selectedV = vendors.find((v) => v.id === vendorId) || vendors[0]
    const savedOrder: PurchaseOrder = {
      id: order?.id || `po-${Date.now()}`,
      orderNumber: order?.orderNumber || `PO/2026/10/${Math.floor(1000 + Math.random() * 9000)}`,
      vendorId: selectedV?.id || "cont-1",
      vendorName: selectedV?.name || "PT PBF Apotek",
      orderDate,
      expectedArrival,
      items: lines.map((l) => ({
        id: l.id,
        productId: l.productId,
        productName: l.productName,
        orderedQty: l.quantity,
        receivedQty: l.receivedQty,
        billedQty: l.billedQty,
        uom: l.uom,
        unitPrice: l.unitPrice,
        subtotal: l.subtotal,
      })),
      totalAmount: grandTotal,
      status,
      receiptStatus: order?.receiptStatus || "pending",
      billingStatus: order?.billingStatus || "no_bill",
    }

    if (onSave) onSave(savedOrder)
  }

  const currentVendor = vendors.find((v) => v.id === vendorId) || vendors[0]
  const displayOrderNumber = order?.orderNumber || "PO/2026/10/DRAFT"

  return (
    <div className="space-y-4">
      {/* =========================================================
          1. HEADER KONTROL ATAS DOKUMEN (ODOO FORM VIEW TOPBAR)
          ========================================================= */}
      <div className="bg-card border border-border rounded-xl p-3 sm:p-4 shadow-2xs space-y-3">
        {/* Baris 1: Breadcrumb Navigasi & Tombol Aksi Dokumen */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-border">
          {/* Breadcrumb Kiri dengan Back Button */}
          <div className="flex items-center gap-2 text-sm">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onBack}
              className="h-8 px-2.5 text-xs font-semibold cursor-pointer border-border hover:bg-muted"
            >
              <ArrowLeft className="size-3.5 mr-1" />
              <span>Daftar Pembelian</span>
            </Button>
            <span className="text-muted-foreground">/</span>
            <span className="font-mono font-bold text-foreground">
              {displayOrderNumber}
            </span>
          </div>

          {/* Status Pipeline Tracker Kanan (Odoo Arrow Chevron Statusbar) */}
          <div className="flex items-center overflow-x-auto self-start lg:self-auto py-0.5">
            {/* Stage 1: RFQ / PPW */}
            <button
              type="button"
              disabled={isLocked}
              onClick={() => !isLocked && setStatus("draft")}
              className={`relative h-8 px-4 text-xs font-semibold flex items-center justify-center transition-all ${
                isLocked ? "cursor-default" : "cursor-pointer"
              } ${
                status === "draft"
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 z-30 shadow-xs"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 z-10"
              }`}
              style={{
                clipPath: "polygon(0% 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 0% 100%)",
              }}
            >
              Permintaan Penawaran (PPW)
            </button>

            {/* Stage 2: Sent */}
            <button
              type="button"
              disabled={isLocked}
              onClick={() => !isLocked && setStatus("sent")}
              className={`relative -ml-2.5 h-8 pl-5 pr-4 text-xs font-semibold flex items-center justify-center transition-all ${
                isLocked ? "cursor-default" : "cursor-pointer"
              } ${
                status === "sent"
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 z-30 shadow-xs"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 z-20"
              }`}
              style={{
                clipPath: "polygon(0% 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 0% 100%, 10px 50%)",
              }}
            >
              PPW Dikirim
            </button>

            {/* Stage 3: Confirmed PO */}
            <button
              type="button"
              disabled={isLocked}
              onClick={() => setStatus("po_confirmed")}
              className={`relative -ml-2.5 h-8 pl-5 pr-4 text-xs font-semibold flex items-center justify-center transition-all ${
                isLocked ? "cursor-default" : "cursor-pointer"
              } ${
                status === "po_confirmed" || status === "done"
                  ? "bg-emerald-600 text-white z-30 font-bold shadow-xs"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 z-10"
              }`}
              style={{
                clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 10px 50%)",
              }}
            >
              Order Pembelian Resmi
            </button>
          </div>
        </div>

        {/* Baris 2: Tombol Aksi Alur Kerja Odoo (Action Buttons) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Tombol Buat Tagihan Vendor */}
            {status === "po_confirmed" && order?.billingStatus !== "billed" && (
              <Button
                type="button"
                size="sm"
                onClick={() => order && onCreateBill && onCreateBill(order)}
                className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
              >
                <FileText className="size-3.5 mr-1.5" />
                <span>Buat Tagihan (Create Bill)</span>
              </Button>
            )}

            {/* Tombol Konfirmasi PO (Jika masih draf) */}
            {!isLocked && (
              <Button
                type="button"
                size="sm"
                onClick={handleConfirmOrder}
                className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
              >
                <Check className="size-3.5 mr-1.5" />
                <span>Konfirmasi PO</span>
              </Button>
            )}

            {/* Tombol Kirim Email */}
            {!isLocked && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSendEmail}
                className="h-8 text-xs font-medium cursor-pointer"
              >
                <Send className="size-3.5 mr-1.5" />
                <span>Kirim Melalui Email</span>
              </Button>
            )}

            {/* Tombol Cetak Dokumen */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="h-8 text-xs font-medium cursor-pointer"
            >
              <Printer className="size-3.5 mr-1.5" />
              <span>Cetak PO</span>
            </Button>

            {/* Tombol Batal */}
            {!isLocked && status !== "cancelled" && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStatus("cancelled")}
                className="h-8 text-xs text-muted-foreground hover:text-destructive cursor-pointer"
              >
                <XCircle className="size-3.5 mr-1" />
                <span>Batal</span>
              </Button>
            )}
          </div>

          {/* Tombol Simpan Perubahan (Hanya jika belum locked / masih draft) */}
          {!isLocked ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleSaveDocument}
                className="h-8 px-4 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 cursor-pointer shadow-xs"
              >
                <span>Simpan Dokumen</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-muted border border-border text-[11px] font-mono font-medium text-foreground flex items-center gap-1.5">
                <Lock className="size-3 text-muted-foreground" />
                <span>Dokumen Terkunci (Locked)</span>
              </span>
            </div>
          )}
        </div>

        {/* Notifikasi feedback email */}
        {emailNotice && (
          <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-600/30 p-2 rounded-lg flex items-center gap-2">
            <Check className="size-3.5 shrink-0" />
            <span>Dokumen Order Pembelian telah berhasil dikirim ke vendor via email.</span>
          </div>
        )}
      </div>

      {/* =========================================================
          2. LAYOUT SPLIT DUA KOLOM: LEMBAR DOKUMEN (70%) + CHATTER (30%)
          ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* -------------------------------------------------------
            KOLOM KIRI: LEMBAR DOKUMEN (DOCUMENT SHEET / 8 KOLOM)
            ------------------------------------------------------- */}
        <div className="lg:col-span-8 bg-card border border-border rounded-xl p-5 sm:p-7 shadow-xs space-y-6">
          {/* Smart Buttons Odoo di Pojok Kanan Atas Sheet */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-border/80 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsStarred(!isStarred)}
                className="p-1 text-muted-foreground hover:text-amber-500 cursor-pointer transition-colors"
                title="Tandai Dokumen Bintang"
              >
                <Star
                  className={`size-5 ${
                    isStarred ? "text-amber-500 fill-amber-500" : "text-muted-foreground/60"
                  }`}
                />
              </button>
              <h2 className="text-2xl sm:text-3xl font-mono font-bold text-foreground tracking-tight">
                {displayOrderNumber}
              </h2>
            </div>

            {/* Smart Buttons Odoo (Stat Buttons Kotak Vertikal) */}
            <div className="flex items-center rounded-lg border border-border bg-card shadow-2xs overflow-hidden divide-x divide-border">
              {/* Stat Button: Penerimaan Gudang */}
              <button
                type="button"
                className="h-12 px-3.5 py-1 hover:bg-muted/50 transition-colors flex items-center gap-2.5 text-left cursor-pointer"
                title="Dokumen penerimaan gudang"
              >
                <Truck className="size-4.5 text-emerald-600 shrink-0" />
                <div>
                  <span className="block font-mono font-bold text-sm text-foreground leading-none">
                    {order?.receiptStatus === "received" ? "1 Selesai" : "1"}
                  </span>
                  <span className="block text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mt-1">
                    Penerimaan
                  </span>
                </div>
              </button>

              {/* Stat Button: Tagihan Vendor */}
              <button
                type="button"
                className="h-12 px-3.5 py-1 hover:bg-muted/50 transition-colors flex items-center gap-2.5 text-left cursor-pointer"
                title="Faktur tagihan vendor"
              >
                <Receipt
                  className={`size-4.5 shrink-0 ${
                    order?.billingStatus === "billed" ? "text-emerald-600" : "text-muted-foreground"
                  }`}
                />
                <div>
                  <span className="block font-mono font-bold text-sm text-foreground leading-none">
                    {order?.billingStatus === "billed" ? "1 Terbit" : "0"}
                  </span>
                  <span className="block text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mt-1">
                    Tagihan
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Form Header: Metadata 2 Kolom (Pemasok & Tanggal) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Kolom Form Kiri */}
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                  Pemasok (PBF / Distributor)
                </label>
                {isLocked ? (
                  <p className="font-sans font-semibold text-xs text-foreground py-1">
                    {currentVendor?.name || "Pemasok PBF"}
                  </p>
                ) : (
                  <FormSelect
                    value={vendorId}
                    onValueChange={setVendorId}
                    options={vendors.map((v) => ({
                      value: v.id,
                      label: v.name,
                    }))}
                    placeholder="Pilih Pemasok Obat..."
                  />
                )}
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                  Referensi Pemasok
                </label>
                {isLocked ? (
                  <p className="font-mono text-xs text-foreground py-1">
                    {vendorRef || "-"}
                  </p>
                ) : (
                  <Input
                    value={vendorRef}
                    onChange={(e) => setVendorRef(e.target.value)}
                    placeholder="Misal: REF-PV-2026-99"
                    className="h-8 text-xs font-mono"
                  />
                )}
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-0.5">
                  Mata Uang
                </label>
                <p className="font-mono font-semibold text-xs text-foreground py-1">
                  IDR &bull; Indonesian Rupiah
                </p>
              </div>
            </div>

            {/* Kolom Form Kanan */}
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                  Tanggal Konfirmasi Order
                </label>
                {isLocked ? (
                  <p className="font-mono text-xs text-foreground py-1">
                    {orderDate}
                  </p>
                ) : (
                  <DatePicker
                    value={orderDate}
                    onChange={setOrderDate}
                    className="h-8 text-xs"
                  />
                )}
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                  Kedatangan Diharapkan
                </label>
                {isLocked ? (
                  <p className="font-mono text-xs text-foreground py-1">
                    {expectedArrival}
                  </p>
                ) : (
                  <DatePicker
                    value={expectedArrival}
                    onChange={setExpectedArrival}
                    className="h-8 text-xs"
                  />
                )}
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-0.5">
                  Syarat Pembayaran
                </label>
                <p className="font-sans font-medium text-xs text-foreground py-1">
                  Net 30 Hari (Jatuh Tempo Faktur)
                </p>
              </div>
            </div>
          </div>

          {/* Notebook Tabs ala Odoo: Tab Produk & Tab Informasi Lainnya */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 border-b border-border text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className={`pb-2 px-1 border-b-2 cursor-pointer transition-colors ${
                  activeTab === "products"
                    ? "border-emerald-600 text-foreground font-bold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Produk Obat
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("other")}
                className={`pb-2 px-1 border-b-2 cursor-pointer transition-colors ${
                  activeTab === "other"
                    ? "border-emerald-600 text-foreground font-bold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Informasi Lainnya
              </button>
            </div>

            {/* KONTEN TAB 1: TABEL PRODUK OBAT */}
            {activeTab === "products" && (
              <div className="space-y-3">
                <div className="border border-border rounded-lg overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-transparent border-b border-border text-muted-foreground font-medium">
                      <tr>
                        <th className="p-2.5 text-left min-w-[200px]">Produk Obat</th>
                        <th className="p-2.5 text-right w-20">Kuantitas</th>
                        <th className="p-2.5 text-right w-16">Diterima</th>
                        <th className="p-2.5 text-right w-16">Ditagih</th>
                        <th className="p-2.5 text-left min-w-[105px]">Satuan</th>
                        <th className="p-2.5 text-right min-w-[120px]">Harga Beli</th>
                        <th className="p-2.5 text-center w-20">Pajak</th>
                        <th className="p-2.5 text-right min-w-[130px]">Subtotal</th>
                        <th className="p-2.5 w-10 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50 font-mono">
                      {lines.map((line, idx) => (
                        <tr key={line.id} className="hover:bg-muted/20 transition-colors">
                          {/* Nama Produk */}
                          <td className="p-2 font-sans">
                            {isLocked ? (
                              <span className="font-medium text-foreground text-xs block truncate max-w-[220px]">
                                {line.productName}
                              </span>
                            ) : (
                              <FormSelect
                                value={line.productId}
                                onValueChange={(val) => handleUpdateLine(idx, "productId", val)}
                                options={products.map((p) => ({
                                  value: p.id,
                                  label: p.name,
                                }))}
                                className="h-7 text-xs"
                              />
                            )}
                          </td>

                          {/* Kuantitas */}
                          <td className="p-2 text-right">
                            {isLocked ? (
                              <span className="font-mono text-xs text-foreground block">
                                {line.quantity}
                              </span>
                            ) : (
                              <Input
                                type="number"
                                min="1"
                                value={line.quantity}
                                onChange={(e) => handleUpdateLine(idx, "quantity", e.target.value)}
                                className="h-7 text-xs text-right font-mono p-1"
                              />
                            )}
                          </td>

                          {/* Diterima */}
                          <td className="p-2 text-right">
                            {line.receivedQty > 0 ? (
                              <span
                                className={`inline-flex items-center justify-end px-2 py-0.5 rounded font-mono font-bold text-xs ${
                                  line.receivedQty >= line.quantity
                                    ? "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-600/30"
                                    : "bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 border border-amber-500/30"
                                }`}
                              >
                                {line.receivedQty}
                              </span>
                            ) : (
                              <span className="font-mono text-xs text-muted-foreground/60">0</span>
                            )}
                          </td>

                          {/* Ditagih */}
                          <td className="p-2 text-right">
                            {line.billedQty > 0 ? (
                              <span className="inline-flex items-center justify-end px-2 py-0.5 rounded font-mono font-bold text-xs bg-muted text-foreground border border-border">
                                {line.billedQty}
                              </span>
                            ) : (
                              <span className="font-mono text-xs text-muted-foreground/60">0</span>
                            )}
                          </td>

                          {/* Satuan UoM */}
                          <td className="p-2 font-sans min-w-[105px]">
                            {isLocked ? (
                              <span className="text-muted-foreground text-xs block">
                                {line.uom}
                              </span>
                            ) : (
                              <FormSelect
                                value={line.uom}
                                onValueChange={(val) => handleUpdateLine(idx, "uom", val)}
                                options={UOM_OPTIONS}
                                className="h-7 text-xs w-full"
                              />
                            )}
                          </td>

                          {/* Harga Satuan Beli */}
                          <td className="p-2 text-right min-w-[120px]">
                            {isLocked ? (
                              <span className="font-mono text-xs text-foreground block">
                                Rp {line.unitPrice.toLocaleString("id-ID")}
                              </span>
                            ) : (
                              <Input
                                type="number"
                                min="0"
                                value={line.unitPrice}
                                onChange={(e) => handleUpdateLine(idx, "unitPrice", e.target.value)}
                                className="h-7 text-xs text-right font-mono px-2 w-full"
                              />
                            )}
                          </td>

                          {/* Pajak Pill Badge */}
                          <td className="p-2 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted text-foreground border border-border">
                              {line.taxRate ?? defaultPurchaseTaxRate}%
                            </span>
                          </td>

                          {/* Subtotal */}
                          <td className="p-2 text-right font-bold text-foreground">
                            Rp {line.subtotal.toLocaleString("id-ID")}
                          </td>

                          {/* Hapus Baris */}
                          <td className="p-2 text-center">
                            {!isLocked && (
                              <button
                                type="button"
                                onClick={() => handleRemoveLine(idx)}
                                disabled={lines.length <= 1}
                                className="text-muted-foreground hover:text-destructive disabled:opacity-30 cursor-pointer transition-colors p-1"
                                title="Hapus baris obat"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Tombol Aksi Bawah Tabel Odoo (Hanya jika belum locked) */}
                {!isLocked && (
                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddLine}
                      className="h-7 text-xs font-semibold cursor-pointer border-dashed border-border hover:bg-muted"
                    >
                      <Plus className="size-3 mr-1 text-emerald-600" />
                      <span>Tambahkan baris</span>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleAddLine}
                      className="h-7 text-xs font-semibold cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      <ShoppingCart className="size-3 mr-1" />
                      <span>Katalog Produk</span>
                    </Button>
                  </div>
                )}

                {/* Kalkulasi Total (Untaxed, PPN, Grand Total) */}
                <div className="flex justify-end pt-4 border-t border-border/70">
                  <div className="w-full max-w-xs space-y-2 text-xs font-mono">
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Jumlah Sebelum Pajak:</span>
                      <span className="font-semibold text-foreground">
                        Rp {subtotalBeforeTax.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Pajak Barang (PPN {defaultPurchaseTaxRate}%):</span>
                      <span className="font-semibold text-foreground">
                        Rp {taxAmount.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-bold pt-2 border-t border-border text-foreground">
                      <span>Total Pembelian:</span>
                      <span className="text-base text-emerald-600 dark:text-emerald-400">
                        Rp {grandTotal.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* KONTEN TAB 2: INFORMASI LAINNYA */}
            {activeTab === "other" && (
              <div className="p-4 rounded-xl border border-border bg-card space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-0.5">
                      Pembeli / Penanggung Jawab
                    </label>
                    <p className="font-medium text-foreground text-xs py-1">
                      Administrator
                    </p>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-0.5">
                      Kebijakan Kontrol Faktur
                    </label>
                    <p className="font-medium text-foreground text-xs py-1">
                      Berdasarkan Kuantitas yang Diterima (3-Way Matching)
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                    Syarat & Ketentuan Faktur Apotek
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tulis ketentuan faktur, nomor izin edar, atau faktur pajak jika diperlukan..."
                    defaultValue="Barang obat harus memiliki masa kedaluwarsa (ED) minimal 18 bulan sejak tanggal penerimaan fisik di gudang."
                    className="w-full text-xs rounded-md border border-border bg-background p-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-600 font-sans resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* -------------------------------------------------------
            KOLOM KANAN: CHATTER & AUDIT TRAIL (RECORD HISTORY / 4 KOLOM)
            ------------------------------------------------------- */}
        <div className="lg:col-span-4 sticky top-4">
          <DocumentChatter
            documentId={order?.id || "po-draft"}
            documentType="purchase_order"
            initialLogs={chatterLogs}
            currentUser="Apoteker Dewi (Admin)"
          />
        </div>
      </div>
    </div>
  )
}

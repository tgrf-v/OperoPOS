import * as React from "react"
import {
  ArrowLeft,
  FileText,
  Send,
  Printer,
  XCircle,
  Truck,
  Receipt,
  Star,
  Check,
  Lock,
  ShieldCheck,
  ShieldAlert,
  ShoppingCart,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormSelect, DatePicker, DocumentChatter, ActionModal, type ChatterLogItem } from "@/components/common"
import type { PurchaseOrder, Contact, Product } from "@/data/mockData"
import { settingsService } from "@/services/settingsService"
import { PurchaseOrderLinesTable } from "./PurchaseOrderLinesTable"
import { ProductCatalogPageView } from "./ProductCatalogPageView"
import { PurchaseOrderPrintDocument } from "./PurchaseOrderPrintDocument"
import { useAuth } from "@/contexts/AuthContext"
import { useSettings } from "@/hooks/useSettings"
import { cn } from "@/lib/utils"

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
    (status === "po_confirmed" && (settingsService.getSettings().purchasing?.lockConfirmedPo ?? true)) ||
    status === "done" ||
    order?.receiptStatus === "received" ||
    order?.billingStatus === "billed"
  const [activeTab, setActiveTab] = React.useState<"products" | "other">("products")
  const [emailNotice, setEmailNotice] = React.useState(false)
  const [isCatalogView, setIsCatalogView] = React.useState(false)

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

  const { user } = useAuth()
  const settings = useSettings()

  const poApprovalRequired = settings.purchasing?.poApprovalRequired ?? false
  const poApprovalLimit = settings.purchasing?.poApprovalLimit ?? 10000000
  const isExceedingApprovalLimit = poApprovalRequired && grandTotal > poApprovalLimit
  const isAuthorizedApprover =
    user?.role === "admin" ||
    user?.role === "pharmacist" ||
    user?.role === "owner" ||
    user?.role === "manager"

  const [isApprovalNoticeOpen, setIsApprovalNoticeOpen] = React.useState(false)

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
    setLines(lines.filter((_, i) => i !== index))
  }

  // Handler Integrasi Katalog Produk Obat ala Odoo ERP
  const handleAddProductFromCatalog = (product: Product, quantity = 1) => {
    setLines((prev) => {
      const existingIndex = prev.findIndex((l) => l.productId === product.id)
      const emptyIndex = prev.findIndex((l) => !l.productId || l.productId.trim() === "")

      if (existingIndex >= 0) {
        const next = [...prev]
        const current = next[existingIndex]
        const newQty = current.quantity + quantity
        next[existingIndex] = {
          ...current,
          quantity: newQty,
          subtotal: newQty * current.unitPrice,
        }
        return next
      } else if (emptyIndex >= 0) {
        // Gantikan baris kosong placeholder dengan produk yang dipilih
        const next = [...prev]
        next[emptyIndex] = {
          ...next[emptyIndex],
          productId: product.id,
          productName: product.name,
          quantity: quantity,
          uom: product.uom,
          unitPrice: product.buyPrice,
          taxRate: next[emptyIndex].taxRate ?? defaultPurchaseTaxRate,
          subtotal: quantity * product.buyPrice,
        }
        return next
      } else {
        const newLine: FormLineItem = {
          id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          productId: product.id,
          productName: product.name,
          quantity: quantity,
          receivedQty: 0,
          billedQty: 0,
          uom: product.uom,
          unitPrice: product.buyPrice,
          taxRate: defaultPurchaseTaxRate,
          subtotal: quantity * product.buyPrice,
        }
        return [...prev, newLine]
      }
    })
  }

  const handleUpdateQuantityFromCatalog = (productId: string, newQty: number) => {
    setLines((prev) => {
      if (newQty <= 0) {
        return prev.filter((l) => l.productId !== productId)
      }
      let found = false
      const result: FormLineItem[] = []
      for (const line of prev) {
        if (line.productId === productId) {
          if (!found) {
            result.push({
              ...line,
              quantity: newQty,
              subtotal: newQty * line.unitPrice,
            })
            found = true
          }
          // Hilangkan baris duplikat lain dari produk yang sama untuk konsistensi
        } else {
          result.push(line)
        }
      }
      return result
    })
  }

  const handleRemoveProductFromCatalog = (productId: string) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId))
  }

  // Aksi Konfirmasi PO Resmi
  const handleConfirmOrder = () => {
    if (isExceedingApprovalLimit && !isAuthorizedApprover) {
      setIsApprovalNoticeOpen(true)
      return
    }

    setStatus("po_confirmed")
    const authorName = user?.name || "Apoteker (Admin)"
    const approvalText = isExceedingApprovalLimit
      ? ` [Otorisasi Approval APJ disahkan oleh ${authorName}]`
      : ""

    const newLog: ChatterLogItem = {
      id: `log-confirm-${Date.now()}`,
      author: authorName,
      timestamp: "Baru saja",
      dateGroup: "Hari ini",
      type: "status_change",
      content: `Permintaan Penawaran dikonfirmasi menjadi Order Pembelian Resmi (PO)${approvalText}`,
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

  if (isCatalogView) {
    return (
      <ProductCatalogPageView
        orderNumber={displayOrderNumber}
        orderStatus={status}
        vendorName={currentVendor?.name || order?.vendorName}
        products={products}
        lines={lines}
        defaultTaxRate={defaultPurchaseTaxRate}
        onAddProduct={handleAddProductFromCatalog}
        onUpdateQuantity={handleUpdateQuantityFromCatalog}
        onRemoveProduct={handleRemoveProductFromCatalog}
        onBackToOrder={() => setIsCatalogView(false)}
        onBackToList={onBack}
      />
    )
  }

  return (
    <>
      {/* Lembar Cetak Dokumen Resmi Surat Pesanan A4 Odoo Farmasi (Hanya aktif saat Window Print) */}
      <PurchaseOrderPrintDocument
        order={order}
        orderNumber={displayOrderNumber}
        orderDate={orderDate}
        expectedArrival={expectedArrival}
        vendor={currentVendor}
        vendorRef={vendorRef}
        lines={lines}
        subtotalBeforeTax={subtotalBeforeTax}
        taxAmount={taxAmount}
        grandTotal={grandTotal}
        taxRate={defaultPurchaseTaxRate}
      />

      {/* Tampilan Form Interaktif Web (Sembunyikan saat mencetak) */}
      <div className="space-y-4 print:hidden">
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
          <div className="flex items-center overflow-x-auto self-start lg:self-auto py-0.5 border border-border bg-card rounded-md p-0.5">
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
                  : "bg-transparent text-muted-foreground hover:bg-muted/10 z-10"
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
                  : "bg-transparent text-muted-foreground hover:bg-muted/10 z-20"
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
                  : "bg-transparent text-muted-foreground hover:bg-muted/10 z-10"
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
                className={cn(
                  "h-8 text-xs font-bold text-white cursor-pointer shadow-xs",
                  isExceedingApprovalLimit && !isAuthorizedApprover
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                )}
              >
                {isExceedingApprovalLimit && !isAuthorizedApprover ? (
                  <>
                    <ShieldAlert className="size-3.5 mr-1.5" />
                    <span>Minta Approval APJ</span>
                  </>
                ) : isExceedingApprovalLimit && isAuthorizedApprover ? (
                  <>
                    <ShieldCheck className="size-3.5 mr-1.5" />
                    <span>Setujui & Konfirmasi PO (APJ)</span>
                  </>
                ) : (
                  <>
                    <Check className="size-3.5 mr-1.5" />
                    <span>Konfirmasi PO</span>
                  </>
                )}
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

            {/* Tombol Katalog Produk */}
            {!isLocked && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCatalogView(true)}
                className="h-8 text-xs font-medium cursor-pointer border-border hover:bg-muted"
              >
                <ShoppingCart className="size-3.5 mr-1.5 text-emerald-600" />
                <span>Katalog Produk</span>
              </Button>
            )}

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

        {/* Banner Otorisasi Approval APJ */}
        {isExceedingApprovalLimit && (
          <div
            className={cn(
              "text-xs p-3 rounded-lg border flex items-center justify-between gap-3 flex-wrap",
              isAuthorizedApprover
                ? "bg-card border-emerald-600/40 text-emerald-800 dark:text-emerald-300"
                : "bg-card border-amber-500/40 text-amber-900 dark:text-amber-300"
            )}
          >
            <div className="flex items-center gap-2.5">
              {isAuthorizedApprover ? (
                <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
              ) : (
                <ShieldAlert className="size-4 text-amber-600 shrink-0" />
              )}
              <div>
                <span className="font-semibold">
                  {isAuthorizedApprover
                    ? "Wewenang APJ Aktif: "
                    : "Persetujuan APJ Diperlukan: "}
                </span>
                <span>
                  Total pesanan (Rp {grandTotal.toLocaleString("id-ID")}) melebihi batas limit PO (Rp {poApprovalLimit.toLocaleString("id-ID")}).{" "}
                  {isAuthorizedApprover
                    ? "Anda memiliki hak otorisasi untuk menyetujui dokumen ini."
                    : "Hanya APJ atau Manajemen yang berhak menyetujui pesanan ini."}
                </span>
              </div>
            </div>
          </div>
        )}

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
                aria-label="Tandai bintang"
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
                aria-label="Dokumen penerimaan gudang"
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
                aria-label="Faktur tagihan vendor"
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
                <PurchaseOrderLinesTable
                  lines={lines}
                  products={products}
                  isLocked={isLocked}
                  defaultTaxRate={defaultPurchaseTaxRate}
                  showReceiptCols={
                    status === "po_confirmed" ||
                    status === "done" ||
                    lines.some((l) => l.receivedQty > 0 || l.billedQty > 0)
                  }
                  onUpdateLine={handleUpdateLine}
                  onRemoveLine={handleRemoveLine}
                  onAddLine={handleAddLine}
                  onOpenCatalog={() => setIsCatalogView(true)}
                />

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
                    className="w-full text-xs rounded-md border border-border bg-card p-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-600 font-sans resize-none"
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

      {/* Modal Peringatan Butuh Approval APJ */}
      <ActionModal
        open={isApprovalNoticeOpen}
        onOpenChange={setIsApprovalNoticeOpen}
        title="Otorisasi APJ Diperlukan"
        confirmLabel="Saya Mengerti"
        cancelLabel="Tutup"
        onConfirm={() => setIsApprovalNoticeOpen(false)}
      >
        <div className="text-xs text-muted-foreground leading-relaxed">
          Total pesanan pembelian ini mencapai{" "}
          <strong className="text-foreground font-mono">
            Rp {grandTotal.toLocaleString("id-ID")}
          </strong>
          , melebihi batas wewenang staf reguler (
          <span className="font-mono">
            Rp {poApprovalLimit.toLocaleString("id-ID")}
          </span>
          ). Pesanan ini harus disetujui dan dikonfirmasi langsung oleh Apoteker
          Pengelola Apotek (APJ) atau Manajemen sebelum pesanan resmi diterbitkan
          ke pemasok.
        </div>
      </ActionModal>
    </div>
    </>
  )
}

import * as React from "react"
import {
  ArrowLeft,
  Printer,
  XCircle,
  CreditCard,
  Check,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormSelect, DatePicker, DocumentChatter, type ChatterLogItem, ActionModal, KeyValueRow } from "@/components/common"
import {
  getStoredTaxOptions,
  saveStoredTaxOptions,
  type TaxOption,
} from "@/lib/taxUtils"
import type { Invoice, Contact, Product } from "@/data/mockData"
import { useSettings } from "@/hooks/useSettings"
import { OdooLinesTable, type OdooDocumentLine } from "./OdooLinesTable"
import { ProductCatalogView } from "./ProductCatalogView"

interface InvoiceFormViewProps {
  invoice: Invoice | null
  contacts: Contact[]
  products: Product[]
  onBack: () => void
  onSave?: (invoiceData: any) => Promise<void> | void
  onRegisterPayment?: (invoiceId: string, amount: number, method: string) => Promise<void> | void
  defaultPoReference?: {
    poId: string
    poNumber: string
    vendorId: string
    vendorName: string
    totalAmount: number
    items: Array<{
      productId: string
      productName: string
      quantity: number
      unitPrice: number
      uom: string
    }>
  }
}

export function InvoiceFormView({
  invoice,
  contacts,
  products,
  onBack,
  onSave,
  onRegisterPayment,
  defaultPoReference,
}: InvoiceFormViewProps) {
  // Jenis dokumen
  const [docType, setDocType] = React.useState<Invoice["type"]>(() => {
    if (invoice) return invoice.type
    if (defaultPoReference) return "vendor_bill"
    return "vendor_bill"
  })

  // Status alur kerja dokumen
  const [status, setStatus] = React.useState<Invoice["status"]>(() => {
    return invoice?.status || "draft"
  })

  // Mitra / Rekanan
  const [partnerId, setPartnerId] = React.useState<string>(() => {
    if (invoice) {
      const matched = contacts.find((c) => c.name === invoice.partnerName)
      return matched ? matched.id : ""
    }
    if (defaultPoReference) return defaultPoReference.vendorId
    const firstVendor = contacts.find((c) => c.role === "vendor" || c.role === "both")
    return firstVendor?.id || ""
  })

  const [partnerRef, setPartnerRef] = React.useState<string>(() => {
    return invoice?.id ? `REF-${invoice.invoiceNumber.replace(/[^0-9]/g, "").slice(-4)}` : ""
  })

  const [invoiceDate, setInvoiceDate] = React.useState<string>(() => {
    if (invoice?.invoiceDate) {
      if (invoice.invoiceDate.includes("/")) {
        const parts = invoice.invoiceDate.split("/")
        if (parts.length === 3) return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`
      }
      return invoice.invoiceDate
    }
    return new Date().toISOString().slice(0, 10)
  })

  const [dueDate, setDueDate] = React.useState<string>(() => {
    if (invoice?.dueDate) {
      if (invoice.dueDate.includes("/")) {
        const parts = invoice.dueDate.split("/")
        if (parts.length === 3) return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`
      }
      return invoice.dueDate
    }
    return new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  })

  const [notes, setNotes] = React.useState<string>(() => {
    if (defaultPoReference) {
      return `Faktur referensi dari Pesanan Pembelian ${defaultPoReference.poNumber}`
    }
    return "Pembayaran tempo via transfer Rekening Operasional Apotek. Faktur wajib diverifikasi APJ."
  })

  const [activeTab, setActiveTab] = React.useState<"lines" | "other">("lines")
  const [viewMode, setViewMode] = React.useState<"lines" | "catalog">("lines")

  // Modal bayar
  const [isPaymentModalOpen, setIsPaymentModalOpen] = React.useState(false)
  const [paymentAmount, setPaymentAmount] = React.useState<number>(0)
  const [paymentMethod, setPaymentMethod] = React.useState("BCA - 2063001122")

  // Pajak dinamis
  const [availableTaxes, setAvailableTaxes] = React.useState<TaxOption[]>(() => getStoredTaxOptions())

  const handleAddTaxOption = (newTax: TaxOption) => {
    setAvailableTaxes((prev) => {
      const already = prev.some((t) => t.rate === newTax.rate)
      if (already) return prev
      const updated = [...prev, newTax]
      saveStoredTaxOptions(updated)
      return updated
    })
  }

  // Baris faktur
  const [lines, setLines] = React.useState<OdooDocumentLine[]>(() => {
    if (defaultPoReference) {
      return defaultPoReference.items.map((it, idx) => ({
        id: `line-${idx}-${Date.now()}`,
        type: "product",
        productId: it.productId,
        productName: it.productName,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        uom: it.uom,
        taxPercent: 11,
        subtotal: it.quantity * it.unitPrice,
      }))
    }
    if (products.length > 0) {
      const defaultProd = products[0]
      const price = docType === "customer_invoice" ? defaultProd.sellPrice : defaultProd.buyPrice
      return [
        {
          id: `line-${Date.now()}-1`,
          type: "product",
          productId: defaultProd.id,
          productName: defaultProd.name,
          quantity: 10,
          unitPrice: price,
          uom: defaultProd.uom,
          taxPercent: 11,
          subtotal: 10 * price,
        },
      ]
    }
    return []
  })

  // Rekanan Options
  const partnerOptions = React.useMemo(() => {
    const filtered = contacts.filter((c) =>
      docType === "customer_invoice"
        ? c.role === "customer" || c.role === "both"
        : c.role === "vendor" || c.role === "both"
    )
    return filtered.map((c) => ({
      value: c.id,
      label: `${c.name} (${c.role === "vendor" ? "PBF Pemasok" : "Pelanggan / Faskes"})`,
    }))
  }, [contacts, docType])

  // Total Finansial
  const { subtotalBeforeTax, totalTax, grandTotal } = React.useMemo(() => {
    let subtotal = 0
    let tax = 0
    lines.forEach((it) => {
      if (it.type === "product") {
        const lineSub = (it.quantity || 0) * (it.unitPrice || 0)
        const lineTax = lineSub * ((it.taxPercent || 0) / 100)
        subtotal += lineSub
        tax += lineTax
      }
    })
    return {
      subtotalBeforeTax: subtotal,
      totalTax: Math.round(tax),
      grandTotal: Math.round(subtotal + tax),
    }
  }, [lines])

  const settings = useSettings()
  const isThreeWayMatchingEnabled = settings.purchasing?.threeWayMatching ?? false
  const vendorBillControlPolicy = settings.purchasing?.vendorBillControlPolicy ?? "received_quantities"
  const [isMismatchModalOpen, setIsMismatchModalOpen] = React.useState(false)

  // Evaluasi 3-Way Matching untuk Tagihan Pemasok
  const threeWayStatus = React.useMemo(() => {
    if (docType !== "vendor_bill" || !isThreeWayMatchingEnabled) {
      return null
    }

    if (defaultPoReference) {
      // Periksa apakah kuantitas ditagihkan melebihi kuantitas pesanan PO
      const hasOverbilled = lines.some((line) => {
        if (line.type !== "product") return false
        const poItem = defaultPoReference.items.find((item) => item.productId === line.productId)
        if (!poItem) return false
        return (line.quantity || 0) > poItem.quantity
      })

      if (hasOverbilled) {
        return {
          status: "mismatch" as const,
          label: "Selisih Kuantitas (Melebihi PO)",
          badgeClass: "text-amber-700 dark:text-amber-400 border-amber-600/40 bg-amber-500/10",
          description: "Kuantitas obat pada tagihan melebihi jumlah dalam Purchase Order.",
        }
      }

      return {
        status: "verified" as const,
        label: "3-Way Terverifikasi (Cocok)",
        badgeClass: "text-emerald-700 dark:text-emerald-400 border-emerald-600/40 bg-emerald-500/10",
        description: "Kesesuaian antara PO, Penerimaan Gudang, dan Tagihan Pemasok cocok 100%.",
      }
    }

    // Jika tagihan dibuat tanpa PO
    if (vendorBillControlPolicy === "received_quantities" && !partnerRef.trim()) {
      return {
        status: "pending_grn" as const,
        label: "Menunggu No. Surat Jalan PBF",
        badgeClass: "text-amber-700 dark:text-amber-400 border-amber-600/40 bg-amber-500/10",
        description: "Kebijakan apotek mewajibkan nomor Surat Jalan PBF dicatat untuk verifikasi penerimaan gudang.",
      }
    }

    return {
      status: "verified" as const,
      label: "3-Way Terverifikasi",
      badgeClass: "text-emerald-700 dark:text-emerald-400 border-emerald-600/40 bg-emerald-500/10",
      description: "Surat jalan penerimaan dan rincian harga telah divalidasi sesuai standar PBF.",
    }
  }, [docType, isThreeWayMatchingEnabled, defaultPoReference, lines, vendorBillControlPolicy, partnerRef])

  // Log Chatter
  const [chatterLogs, setChatterLogs] = React.useState<ChatterLogItem[]>(() => {
    const logs: ChatterLogItem[] = []
    if (invoice?.status === "paid") {
      logs.push({
        id: "log-paid",
        author: "Sistem Keuangan",
        timestamp: "1 hari yang lalu",
        dateGroup: "Riwayat Aktivitas",
        type: "status_change",
        content: `Faktur telah dibayar lunas (${invoice.paymentMethod || "Transfer Bank"}).`,
      })
    }
    if (invoice?.status === "posted" || invoice?.status === "paid") {
      logs.push({
        id: "log-posted",
        author: "Apoteker Dewi (Admin)",
        timestamp: "3 hari yang lalu",
        dateGroup: "Riwayat Aktivitas",
        type: "status_change",
        content: "Draf Faktur divalidasi dan dibukukan ke Jurnal Keuangan.",
      })
    }
    logs.push({
      id: "log-create",
      author: "Admin Apotek",
      timestamp: "5 hari yang lalu",
      dateGroup: "01 Oktober 2026",
      type: "status_change",
      content: `Faktur dibuat untuk ${invoice?.partnerName || "PBF / Pelanggan"}.`,
    })
    return logs
  })

  // Handlers baris faktur
  const handleAddProductLine = () => {
    const prod = products[0]
    if (!prod) return
    const price = docType === "customer_invoice" ? prod.sellPrice : prod.buyPrice
    const newLine: OdooDocumentLine = {
      id: `line-${Date.now()}-${Math.random()}`,
      type: "product",
      productId: prod.id,
      productName: prod.name,
      quantity: 1,
      unitPrice: price,
      uom: prod.uom,
      taxPercent: availableTaxes.some((t) => t.rate === 11) ? 11 : 0,
      subtotal: price,
    }
    setLines([...lines, newLine])
  }

  const handleAddSectionLine = () => {
    setLines([
      ...lines,
      {
        id: `section-${Date.now()}-${Math.random()}`,
        type: "section",
        title: "",
      },
    ])
  }

  const handleAddNoteLine = () => {
    setLines([
      ...lines,
      {
        id: `note-${Date.now()}-${Math.random()}`,
        type: "note",
        title: "",
      },
    ])
  }

  const handleUpdateLine = (index: number, updated: Partial<OdooDocumentLine>) => {
    const next = [...lines]
    next[index] = { ...next[index], ...updated }
    setLines(next)
  }

  const handleRemoveLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index))
  }

  const handleAddProductFromCatalog = (prod: Product) => {
    const existingIdx = lines.findIndex((it) => it.type === "product" && it.productId === prod.id)
    const price = docType === "customer_invoice" ? prod.sellPrice : prod.buyPrice

    if (existingIdx >= 0) {
      const next = [...lines]
      const current = next[existingIdx]
      const newQty = (current.quantity || 1) + 1
      next[existingIdx] = {
        ...current,
        quantity: newQty,
        subtotal: newQty * (current.unitPrice || price),
      }
      setLines(next)
    } else {
      const newLine: OdooDocumentLine = {
        id: `line-${Date.now()}-${Math.random()}`,
        type: "product",
        productId: prod.id,
        productName: prod.name,
        quantity: 1,
        unitPrice: price,
        uom: prod.uom,
        taxPercent: 11,
        subtotal: price,
      }
      setLines([...lines, newLine])
    }
  }

  const handleUpdateQuantityFromCatalog = (productId: string, delta: number) => {
    const existingIdx = lines.findIndex((it) => it.type === "product" && it.productId === productId)
    if (existingIdx < 0) return

    const next = [...lines]
    const current = next[existingIdx]
    const newQty = (current.quantity || 1) + delta

    if (newQty <= 0) {
      setLines(lines.filter((_, i) => i !== existingIdx))
    } else {
      next[existingIdx] = {
        ...current,
        quantity: newQty,
        subtotal: newQty * (current.unitPrice || 0),
      }
      setLines(next)
    }
  }

  // Handle Validasi & Konfirmasi
  const handleValidateInvoice = (forcePost = false) => {
    if (!forcePost && threeWayStatus?.status === "mismatch") {
      setIsMismatchModalOpen(true)
      return
    }

    setStatus("posted")
    setChatterLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        author: "Apoteker Dewi (Admin)",
        timestamp: "Baru saja",
        dateGroup: "Hari Ini",
        type: "status_change",
        content: `Draf Faktur berhasil divalidasi (Posted) dan dibukukan ke Jurnal Keuangan.${
          threeWayStatus?.status === "verified"
            ? " (Verifikasi 3-Way Matching Sesuai)."
            : ""
        }`,
      },
      ...prev,
    ])
  }

  // Handle Simpan
  const handleSaveDocument = async () => {
    if (!onSave) return
    const partner = contacts.find((c) => c.id === partnerId)
    const partnerName = partner?.name || (docType === "customer_invoice" ? "Pelanggan Apotek" : "Distributor PBF")
    const prefix = docType === "customer_invoice" ? "INV" : "BILL"
    const displayNum = invoice?.invoiceNumber || `${prefix}/2026/10/${String(Date.now()).slice(-4)}`

    const productLines = lines.filter((it) => it.type === "product" && it.productId)

    await onSave({
      invoiceNumber: displayNum,
      type: docType,
      partnerId: Number(partnerId) || undefined,
      partnerName,
      invoiceDate,
      dueDate,
      totalAmount: grandTotal,
      status,
      purchaseOrderId: defaultPoReference?.poId ? Number(defaultPoReference.poId) : undefined,
      items: productLines.map((it) => ({
        productId: Number(it.productId) || undefined,
        productName: it.productName || "Obat",
        quantity: it.quantity || 1,
        unitPrice: it.unitPrice || 0,
        subtotal: it.subtotal || 0,
      })),
    })
  }

  const isLocked = status === "paid"
  const isPosted = status === "posted"
  const isDraft = status === "draft"

  const displayInvoiceNumber =
    invoice?.invoiceNumber ||
    (docType === "customer_invoice" ? "INV/2026/10/DRAFT" : "BILL/2026/10/DRAFT")

  return (
    <div className="space-y-4">
      {/* =========================================================
          1. HEADER KONTROL ATAS DOKUMEN (ODOO FORM VIEW TOPBAR)
          ========================================================= */}
      <div className="bg-card border border-border rounded-xl p-3 sm:p-4 shadow-2xs space-y-3">
        {/* Baris 1: Breadcrumb Navigasi & Alur Tahapan Chevron Odoo */}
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
              <span>Daftar Faktur & Tagihan</span>
            </Button>
            <span className="text-muted-foreground">/</span>
            <span className="font-mono font-bold text-foreground text-xs sm:text-sm">
              {displayInvoiceNumber}
            </span>
          </div>

          {/* Chevron Alur Tahapan Odoo (Draft -> Posted -> Paid) */}
          <div className="inline-flex items-center self-start lg:self-auto rounded-md overflow-hidden border border-border bg-background p-0.5 select-none">
            {/* Stage 1: Draf */}
            <button
              type="button"
              onClick={() => !isLocked && setStatus("draft")}
              className={`relative h-8 px-4 text-xs font-semibold flex items-center justify-center transition-all ${
                isLocked ? "cursor-default" : "cursor-pointer"
              } ${
                status === "draft"
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 z-30 shadow-xs font-bold"
                  : "bg-transparent text-muted-foreground hover:bg-muted/10 z-10"
              }`}
              style={{
                clipPath: "polygon(0% 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 0% 100%)",
              }}
            >
              Draf
            </button>

            {/* Stage 2: Tervalidasi */}
            <button
              type="button"
              onClick={() => !isLocked && setStatus("posted")}
              className={`relative -ml-2.5 h-8 pl-5 pr-4 text-xs font-semibold flex items-center justify-center transition-all ${
                isLocked ? "cursor-default" : "cursor-pointer"
              } ${
                status === "posted"
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 z-30 shadow-xs font-bold"
                  : "bg-transparent text-muted-foreground hover:bg-muted/10 z-20"
              }`}
              style={{
                clipPath: "polygon(0% 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 0% 100%, 10px 50%)",
              }}
            >
              Tervalidasi (Posted)
            </button>

            {/* Stage 3: Lunas */}
            <button
              type="button"
              onClick={() => setStatus("paid")}
              className={`relative -ml-2.5 h-8 pl-5 pr-4 text-xs font-semibold flex items-center justify-center transition-all ${
                status === "paid"
                  ? "bg-emerald-600 text-white z-30 font-bold shadow-xs cursor-default"
                  : "bg-transparent text-muted-foreground hover:bg-muted/10 z-10 cursor-pointer"
              }`}
              style={{
                clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 10px 50%)",
              }}
            >
              Lunas (Paid)
            </button>
          </div>
        </div>

        {/* Baris 2: Tombol Aksi Alur Kerja Odoo (Action Buttons) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Tombol Validasi (Jika Draf) */}
            {isDraft && (
              <Button
                type="button"
                size="sm"
                onClick={() => handleValidateInvoice(false)}
                className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
              >
                <Check className="size-3.5 mr-1.5" />
                <span>Konfirmasi (Validasi Faktur)</span>
              </Button>
            )}

            {/* Tombol Daftarkan Pembayaran (Jika Posted) */}
            {isPosted && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setPaymentAmount(grandTotal - (invoice?.paidAmount || 0))
                  setIsPaymentModalOpen(true)
                }}
                className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
              >
                <CreditCard className="size-3.5 mr-1.5" />
                <span>Daftarkan Pembayaran (Register Payment)</span>
              </Button>
            )}

            {/* Tombol Cetak */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="h-8 text-xs font-medium cursor-pointer"
            >
              <Printer className="size-3.5 mr-1.5" />
              <span>Cetak Faktur</span>
            </Button>

            {/* Tombol Atur ke Draf */}
            {(isPosted || isLocked) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStatus("draft")}
                className="h-8 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-3.5 mr-1" />
                <span>Atur Kembali ke Draf</span>
              </Button>
            )}

            {/* Tombol Batal */}
            {isDraft && (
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

          {/* Tombol Simpan Perubahan */}
          {!isLocked && (
            <Button
              type="button"
              size="sm"
              onClick={handleSaveDocument}
              className="h-8 text-xs font-semibold bg-foreground text-background hover:bg-foreground/90 cursor-pointer shadow-xs"
            >
              <span>Simpan Dokumen</span>
            </Button>
          )}
        </div>
      </div>

      {/* =========================================================
          2. DUA KOLOM: LEMBAR DOKUMEN FAKTUR & CHATTER ODOO
          ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* -------------------------------------------------------
            KOLOM KIRI: LEMBAR FORM VIEW FAKTUR UTAMA (8 KOLOM)
            ------------------------------------------------------- */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 sm:p-6 shadow-2xs space-y-6">
            {/* Header Nomor Faktur & Smart Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground">
                    {displayInvoiceNumber}
                  </h1>
                </div>

                {/* Toggle Tipe Dokumen: Faktur Pelanggan vs Tagihan PBF */}
                {!isLocked && (
                  <div className="inline-flex rounded-lg border border-border p-0.5 bg-card">
                    <button
                      type="button"
                      onClick={() => setDocType("vendor_bill")}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                        docType === "vendor_bill"
                          ? "bg-background text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Tagihan Pemasok PBF (Hutang)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDocType("customer_invoice")}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                        docType === "customer_invoice"
                          ? "bg-background text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Faktur Pelanggan (Piutang)
                    </button>
                  </div>
                )}
              </div>

              {/* Smart Buttons Odoo di Kanan Atas */}
              <div className="flex items-center gap-2 self-start flex-wrap">
                {/* Status 3-Way Matching (Khusus Vendor Bill) */}
                {threeWayStatus && (
                  <div className={`border rounded-lg px-3 py-1.5 text-left bg-card ${threeWayStatus.badgeClass}`}>
                    <div className="text-[10px] font-semibold uppercase flex items-center gap-1">
                      {threeWayStatus.status === "verified" ? (
                        <ShieldCheck className="size-3 text-emerald-600 shrink-0" />
                      ) : (
                        <ShieldAlert className="size-3 text-amber-600 shrink-0" />
                      )}
                      <span>3-Way Matching</span>
                    </div>
                    <div className="text-xs font-bold font-mono mt-0.5">
                      {threeWayStatus.label}
                    </div>
                  </div>
                )}

                {/* Status Lunas / Belum Lunas */}
                <div className="border border-border rounded-lg px-3 py-1.5 bg-card text-right">
                  <div className="text-[10px] text-muted-foreground font-semibold uppercase">
                    Status Pembayaran
                  </div>
                  <div className="text-xs font-bold font-mono text-foreground mt-0.5">
                    {status === "paid" ? (
                      <span className="text-emerald-600 dark:text-emerald-400">LUNAS</span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400">BELUM DIBAYAR</span>
                    )}
                  </div>
                </div>

                {/* Tautan PO Terkait jika ada */}
                {defaultPoReference && (
                  <div className="border border-border rounded-lg px-3 py-1.5 bg-card text-left">
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase">
                      Pesanan Pembelian
                    </div>
                    <div className="text-xs font-bold font-mono text-emerald-600 mt-0.5">
                      {defaultPoReference.poNumber}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Form Fields: Informasi Utama Faktur (Grid 2 Kolom) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Kolom 1 */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    {docType === "customer_invoice" ? "Pelanggan / Faskes" : "Pemasok (Distributor PBF)"}
                  </label>
                  {isLocked ? (
                    <span className="font-semibold text-foreground text-sm block">
                      {invoice?.partnerName || contacts.find((c) => c.id === partnerId)?.name}
                    </span>
                  ) : (
                    <FormSelect
                      value={partnerId}
                      onValueChange={(val) => setPartnerId(val)}
                      options={partnerOptions}
                      className="h-8 text-xs"
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Referensi Dokumen / No. Surat Jalan PBF
                  </label>
                  {isLocked ? (
                    <span className="text-foreground text-xs block font-mono">
                      {partnerRef || "-"}
                    </span>
                  ) : (
                    <Input
                      value={partnerRef}
                      onChange={(e) => setPartnerRef(e.target.value)}
                      placeholder="Misal: SJ-PBF-2026-99"
                      className="h-8 text-xs font-mono"
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Jurnal Keuangan
                  </label>
                  <span className="font-mono text-xs text-foreground block">
                    {docType === "customer_invoice"
                      ? "Jurnal Penjualan Kas & Piutang Dagang"
                      : "Jurnal Pembelian Hutang Dagang Farmasi"}
                  </span>
                </div>
              </div>

              {/* Kolom 2 */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Tanggal Faktur
                  </label>
                  {isLocked ? (
                    <span className="font-mono text-foreground text-xs block">{invoiceDate}</span>
                  ) : (
                    <DatePicker
                      value={invoiceDate}
                      onChange={(d) => setInvoiceDate(d)}
                      className="h-8 text-xs"
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Jatuh Tempo (Batas Waktu)
                  </label>
                  {isLocked ? (
                    <span className="font-mono text-foreground text-xs block">{dueDate}</span>
                  ) : (
                    <DatePicker
                      value={dueDate}
                      onChange={(d) => setDueDate(d)}
                      className="h-8 text-xs"
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Syarat Pembayaran
                  </label>
                  <span className="font-sans text-xs text-foreground block">
                    Net 30 Hari (Jatuh Tempo Faktur)
                  </span>
                </div>
              </div>
            </div>

            {/* TAB NAVIGASI LEMBAR DOKUMEN */}
            <div className="border-b border-border flex items-center gap-6 text-xs font-semibold pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("lines")
                  setViewMode("lines")
                }}
                className={`pb-2 px-1 border-b-2 cursor-pointer transition-colors ${
                  activeTab === "lines"
                    ? "border-emerald-600 text-foreground font-bold"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Baris Faktur (Daftar Obat)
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

            {/* KONTEN TAB 1: BARIS FAKTUR */}
            {activeTab === "lines" && (
              <div className="space-y-3">
                {viewMode === "catalog" ? (
                  <ProductCatalogView
                    products={products}
                    lineItems={lines}
                    priceMode={docType === "customer_invoice" ? "sell" : "buy"}
                    onAddProduct={handleAddProductFromCatalog}
                    onUpdateQuantity={handleUpdateQuantityFromCatalog}
                    onBackToInvoice={() => setViewMode("lines")}
                  />
                ) : (
                  <>
                    <OdooLinesTable
                      lines={lines}
                      products={products}
                      priceMode={docType === "customer_invoice" ? "sell" : "buy"}
                      availableTaxes={availableTaxes}
                      onAddTaxOption={handleAddTaxOption}
                      onUpdateLine={handleUpdateLine}
                      onRemoveLine={handleRemoveLine}
                      onAddProductLine={handleAddProductLine}
                      onAddSectionLine={handleAddSectionLine}
                      onAddNoteLine={handleAddNoteLine}
                      onOpenCatalog={() => setViewMode("catalog")}
                    />

                    {/* Kalkulasi Total Faktur */}
                    <div className="flex justify-end pt-4 border-t border-border/70">
                      <div className="w-full max-w-xs space-y-2 text-xs font-mono">
                        <div className="flex justify-between items-center text-muted-foreground">
                          <span>Jumlah Sebelum Pajak:</span>
                          <span className="font-semibold text-foreground">
                            Rp {subtotalBeforeTax.toLocaleString("id-ID")}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-muted-foreground">
                          <span>Pajak Barang (PPN):</span>
                          <span className="font-semibold text-foreground">
                            Rp {totalTax.toLocaleString("id-ID")}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm font-bold pt-2 border-t border-border text-foreground">
                          <span>Total Tagihan:</span>
                          <span className="text-base text-emerald-600 dark:text-emerald-400">
                            Rp {grandTotal.toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* KONTEN TAB 2: INFORMASI LAINNYA */}
            {activeTab === "other" && (
              <div className="p-4 rounded-xl border border-border bg-card space-y-4 text-xs">
                {docType === "vendor_bill" && isThreeWayMatchingEnabled && (
                  <div className="p-3.5 rounded-lg border border-border bg-card space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {threeWayStatus?.status === "verified" ? (
                          <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                        ) : (
                          <ShieldAlert className="size-4 text-amber-600 shrink-0" />
                        )}
                        <span className="font-semibold text-foreground">
                          Status Verifikasi 3-Way Matching
                        </span>
                      </div>
                      <span className={`text-[11px] font-mono px-2 py-0.5 rounded border ${threeWayStatus?.badgeClass}`}>
                        {threeWayStatus?.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-border text-[11px]">
                      <div>
                        <span className="text-muted-foreground block">1. Pesanan Pembelian (PO)</span>
                        <span className="font-semibold text-foreground font-mono">
                          {defaultPoReference?.poNumber || "Tagihan Tanpa PO"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">2. Penerimaan Fisik (Gudang)</span>
                        <span className="font-semibold text-foreground font-mono">
                          {partnerRef || "Belum ada no. surat jalan"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">3. Kebijakan Kontrol</span>
                        <span className="font-semibold text-foreground">
                          {vendorBillControlPolicy === "received_quantities"
                            ? "Kuantitas Diterima"
                            : "Kuantitas Dipesan"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                    Syarat & Ketentuan / Catatan Faktur
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Pembayaran tempo via transfer BCA Rekening Apotek..."
                    className="w-full text-xs rounded-md border border-border bg-card p-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-600 font-sans resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* -------------------------------------------------------
            KOLOM KANAN: CHATTER & AUDIT TRAIL (4 KOLOM)
            ------------------------------------------------------- */}
        <div className="lg:col-span-4 sticky top-4">
          <DocumentChatter
            documentId={invoice?.id || "invoice-draft"}
            documentType="invoice"
            initialLogs={chatterLogs}
            currentUser="Apoteker Dewi (Admin)"
          />
        </div>
      </div>

      {/* Modal Registrasi Pembayaran Cepat */}
      <ActionModal
        open={isPaymentModalOpen}
        onOpenChange={setIsPaymentModalOpen}
        title="Registrasi Pembayaran Faktur"
        description={`Dokumen: ${displayInvoiceNumber}`}
        confirmLabel="Konfirmasi Pembayaran"
        onConfirm={async () => {
          if (onRegisterPayment && invoice?.id) {
            await onRegisterPayment(invoice.id, paymentAmount, paymentMethod)
          }
          setStatus("paid")
          setIsPaymentModalOpen(false)
        }}
      >
        <div className="space-y-4">
          <div className="p-3 rounded-md border border-border bg-card text-xs space-y-1.5">
            <KeyValueRow
              label="Total Faktur"
              value={`Rp ${grandTotal.toLocaleString("id-ID")}`}
              isMono
            />
            <KeyValueRow
              label="Nominal Yang Akan Dibayar"
              value={`Rp ${paymentAmount.toLocaleString("id-ID")}`}
              isTotal
              isMono
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-foreground">Nominal Pembayaran (Rp) *</label>
            <Input
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(Number(e.target.value))}
              className="h-9.5 font-mono text-xs bg-card [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-foreground">Akun Kas / Rekening Bank *</label>
            <FormSelect
              value={paymentMethod}
              onValueChange={(val) => setPaymentMethod(val)}
              className="h-9.5"
              options={[
                { value: "BCA - 2063001122", label: "BCA Operasional (206-300-1122)" },
                { value: "Mandiri - 1230098765431", label: "Mandiri Farmasi (123-00-9876543-1)" },
                { value: "Kas Kasir Tunai", label: "Kas Laci Kasir Tunai (Cash IDR)" },
              ]}
            />
          </div>
        </div>
      </ActionModal>

      {/* Modal Peringatan Selisih 3-Way Matching */}
      <ActionModal
        open={isMismatchModalOpen}
        onOpenChange={setIsMismatchModalOpen}
        title="Peringatan Selisih 3-Way Matching"
        confirmLabel="Tetap Validasi & Bukukan"
        cancelLabel="Batal & Periksa Kembali"
        confirmVariant="destructive"
        onConfirm={() => {
          setIsMismatchModalOpen(false)
          handleValidateInvoice(true)
        }}
      >
        <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
          <p>
            Ditemukan ketidaksesuaian kuantitas antara tagihan pemasok dengan pesanan pembelian (PO) terkait. Kuantitas obat yang ditagihkan melebihi jumlah pesanan resmi apotek.
          </p>
          <div className="p-3 rounded-lg border border-amber-600/30 bg-amber-50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-300">
            Pastikan fisik barang telah diterima lengkap oleh bagian gudang dan telah diverifikasi oleh Apoteker Penanggung Jawab (APJ) sebelum tagihan ini dibukukan ke jurnal hutang dagang.
          </div>
        </div>
      </ActionModal>
    </div>
  )
}

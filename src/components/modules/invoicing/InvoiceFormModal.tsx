import * as React from "react"
import { Receipt, Check, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ActionModal, FormSelect, DatePicker } from "@/components/common"
import {
  getStoredTaxOptions,
  saveStoredTaxOptions,
  type TaxOption,
} from "@/lib/taxUtils"
import type { Invoice, Contact, Product } from "@/data/mockData"
import { OdooLinesTable, type OdooDocumentLine } from "./OdooLinesTable"
import { ProductCatalogView } from "./ProductCatalogView"

export interface InvoiceLineItem {
  id: string
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  uom: string
  taxPercent: number
  subtotal: number
}

interface InvoiceFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (invoiceData: {
    invoiceNumber: string
    type: Invoice["type"]
    partnerId?: number
    partnerName: string
    invoiceDate: string
    dueDate: string
    totalAmount: number
    status: Invoice["status"]
    purchaseOrderId?: number
    items: Array<{
      productId?: number
      productName: string
      quantity: number
      unitPrice: number
      subtotal: number
    }>
  }) => Promise<void>
  contacts: Contact[]
  products: Product[]
  initialType?: Invoice["type"]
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

export function InvoiceFormModal({
  isOpen,
  onClose,
  onSave,
  contacts,
  products,
  initialType = "customer_invoice",
  defaultPoReference,
}: InvoiceFormModalProps) {
  const [docType, setDocType] = React.useState<Invoice["type"]>(initialType)
  const [selectedPartnerId, setSelectedPartnerId] = React.useState("")
  const [invoiceDate, setInvoiceDate] = React.useState(() => new Date().toISOString().slice(0, 10))
  const [dueDate, setDueDate] = React.useState(() =>
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  )
  const [notes, setNotes] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  // Mode Tampilan: "lines" (Tabel Faktur Standar) atau "catalog" (Sub-view Katalog Produk)
  const [viewMode, setViewMode] = React.useState<"lines" | "catalog">("lines")

  // Daftar Opsi Pajak Dinamis (Disimpan di localStorage agar persisten)
  const [availableTaxes, setAvailableTaxes] = React.useState<TaxOption[]>(() => getStoredTaxOptions())

  // Sub-tabel Baris Faktur Multi-Tipe ala Odoo (Produk, Section, Note)
  const [lineItems, setLineItems] = React.useState<OdooDocumentLine[]>([])

  const handleAddTaxOption = (newTax: TaxOption) => {
    setAvailableTaxes((prev) => {
      const already = prev.some((t) => t.rate === newTax.rate)
      if (already) return prev
      const updated = [...prev, newTax]
      saveStoredTaxOptions(updated)
      return updated
    })
  }

  // Sinkronkan state saat modal dibuka atau ada default PO reference
  React.useEffect(() => {
    if (!isOpen) {
      setViewMode("lines")
      return
    }

    if (defaultPoReference) {
      setDocType("vendor_bill")
      setSelectedPartnerId(defaultPoReference.vendorId)
      setNotes(`Faktur referensi dari Pesanan Pembelian ${defaultPoReference.poNumber}`)
      setLineItems(
        defaultPoReference.items.map((it, idx) => ({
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
      )
    } else {
      setDocType(initialType)
      const firstPartner = contacts.find((c) =>
        initialType === "customer_invoice"
          ? c.role === "customer" || c.role === "both"
          : c.role === "vendor" || c.role === "both"
      )
      if (firstPartner && !selectedPartnerId) setSelectedPartnerId(firstPartner.id)

      // Baris awal jika ada produk dan belum ada baris
      setLineItems((prev) => {
        if (prev.length > 0 || products.length === 0) return prev
        const p = products[0]
        const price = initialType === "customer_invoice" ? p.sellPrice : p.buyPrice
        return [
          {
            id: `line-${Date.now()}`,
            type: "product",
            productId: p.id,
            productName: p.name,
            quantity: 10,
            unitPrice: price,
            uom: p.uom,
            taxPercent: 11,
            subtotal: 10 * price,
          },
        ]
      })
    }
  }, [isOpen, defaultPoReference, initialType, contacts, products, selectedPartnerId])

  // Pilihan rekanan sesuai jenis dokumen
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

  // Handler Penambahan Baris
  const handleAddProductLine = () => {
    const defaultProduct = products[0]
    if (!defaultProduct) return
    const price = docType === "customer_invoice" ? defaultProduct.sellPrice : defaultProduct.buyPrice
    const newLine: OdooDocumentLine = {
      id: `line-${Date.now()}-${Math.random()}`,
      type: "product",
      productId: defaultProduct.id,
      productName: defaultProduct.name,
      quantity: 1,
      unitPrice: price,
      uom: defaultProduct.uom,
      taxPercent: availableTaxes.some((t) => t.rate === 11) ? 11 : 0,
      subtotal: price,
    }
    setLineItems((prev) => [...prev, newLine])
  }

  const handleAddSectionLine = () => {
    const newSection: OdooDocumentLine = {
      id: `section-${Date.now()}-${Math.random()}`,
      type: "section",
      title: "",
    }
    setLineItems((prev) => [...prev, newSection])
  }

  const handleAddNoteLine = () => {
    const newNote: OdooDocumentLine = {
      id: `note-${Date.now()}-${Math.random()}`,
      type: "note",
      title: "",
    }
    setLineItems((prev) => [...prev, newNote])
  }

  const handleUpdateLine = (index: number, updatedFields: Partial<OdooDocumentLine>) => {
    setLineItems((prev) => {
      const updated = [...prev]
      updated[index] = { ...updated[index], ...updatedFields }
      return updated
    })
  }

  const handleRemoveLine = (index: number) => {
    setLineItems((prev) => prev.filter((_, i) => i !== index))
  }

  // Integrasi Katalog Produk: Tambah Produk & Update Kuantitas
  const handleAddProductFromCatalog = (product: Product) => {
    const existingIndex = lineItems.findIndex(
      (it) => it.type === "product" && it.productId === product.id
    )
    const price = docType === "customer_invoice" ? product.sellPrice : product.buyPrice

    if (existingIndex >= 0) {
      setLineItems((prev) => {
        const updated = [...prev]
        const current = updated[existingIndex]
        const newQty = (current.quantity || 1) + 1
        updated[existingIndex] = {
          ...current,
          quantity: newQty,
          subtotal: newQty * (current.unitPrice || price),
        }
        return updated
      })
    } else {
      const newLine: OdooDocumentLine = {
        id: `line-${Date.now()}-${Math.random()}`,
        type: "product",
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: price,
        uom: product.uom,
        taxPercent: 11,
        subtotal: price,
      }
      setLineItems((prev) => [...prev, newLine])
    }
  }

  const handleUpdateQuantityFromCatalog = (productId: string, delta: number) => {
    setLineItems((prev) => {
      const existingIndex = prev.findIndex(
        (it) => it.type === "product" && it.productId === productId
      )
      if (existingIndex < 0) return prev

      const updated = [...prev]
      const current = updated[existingIndex]
      const newQty = (current.quantity || 1) + delta

      if (newQty <= 0) {
        return prev.filter((_, i) => i !== existingIndex)
      } else {
        updated[existingIndex] = {
          ...current,
          quantity: newQty,
          subtotal: newQty * (current.unitPrice || 0),
        }
        return updated
      }
    })
  }

  // Kalkulasi Total Sesuai Pajak Tiap Baris Produk
  const { subtotalBeforeTax, totalTax, grandTotal } = React.useMemo(() => {
    let subtotal = 0
    let tax = 0
    lineItems.forEach((it) => {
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
  }, [lineItems])

  const handleSubmit = async (targetStatus: Invoice["status"] = "posted") => {
    const productLines = lineItems.filter((it) => it.type === "product" && it.productId)
    if (productLines.length === 0) return
    setIsSubmitting(true)
    try {
      const partner = contacts.find((c) => c.id === selectedPartnerId)
      const partnerName = partner?.name || (docType === "customer_invoice" ? "Pelanggan Apotek" : "Distributor PBF")
      const prefix = docType === "customer_invoice" ? "INV" : "BILL"
      const generatedInvoiceNumber = `${prefix}/2026/10/${String(Date.now()).slice(-4)}`

      await onSave({
        invoiceNumber: generatedInvoiceNumber,
        type: docType,
        partnerId: Number(selectedPartnerId) || undefined,
        partnerName,
        invoiceDate,
        dueDate,
        totalAmount: grandTotal,
        status: targetStatus,
        purchaseOrderId: defaultPoReference?.poId ? Number(defaultPoReference.poId) : undefined,
        items: productLines.map((it) => ({
          productId: Number(it.productId) || undefined,
          productName: it.productName || "Obat",
          quantity: it.quantity || 1,
          unitPrice: it.unitPrice || 0,
          subtotal: (it.quantity || 1) * (it.unitPrice || 0),
        })),
      })
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ActionModal
      open={isOpen}
      onOpenChange={(op) => !op && onClose()}
      size="5xl"
      title={
        <div className="flex items-center gap-2 pr-8">
          {viewMode === "catalog" ? (
            <>
              <LayoutGrid className="size-4 text-emerald-600" />
              <span className="text-sm font-semibold">Katalog Produk Obat</span>
            </>
          ) : (
            <>
              <Receipt className="size-4 text-emerald-600" />
              <span className="text-sm font-semibold">
                {docType === "customer_invoice" ? "Faktur Pelanggan Baru" : "Tagihan Pemasok PBF Baru"}
              </span>
            </>
          )}
        </div>
      }
    >
      {viewMode === "catalog" ? (
        <ProductCatalogView
          products={products}
          lineItems={lineItems}
          onAddProduct={handleAddProductFromCatalog}
          onUpdateQuantity={handleUpdateQuantityFromCatalog}
          onBackToInvoice={() => setViewMode("lines")}
          priceMode={docType === "customer_invoice" ? "sell" : "buy"}
        />
      ) : (
        <div className="space-y-4 pt-1">
          {/* Statusbar & Pilihan Jenis Dokumen ala Odoo */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-border/70">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDocType("customer_invoice")}
                className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                  docType === "customer_invoice"
                    ? "bg-foreground text-background font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Faktur Pelanggan (Piutang)
              </button>
              <button
                type="button"
                onClick={() => setDocType("vendor_bill")}
                className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                  docType === "vendor_bill"
                    ? "bg-foreground text-background font-semibold"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                Tagihan Pemasok PBF (Hutang)
              </button>
            </div>

            {/* Status Pipeline ala Odoo di sisi kanan statusbar */}
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="px-2.5 py-1 rounded bg-muted font-medium text-foreground">Draft</span>
              <span className="text-muted-foreground">→</span>
              <span className="px-2.5 py-1 rounded border border-border text-muted-foreground font-medium">Terekam (Posted)</span>
            </div>
          </div>

          {/* Header Dokumen Odoo (2 Kolom Bersih tanpa Toggle Pajak Global) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/20 p-3.5 rounded-lg border border-border/60">
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-1">
                  {docType === "customer_invoice" ? "Pelanggan / Faskes Mitra" : "Pemasok (Distributor PBF)"}
                </label>
                <FormSelect
                  value={selectedPartnerId}
                  onValueChange={setSelectedPartnerId}
                  options={partnerOptions}
                  placeholder="Cari atau pilih rekanan..."
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-1">
                  Jurnal Keuangan
                </label>
                <Input
                  readOnly
                  value={docType === "customer_invoice" ? "Jurnal Penjualan Kas/Bank" : "Jurnal Pembelian Hutang Dagang"}
                  className="h-9 text-xs bg-muted/40 font-mono"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-1">
                    Tanggal Faktur
                  </label>
                  <DatePicker
                    value={invoiceDate}
                    onChange={setInvoiceDate}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-1">
                    Jatuh Tempo (Batas Waktu)
                  </label>
                  <DatePicker
                    value={dueDate}
                    onChange={setDueDate}
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-1">
                  Syarat & Ketentuan / Catatan Faktur
                </label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Pembayaran tempo via transfer BCA Rekening Apotek..."
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Sub-Tabel Baris Faktur Odoo (o_section_and_note_list_view) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Baris Faktur (Daftar Obat)
              </h4>
            </div>

            <OdooLinesTable
              lines={lineItems}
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
          </div>

          {/* Footer Ringkasan Kalkulasi Total Odoo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 items-end">
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">Catatan Pajak:</p>
              <p className="text-[11px] leading-relaxed">
                Pajak dihitung secara individual per baris item sesuai standar Odoo ERP. Opsi pajak baru yang diketikkan akan otomatis disimpan ke daftar pilihan.
              </p>
            </div>

            <div className="bg-muted/30 p-3.5 rounded-lg border border-border/70 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Jumlah Sebelum Pajak:</span>
                <span>Rp {subtotalBeforeTax.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Pajak (PPN):</span>
                <span>Rp {totalTax.toLocaleString("id-ID")}</span>
              </div>
              <div className="border-t border-border pt-2 flex items-center justify-between text-sm font-bold text-foreground">
                <span>Total Tagihan:</span>
                <span className="text-emerald-600">Rp {grandTotal.toLocaleString("id-ID")}</span>
              </div>
            </div>
          </div>

          {/* Tombol Aksi Bawah */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
              className="text-xs h-8"
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSubmit("draft")}
              disabled={isSubmitting}
              className="text-xs h-8 border-border"
            >
              Simpan Draf
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => handleSubmit("posted")}
              disabled={isSubmitting}
              className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-xs"
            >
              <Check className="size-3.5 mr-1" />
              Konfirmasi (Posted)
            </Button>
          </div>
        </div>
      )}
    </ActionModal>
  )
}

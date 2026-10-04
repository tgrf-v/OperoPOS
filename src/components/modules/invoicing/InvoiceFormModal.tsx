import * as React from "react"
import { Plus, Trash2, Receipt, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ActionModal, FormSelect } from "@/components/common"
import type { Invoice, Contact, Product } from "@/data/mockData"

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
  const [invoiceDate, setInvoiceDate] = React.useState(new Date().toISOString().slice(0, 10))
  const [dueDate, setDueDate] = React.useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  )
  const [taxIncluded, setTaxIncluded] = React.useState(false)
  const [notes, setNotes] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  // Sub-tabel Baris Faktur (Multi-line Items ala Odoo)
  const [lineItems, setLineItems] = React.useState<InvoiceLineItem[]>([])

  // Sinkronkan state saat modal dibuka atau ada default PO reference
  React.useEffect(() => {
    if (defaultPoReference) {
      setDocType("vendor_bill")
      setSelectedPartnerId(defaultPoReference.vendorId)
      setNotes(`Faktur referensi dari Pesanan Pembelian ${defaultPoReference.poNumber}`)
      setLineItems(
        defaultPoReference.items.map((it, idx) => ({
          id: `line-${idx}-${Date.now()}`,
          productId: it.productId,
          productName: it.productName,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          uom: it.uom,
          taxPercent: 0,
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
      if (firstPartner) setSelectedPartnerId(firstPartner.id)

      // Baris awal jika ada produk
      if (products.length > 0 && lineItems.length === 0) {
        const p = products[0]
        const price = initialType === "customer_invoice" ? p.sellPrice : p.buyPrice
        setLineItems([
          {
            id: `line-${Date.now()}`,
            productId: p.id,
            productName: p.name,
            quantity: 10,
            unitPrice: price,
            uom: p.uom,
            taxPercent: 0,
            subtotal: 10 * price,
          },
        ])
      }
    }
  }, [isOpen, defaultPoReference, initialType, contacts, products])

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

  // Pilihan produk obat
  const productOptions = React.useMemo(() => {
    return products.map((p) => ({
      value: p.id,
      label: `${p.name} - Rp ${(docType === "customer_invoice" ? p.sellPrice : p.buyPrice).toLocaleString("id-ID")}/${p.uom}`,
    }))
  }, [products, docType])

  // Tambah baris baru
  const handleAddLine = () => {
    const defaultProduct = products[0]
    if (!defaultProduct) return
    const price = docType === "customer_invoice" ? defaultProduct.sellPrice : defaultProduct.buyPrice
    const newLine: InvoiceLineItem = {
      id: `line-${Date.now()}-${Math.random()}`,
      productId: defaultProduct.id,
      productName: defaultProduct.name,
      quantity: 5,
      unitPrice: price,
      uom: defaultProduct.uom,
      taxPercent: taxIncluded ? 11 : 0,
      subtotal: 5 * price,
    }
    setLineItems([...lineItems, newLine])
  }

  // Update baris tertentu
  const handleUpdateLine = (index: number, field: keyof InvoiceLineItem, value: any) => {
    const updated = [...lineItems]
    const item = { ...updated[index] }

    if (field === "productId") {
      const p = products.find((prod) => prod.id === value)
      if (p) {
        item.productId = p.id
        item.productName = p.name
        item.uom = p.uom
        item.unitPrice = docType === "customer_invoice" ? p.sellPrice : p.buyPrice
        item.subtotal = item.quantity * item.unitPrice
      }
    } else if (field === "quantity") {
      const q = Math.max(1, Number(value) || 1)
      item.quantity = q
      item.subtotal = q * item.unitPrice
    } else if (field === "unitPrice") {
      const price = Math.max(0, Number(value) || 0)
      item.unitPrice = price
      item.subtotal = item.quantity * price
    }

    updated[index] = item
    setLineItems(updated)
  }

  // Hapus baris
  const handleRemoveLine = (index: number) => {
    if (lineItems.length <= 1) return
    setLineItems(lineItems.filter((_, i) => i !== index))
  }

  // Kalkulasi total
  const subtotalBeforeTax = lineItems.reduce((sum, it) => sum + it.subtotal, 0)
  const taxAmount = taxIncluded ? Math.round(subtotalBeforeTax * 0.11) : 0
  const grandTotal = subtotalBeforeTax + taxAmount

  const handleSubmit = async (targetStatus: Invoice["status"] = "posted") => {
    if (lineItems.length === 0) return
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
        items: lineItems.map((it) => ({
          productId: Number(it.productId) || undefined,
          productName: it.productName,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          subtotal: it.subtotal,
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
      title={
        <div className="flex items-center justify-between w-full pr-6">
          <div className="flex items-center gap-2">
            <Receipt className="size-4 text-emerald-600" />
            <span className="text-sm font-semibold">
              {docType === "customer_invoice" ? "Faktur Pelanggan Baru" : "Tagihan Pemasok PBF Baru"}
            </span>
          </div>
          {/* Status Pipeline ala Odoo di kanan atas */}
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <span className="px-2 py-0.5 rounded bg-muted font-medium text-foreground">Draft</span>
            <span className="text-muted-foreground">→</span>
            <span className="px-2 py-0.5 rounded border border-border text-muted-foreground">Terekam (Posted)</span>
          </div>
        </div>
      }
      className="max-w-4xl"
    >
      <div className="space-y-4 pt-1">
        {/* Pilihan Jenis Dokumen */}
        <div className="flex items-center gap-2 pb-2 border-b border-border/70">
          <button
            type="button"
            onClick={() => setDocType("customer_invoice")}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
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
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
              docType === "vendor_bill"
                ? "bg-foreground text-background font-semibold"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            Tagihan Pemasok PBF (Hutang)
          </button>
        </div>

        {/* Header Dokumen Odoo (2 Kolom) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/20 p-3 rounded-lg border border-border/60">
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
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-1">
                  Tanggal Faktur
                </label>
                <Input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="h-9 text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-1">
                  Jatuh Tempo (Batas Waktu)
                </label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-muted-foreground">Kalkulasi Pajak PPN (11%)</span>
              <div className="flex items-center gap-1 border border-border rounded-md p-0.5 bg-background">
                <button
                  type="button"
                  onClick={() => setTaxIncluded(false)}
                  className={`px-2 py-1 text-[11px] rounded transition-colors ${
                    !taxIncluded ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
                  }`}
                >
                  Non-PPN
                </button>
                <button
                  type="button"
                  onClick={() => setTaxIncluded(true)}
                  className={`px-2 py-1 text-[11px] rounded transition-colors ${
                    taxIncluded ? "bg-muted font-semibold text-foreground" : "text-muted-foreground"
                  }`}
                >
                  Termasuk PPN 11%
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Tabel Baris Faktur Multi-Line ala Odoo */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
              Baris Faktur (Daftar Obat)
            </h4>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddLine}
              className="h-7 text-xs flex items-center gap-1 border-dashed"
            >
              <Plus className="size-3 text-emerald-600" />
              Tambahkan Baris
            </Button>
          </div>

          <div className="border border-border rounded-md overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium">
                <tr>
                  <th className="p-2.5 text-left min-w-[220px]">Produk Obat</th>
                  <th className="p-2.5 text-center w-24">Jumlah</th>
                  <th className="p-2.5 text-center w-20">Satuan</th>
                  <th className="p-2.5 text-right w-32">Harga Satuan</th>
                  <th className="p-2.5 text-right w-36">Subtotal</th>
                  <th className="p-2.5 text-center w-12">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {lineItems.map((item, index) => (
                  <tr key={item.id} className="hover:bg-muted/20">
                    <td className="p-2">
                      <FormSelect
                        value={item.productId}
                        onValueChange={(val) => handleUpdateLine(index, "productId", val)}
                        options={productOptions}
                        placeholder="Pilih obat..."
                        className="h-8"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleUpdateLine(index, "quantity", e.target.value)}
                        className="h-8 text-center font-mono text-xs"
                      />
                    </td>
                    <td className="p-2 text-center font-mono text-muted-foreground">
                      {item.uom}
                    </td>
                    <td className="p-2 text-right">
                      <Input
                        type="number"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => handleUpdateLine(index, "unitPrice", e.target.value)}
                        className="h-8 text-right font-mono text-xs"
                      />
                    </td>
                    <td className="p-2 text-right font-mono font-semibold text-foreground">
                      Rp {item.subtotal.toLocaleString("id-ID")}
                    </td>
                    <td className="p-2 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={lineItems.length <= 1}
                        onClick={() => handleRemoveLine(index)}
                        className="size-7 text-muted-foreground hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Ringkasan Kalkulasi Total Odoo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-1">
              Syarat & Ketentuan / Catatan
            </label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pembayaran tempo via transfer BCA Rekening Apotek..."
              className="h-9 text-xs"
            />
          </div>

          <div className="bg-muted/30 p-3 rounded-lg border border-border/70 space-y-1.5 font-mono text-xs">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Jumlah Sebelum Pajak:</span>
              <span>Rp {subtotalBeforeTax.toLocaleString("id-ID")}</span>
            </div>
            {taxIncluded && (
              <div className="flex items-center justify-between text-muted-foreground">
                <span>PPN 11%:</span>
                <span>Rp {taxAmount.toLocaleString("id-ID")}</span>
              </div>
            )}
            <div className="border-t border-border pt-1.5 flex items-center justify-between text-sm font-bold text-foreground">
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
    </ActionModal>
  )
}

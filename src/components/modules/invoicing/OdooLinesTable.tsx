import * as React from "react"
import { GripVertical, Plus, Trash2, LayoutGrid, FileText, FolderPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormSelect } from "@/components/common/FormSelect"
import { CreatableTaxSelect } from "@/components/common/CreatableTaxSelect"
import type { TaxOption } from "@/lib/taxUtils"
import type { Product } from "@/data/mockData"

export type LineItemType = "product" | "section" | "note"

export interface OdooDocumentLine {
  id: string
  type: LineItemType
  productId?: string
  productName?: string
  quantity?: number
  uom?: string
  unitPrice?: number
  taxPercent?: number
  subtotal?: number
  title?: string // Untuk teks nama bagian atau isi catatan
}

interface OdooLinesTableProps {
  lines: OdooDocumentLine[]
  products: Product[]
  priceMode?: "buy" | "sell"
  availableTaxes: TaxOption[]
  onAddTaxOption: (newTax: TaxOption) => void
  onUpdateLine: (index: number, updatedFields: Partial<OdooDocumentLine>) => void
  onRemoveLine: (index: number) => void
  onAddProductLine: () => void
  onAddSectionLine: () => void
  onAddNoteLine: () => void
  onOpenCatalog: () => void
}

/**
 * Tabel Baris Dokumen Persis Odoo ERP (o_section_and_note_list_view / o_list_table).
 * Mendukung:
 * 1. Baris Produk (obat, kuantitas, satuan, harga, pajak dinamis, subtotal)
 * 2. Baris Bagian (Add a section) untuk grouping obat
 * 3. Baris Catatan (Tambahkan catatan) untuk keterangan khusus di tengah baris
 * 4. Baris Aksi Bawah Inline (Tambahkan baris, Add a section, Tambahkan catatan, Katalog)
 */
export function OdooLinesTable({
  lines,
  products,
  priceMode = "buy",
  availableTaxes,
  onAddTaxOption,
  onUpdateLine,
  onRemoveLine,
  onAddProductLine,
  onAddSectionLine,
  onAddNoteLine,
  onOpenCatalog,
}: OdooLinesTableProps) {
  // Opsi dropdown produk
  const productOptions = React.useMemo(() => {
    return products.map((p) => {
      const price = priceMode === "buy" ? p.buyPrice : p.sellPrice
      return {
        value: p.id,
        label: `${p.name} - Rp ${price.toLocaleString("id-ID")}/${p.uom}`,
      }
    })
  }, [products, priceMode])

  const handleProductChange = (index: number, selectedId: string) => {
    const prod = products.find((p) => p.id === selectedId)
    if (!prod) return
    const currentLine = lines[index]
    const price = priceMode === "buy" ? prod.buyPrice : prod.sellPrice
    const qty = currentLine.quantity || 1
    onUpdateLine(index, {
      productId: prod.id,
      productName: prod.name,
      uom: prod.uom,
      unitPrice: price,
      subtotal: qty * price,
    })
  }

  return (
    <div className="space-y-1.5">
      <div className="border border-border rounded-lg overflow-hidden bg-card">
        <table className="w-full text-xs table-fixed">
          <thead className="bg-transparent border-b border-border text-muted-foreground font-medium select-none">
            <tr>
              <th className="w-9 py-2 px-1 text-center font-normal"></th>
              <th className="w-[32%] py-2 px-2.5 text-left font-semibold text-foreground">Produk</th>
              <th className="w-20 py-2 px-2 text-center font-semibold text-foreground">Kuantitas</th>
              <th className="w-16 py-2 px-1.5 text-center font-semibold text-foreground">Satuan</th>
              <th className="w-28 py-2 px-2 text-right font-semibold text-foreground">Harga Satuan</th>
              <th className="w-32 py-2 px-2 text-left font-semibold text-foreground">Pajak</th>
              <th className="w-28 py-2 px-2.5 text-right font-semibold text-foreground">Jumlah</th>
              <th className="w-10 py-2 px-1 text-center font-normal"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border/60">
            {lines.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-muted-foreground">
                  Belum ada baris obat. Gunakan tombol di bawah atau buka Katalog.
                </td>
              </tr>
            ) : (
              lines.map((line, index) => {
                // 1. Tipe Baris: Bagian / Section (Add a section ala Odoo)
                if (line.type === "section") {
                  return (
                    <tr key={line.id} className="bg-muted/30 hover:bg-muted/50 transition-colors">
                      <td className="py-1 px-1 text-center text-muted-foreground/60 cursor-grab">
                        <GripVertical className="size-3.5 mx-auto" />
                      </td>
                      <td colSpan={5} className="py-1.5 px-2.5">
                        <div className="flex items-center gap-1.5">
                          <FolderPlus className="size-3.5 text-muted-foreground shrink-0" />
                          <Input
                            value={line.title || ""}
                            onChange={(e) => onUpdateLine(index, { title: e.target.value })}
                            placeholder="Nama Bagian (contoh: Kelompok Sirup, Antibiotik)..."
                            className="h-7 text-xs font-semibold bg-transparent border-0 focus-visible:ring-1 focus-visible:ring-ring text-foreground placeholder:text-muted-foreground/70"
                          />
                        </div>
                      </td>
                      <td className="py-1.5 px-2.5 text-right text-muted-foreground font-mono text-[11px]">
                        ---
                      </td>
                      <td className="py-1 px-1 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => onRemoveLine(index)}
                          className="size-7 text-muted-foreground hover:text-red-600"
                          aria-label="Hapus seksi"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </td>
                    </tr>
                  )
                }

                // 2. Tipe Baris: Catatan / Note (Tambahkan catatan ala Odoo)
                if (line.type === "note") {
                  return (
                    <tr key={line.id} className="bg-muted/10 hover:bg-muted/20 transition-colors">
                      <td className="py-1 px-1 text-center text-muted-foreground/60 cursor-grab">
                        <GripVertical className="size-3.5 mx-auto" />
                      </td>
                      <td colSpan={5} className="py-1.5 px-2.5">
                        <div className="flex items-center gap-1.5">
                          <FileText className="size-3.5 text-muted-foreground shrink-0" />
                          <Input
                            value={line.title || ""}
                            onChange={(e) => onUpdateLine(index, { title: e.target.value })}
                            placeholder="Tambahkan catatan khusus atau instruksi baris ini..."
                            className="h-7 text-xs italic bg-transparent border-0 focus-visible:ring-1 focus-visible:ring-ring text-muted-foreground placeholder:text-muted-foreground/60"
                          />
                        </div>
                      </td>
                      <td className="py-1.5 px-2.5 text-right text-muted-foreground font-mono text-[11px]">
                        ---
                      </td>
                      <td className="py-1 px-1 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => onRemoveLine(index)}
                          className="size-7 text-muted-foreground hover:text-red-600"
                          aria-label="Hapus catatan"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </td>
                    </tr>
                  )
                }

                // 3. Tipe Baris: Produk Biasa
                const subtotal = (line.quantity || 0) * (line.unitPrice || 0)

                return (
                  <tr key={line.id} className="hover:bg-muted/15 transition-colors">
                    <td className="py-1.5 px-1 text-center text-muted-foreground/60 cursor-grab">
                      <GripVertical className="size-3.5 mx-auto" />
                    </td>
                    <td className="py-1.5 px-2">
                      <FormSelect
                        value={line.productId || ""}
                        onValueChange={(val) => handleProductChange(index, val)}
                        options={productOptions}
                        placeholder="Pilih produk obat..."
                        className="h-8"
                      />
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <Input
                        type="number"
                        min="1"
                        value={line.quantity || 1}
                        onChange={(e) => {
                          const q = Math.max(1, Number(e.target.value) || 1)
                          onUpdateLine(index, {
                            quantity: q,
                            subtotal: q * (line.unitPrice || 0),
                          })
                        }}
                        className="h-8 text-center font-mono text-xs w-full"
                      />
                    </td>
                    <td className="py-1.5 px-1.5 text-center font-mono text-muted-foreground text-xs">
                      {line.uom || "-"}
                    </td>
                    <td className="py-1.5 px-2 text-right">
                      <Input
                        type="number"
                        min="0"
                        value={line.unitPrice || 0}
                        onChange={(e) => {
                          const price = Math.max(0, Number(e.target.value) || 0)
                          onUpdateLine(index, {
                            unitPrice: price,
                            subtotal: (line.quantity || 1) * price,
                          })
                        }}
                        className="h-8 text-right font-mono text-xs w-full"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <CreatableTaxSelect
                        value={line.taxPercent ?? 0}
                        onValueChange={(newRate) => {
                          onUpdateLine(index, { taxPercent: newRate })
                        }}
                        availableTaxes={availableTaxes}
                        onAddTaxOption={onAddTaxOption}
                        className="w-full h-8"
                      />
                    </td>
                    <td className="py-1.5 px-2.5 text-right font-mono font-semibold text-foreground whitespace-nowrap">
                      Rp {subtotal.toLocaleString("id-ID")}
                    </td>
                    <td className="py-1.5 px-1 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemoveLine(index)}
                        className="size-7 text-muted-foreground hover:text-red-600"
                        aria-label="Hapus produk"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>

        {/* Baris Tombol Aksi Inline di Bawah Tabel ala Odoo */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 bg-card border-t border-border/80">
          <div className="flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={onAddProductLine}
              className="font-medium text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="size-3.5" />
              <span>Tambahkan baris</span>
            </button>
            <button
              type="button"
              onClick={onAddSectionLine}
              className="font-medium text-muted-foreground hover:text-foreground hover:underline flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="size-3.5" />
              <span>Add a section</span>
            </button>
            <button
              type="button"
              onClick={onAddNoteLine}
              className="font-medium text-muted-foreground hover:text-foreground hover:underline flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="size-3.5" />
              <span>Tambahkan catatan</span>
            </button>
          </div>

          {/* Tombol Buka Katalog Visual */}
          <button
            type="button"
            onClick={onOpenCatalog}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-border bg-card hover:bg-muted/50 hover:text-emerald-600 shadow-2xs transition-colors cursor-pointer"
          >
            <LayoutGrid className="size-3.5 text-emerald-600" />
            <span>Katalog</span>
          </button>
        </div>
      </div>
    </div>
  )
}

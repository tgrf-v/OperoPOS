import * as React from "react"
import { Plus, Trash2, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormSelect, CreatableSelect } from "@/components/common"
import { uomService, type ProductUom } from "@/services"
import type { Product } from "@/data/mockData"

export interface PurchaseLineItem {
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


interface PurchaseOrderLinesTableProps {
  lines: PurchaseLineItem[]
  products: Product[]
  isLocked: boolean
  defaultTaxRate: number
  showReceiptCols?: boolean
  onUpdateLine: (index: number, field: keyof PurchaseLineItem, val: any) => void
  onRemoveLine: (index: number) => void
  onAddLine: () => void
  onOpenCatalog?: () => void
}

/**
 * Komponen Reusable Tabel Baris Order Pembelian (PO) ala Odoo ERP.
 * Responsif dan proporsional tanpa memicu scrollbar horizontal kaku.
 */
export function PurchaseOrderLinesTable({
  lines,
  products,
  isLocked,
  defaultTaxRate,
  showReceiptCols = true,
  onUpdateLine,
  onRemoveLine,
  onAddLine,
  onOpenCatalog,
}: PurchaseOrderLinesTableProps) {
  const productOptions = React.useMemo(() => {
    return products.map((p) => ({
      value: p.id,
      label: p.name,
    }))
  }, [products])

  const [uoms, setUoms] = React.useState<ProductUom[]>([])

  const loadUoms = React.useCallback(async () => {
    try {
      const data = await uomService.getUoms()
      setUoms(data)
    } catch (err) {
      console.error("Gagal memuat satuan:", err)
    }
  }, [])

  React.useEffect(() => {
    loadUoms()
    const handleUomChanged = () => loadUoms()
    window.addEventListener("operopos_uom_changed", handleUomChanged)
    return () => window.removeEventListener("operopos_uom_changed", handleUomChanged)
  }, [loadUoms])

  const uomOptions = React.useMemo(() => {
    const set = new Set<string>()
    for (const u of uoms) {
      if (u.name) set.add(u.name)
    }
    for (const l of lines) {
      if (l.uom) set.add(l.uom)
    }
    return Array.from(set).map((u) => ({ value: u, label: u }))
  }, [uoms, lines])

  return (
    <div className="space-y-2">
      <div className="border border-border rounded-lg overflow-hidden bg-card">
        <table className="w-full text-xs">
          <thead className="bg-transparent border-b border-border text-muted-foreground font-medium select-none">
            <tr>
              <th className="py-2.5 px-3 text-left font-semibold text-foreground">Produk Obat</th>
              <th className="py-2.5 px-2 text-right font-semibold text-foreground w-18">Kuantitas</th>
              {showReceiptCols && (
                <>
                  <th className="py-2.5 px-1.5 text-right font-semibold text-foreground w-16">Diterima</th>
                  <th className="py-2.5 px-1.5 text-right font-semibold text-foreground w-16">Ditagih</th>
                </>
              )}
              <th className="py-2.5 px-2 text-left font-semibold text-foreground w-24">Satuan</th>
              <th className="py-2.5 px-2 text-right font-semibold text-foreground w-28">Harga Beli</th>
              <th className="py-2.5 px-2 text-center font-semibold text-foreground w-16">Pajak</th>
              <th className="py-2.5 px-3 text-right font-semibold text-foreground w-28">Subtotal</th>
              {!isLocked && <th className="py-2.5 px-1 text-center w-9"></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50 font-mono">
            {lines.length === 0 ? (
              <tr>
                <td
                  colSpan={showReceiptCols ? (!isLocked ? 8 : 7) : (!isLocked ? 6 : 5)}
                  className="py-8 text-center text-xs text-muted-foreground font-sans"
                >
                  Belum ada produk obat pada pesanan ini. Gunakan tombol{" "}
                  <span className="font-semibold text-foreground">Tambahkan baris</span> atau{" "}
                  <span className="font-semibold text-foreground">Katalog Produk</span> untuk menambahkan obat.
                </td>
              </tr>
            ) : (
              lines.map((line, idx) => (
                <tr key={line.id} className="hover:bg-muted/20 transition-colors">
                {/* Produk Obat */}
                <td className="p-2 font-sans">
                  {isLocked ? (
                    <span className="font-medium text-foreground text-xs block truncate" title={line.productName}>
                      {line.productName}
                    </span>
                  ) : (
                    <FormSelect
                      value={line.productId}
                      onValueChange={(val) => onUpdateLine(idx, "productId", val)}
                      options={productOptions}
                      className="h-8 text-xs w-full"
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
                      onChange={(e) => onUpdateLine(idx, "quantity", e.target.value)}
                      className="h-8 text-xs text-right font-mono px-2"
                    />
                  )}
                </td>

                {/* Diterima */}
                {showReceiptCols && (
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
                )}

                {/* Ditagih */}
                {showReceiptCols && (
                  <td className="p-2 text-right">
                    {line.billedQty > 0 ? (
                      <span className="inline-flex items-center justify-end px-2 py-0.5 rounded font-mono font-bold text-xs bg-card text-foreground border border-border">
                        {line.billedQty}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground/60">0</span>
                    )}
                  </td>
                )}

                {/* Satuan UoM */}
                <td className="p-2 font-sans">
                  {isLocked ? (
                    <span className="text-muted-foreground text-xs block">
                      {line.uom}
                    </span>
                  ) : (
                    <CreatableSelect
                      value={line.uom}
                      onValueChange={(val) => onUpdateLine(idx, "uom", val)}
                      options={uomOptions}
                      onCreateOption={async (name) => {
                        const created = await uomService.createUom(name)
                        await loadUoms()
                        onUpdateLine(idx, "uom", created.name)
                        return created.name
                      }}
                      className="h-8 text-xs w-full bg-card"
                      placeholder="Satuan..."
                    />
                  )}
                </td>

                {/* Harga Beli */}
                <td className="p-2 text-right">
                  {isLocked ? (
                    <span className="font-mono text-xs text-foreground block">
                      Rp {line.unitPrice.toLocaleString("id-ID")}
                    </span>
                  ) : (
                    <Input
                      type="number"
                      min="0"
                      value={line.unitPrice}
                      onChange={(e) => onUpdateLine(idx, "unitPrice", e.target.value)}
                      className="h-8 text-xs text-right font-mono px-2 bg-card"
                    />
                  )}
                </td>

                {/* Pajak */}
                <td className="p-2 text-center">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-card text-foreground border border-border">
                    {line.taxRate ?? defaultTaxRate}%
                  </span>
                </td>

                {/* Subtotal */}
                <td className="p-2 text-right font-semibold text-foreground">
                  Rp {line.subtotal.toLocaleString("id-ID")}
                </td>

                {/* Aksi Hapus */}
                {!isLocked && (
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => onRemoveLine(idx)}
                      className="text-muted-foreground hover:text-destructive cursor-pointer transition-colors p-1 rounded"
                      title="Hapus baris obat"
                      aria-label="Hapus baris obat"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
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
            onClick={onAddLine}
            className="h-7 text-xs font-semibold cursor-pointer border-dashed border-border hover:bg-muted"
          >
            <Plus className="size-3 mr-1 text-emerald-600" />
            <span>Tambahkan baris</span>
          </Button>

          {onOpenCatalog && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onOpenCatalog}
              className="h-7 text-xs font-semibold cursor-pointer text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <ShoppingCart className="size-3 mr-1 text-emerald-600" />
              <span>Katalog Produk</span>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

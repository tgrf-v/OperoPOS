import * as React from "react"
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Check,
  Package,
  X,
  Trash2,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Product } from "@/data/mockData"
import type { PurchaseLineItem } from "./PurchaseOrderLinesTable"
import { cn } from "@/lib/utils"

export interface ProductCatalogModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  products: Product[]
  lines: PurchaseLineItem[]
  defaultTaxRate?: number
  onAddProduct: (product: Product, quantity?: number) => void
  onUpdateQuantity: (productId: string, newQuantity: number) => void
  onRemoveProduct: (productId: string) => void
}

interface CatalogQuantityInputProps {
  productId: string
  quantity: number
  onChangeQuantity: (productId: string, newQty: number) => void
  onRemove: (productId: string) => void
}

/**
 * Komponen input kuantitas terisolasi agar pengguna bebas mengetik angka,
 * backspace, atau memilih nilai tanpa memicu penghapusan instan saat kosong sementara.
 */
function CatalogQuantityInput({
  productId,
  quantity,
  onChangeQuantity,
  onRemove,
}: CatalogQuantityInputProps) {
  const [val, setVal] = React.useState(String(quantity))
  const [isFocused, setIsFocused] = React.useState(false)

  React.useEffect(() => {
    if (!isFocused) {
      setVal(String(quantity))
    }
  }, [quantity, isFocused])

  const commitValue = (raw: string) => {
    const trimmed = raw.trim()
    if (trimmed === "") {
      setVal(String(quantity))
      return
    }
    const num = parseInt(trimmed, 10)
    if (isNaN(num) || num <= 0) {
      onRemove(productId)
    } else {
      onChangeQuantity(productId, num)
    }
  }

  return (
    <Input
      type="number"
      min="0"
      value={val}
      onFocus={(e) => {
        setIsFocused(true)
        e.target.select()
      }}
      onBlur={() => {
        setIsFocused(false)
        commitValue(val)
      }}
      onChange={(e) => {
        setVal(e.target.value)
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.currentTarget.blur()
        }
      }}
      onClick={(e) => e.stopPropagation()}
      className="h-7 w-14 text-center text-xs font-mono font-bold bg-card border-border px-1"
      title="Ubah kuantitas obat"
    />
  )
}

/**
 * Modal Katalog Produk Pembelian ala Odoo 17/20 ERP.
 * Membuka katalog produk berbasis kartu visual dengan:
 * - Pencarian cepat (nama obat, SKU, barcode)
 * - Filter kategori & filter cepat "Di Pesanan"
 * - Informasi harga beli, satuan (UoM), dan stok di tangan (on hand)
 * - Kontrol kuantitas instan (+/- dan input angka)
 * - Interaksi kartu Odoo: klik kartu langsung menambah atau menaikkan kuantitas
 * - Sinkronisasi langsung ke baris pemesanan pembelian (PO lines)
 */
export function ProductCatalogModal({
  open,
  onOpenChange,
  products = [],
  lines = [],
  onAddProduct,
  onUpdateQuantity,
  onRemoveProduct,
}: ProductCatalogModalProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("Semua")
  const [filterOnlyInOrder, setFilterOnlyInOrder] = React.useState(false)

  // Map kuantitas produk yang sudah masuk ke baris PO
  const quantitiesInOrder = React.useMemo(() => {
    const map = new Map<string, number>()
    lines.forEach((line) => {
      if (line.productId) {
        map.set(line.productId, (map.get(line.productId) || 0) + (line.quantity || 0))
      }
    })
    return map
  }, [lines])

  // Total nilai pesanan saat ini
  const totalAmount = React.useMemo(() => {
    return lines.reduce((acc, line) => acc + (line.subtotal || 0), 0)
  }, [lines])

  const totalSelectedCount = quantitiesInOrder.size
  const totalQuantityUnits = React.useMemo(() => {
    return lines.reduce((acc, line) => acc + (line.quantity || 0), 0)
  }, [lines])

  // Daftar kategori unik
  const categories = React.useMemo(() => {
    const set = new Set<string>()
    products.forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return ["Semua", ...Array.from(set)]
  }, [products])

  // Filter produk berdasarkan pencarian, kategori, dan status di pesanan
  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      const isInOrder = (quantitiesInOrder.get(p.id) || 0) > 0

      if (filterOnlyInOrder && !isInOrder) {
        return false
      }

      const matchCategory = selectedCategory === "Semua" || p.category === selectedCategory

      const query = searchQuery.trim().toLowerCase()
      const matchSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.sku?.toLowerCase().includes(query) ||
        p.barcode?.toLowerCase().includes(query) ||
        p.category?.toLowerCase().includes(query)

      return matchCategory && matchSearch
    })
  }, [products, selectedCategory, searchQuery, filterOnlyInOrder, quantitiesInOrder])

  // Reset filter saat modal dibuka ulang
  React.useEffect(() => {
    if (open) {
      setSearchQuery("")
      setSelectedCategory("Semua")
      setFilterOnlyInOrder(false)
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl p-0 gap-0 overflow-hidden bg-card border-border flex flex-col max-h-[88vh]">
        {/* Modal Header */}
        <DialogHeader className="px-5 py-3.5 border-b border-border shrink-0">
          <DialogTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ShoppingCart className="size-4 text-emerald-600" />
            <span>Katalog Produk Pembelian</span>
          </DialogTitle>
        </DialogHeader>

        {/* Baris Kontrol: Pencarian & Filter */}
        <div className="px-5 py-3 border-b border-border/80 bg-muted/15 space-y-2.5 shrink-0">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Input Pencarian */}
            <div className="relative flex-1">
              <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama produk obat, SKU, atau barcode..."
                className="h-8 pl-8 pr-8 text-xs bg-card border-border shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  title="Hapus pencarian"
                  aria-label="Hapus pencarian"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Quick Toggle: Di Pesanan */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFilterOnlyInOrder((prev) => !prev)}
              className={cn(
                "h-8 text-xs font-medium cursor-pointer shrink-0 transition-colors",
                filterOnlyInOrder
                  ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 hover:text-white"
                  : "bg-card text-emerald-700 dark:text-emerald-400 border-emerald-600/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
              )}
            >
              <Check className="size-3 mr-1.5" />
              <span>Di Pesanan ({totalSelectedCount})</span>
            </Button>
          </div>

          {/* Pill Kategori */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-xs">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat
              const count =
                cat === "Semua"
                  ? products.length
                  : products.filter((p) => p.category === cat).length

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat)
                    if (filterOnlyInOrder) setFilterOnlyInOrder(false)
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5",
                    isSelected && !filterOnlyInOrder
                      ? "bg-foreground text-background font-semibold"
                      : "bg-card text-muted-foreground border border-border hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span>{cat}</span>
                  <span
                    className={cn(
                      "text-[10px] font-mono px-1 rounded",
                      isSelected && !filterOnlyInOrder
                        ? "bg-background/20 text-background"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Konten Grid Produk */}
        <div className="flex-1 p-4 overflow-y-auto min-h-0 bg-muted/5">
          {filteredProducts.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
              <Package className="size-10 text-muted-foreground/40 mb-2" />
              <p className="text-xs font-semibold text-foreground">Tidak ada produk obat yang sesuai</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Coba sesuaikan kata kunci pencarian atau pilih kategori lain
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredProducts.map((p) => {
                const qtyInOrder = quantitiesInOrder.get(p.id) || 0
                const isInOrder = qtyInOrder > 0

                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      if (!isInOrder) {
                        onAddProduct(p, 1)
                      } else {
                        onUpdateQuantity(p.id, qtyInOrder + 1)
                      }
                    }}
                    className={cn(
                      "group flex flex-col justify-between p-3 rounded-lg border transition-all text-xs bg-card cursor-pointer select-none",
                      isInOrder
                        ? "border-emerald-600 bg-emerald-500/[0.04] shadow-2xs hover:border-emerald-700"
                        : "border-border hover:border-emerald-600/60 hover:shadow-2xs"
                    )}
                  >
                    {/* Header Kartu: Nama & Satuan */}
                    <div>
                      <div className="flex items-start justify-between gap-1.5 mb-1">
                        <h4
                          className="text-xs font-semibold text-foreground line-clamp-2 leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors"
                          title={p.name}
                        >
                          {p.name}
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                          {p.uom}
                        </span>
                      </div>

                      {/* Info Kategori & SKU */}
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-2">
                        <span className="truncate">{p.category}</span>
                        {p.sku && (
                          <span className="font-mono text-[10px] text-muted-foreground/80 shrink-0">
                            {p.sku}
                          </span>
                        )}
                      </div>

                      {/* Info Stok & Harga Beli */}
                      <div className="flex items-center justify-between font-mono text-xs pt-1.5 border-t border-border/50 mb-3">
                        <span className="text-[11px] text-muted-foreground">
                          Stok:{" "}
                          <strong
                            className={
                              p.stock <= p.minStock
                                ? "text-amber-600 dark:text-amber-400 font-semibold"
                                : "text-foreground font-semibold"
                            }
                          >
                            {p.stock}
                          </strong>
                        </span>
                        <div className="text-right">
                          <span className="text-[10px] text-muted-foreground block leading-tight">
                            Harga Beli
                          </span>
                          <span className="font-bold text-foreground">
                            Rp {p.buyPrice.toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Tombol Aksi / Stepper Kuantitas */}
                    <div className="pt-2 border-t border-border/60">
                      {isInOrder ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono text-emerald-600 font-semibold flex items-center gap-1">
                              <Check className="size-3" />
                              <span>{qtyInOrder} {p.uom}</span>
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  if (qtyInOrder <= 1) {
                                    onRemoveProduct(p.id)
                                  } else {
                                    onUpdateQuantity(p.id, qtyInOrder - 1)
                                  }
                                }}
                                className="size-7 text-xs bg-card border-border hover:bg-muted cursor-pointer shrink-0"
                                title={qtyInOrder <= 1 ? "Hapus dari pesanan" : "Kurangi kuantitas"}
                                aria-label={qtyInOrder <= 1 ? "Hapus dari pesanan" : "Kurangi kuantitas"}
                              >
                                {qtyInOrder <= 1 ? (
                                  <Trash2 className="size-3 text-destructive" />
                                ) : (
                                  <Minus className="size-3" />
                                )}
                              </Button>

                              <CatalogQuantityInput
                                productId={p.id}
                                quantity={qtyInOrder}
                                onChangeQuantity={onUpdateQuantity}
                                onRemove={onRemoveProduct}
                              />

                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onUpdateQuantity(p.id, qtyInOrder + 1)
                                }}
                                className="size-7 text-xs bg-card border-border hover:bg-muted cursor-pointer shrink-0"
                                title="Tambah kuantitas"
                                aria-label="Tambah kuantitas"
                              >
                                <Plus className="size-3" />
                              </Button>
                            </div>
                          </div>

                          {/* Subtotal Item & Indikator Klik */}
                          <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground pt-0.5">
                            <span className="text-[10px] text-emerald-600 font-sans font-medium">Klik kartu untuk +1</span>
                            <span>Subtotal: Rp {(qtyInOrder * p.buyPrice).toLocaleString("id-ID")}</span>
                          </div>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            onAddProduct(p, 1)
                          }}
                          className="w-full h-7 text-xs font-medium cursor-pointer border-border group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-colors"
                        >
                          <Plus className="size-3 mr-1 text-emerald-600 group-hover:text-white" />
                          <span>Tambah ke Pesanan</span>
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Modal Footer: Ringkasan Total & Tombol Tutup */}
        <DialogFooter className="px-5 py-3 border-t border-border bg-card flex flex-row items-center justify-between sm:justify-between w-full shrink-0">
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-muted-foreground">
              <strong className="text-foreground">{totalSelectedCount}</strong> Jenis Obat ({totalQuantityUnits} Item)
            </span>
            <span className="text-muted-foreground font-semibold">|</span>
            <span className="font-bold text-emerald-600">
              Total: Rp {totalAmount.toLocaleString("id-ID")}
            </span>
          </div>

          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 px-4 font-medium cursor-pointer"
          >
            <Check className="size-3.5 mr-1.5" />
            <span>Selesai & Kembali</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

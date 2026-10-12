import * as React from "react"
import {
  ArrowLeft,
  Search,
  Plus,
  Minus,
  Check,
  Package,
  X,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Pill,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Product } from "@/data/mockData"
import { cn } from "@/lib/utils"

export interface CatalogLineItem {
  id: string
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  subtotal: number
  taxRate?: number
  uom?: string
}

export interface ProductCatalogPageViewProps {
  orderNumber: string
  orderStatus?: "draft" | "sent" | "po_confirmed" | "done" | "cancelled"
  vendorName?: string
  products: Product[]
  lines: CatalogLineItem[]
  defaultTaxRate?: number
  onAddProduct: (product: Product, quantity?: number) => void
  onUpdateQuantity: (productId: string, newQuantity: number) => void
  onRemoveProduct: (productId: string) => void
  onBackToOrder: () => void
}

interface CatalogQuantityInputProps {
  productId: string
  quantity: number
  onChangeQuantity: (productId: string, newQty: number) => void
  onRemove: (productId: string) => void
}

/**
 * Komponen input kuantitas terisolasi agar kasir/pengguna bebas mengetik angka,
 * backspace, atau memilih nilai tanpa memicu penghapusan seketika saat kosong sementara.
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
      title="Ubah kuantitas pesanan obat"
    />
  )
}

const ITEMS_PER_PAGE = 24

/**
 * Halaman Tersendiri Katalog Produk Pembelian ala Odoo 17/20 ERP.
 * Menggantikan modal pop-up dengan tampilan halaman penuh (full-page) yang memuat:
 * 1. Bar navigasi atas (Breadcrumbs, tombol kembali ke pesanan, search box, pagination Odoo).
 * 2. Sidebar kiri (Ringkasan PO, total belanja real-time, dan filter kategori vertikal).
 * 3. Konten utama kanban grid (Kartu produk obat interaktif dengan status pesanan & stepper kuantitas).
 */
export function ProductCatalogPageView({
  orderNumber,
  orderStatus = "draft",
  vendorName,
  products = [],
  lines = [],
  defaultTaxRate = 11,
  onAddProduct,
  onUpdateQuantity,
  onRemoveProduct,
  onBackToOrder,
}: ProductCatalogPageViewProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("Semua")
  const [filterOnlyInOrder, setFilterOnlyInOrder] = React.useState(false)
  const [currentPage, setCurrentPage] = React.useState(1)

  // Map kuantitas produk yang sudah masuk ke pesanan
  const quantitiesInOrder = React.useMemo(() => {
    const map = new Map<string, number>()
    lines.forEach((line) => {
      if (line.productId) {
        map.set(line.productId, (map.get(line.productId) || 0) + (line.quantity || 0))
      }
    })
    return map
  }, [lines])

  // Perhitungan total pesanan real-time
  const subtotalBeforeTax = React.useMemo(() => {
    return lines.reduce((acc, line) => acc + (line.subtotal || 0), 0)
  }, [lines])

  const taxAmount = React.useMemo(() => {
    return lines.reduce(
      (sum, line) =>
        sum + Math.round((line.subtotal || 0) * ((line.taxRate ?? defaultTaxRate) / 100)),
      0
    )
  }, [lines, defaultTaxRate])

  const grandTotal = subtotalBeforeTax + taxAmount

  const totalSelectedCount = quantitiesInOrder.size
  const totalQuantityUnits = React.useMemo(() => {
    return lines.reduce((acc, line) => acc + (line.quantity || 0), 0)
  }, [lines])

  // Daftar kategori unik dari produk
  const categories = React.useMemo(() => {
    const set = new Set<string>()
    products.forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return ["Semua", ...Array.from(set)]
  }, [products])

  // Filter produk berdasarkan kategori, kata kunci, dan filter di pesanan
  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      const isInOrder = (quantitiesInOrder.get(p.id) || 0) > 0

      if (filterOnlyInOrder && !isInOrder) {
        return false
      }

      const matchCategory =
        selectedCategory === "Semua" || p.category === selectedCategory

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

  // Reset pagination jika filter atau pencarian berubah
  React.useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedCategory, filterOnlyInOrder])

  // Pagination calculation ala Odoo (1-24 / 79)
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE))
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length)
  const paginatedProducts = React.useMemo(() => {
    return filteredProducts.slice(startIndex, endIndex)
  }, [filteredProducts, startIndex, endIndex])

  const statusLabel =
    orderStatus === "draft"
      ? "Draf PPW"
      : orderStatus === "sent"
      ? "PPW Dikirim"
      : orderStatus === "po_confirmed"
      ? "PO Resmi"
      : orderStatus === "done"
      ? "Selesai"
      : "Dibatalkan"

  return (
    <div className="space-y-4 animate-in fade-in-0 duration-200 ease-out">
      {/* =========================================================
          1. HEADER ATAS ALA ODOO: BREADCRUMBS, SEARCH, PAGINATION
          ========================================================= */}
      <div className="bg-card border border-border rounded-xl p-3 sm:p-4 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Breadcrumb Navigasi Kiri */}
          <div className="flex items-center gap-2 text-xs sm:text-sm flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onBackToOrder}
              className="h-8 px-2.5 text-xs font-semibold cursor-pointer border-border hover:bg-muted"
            >
              <ArrowLeft className="size-3.5 mr-1 text-foreground" />
              <span>Kembali ke Pesanan</span>
            </Button>

            <span className="text-muted-foreground">/</span>

            <button
              type="button"
              onClick={onBackToOrder}
              className="text-muted-foreground hover:text-foreground cursor-pointer text-xs font-medium transition-colors"
            >
              Pembelian
            </button>

            <span className="text-muted-foreground">/</span>

            <button
              type="button"
              onClick={onBackToOrder}
              className="font-mono text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              {orderNumber}
            </button>

            <span className="text-muted-foreground">/</span>

            <span className="font-semibold text-foreground text-xs">
              Katalog Produk
            </span>
          </div>

          {/* Sisi Kanan: Quick Toggle Di Pesanan, Pagination & Tombol Selesai */}
          <div className="flex items-center gap-2.5 self-end lg:self-auto flex-wrap">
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

            {/* Pagination ala Odoo (1-24 / 79) */}
            <div className="flex items-center border border-border rounded-md bg-card h-8 px-2 text-xs font-mono text-muted-foreground gap-1">
              <span>
                {filteredProducts.length === 0
                  ? "0-0 / 0"
                  : `${startIndex + 1}-${endIndex} / ${filteredProducts.length}`}
              </span>
              <div className="flex items-center ml-1 border-l border-border pl-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="size-6 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                  title="Halaman sebelumnya"
                >
                  <ChevronLeft className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="size-6 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                  title="Halaman berikutnya"
                >
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
            </div>

            {/* Tombol CTA Selesai & Kembali */}
            <Button
              type="button"
              size="sm"
              onClick={onBackToOrder}
              className="h-8 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
            >
              <Check className="size-3.5 mr-1.5" />
              <span>Selesai Memilih</span>
            </Button>
          </div>
        </div>

        {/* Baris Input Pencarian */}
        <div className="relative pt-1 border-t border-border/80">
          <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 translate-y-0.5 pointer-events-none" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk obat, SKU, kategori, atau barcode..."
            className="h-8.5 pl-8.5 pr-8 text-xs bg-card border-border shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 translate-y-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
              title="Hapus pencarian"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* =========================================================
          2. KONTEN DUA KOLOM: SIDEBAR KIRI (280px) + KANBAN GRID
          ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* -------------------------------------------------------
            SIDEBAR KIRI: RINGKASAN PO & FILTER KATEGORI (3 KOLOM)
            ------------------------------------------------------- */}
        <div className="lg:col-span-3 space-y-4">
          {/* Card Ringkasan Dokumen Pesanan */}
          <div className="bg-card border border-border rounded-xl p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border/80">
              <span className="font-mono text-xs font-bold text-foreground">
                {orderNumber}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-muted text-foreground border border-border/60">
                {statusLabel}
              </span>
            </div>

            {vendorName && (
              <div className="text-xs">
                <span className="text-[11px] text-muted-foreground block">Pemasok (PBF):</span>
                <span className="font-medium text-foreground truncate block">
                  {vendorName}
                </span>
              </div>
            )}

            {/* Total Belanja Sementara */}
            <div className="p-3 rounded-lg bg-emerald-500/[0.05] border border-emerald-600/20 space-y-1">
              <span className="text-[10px] text-muted-foreground uppercase font-semibold block tracking-wider">
                Total Nilai Pesanan
              </span>
              <span className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                Rp {grandTotal.toLocaleString("id-ID")}
              </span>
              <div className="pt-2 border-t border-emerald-600/10 space-y-1 font-mono text-[11px] text-muted-foreground">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="text-foreground">
                    Rp {subtotalBeforeTax.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>PPN ({defaultTaxRate}%):</span>
                  <span className="text-foreground">
                    Rp {taxAmount.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-border/40 font-semibold text-foreground">
                  <span>Item Terpilih:</span>
                  <span>{totalSelectedCount} jenis ({totalQuantityUnits} unit)</span>
                </div>
              </div>
            </div>

            <Button
              type="button"
              onClick={onBackToOrder}
              className="w-full h-8 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
            >
              <ArrowLeft className="size-3.5 mr-1.5" />
              <span>Kembali ke Lembar PO</span>
            </Button>
          </div>

          {/* Card Filter Kategori Vertikal Odoo Search Panel */}
          <div className="bg-card border border-border rounded-xl p-3 shadow-2xs space-y-1">
            <div className="px-2 py-1.5 text-xs font-bold text-foreground tracking-wide uppercase border-b border-border/60 mb-1">
              Kategori Produk
            </div>

            <div className="space-y-0.5">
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
                      "w-full px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer text-left flex items-center justify-between",
                      isSelected && !filterOnlyInOrder
                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-2xs"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <span className="truncate mr-2">{cat}</span>
                    <span
                      className={cn(
                        "text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0",
                        isSelected && !filterOnlyInOrder
                          ? "bg-white/20 text-white dark:bg-black/20 dark:text-slate-900"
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
        </div>

        {/* -------------------------------------------------------
            KONTEN UTAMA KANBAN GRID: KARTU PRODUK OBAT (9 KOLOM)
            ------------------------------------------------------- */}
        <div className="lg:col-span-9 space-y-3">
          {/* Bar Info Kategori & Hasil */}
          <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">
                {filterOnlyInOrder ? "Filter: Hanya Di Pesanan" : `Kategori: ${selectedCategory}`}
              </span>
              <span>•</span>
              <span>{filteredProducts.length} produk ditemukan</span>
            </div>
            {filteredProducts.length > 0 && (
              <span className="text-[11px] font-mono">
                Menampilkan {startIndex + 1}-{endIndex}
              </span>
            )}
          </div>

          {/* Grid Kartu Produk */}
          {filteredProducts.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-12 text-center flex flex-col items-center justify-center text-muted-foreground">
              <Package className="size-12 text-muted-foreground/30 mb-3" />
              <h3 className="text-sm font-semibold text-foreground">
                Tidak ada produk obat yang sesuai
              </h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                Coba gunakan kata kunci lain atau pilih kategori yang berbeda pada menu filter di sebelah kiri.
              </p>
              {(searchQuery || selectedCategory !== "Semua" || filterOnlyInOrder) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("")
                    setSelectedCategory("Semua")
                    setFilterOnlyInOrder(false)
                  }}
                  className="mt-4 h-7 text-xs cursor-pointer border-border"
                >
                  Reset Semua Filter
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {paginatedProducts.map((p) => {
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
                      "group flex flex-col justify-between p-3.5 rounded-xl border transition-all text-xs bg-card cursor-pointer select-none",
                      isInOrder
                        ? "border-emerald-600 bg-emerald-500/[0.04] ring-1 ring-emerald-600/30 shadow-2xs hover:border-emerald-700"
                        : "border-border hover:border-emerald-600/60 hover:shadow-2xs"
                    )}
                  >
                    {/* Bagian Atas Kartu: Nama Obat, Badge Satuan, dan Thumbnail */}
                    <div>
                      <div className="flex items-start justify-between gap-2.5 mb-2">
                        <div className="space-y-1 flex-1 min-w-0">
                          <h4
                            className="text-xs font-semibold text-foreground line-clamp-2 leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors"
                            title={p.name}
                          >
                            {p.name}
                          </h4>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-semibold">
                              {p.uom}
                            </span>
                            <span className="text-[11px] text-muted-foreground truncate">
                              {p.category}
                            </span>
                          </div>
                        </div>

                        {/* Thumbnail / Ikon Obat Odoo */}
                        <div className="size-11 rounded-lg border border-border/70 bg-muted/20 flex items-center justify-center text-muted-foreground/50 shrink-0 group-hover:border-emerald-600/40 transition-colors">
                          <Pill className="size-5" />
                        </div>
                      </div>

                      {/* Info Baris: SKU & Barcode jika ada */}
                      {p.sku && (
                        <div className="text-[10px] font-mono text-muted-foreground/80 mb-2 truncate">
                          SKU: {p.sku}
                        </div>
                      )}

                      {/* Info Stok & Harga Beli Satuan */}
                      <div className="flex items-center justify-between font-mono text-xs pt-2 border-t border-border/50 mb-3">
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

                    {/* Bagian Bawah Kartu: Stepper Kuantitas atau Tombol Tambah */}
                    <div className="pt-2.5 border-t border-border/60">
                      {isInOrder ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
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
                              >
                                <Plus className="size-3" />
                              </Button>
                            </div>
                          </div>

                          {/* Subtotal Item & Indikator Klik Tambah Cepat */}
                          <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground pt-0.5">
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-sans font-medium">
                              Klik kartu untuk +1
                            </span>
                            <span>
                              Subtotal: Rp {(qtyInOrder * p.buyPrice).toLocaleString("id-ID")}
                            </span>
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
      </div>
    </div>
  )
}

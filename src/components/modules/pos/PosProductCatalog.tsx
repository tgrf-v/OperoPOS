import { Pill, Plus, CalendarX2, AlertTriangle } from "lucide-react"
import type { Product } from "@/data/mockData"
import type { OrderItem, PricingMode } from "./types"
import { useSettings } from "@/hooks/useSettings"

interface PosProductCatalogProps {
  products?: Product[]
  searchQuery: string
  selectedCategory: string
  pricingMode?: PricingMode
  cartItems?: OrderItem[]
  onSelectCategory: (category: string) => void
  onAddToCart: (product: Product) => void
}

export function PosProductCatalog({
  products = [],
  searchQuery,
  selectedCategory,
  pricingMode = "non_resep",
  cartItems = [],
  onSelectCategory,
  onAddToCart,
}: PosProductCatalogProps) {
  const settings = useSettings()
  const showImages = settings.pos?.showProductImages ?? true
  const blockExpiredSales = settings.inventory?.blockExpiredSales ?? true
  const trackExpiryDate = settings.inventory?.trackExpiryDate ?? true
  const expiryAlertDays = settings.inventory?.expiryAlertDays ?? 30
  // Create quick lookup for cart quantities
  const qtyMap = new Map<string, number>()
  for (const item of cartItems) {
    qtyMap.set(item.product.id, item.qty)
  }

  // Filter products by category and search
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "Semua" ||
      product.category.toLowerCase().includes(selectedCategory.toLowerCase())

    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.barcode || "").includes(searchQuery)

    return matchesCategory && matchesSearch
  })

  // Buat daftar kategori dinamis dari produk yang tersedia
  const dynamicCategories = [
    "Semua",
    ...Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
  ]

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-muted/10 p-3 gap-2.5">
      {/* Top Categories Bar tanpa icon, clean and responsive */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        {dynamicCategories.map((cat) => {
          const isActive = selectedCategory === cat
          return (
            <button
              type="button"
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`h-9 px-3.5 rounded-lg border text-xs sm:text-sm font-semibold transition-all shrink-0 select-none cursor-pointer ${
                isActive
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                  : "bg-card border-border hover:bg-muted text-foreground"
              }`}
            >
              {cat}
            </button>
          )
        })}
      </div>

      {/* Product Cards Grid: Proporsional dan nyaman dibaca */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
            <Pill className="size-11 stroke-[1.2] opacity-40 mb-2" />
            <p className="text-sm font-semibold text-foreground">
              Produk Tidak Ditemukan
            </p>
            <p className="text-xs mt-1">
              Coba ganti kategori atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {filteredProducts.map((p) => {
              const isOutOfStock = p.stock <= 0
              const qtyInCart = qtyMap.get(p.id) || 0
              const displayPrice =
                pricingMode === "resep"
                  ? p.prescriptionPrice || p.sellPrice
                  : p.sellPrice

              // Perhitungan Status Kedaluwarsa & Batas Penarikan Rak
              let isExpired = false
              let isNearExpiry = false
              let daysToExpiry: number | null = null

              if (p.expiryDate) {
                const expiry = new Date(p.expiryDate)
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                expiry.setHours(0, 0, 0, 0)
                const diffDays = Math.ceil(
                  (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                )
                daysToExpiry = diffDays
                isExpired = diffDays <= 0
                if (trackExpiryDate && diffDays > 0 && diffDays <= expiryAlertDays) {
                  isNearExpiry = true
                }
              }

              const removalDays = settings.inventory?.expiryRemovalDays ?? 0
              const isRemovalBlocked =
                blockExpiredSales &&
                daysToExpiry !== null &&
                daysToExpiry <= Math.max(0, removalDays)

              const isBlocked = isOutOfStock || isRemovalBlocked
              const blockReason = isOutOfStock
                ? "Stok habis"
                : isExpired
                ? "Obat telah kedaluwarsa (blokir penjualan aktif)"
                : isRemovalBlocked
                ? `Mendekati kedaluwarsa (<= ${removalDays} hari, batas penarikan aktif)`
                : ""

              return (
                <button
                  type="button"
                  key={p.id}
                  disabled={isBlocked}
                  title={blockReason || undefined}
                  onClick={() => !isBlocked && onAddToCart(p)}
                  className={`group relative rounded-xl border bg-card text-left flex flex-col justify-between p-3 sm:p-3.5 overflow-hidden transition-all shadow-2xs hover:shadow-xs active:scale-[0.98] select-none ${
                    isBlocked
                      ? "opacity-60 cursor-not-allowed border-destructive/30 bg-muted/20"
                      : qtyInCart > 0
                      ? "border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/20 shadow-xs cursor-pointer"
                      : "border-border hover:border-emerald-600/60 cursor-pointer"
                  }`}
                >
                  {/* Foto Produk Opsional sesuai Pengaturan Layar Kasir */}
                  {showImages && (
                    <div className="w-full h-20 rounded-lg bg-slate-100 dark:bg-muted/30 mb-2.5 flex items-center justify-center overflow-hidden border border-border/50 shrink-0">
                      {(p as any).imageUrl || (p as any).image ? (
                        <img
                          src={(p as any).imageUrl || (p as any).image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
                          <Pill className="size-4" />
                          <span className="text-[11px] font-medium">{p.category}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bagian Atas: Nama Produk & Badge Status */}
                  <div className="w-full">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-foreground line-clamp-2 leading-snug flex-1">
                        {p.name}
                      </h4>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                            p.stock > 10
                              ? "bg-muted text-foreground border border-border"
                              : p.stock > 0
                              ? "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-900"
                              : "bg-destructive/15 text-destructive border border-destructive/30"
                          }`}
                        >
                          {p.stock > 0 ? `${p.stock} ${p.uom}` : "Habis"}
                        </span>
                        {isRemovalBlocked && (
                          <span className="text-[9px] font-semibold text-destructive flex items-center gap-0.5">
                            <CalendarX2 className="size-3" />
                            {isExpired ? "Expired" : "Tarik Rak"}
                          </span>
                        )}
                        {!isRemovalBlocked && isNearExpiry && (
                          <span className="text-[9px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                            <AlertTriangle className="size-3" />
                            ED {daysToExpiry}h
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] text-muted-foreground mt-1 truncate">
                      {p.category} &bull; {p.sku}
                    </p>
                  </div>

                  {/* Bagian Bawah: Harga & Aksi Kuantitas */}
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/40 w-full">
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <span className="text-xs sm:text-sm font-mono font-bold text-foreground truncate">
                        Rp {displayPrice.toLocaleString("id-ID")}
                      </span>
                      {pricingMode === "resep" && (
                        <span className="text-[9px] font-bold text-emerald-600 shrink-0">
                          Resep
                        </span>
                      )}
                    </div>

                    {/* Tombol aksi / Angka Kuantitas dinamis saat produk sudah dipilih */}
                    {qtyInCart > 0 ? (
                      <div
                        className="min-w-7 h-7 px-1.5 rounded-md bg-emerald-600 text-white font-mono font-bold text-xs flex items-center justify-center shadow-xs shrink-0"
                        title={`${qtyInCart} item dalam keranjang (klik untuk tambah)`}
                      >
                        {qtyInCart}
                      </div>
                    ) : (
                      <div
                        className={`size-7 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                          isBlocked
                            ? "bg-muted/40 text-muted-foreground/40 cursor-not-allowed"
                            : "bg-muted text-muted-foreground group-hover:bg-emerald-600 group-hover:text-white"
                        }`}
                      >
                        <Plus className="size-3.5" />
                      </div>
                    )}
                  </div>

                  {/* Garis aksen bawah saat dipilih */}
                  {qtyInCart > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600" />
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

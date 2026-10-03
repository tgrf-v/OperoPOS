import { Pill, Plus, FileSignature } from "lucide-react"
import { initialProducts, type Product } from "@/data/mockData"
import type { OrderItem, PricingMode } from "./types"

interface PosProductCatalogProps {
  searchQuery: string
  selectedCategory: string
  pricingMode?: PricingMode
  cartItems?: OrderItem[]
  onSelectCategory: (category: string) => void
  onAddToCart: (product: Product) => void
}

const categories = [
  "Semua",
  "Obat Bebas",
  "Obat Keras",
  "Antibiotik",
  "Vitamin & Suplemen",
  "Alat Kesehatan",
  "Salep & Topikal",
]

export function PosProductCatalog({
  searchQuery,
  selectedCategory,
  pricingMode = "non_resep",
  cartItems = [],
  onSelectCategory,
  onAddToCart,
}: PosProductCatalogProps) {
  // Create quick lookup for cart quantities
  const qtyMap = new Map<string, number>()
  for (const item of cartItems) {
    qtyMap.set(item.product.id, item.qty)
  }

  // Filter products by category and search
  const filteredProducts = initialProducts.filter((product) => {
    const matchesCategory =
      selectedCategory === "Semua" ||
      product.category.toLowerCase().includes(selectedCategory.toLowerCase())

    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode.includes(searchQuery)

    return matchesCategory && matchesSearch
  })

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-muted/10 p-3 gap-2.5">
      {/* Banner Indikator Mode Resep jika aktif */}
      {pricingMode === "resep" && (
        <div className="px-3 py-1.5 rounded-lg bg-emerald-600/10 border border-emerald-600/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 font-semibold">
            <FileSignature className="size-3.5 text-emerald-600" />
            <span>Mode Resep Dokter Aktif</span>
          </div>
          <span className="text-[11px] opacity-90 font-medium">
            Katalog menampilkan harga resep (margin 25%)
          </span>
        </div>
      )}

      {/* Top Categories Bar tanpa icon, clean and responsive */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat
          return (
            <button
              type="button"
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`h-9 px-4 rounded-lg border text-xs font-semibold transition-all shrink-0 select-none ${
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

      {/* Product Cards Grid: Gambar di kiri, Data produk di kanan, Kuantitas dinamis */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
            <Pill className="size-10 stroke-[1.2] opacity-40 mb-2" />
            <p className="text-xs font-semibold text-foreground">
              Produk Tidak Ditemukan
            </p>
            <p className="text-[11px] mt-0.5">
              Coba ganti kategori atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {filteredProducts.map((p) => {
              const isOutOfStock = p.stock <= 0
              const qtyInCart = qtyMap.get(p.id) || 0
              const displayPrice =
                pricingMode === "resep"
                  ? p.prescriptionPrice || p.sellPrice
                  : p.sellPrice

              return (
                <button
                  type="button"
                  key={p.id}
                  disabled={isOutOfStock}
                  onClick={() => !isOutOfStock && onAddToCart(p)}
                  className={`group relative rounded-lg border bg-card text-left flex flex-col justify-between p-3 overflow-hidden transition-all shadow-2xs hover:shadow-xs active:scale-[0.98] select-none ${
                    isOutOfStock
                      ? "opacity-60 cursor-not-allowed border-border bg-muted/20"
                      : qtyInCart > 0
                      ? "border-emerald-600 bg-emerald-50/20 dark:bg-emerald-950/20 shadow-xs cursor-pointer"
                      : "border-border hover:border-emerald-600/60 cursor-pointer"
                  }`}
                >
                  {/* Bagian Atas: Nama Produk & Badge Stok Fisik */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-semibold text-foreground line-clamp-2 leading-tight flex-1">
                        {p.name}
                      </h4>
                      <span
                        className={`shrink-0 text-[9px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                          p.stock > 10
                            ? "bg-muted text-foreground border border-border"
                            : p.stock > 0
                            ? "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-900"
                            : "bg-destructive/15 text-destructive border border-destructive/30"
                        }`}
                      >
                        {p.stock > 0 ? `${p.stock} ${p.uom}` : "Habis"}
                      </span>
                    </div>

                    <p className="text-[10px] text-muted-foreground mt-1 truncate">
                      {p.category} &bull; {p.sku}
                    </p>
                  </div>

                  {/* Bagian Bawah: Harga & Aksi Kuantitas */}
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/40">
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <span className="text-xs font-mono font-bold text-foreground truncate">
                        Rp {displayPrice.toLocaleString("id-ID")}
                      </span>
                      {pricingMode === "resep" && (
                        <span className="text-[9px] font-semibold text-emerald-600 shrink-0">
                          Resep
                        </span>
                      )}
                    </div>

                    {/* Tombol aksi / Angka Kuantitas dinamis saat produk sudah dipilih */}
                    {qtyInCart > 0 ? (
                      <div
                        className="min-w-6 h-6 px-1.5 rounded-md bg-emerald-600 text-white font-mono font-bold text-xs flex items-center justify-center shadow-xs shrink-0"
                        title={`${qtyInCart} item dalam keranjang (klik untuk tambah)`}
                      >
                        {qtyInCart}
                      </div>
                    ) : (
                      <div className="size-6 rounded-md bg-muted text-muted-foreground flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                        <Plus className="size-3.5" />
                      </div>
                    )}
                  </div>

                  {/* Garis aksen bawah saat dipilih */}
                  {qtyInCart > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />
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

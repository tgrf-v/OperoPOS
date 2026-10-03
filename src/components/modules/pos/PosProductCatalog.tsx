import {
  Pill,
  ShieldAlert,
  FlaskConical,
  Sparkles,
  Stethoscope,
  Activity,
  LayoutGrid,
  Plus,
} from "lucide-react"
import { initialProducts, type Product } from "@/data/mockData"

interface PosProductCatalogProps {
  searchQuery: string
  selectedCategory: string
  onSelectCategory: (category: string) => void
  onAddToCart: (product: Product) => void
}

interface CategoryOption {
  name: string
  icon: React.ComponentType<{ className?: string }>
}

const categories: CategoryOption[] = [
  { name: "Semua", icon: LayoutGrid },
  { name: "Obat Bebas", icon: Pill },
  { name: "Obat Keras", icon: ShieldAlert },
  { name: "Antibiotik", icon: FlaskConical },
  { name: "Vitamin & Suplemen", icon: Sparkles },
  { name: "Alat Kesehatan", icon: Stethoscope },
  { name: "Salep & Topikal", icon: Activity },
]

export function PosProductCatalog({
  searchQuery,
  selectedCategory,
  onSelectCategory,
  onAddToCart,
}: PosProductCatalogProps) {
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
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-muted/10 p-3 gap-3">
      {/* Top Categories Tiles Bar matching Odoo 17/18 */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        {categories.map((cat) => {
          const Icon = cat.icon
          const isActive = selectedCategory === cat.name
          return (
            <button
              type="button"
              key={cat.name}
              onClick={() => onSelectCategory(cat.name)}
              className={`h-12 px-3 rounded-lg border flex items-center gap-2.5 transition-all shrink-0 select-none ${
                isActive
                  ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-600 dark:border-emerald-500 text-emerald-900 dark:text-emerald-200 shadow-xs"
                  : "bg-card border-border hover:bg-muted/70 text-foreground"
              }`}
            >
              <div
                className={`size-7 rounded-md flex items-center justify-center ${
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <Icon className="size-4" />
              </div>
              <span className="text-xs font-semibold whitespace-nowrap">
                {cat.name}
              </span>
            </button>
          )
        })}
      </div>

      {/* Product Cards Grid matching Odoo layout */}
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
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
            {filteredProducts.map((p) => {
              const isOutOfStock = p.stock <= 0
              return (
                <button
                  type="button"
                  key={p.id}
                  disabled={isOutOfStock}
                  onClick={() => !isOutOfStock && onAddToCart(p)}
                  className={`group relative rounded-lg border bg-card text-left flex flex-col justify-between overflow-hidden transition-all shadow-2xs hover:shadow-xs active:scale-[0.98] select-none ${
                    isOutOfStock
                      ? "opacity-60 cursor-not-allowed border-border bg-muted/20"
                      : "border-border hover:border-emerald-600/60 cursor-pointer"
                  }`}
                >
                  {/* Visual Image / Icon Preview Container */}
                  <div className="h-28 w-full bg-slate-100 dark:bg-muted/30 flex items-center justify-center p-3 relative">
                    <div className="size-12 rounded-full bg-card border border-border flex items-center justify-center text-slate-700 dark:text-slate-300 shadow-2xs group-hover:scale-105 transition-transform">
                      <Pill className="size-6 text-emerald-600" />
                    </div>

                    {/* Stock indicator badge */}
                    <span
                      className={`absolute top-2 right-2 text-[9px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                        p.stock > 10
                          ? "bg-card/90 text-foreground border border-border"
                          : p.stock > 0
                          ? "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-300"
                          : "bg-destructive text-white"
                      }`}
                    >
                      {p.stock > 0 ? `${p.stock} ${p.uom}` : "Habis"}
                    </span>
                  </div>

                  {/* Product Details & Price */}
                  <div className="p-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-foreground line-clamp-2 leading-tight">
                        {p.name}
                      </h4>
                      <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                        {p.category}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-border/40">
                      <span className="text-xs font-mono font-bold text-foreground">
                        Rp {p.sellPrice.toLocaleString("id-ID")}
                      </span>
                      <div className="size-5 rounded bg-muted text-muted-foreground flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <Plus className="size-3" />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Accent Line matching Odoo Product Card */}
                  <div
                    className={`h-1 w-full ${
                      isOutOfStock ? "bg-muted" : "bg-emerald-600"
                    }`}
                  />
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

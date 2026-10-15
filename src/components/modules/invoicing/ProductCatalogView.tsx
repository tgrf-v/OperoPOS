import * as React from "react"
import { ArrowLeft, Search, Plus, Minus, ShoppingCart, Check, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Product } from "@/data/mockData"
import type { OdooDocumentLine } from "./OdooLinesTable"

interface ProductCatalogViewProps {
  products: Product[]
  lineItems: OdooDocumentLine[]
  onAddProduct: (product: Product) => void
  onUpdateQuantity: (productId: string, delta: number) => void
  onBackToInvoice: () => void
  priceMode?: "buy" | "sell"
}

/**
 * Tampilan Sub-View Katalog Produk ala Odoo ERP (Katalog Tombol di Faktur).
 * Terdiri dari:
 * - Header navigasi: tombol "Kembali ke Faktur", pencarian, dan indikator total.
 * - Sidebar kiri: filter kategori obat dan ringkasan per kelompok.
 * - Grid kanan: kartu obat dengan tombol Tambah dan kontrol kuantitas realtime (+/-).
 */
export function ProductCatalogView({
  products,
  lineItems,
  onAddProduct,
  onUpdateQuantity,
  onBackToInvoice,
  priceMode = "buy",
}: ProductCatalogViewProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("Semua")

  // Daftar kategori unik dari produk apotek
  const categories = React.useMemo(() => {
    const set = new Set<string>()
    products.forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return ["Semua", ...Array.from(set)]
  }, [products])

  // Filter produk
  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === "Semua" || p.category === selectedCategory
      const matchSearch =
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        p.sku?.toLowerCase().includes(searchQuery.toLowerCase().trim())
      return matchCat && matchSearch
    })
  }, [products, selectedCategory, searchQuery])

  // Map kuantitas produk yang sudah masuk ke faktur
  const quantitiesInInvoice = React.useMemo(() => {
    const map = new Map<string, number>()
    lineItems.forEach((item) => {
      if (item.type === "product" && item.productId) {
        map.set(item.productId, (map.get(item.productId) || 0) + (item.quantity || 0))
      }
    })
    return map
  }, [lineItems])

  // Hitung total nilai di faktur
  const totalAmount = React.useMemo(() => {
    return lineItems.reduce((acc, it) => {
      if (it.type === "product") {
        const sub = (it.quantity || 0) * (it.unitPrice || 0)
        const tax = sub * ((it.taxPercent || 0) / 100)
        return acc + sub + tax
      }
      return acc
    }, 0)
  }, [lineItems])

  const totalItemCount = React.useMemo(() => {
    return lineItems.filter((it) => it.type === "product").length
  }, [lineItems])

  return (
    <div className="flex flex-col h-[560px] border border-border rounded-lg overflow-hidden bg-background">
      {/* Header Bar Navigasi Katalog ala Odoo */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-border bg-muted/30 shrink-0">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBackToInvoice}
            className="h-8 text-xs font-medium flex items-center gap-1.5 bg-background shadow-2xs hover:bg-muted"
          >
            <ArrowLeft className="size-3.5 text-muted-foreground" />
            <span>Kembali ke Faktur</span>
          </Button>
          <span className="text-xs font-semibold text-muted-foreground">/</span>
          <span className="text-xs font-semibold text-foreground">Katalog Produk Obat</span>
        </div>

        {/* Kolom Pencarian */}
        <div className="relative w-full sm:w-72">
          <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-2.5 pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama obat atau SKU..."
            className="h-8 pl-8 text-xs bg-background"
          />
        </div>

        {/* Ringkasan Total Faktur di Kanan Atas */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="text-muted-foreground">{totalItemCount} Produk Dipilih</span>
          <span className="font-bold text-emerald-600">
            Total: Rp {totalAmount.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* Main Body Split: Kiri Kategori & Kanan Grid Kartu */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar Kiri: Kategori & Section Filter */}
        <div className="w-56 border-r border-border bg-muted/15 p-3 flex flex-col gap-3 shrink-0 overflow-y-auto text-xs">
          <div>
            <span className="text-[11px] font-semibold text-foreground uppercase tracking-wider block mb-2">
              Kategori Obat
            </span>
            <div className="space-y-1">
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
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-left transition-colors ${
                      isSelected
                        ? "bg-foreground text-background font-semibold"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <span className="truncate">{cat}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                        isSelected ? "bg-background/20 text-background" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-auto pt-3 border-t border-border">
            <div className="p-2.5 rounded-md border border-border bg-background space-y-1 text-xs">
              <span className="text-[10px] text-muted-foreground block uppercase font-medium">
                Ringkasan Faktur
              </span>
              <div className="flex justify-between font-mono">
                <span className="text-muted-foreground">Baris Item:</span>
                <span className="font-semibold">{totalItemCount}</span>
              </div>
              <div className="flex justify-between font-mono text-emerald-600 font-bold">
                <span>Total:</span>
                <span>Rp {totalAmount.toLocaleString("id-ID")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sisi Kanan: Grid Kartu Produk */}
        <div className="flex-1 p-3.5 overflow-y-auto bg-muted/5">
          {filteredProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
              <Package className="size-10 text-muted-foreground/40 mb-2" />
              <p className="text-xs font-medium">Tidak ada produk obat yang ditemukan</p>
              <p className="text-[11px] text-muted-foreground/70 mt-0.5">
                Coba gunakan kata kunci pencarian atau kategori lain
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredProducts.map((p) => {
                const qtyInInvoice = quantitiesInInvoice.get(p.id) || 0
                const price = priceMode === "buy" ? p.buyPrice : p.sellPrice
                const isSelected = qtyInInvoice > 0

                return (
                  <div
                    key={p.id}
                    className={`flex flex-col justify-between p-3 rounded-lg border transition-all ${
                      isSelected
                        ? "border-emerald-500/60 bg-emerald-500/5 shadow-2xs"
                        : "border-border bg-background hover:border-border/90 hover:shadow-2xs"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5 mb-1">
                        <h4 className="text-xs font-semibold text-foreground line-clamp-1">
                          {p.name}
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                          {p.uom}
                        </span>
                      </div>
                      <span className="text-[11px] text-muted-foreground line-clamp-1 block mb-2">
                        {p.category}
                      </span>
                      <div className="flex items-baseline justify-between font-mono text-xs mb-3">
                        <span className="text-muted-foreground text-[11px]">Harga:</span>
                        <span className="font-bold text-foreground">
                          Rp {price.toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>

                    {/* Aksi Tambah / Counter Kuantitas */}
                    <div className="pt-2 border-t border-border/60">
                      {isSelected ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-emerald-600 flex items-center gap-1 font-medium">
                            <Check className="size-3" />
                            {qtyInInvoice} {p.uom}
                          </span>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => onUpdateQuantity(p.id, -1)}
                              className="size-7 text-xs bg-background"
                              aria-label="Kurangi kuantitas"
                            >
                              <Minus className="size-3" />
                            </Button>
                            <span className="w-8 text-center text-xs font-mono font-semibold">
                              {qtyInInvoice}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => onUpdateQuantity(p.id, 1)}
                              className="size-7 text-xs bg-background"
                              aria-label="Tambah kuantitas"
                            >
                              <Plus className="size-3" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onAddProduct(p)}
                          className="w-full h-7 text-xs flex items-center justify-center gap-1.5 font-medium hover:bg-emerald-600 hover:text-white transition-colors"
                        >
                          <ShoppingCart className="size-3" />
                          <span>Tambah</span>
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

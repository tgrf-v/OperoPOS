import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database.types"
import type { Product } from "@/data/mockData"
import { memoryCache } from "./cache"

type ProdukRow = Database["public"]["Tables"]["produk"]["Row"]
type ProdukInsert = Database["public"]["Tables"]["produk"]["Insert"]

export function mapProdukRowToProduct(row: ProdukRow): Product {
  return {
    id: String(row.id),
    sku: row.kode_sku,
    barcode: row.kode_barcode || "",
    name: row.nama_produk,
    category: "",
    uom: row.satuan_uom || "",
    buyPrice: Number(row.harga_modal || 0),
    buyPriceWithPpn: Number(row.harga_modal_ppn || 0),
    marginPercent: Number(row.margin_persen || 30),
    sellPrice: Number(row.harga_jual),
    marginPrescriptionPercent: Number(row.margin_resep_persen || 25),
    prescriptionPrice: Number(row.harga_resep || 0),
    stock: Number(row.stok || 0),
    minStock: Number(row.stok_minimum || 10),
    maxStock: Number(row.stok_maksimum || 300),
    location: row.lokasi_rak || "Rak A-01",
    status: (row.status as Product["status"]) || "available",
  }
}

export const productsService = {
  // Ambil semua produk obat aktif (dengan in-memory caching)
  async getProducts(): Promise<Product[]> {
    const cached = memoryCache.get<Product[]>("products")
    if (cached) return cached

    const { data, error } = await supabase
      .from("produk")
      .select(`
        *,
        kategori_produk (
          nama_kategori
        )
      `)
      .order("nama_produk", { ascending: true })

    if (error) {
      console.error("Gagal mengambil produk dari Supabase:", error.message)
      return []
    }

    const result = (data || []).map((row: any) => {
      const p = mapProdukRowToProduct(row)
      if (row.kategori_produk?.nama_kategori) {
        p.category = row.kategori_produk.nama_kategori
      }
      return p
    })

    memoryCache.set("products", result)
    return result
  },

  // Ambil daftar kategori produk (dengan in-memory caching)
  async getCategories(): Promise<string[]> {
    const cached = memoryCache.get<string[]>("categories")
    if (cached) return cached

    const { data, error } = await supabase
      .from("kategori_produk")
      .select("nama_kategori")
      .order("nama_kategori", { ascending: true })

    if (error) {
      console.error("Gagal mengambil kategori dari Supabase:", error.message)
      return []
    }

    const result = (data || []).map((c) => c.nama_kategori)
    memoryCache.set("categories", result)
    return result
  },

  // Kurangi stok produk saat transaksi kasir
  async decrementStock(productId: number | string, qtySold: number): Promise<boolean> {
    const numericId = Number(productId)
    if (isNaN(numericId)) return false

    // Ambil stok saat ini
    const { data: curr, error: getErr } = await supabase
      .from("produk")
      .select("stok, stok_minimum")
      .eq("id", numericId)
      .single()

    if (getErr || !curr) return false

    const newStock = Math.max(0, Number(curr.stok || 0) - qtySold)
    const newStatus =
      newStock <= 0
        ? "out_of_stock"
        : newStock <= Number(curr.stok_minimum || 10)
        ? "low_stock"
        : "available"

    const { error: updateErr } = await supabase
      .from("produk")
      .update({
        stok: newStock,
        status: newStatus,
      })
      .eq("id", numericId)

    memoryCache.invalidate("products")
    return !updateErr
  },

  // Tambah produk obat baru ke Supabase
  async createProduct(product: ProdukInsert): Promise<boolean> {
    const { error } = await supabase.from("produk").insert(product)
    if (error) {
      console.error("Gagal menambahkan produk ke Supabase:", error.message)
      return false
    }
    memoryCache.invalidate("products")
    return true
  },

  // Tambah banyak produk obat sekaligus (batch insert) ke Supabase
  async createProducts(products: ProdukInsert[]): Promise<boolean> {
    if (!products.length) return true

    const CHUNK_SIZE = 100
    for (let i = 0; i < products.length; i += CHUNK_SIZE) {
      const chunk = products.slice(i, i + CHUNK_SIZE)
      const { error } = await supabase.from("produk").insert(chunk)
      if (error) {
        console.error("Gagal menambahkan batch produk ke Supabase:", error.message)
        return false
      }
    }

    memoryCache.invalidate("products")
    return true
  },

  // Perbarui data produk obat di Supabase
  async updateProduct(id: string | number, updates: Partial<ProdukInsert>): Promise<boolean> {
    const numericId = Number(id)
    if (isNaN(numericId)) return false

    const { error } = await supabase
      .from("produk")
      .update(updates)
      .eq("id", numericId)

    if (error) {
      console.error("Gagal memperbarui produk di Supabase:", error.message)
      return false
    }
    memoryCache.invalidate("products")
    return true
  },

  // Hapus produk obat dari Supabase
  async deleteProduct(id: string | number): Promise<boolean> {
    const numericId = Number(id)
    if (isNaN(numericId)) return false

    const { error } = await supabase
      .from("produk")
      .delete()
      .eq("id", numericId)

    if (error) {
      console.error("Gagal menghapus produk dari Supabase:", error.message)
      return false
    }
    memoryCache.invalidate("products")
    return true
  },

  // Sinkronisasi kebijakan harga resep ke seluruh produk yang tersimpan
  async syncPrescriptionPricing(policy: "same" | "ratio", ratioPercent: number = 0): Promise<number> {
    const ratio = policy === "same" ? 1.0 : 1 + (ratioPercent || 0) / 100

    // 1. Coba lewat RPC database (instan & efisien)
    try {
      const { data, error } = await (supabase as any).rpc("sync_prescription_pricing", {
        p_ratio: ratio,
      })

      if (!error && typeof data === "number") {
        memoryCache.invalidate("products")
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("operopos_products_changed"))
        }
        return data
      }
    } catch {
      // Lanjut ke fallback di bawah
    }

    // 2. Fallback jika RPC tidak terjangkau
    memoryCache.invalidate("products")
    const products = await this.getProducts()
    for (const p of products) {
      const newPresc = Math.round(p.sellPrice * ratio)
      const buyPpn = p.buyPriceWithPpn || Math.round(p.buyPrice * 1.11)
      const newMargin =
        buyPpn > 0
          ? Math.round(((newPresc - buyPpn) / buyPpn) * 100)
          : (p.marginPercent ?? 30)
      await this.updateProduct(p.id, {
        harga_resep: newPresc,
        margin_resep_persen: newMargin,
      })
    }

    memoryCache.invalidate("products")
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("operopos_products_changed"))
    }
    return products.length
  },
}

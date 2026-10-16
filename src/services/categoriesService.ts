import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database.types"
import { memoryCache } from "./cache"

export type ProductCategoryRow = Database["public"]["Tables"]["kategori_produk"]["Row"]
export type ProductCategoryInsert = Database["public"]["Tables"]["kategori_produk"]["Insert"]
export type ProductCategoryUpdate = Database["public"]["Tables"]["kategori_produk"]["Update"]

export interface ProductCategory {
  id: number
  nama_kategori: string
  kategori_induk_id?: number | null
  created_at?: string | null
}

const DEFAULT_CATEGORIES = [
  "Obat Bebas",
  "Obat Bebas Terbatas",
  "Obat Keras",
  "Sirup & Suspensi",
  "Suplemen & Vitamin",
  "Alat Kesehatan & Medis",
]

const STORAGE_KEY = "operopos_categories_offline"

function getLocalCategories(): ProductCategory[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage parse error
  }
  return DEFAULT_CATEGORIES.map((name, idx) => ({
    id: idx + 1,
    nama_kategori: name,
    kategori_induk_id: null,
    created_at: new Date().toISOString(),
  }))
}

function saveLocalCategories(cats: ProductCategory[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cats))
  } catch {
    // Ignore storage write error
  }
}

export const categoriesService = {
  // Ambil semua kategori produk (dengan cache memori & fallback offline)
  async getCategories(): Promise<ProductCategory[]> {
    const cached = memoryCache.get<ProductCategory[]>("product_categories")
    if (cached && cached.length > 0) return cached

    try {
      const { data, error } = await supabase
        .from("kategori_produk")
        .select("*")
        .order("nama_kategori", { ascending: true })

      if (error) {
        console.warn("Gagal memuat kategori dari Supabase, menggunakan data lokal:", error.message)
        const local = getLocalCategories()
        memoryCache.set("product_categories", local)
        return local
      }

      // Jika tabel Supabase masih kosong, inisialisasi kategori standar
      if (!data || data.length === 0) {
        const seedPayload = DEFAULT_CATEGORIES.map((nama) => ({ nama_kategori: nama }))
        const { data: seeded, error: seedError } = await supabase
          .from("kategori_produk")
          .insert(seedPayload)
          .select("*")

        if (!seedError && seeded && seeded.length > 0) {
          const result: ProductCategory[] = seeded.map((item) => ({
            id: item.id,
            nama_kategori: item.nama_kategori,
            kategori_induk_id: item.kategori_induk_id,
            created_at: item.created_at,
          }))
          memoryCache.set("product_categories", result)
          saveLocalCategories(result)
          return result
        }
      }

      const result: ProductCategory[] = (data || []).map((item) => ({
        id: item.id,
        nama_kategori: item.nama_kategori,
        kategori_induk_id: item.kategori_induk_id,
        created_at: item.created_at,
      }))

      memoryCache.set("product_categories", result)
      saveLocalCategories(result)
      return result
    } catch (err) {
      console.error("Kesalahan jaringan saat memuat kategori:", err)
      const local = getLocalCategories()
      memoryCache.set("product_categories", local)
      return local
    }
  },

  // Tambah kategori baru (jika belum ada)
  async createCategory(namaKategori: string): Promise<ProductCategory> {
    const trimmed = namaKategori.trim()
    if (!trimmed) {
      throw new Error("Nama kategori tidak boleh kosong")
    }

    // Periksa apakah nama kategori sudah ada (case-insensitive)
    const existingList = await this.getCategories()
    const duplicate = existingList.find(
      (c) => c.nama_kategori.toLowerCase() === trimmed.toLowerCase()
    )
    if (duplicate) {
      return duplicate
    }

    try {
      const { data, error } = await supabase
        .from("kategori_produk")
        .insert({ nama_kategori: trimmed })
        .select("*")
        .single()

      if (error || !data) {
        console.warn("Gagal insert kategori ke Supabase, simpan ke lokal:", error?.message)
        const newCat: ProductCategory = {
          id: Date.now(),
          nama_kategori: trimmed,
          kategori_induk_id: null,
          created_at: new Date().toISOString(),
        }
        const updated = [...existingList, newCat].sort((a, b) =>
          a.nama_kategori.localeCompare(b.nama_kategori)
        )
        memoryCache.set("product_categories", updated)
        saveLocalCategories(updated)
        this.notifyChange()
        return newCat
      }

      const newCategory: ProductCategory = {
        id: data.id,
        nama_kategori: data.nama_kategori,
        kategori_induk_id: data.kategori_induk_id,
        created_at: data.created_at,
      }

      const updated = [...existingList, newCategory].sort((a, b) =>
        a.nama_kategori.localeCompare(b.nama_kategori)
      )
      memoryCache.set("product_categories", updated)
      memoryCache.invalidate("categories")
      saveLocalCategories(updated)
      this.notifyChange()
      return newCategory
    } catch (err) {
      console.error("Kesalahan jaringan saat tambah kategori:", err)
      const newCat: ProductCategory = {
        id: Date.now(),
        nama_kategori: trimmed,
        kategori_induk_id: null,
        created_at: new Date().toISOString(),
      }
      const updated = [...existingList, newCat].sort((a, b) =>
        a.nama_kategori.localeCompare(b.nama_kategori)
      )
      memoryCache.set("product_categories", updated)
      saveLocalCategories(updated)
      this.notifyChange()
      return newCat
    }
  },

  // Perbarui nama kategori
  async updateCategory(id: number, namaKategori: string): Promise<boolean> {
    const trimmed = namaKategori.trim()
    if (!trimmed) return false

    try {
      const { error } = await supabase
        .from("kategori_produk")
        .update({ nama_kategori: trimmed })
        .eq("id", id)

      if (error) {
        console.warn("Gagal update kategori di Supabase:", error.message)
      }

      // Update cache & local storage
      const existingList = await this.getCategories()
      const updated = existingList.map((c) =>
        c.id === id ? { ...c, nama_kategori: trimmed } : c
      )
      memoryCache.set("product_categories", updated)
      memoryCache.invalidate("categories")
      saveLocalCategories(updated)
      this.notifyChange()
      return true
    } catch (err) {
      console.error("Kesalahan saat update kategori:", err)
      return false
    }
  },

  // Hapus kategori dari master data
  async deleteCategory(id: number): Promise<boolean> {
    try {
      const { error } = await supabase.from("kategori_produk").delete().eq("id", id)
      if (error) {
        console.warn("Gagal hapus kategori di Supabase:", error.message)
      }

      const existingList = await this.getCategories()
      const updated = existingList.filter((c) => c.id !== id)
      memoryCache.set("product_categories", updated)
      memoryCache.invalidate("categories")
      saveLocalCategories(updated)
      this.notifyChange()
      return true
    } catch (err) {
      console.error("Kesalahan saat hapus kategori:", err)
      return false
    }
  },

  // Notifikasi event ke komponen yang sedang aktif
  notifyChange() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("operopos_categories_changed"))
    }
  },
}

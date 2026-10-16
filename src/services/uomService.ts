import { memoryCache } from "./cache"

export interface ProductUom {
  id: string
  name: string
  created_at?: string
}

const DEFAULT_UOMS = [
  "Strip",
  "Box",
  "Botol",
  "Tablet",
  "Kapsul",
  "Tube",
  "Sachet",
  "Fls",
  "Vial",
  "Ampul",
  "Pcs",
  "Blister",
  "Supp",
  "Pack",
]

const STORAGE_KEY = "operopos_uoms_master"

function getStoredUoms(): ProductUom[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // Ignore storage parse error
  }

  const initialList: ProductUom[] = DEFAULT_UOMS.map((name, idx) => ({
    id: `uom-${idx + 1}`,
    name,
    created_at: new Date().toISOString(),
  }))
  saveStoredUoms(initialList)
  return initialList
}

function saveStoredUoms(list: ProductUom[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Ignore storage write error
  }
}

export const uomService = {
  // Ambil semua daftar satuan master
  async getUoms(): Promise<ProductUom[]> {
    const cached = memoryCache.get<ProductUom[]>("product_uoms")
    if (cached && cached.length > 0) return cached

    const list = getStoredUoms()
    memoryCache.set("product_uoms", list)
    return list
  },

  // Tambah satuan baru
  async createUom(name: string): Promise<ProductUom> {
    const trimmed = name.trim()
    if (!trimmed) {
      throw new Error("Nama satuan tidak boleh kosong")
    }

    const currentList = await this.getUoms()
    const duplicate = currentList.find(
      (u) => u.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (duplicate) {
      return duplicate
    }

    const newUom: ProductUom = {
      id: `uom-${Date.now()}`,
      name: trimmed,
      created_at: new Date().toISOString(),
    }

    const updated = [...currentList, newUom].sort((a, b) =>
      a.name.localeCompare(b.name)
    )

    saveStoredUoms(updated)
    memoryCache.set("product_uoms", updated)
    this.notifyChange()
    return newUom
  },

  // Perbarui nama satuan
  async updateUom(id: string, newName: string): Promise<boolean> {
    const trimmed = newName.trim()
    if (!trimmed) return false

    const currentList = await this.getUoms()
    const updated = currentList.map((u) =>
      u.id === id ? { ...u, name: trimmed } : u
    )

    saveStoredUoms(updated)
    memoryCache.set("product_uoms", updated)
    this.notifyChange()
    return true
  },

  // Hapus satuan dari master data
  async deleteUom(id: string): Promise<boolean> {
    const currentList = await this.getUoms()
    const updated = currentList.filter((u) => u.id !== id)

    saveStoredUoms(updated)
    memoryCache.set("product_uoms", updated)
    this.notifyChange()
    return true
  },

  // Notifikasi event ke komponen yang sedang aktif
  notifyChange() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("operopos_uom_changed"))
    }
  },
}

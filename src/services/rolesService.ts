import type { PageId } from "@/components/layout/AppSidebar"

export interface AppRole {
  id: string
  name: string
  description: string
  allowedPages: PageId[]
  defaultPage: PageId
  isSystem?: boolean
  createdAt?: string
}

export interface ModulePermissionInfo {
  id: PageId
  name: string
  description: string
  category: "Operasional" | "Manajemen" | "Sistem"
}

export const SYSTEM_MODULES: ModulePermissionInfo[] = [
  {
    id: "dashboard",
    name: "Dashboard & Analitik",
    description: "Grafik omzet penjualan, metrik performa kasir, dan tren laba kotor.",
    category: "Manajemen",
  },
  {
    id: "pos",
    name: "Point of Sale (POS)",
    description: "Terminal meja kasir, transaksi obat resep/non-resep, dan struk belanja.",
    category: "Operasional",
  },
  {
    id: "products",
    name: "Katalog Obat & Produk",
    description: "Daftar obat, kategori, harga jual, dan status stok ketersediaan.",
    category: "Operasional",
  },
  {
    id: "contacts",
    name: "Kontak Pelanggan & PBF",
    description: "Buku alamat pelanggan, dokter peresep, dan distributor pemasok obat.",
    category: "Operasional",
  },
  {
    id: "purchasing",
    name: "Pengadaan & Pembelian (PO)",
    description: "Pesanan pembelian obat ke PBF distributor dan alur persetujuan PO.",
    category: "Operasional",
  },
  {
    id: "inventory",
    name: "Persediaan & Stok Gudang",
    description: "Mutasi stok, nomor batch/lot, kontrol kedaluwarsa (FEFO/FIFO), dan opname.",
    category: "Operasional",
  },
  {
    id: "invoicing",
    name: "Penagihan & Faktur",
    description: "Faktur vendor supplier, pelunasan pembayaran, dan 3-Way Matching.",
    category: "Manajemen",
  },
  {
    id: "reports",
    name: "Laporan Terpadu",
    description: "Laba rugi P&L, umur hutang PBF (aged payables), analisis pengadaan, dan rekap shift/resep.",
    category: "Manajemen",
  },
  {
    id: "employees",
    name: "Manajemen Karyawan",
    description: "Bagan organisasi staf, shift kerja, dan data staf apotek.",
    category: "Manajemen",
  },
  {
    id: "settings",
    name: "Pengaturan Sistem",
    description: "Legalitas apotek, profil SIA/SIPA, kebijakan kasir, dan hak akses peran.",
    category: "Sistem",
  },
]

export const defaultAppRoles: AppRole[] = [
  {
    id: "admin",
    name: "Administrator",
    description: "Administrator sistem dengan akses penuh ke seluruh modul operasional, finansial, dan manajerial.",
    allowedPages: [
      "dashboard",
      "pos",
      "products",
      "contacts",
      "purchasing",
      "inventory",
      "invoicing",
      "reports",
      "employees",
      "settings",
      "design-system",
    ],
    defaultPage: "dashboard",
    isSystem: true,
  },
  {
    id: "pharmacist",
    name: "Apoteker",
    description: "Apoteker Pengelola Apotek (APA/APJ) dengan akses penuh ke seluruh modul operasional, finansial, dan manajerial.",
    allowedPages: [
      "dashboard",
      "pos",
      "products",
      "contacts",
      "purchasing",
      "inventory",
      "invoicing",
      "reports",
      "employees",
      "settings",
      "design-system",
    ],
    defaultPage: "dashboard",
    isSystem: true,
  },
  {
    id: "employee",
    name: "Karyawan",
    description: "Karyawan dan staf operasional apotek dengan akses penuh untuk menjalankan aktivitas pelayanan dan transaksi harian.",
    allowedPages: [
      "dashboard",
      "pos",
      "products",
      "contacts",
      "purchasing",
      "inventory",
      "invoicing",
      "reports",
      "employees",
      "settings",
      "design-system",
    ],
    defaultPage: "pos",
    isSystem: false,
  },
]

const ROLES_STORAGE_KEY = "operopos_custom_roles_v2"

// Event listener custom agar pembaruan role langsung tersinkron lintas tab/komponen
const ROLE_UPDATED_EVENT = "operopos_roles_changed"

export const rolesService = {
  getRoles(): AppRole[] {
    try {
      const saved = localStorage.getItem(ROLES_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as AppRole[]
        if (Array.isArray(parsed) && parsed.length > 0) {
          const mapped = parsed.map((r) => {
            if (!r.allowedPages.includes("reports" as PageId)) {
              return { ...r, allowedPages: [...r.allowedPages, "reports" as PageId] }
            }
            return r
          })
          if (!mapped.some((r) => r.id === "admin")) {
            mapped.unshift(defaultAppRoles[0])
          }
          return mapped
        }
      }
    } catch (err) {
      console.warn("Gagal membaca daftar peran dari storage, fallback default:", err)
    }
    return defaultAppRoles
  },

  getRole(id: string): AppRole | undefined {
    const roles = this.getRoles()
    const found = roles.find((r) => r.id === id)
    if (found) return found
    if (id === "admin") return defaultAppRoles[0]
    return undefined
  },

  saveRole(roleData: Omit<AppRole, "createdAt"> & { createdAt?: string }): { success: boolean; error?: string } {
    try {
      if (!roleData.name.trim()) {
        return { success: false, error: "Nama peran wajib diisi." }
      }
      if (!roleData.allowedPages || roleData.allowedPages.length === 0) {
        return { success: false, error: "Pilih minimal satu modul hak akses." }
      }

      const roles = this.getRoles()
      const existingIndex = roles.findIndex((r) => r.id === roleData.id)

      const normalizedRole: AppRole = {
        ...roleData,
        id: roleData.id.toLowerCase().replace(/[^a-z0-9_-]/g, "-"),
        createdAt: roleData.createdAt || new Date().toISOString(),
      }

      let updated: AppRole[]
      if (existingIndex >= 0) {
        // Jangan timpa flag isSystem dari role admin
        if (roles[existingIndex].isSystem) {
          normalizedRole.isSystem = true
        }
        updated = roles.map((r, i) => (i === existingIndex ? normalizedRole : r))
      } else {
        // Cek ID unik
        if (roles.some((r) => r.id === normalizedRole.id)) {
          return { success: false, error: "Peran dengan ID atau nama serupa sudah ada." }
        }
        updated = [...roles, normalizedRole]
      }

      localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent(ROLE_UPDATED_EVENT))
      return { success: true }
    } catch (err) {
      console.error("Gagal menyimpan peran:", err)
      return { success: false, error: "Terjadi kesalahan saat menyimpan peran." }
    }
  },

  deleteRole(id: string): { success: boolean; error?: string } {
    try {
      const roles = this.getRoles()
      const target = roles.find((r) => r.id === id)

      if (!target) {
        return { success: false, error: "Peran tidak ditemukan." }
      }

      if (target.isSystem || target.id === "admin") {
        return { success: false, error: "Peran Administrator Sistem tidak dapat dihapus." }
      }

      const updated = roles.filter((r) => r.id !== id)
      localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(updated))
      window.dispatchEvent(new CustomEvent(ROLE_UPDATED_EVENT))
      return { success: true }
    } catch (err) {
      console.error("Gagal menghapus peran:", err)
      return { success: false, error: "Gagal menghapus peran." }
    }
  },

  resetRolesToDefault(): void {
    localStorage.removeItem(ROLES_STORAGE_KEY)
    window.dispatchEvent(new CustomEvent(ROLE_UPDATED_EVENT))
  },

  getRoleAllowedPages(roleId: string): PageId[] {
    const role = this.getRole(roleId)
    if (role) return role.allowedPages
    // Fallback: seluruh modul dibuka penuh tanpa batasan
    return [
      "dashboard",
      "pos",
      "products",
      "contacts",
      "purchasing",
      "inventory",
      "invoicing",
      "reports",
      "employees",
      "settings",
      "design-system",
    ]
  },

  getRoleDefaultPage(roleId: string): PageId {
    const role = this.getRole(roleId)
    if (role) return role.defaultPage
    if (roleId === "employee" || roleId === "cashier") return "pos"
    return "dashboard"
  },

  subscribe(listener: () => void): () => void {
    window.addEventListener(ROLE_UPDATED_EVENT, listener)
    return () => window.removeEventListener(ROLE_UPDATED_EVENT, listener)
  },
}

import { supabase } from "@/lib/supabase"
import { settingsService } from "./settingsService"
import { memoryCache } from "./cache"
import type { PharmacySettings, PaymentChannel } from "./settingsService"
import type { AppRole } from "./rolesService"

export interface BackupHistoryItem {
  id: string
  action: "backup" | "restore"
  timestamp: string
  fileName: string
  itemsCount: number
  status: "success" | "failed"
  notes?: string
}

export interface OperoBackupData {
  version: "1.0.0"
  appName: "OperoPOS"
  timestamp: string
  createdAt: string
  summary: {
    totalProducts: number
    totalContacts: number
    totalEmployees: number
    totalPurchaseOrders: number
    totalInvoices: number
    totalStockReceipts: number
    totalPosTransactions: number
    totalPosSessions: number
  }
  localSettings: {
    settings: PharmacySettings
    paymentChannels: PaymentChannel[]
    roles: AppRole[]
    taxes: any[]
  }
  databaseData: {
    categories: any[]
    products: any[]
    contacts: any[]
    departments: any[]
    jobPositions: any[]
    employees: any[]
    purchaseOrders: any[]
    purchaseOrderLines: any[]
    stockReceipts: any[]
    stockMutations: any[]
    stockAdjustments: any[]
    stockAdjustmentLines: any[]
    invoices: any[]
    invoiceLines: any[]
    payments: any[]
    cashierSettings: any[]
    posSessions: any[]
    posTransactions: any[]
    posTransactionLines: any[]
  }
}

const BACKUP_HISTORY_STORAGE_KEY = "operopos_backup_history_v1"

export const backupService = {
  /**
   * Mengambil ringkasan statistik cepat dari database dan local storage
   */
  async getQuickSummary(): Promise<{
    products: number
    contacts: number
    employees: number
    purchases: number
    invoices: number
    transactions: number
    sessions: number
  }> {
    try {
      const [
        { count: prodCount },
        { count: contCount },
        { count: empCount },
        { count: poCount },
        { count: invCount },
        { count: trxCount },
        { count: sessCount },
      ] = await Promise.all([
        supabase.from("produk").select("*", { count: "exact", head: true }),
        supabase.from("kontak_rekanan").select("*", { count: "exact", head: true }),
        supabase.from("karyawan").select("*", { count: "exact", head: true }),
        supabase.from("pesanan_pembelian").select("*", { count: "exact", head: true }),
        supabase.from("faktur_tagihan").select("*", { count: "exact", head: true }),
        supabase.from("transaksi_kasir").select("*", { count: "exact", head: true }),
        supabase.from("sesi_kasir").select("*", { count: "exact", head: true }),
      ])

      return {
        products: prodCount || 0,
        contacts: contCount || 0,
        employees: empCount || 0,
        purchases: poCount || 0,
        invoices: invCount || 0,
        transactions: trxCount || 0,
        sessions: sessCount || 0,
      }
    } catch (err) {
      console.warn("Gagal membaca hitungan data untuk ringkasan cadangan:", err)
      return {
        products: 0,
        contacts: 0,
        employees: 0,
        purchases: 0,
        invoices: 0,
        transactions: 0,
        sessions: 0,
      }
    }
  },

  /**
   * Mengumpulkan seluruh data dan mengunduh berkas cadangan .json
   */
  async createAndDownloadFullBackup(): Promise<{ success: boolean; fileName?: string; error?: string }> {
    try {
      const now = new Date()
      const timestamp = now.toISOString()
      const dateStr = now.toISOString().slice(0, 10)
      const timeStr = `${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`
      const fileName = `operopos-backup-${dateStr}-${timeStr}.json`

      // 1. Ambil seluruh data dari tabel Supabase
      const [
        { data: categories },
        { data: products },
        { data: contacts },
        { data: departments },
        { data: jobPositions },
        { data: employees },
        { data: purchaseOrders },
        { data: purchaseOrderLines },
        { data: stockReceipts },
        { data: stockMutations },
        { data: stockAdjustments },
        { data: stockAdjustmentLines },
        { data: invoices },
        { data: invoiceLines },
        { data: payments },
        { data: cashierSettings },
        { data: posSessions },
        { data: posTransactions },
        { data: posTransactionLines },
      ] = await Promise.all([
        supabase.from("kategori_produk").select("*"),
        supabase.from("produk").select("*"),
        supabase.from("kontak_rekanan").select("*"),
        supabase.from("departemen").select("*"),
        supabase.from("jabatan_kerja").select("*"),
        supabase.from("karyawan").select("*"),
        supabase.from("pesanan_pembelian").select("*"),
        supabase.from("baris_pesanan_pembelian").select("*"),
        supabase.from("surat_jalan_stok").select("*"),
        supabase.from("mutasi_barang").select("*"),
        supabase.from("penyesuaian_stok").select("*"),
        supabase.from("baris_penyesuaian_stok").select("*"),
        supabase.from("faktur_tagihan").select("*"),
        supabase.from("baris_faktur").select("*"),
        supabase.from("pembayaran").select("*"),
        supabase.from("pengaturan_kasir").select("*"),
        supabase.from("sesi_kasir").select("*"),
        supabase.from("transaksi_kasir").select("*"),
        supabase.from("baris_transaksi_kasir").select("*"),
      ])

      // 2. Ambil data lokal (pengaturan, hak akses, metode bayar)
      const settings = settingsService.getSettings()
      const paymentChannels = settingsService.getPaymentChannels()
      const roles = JSON.parse(localStorage.getItem("operopos_custom_roles_v2") || "[]")
      const taxes = JSON.parse(localStorage.getItem("operopos_taxes_v1") || "[]")

      const backupData: OperoBackupData = {
        version: "1.0.0",
        appName: "OperoPOS",
        timestamp,
        createdAt: now.toLocaleString("id-ID"),
        summary: {
          totalProducts: products?.length || 0,
          totalContacts: contacts?.length || 0,
          totalEmployees: employees?.length || 0,
          totalPurchaseOrders: purchaseOrders?.length || 0,
          totalInvoices: invoices?.length || 0,
          totalStockReceipts: stockReceipts?.length || 0,
          totalPosTransactions: posTransactions?.length || 0,
          totalPosSessions: posSessions?.length || 0,
        },
        localSettings: {
          settings,
          paymentChannels,
          roles,
          taxes,
        },
        databaseData: {
          categories: categories || [],
          products: products || [],
          contacts: contacts || [],
          departments: departments || [],
          jobPositions: jobPositions || [],
          employees: employees || [],
          purchaseOrders: purchaseOrders || [],
          purchaseOrderLines: purchaseOrderLines || [],
          stockReceipts: stockReceipts || [],
          stockMutations: stockMutations || [],
          stockAdjustments: stockAdjustments || [],
          stockAdjustmentLines: stockAdjustmentLines || [],
          invoices: invoices || [],
          invoiceLines: invoiceLines || [],
          payments: payments || [],
          cashierSettings: cashierSettings || [],
          posSessions: posSessions || [],
          posTransactions: posTransactions || [],
          posTransactionLines: posTransactionLines || [],
        },
      }

      // 3. Trigger Download Berkas JSON ke Browser
      const jsonString = JSON.stringify(backupData, null, 2)
      const blob = new Blob([jsonString], { type: "application/json;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      // 4. Catat riwayat pencadangan
      const totalItems = Object.values(backupData.summary).reduce((a, b) => a + b, 0)
      this.recordHistory({
        id: `backup-${Date.now()}`,
        action: "backup",
        timestamp,
        fileName,
        itemsCount: totalItems,
        status: "success",
        notes: "Cadangan sistem menyeluruh berhasil dibuat.",
      })

      return { success: true, fileName }
    } catch (err: any) {
      console.error("Gagal membuat berkas cadangan:", err)
      return { success: false, error: err?.message || "Gagal membuat cadangan data." }
    }
  },

  /**
   * Validasi format dan integritas berkas cadangan yang diunggah
   */
  validateBackupFile(content: string): { isValid: boolean; data?: OperoBackupData; error?: string } {
    try {
      const parsed = JSON.parse(content)
      if (!parsed || typeof parsed !== "object") {
        return { isValid: false, error: "Format berkas tidak valid atau kosong." }
      }

      if (parsed.appName !== "OperoPOS" || !parsed.version) {
        return {
          isValid: false,
          error: "Berkas ini bukan berkas cadangan resmi dari OperoPOS.",
        }
      }

      if (!parsed.localSettings || !parsed.databaseData) {
        return {
          isValid: false,
          error: "Struktur data cadangan tidak lengkap.",
        }
      }

      return { isValid: true, data: parsed as OperoBackupData }
    } catch (err: any) {
      return { isValid: false, error: "Gagal membaca berkas JSON: " + err.message }
    }
  },

  /**
   * Memulihkan data dari berkas cadangan ke sistem
   */
  async restoreFromBackup(
    backup: OperoBackupData,
    options: { restoreSettings?: boolean; restoreDatabase?: boolean } = {
      restoreSettings: true,
      restoreDatabase: true,
    }
  ): Promise<{ success: boolean; error?: string; restoredCount?: number }> {
    try {
      let restoredCount = 0

      // 1. Pulihkan Pengaturan Lokal
      if (options.restoreSettings && backup.localSettings) {
        if (backup.localSettings.settings) {
          settingsService.saveSettings(backup.localSettings.settings)
        }
        if (backup.localSettings.paymentChannels) {
          localStorage.setItem(
            "operopos_payment_channels_v1",
            JSON.stringify(backup.localSettings.paymentChannels)
          )
        }
        if (backup.localSettings.roles && backup.localSettings.roles.length > 0) {
          localStorage.setItem(
            "operopos_custom_roles_v2",
            JSON.stringify(backup.localSettings.roles)
          )
        }
        if (backup.localSettings.taxes && backup.localSettings.taxes.length > 0) {
          localStorage.setItem(
            "operopos_taxes_v1",
            JSON.stringify(backup.localSettings.taxes)
          )
        }
      }

      // 2. Pulihkan Data ke Supabase
      if (options.restoreDatabase && backup.databaseData) {
        const db = backup.databaseData

        // Helper untuk upsert aman per tabel
        const safeUpsert = async (tableName: any, rows: any[]) => {
          if (!rows || rows.length === 0) return
          // Pecah dalam batch 50 baris untuk efisiensi koneksi
          const batchSize = 50
          for (let i = 0; i < rows.length; i += batchSize) {
            const batch = rows.slice(i, i + batchSize)
            const { error } = await supabase.from(tableName).upsert(batch)
            if (error) {
              console.warn(`Peringatan saat restore ke ${tableName}:`, error.message)
            } else {
              restoredCount += batch.length
            }
          }
        }

        // Urutan hierarkis tabel induk ke anak
        await safeUpsert("kategori_produk", db.categories)
        await safeUpsert("departemen", db.departments)
        await safeUpsert("jabatan_kerja", db.jobPositions)
        await safeUpsert("kontak_rekanan", db.contacts)
        await safeUpsert("karyawan", db.employees)
        await safeUpsert("produk", db.products)
        await safeUpsert("pengaturan_kasir", db.cashierSettings)
        await safeUpsert("sesi_kasir", db.posSessions)
        await safeUpsert("pesanan_pembelian", db.purchaseOrders)
        await safeUpsert("baris_pesanan_pembelian", db.purchaseOrderLines)
        await safeUpsert("surat_jalan_stok", db.stockReceipts)
        await safeUpsert("mutasi_barang", db.stockMutations)
        await safeUpsert("penyesuaian_stok", db.stockAdjustments)
        await safeUpsert("baris_penyesuaian_stok", db.stockAdjustmentLines)
        await safeUpsert("faktur_tagihan", db.invoices)
        await safeUpsert("baris_faktur", db.invoiceLines)
        await safeUpsert("pembayaran", db.payments)
        await safeUpsert("transaksi_kasir", db.posTransactions)
        await safeUpsert("baris_transaksi_kasir", db.posTransactionLines)
      }

      // Bersihkan memory cache agar data segar termuat
      memoryCache.clear()

      // Catat riwayat pemulihan
      this.recordHistory({
        id: `restore-${Date.now()}`,
        action: "restore",
        timestamp: new Date().toISOString(),
        fileName: `Pulihkan dari cadangan ${backup.createdAt || backup.timestamp}`,
        itemsCount: restoredCount,
        status: "success",
        notes: `Berhasil memulihkan ${restoredCount} entitas data dan pengaturan sistem.`,
      })

      return { success: true, restoredCount }
    } catch (err: any) {
      console.error("Gagal memulihkan cadangan:", err)
      return { success: false, error: err?.message || "Gagal memulihkan data cadangan." }
    }
  },

  /**
   * Riwayat pencadangan & pemulihan
   */
  getHistory(): BackupHistoryItem[] {
    try {
      const saved = localStorage.getItem(BACKUP_HISTORY_STORAGE_KEY)
      if (saved) {
        return JSON.parse(saved)
      }
    } catch (_) {}
    return []
  },

  recordHistory(item: BackupHistoryItem) {
    try {
      const history = this.getHistory()
      history.unshift(item)
      // Simpan 10 riwayat terakhir
      localStorage.setItem(BACKUP_HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 10)))
    } catch (_) {}
  },
}

import { supabase } from "@/lib/supabase"
import type { Database } from "@/types/database.types"
import type { Contact } from "@/data/mockData"
import { memoryCache } from "./cache"

type KontakUpdate = Database["public"]["Tables"]["kontak_rekanan"]["Update"]

export const contactsService = {
  // Ambil semua kontak rekanan (pelanggan & pemasok) (dengan in-memory caching)
  async getContacts(): Promise<Contact[]> {
    const cached = memoryCache.get<Contact[]>("contacts")
    if (cached) return cached

    const { data, error } = await supabase
      .from("kontak_rekanan")
      .select("*")
      .order("nama_lengkap", { ascending: true })

    if (error) {
      console.error("Gagal mengambil kontak dari Supabase:", error.message)
      return []
    }

    const result = (data || []).map((row) => ({
      id: String(row.id),
      name: row.nama_lengkap,
      isCompany: Boolean(row.apakah_perusahaan),
      role: (row.peran as "customer" | "vendor" | "both") || "customer",
      email: row.email || "",
      phone: row.nomor_telepon || "",
      city: row.kota || "",
      address: row.alamat || "",
      taxId: row.nomor_npwp || undefined,
      bankName: row.nama_bank || undefined,
      bankAccount: row.nomor_rekening_bank || undefined,
      totalTransactions: row.total_transaksi || 0,
      status: (row.status_aktif as "active" | "inactive") || "active",
    }))

    memoryCache.set("contacts", result)
    return result
  },

  // Tambah kontak rekanan baru
  async createContact(contact: Omit<Contact, "id">): Promise<boolean> {
    const { error } = await supabase.from("kontak_rekanan").insert({
      nama_lengkap: contact.name,
      apakah_perusahaan: contact.isCompany,
      peran: contact.role,
      email: contact.email,
      nomor_telepon: contact.phone,
      kota: contact.city,
      alamat: contact.address,
      nomor_npwp: contact.taxId || null,
      nama_bank: contact.bankName || null,
      nomor_rekening_bank: contact.bankAccount || null,
      status_aktif: contact.status,
    })

    if (!error) {
      memoryCache.invalidate("contacts")
    }
    return !error
  },

  // Tambah kontak rekanan massal (dari impor berkas CSV / Odoo)
  async createContactsBulk(contacts: Omit<Contact, "id">[]): Promise<boolean> {
    if (!contacts || contacts.length === 0) return true

    const payload = contacts.map((contact) => ({
      nama_lengkap: contact.name,
      apakah_perusahaan: contact.isCompany,
      peran: contact.role,
      email: contact.email || null,
      nomor_telepon: contact.phone || null,
      kota: contact.city || null,
      alamat: contact.address || null,
      nomor_npwp: contact.taxId || null,
      nama_bank: contact.bankName || null,
      nomor_rekening_bank: contact.bankAccount || null,
      status_aktif: contact.status || "active",
    }))

    const { error } = await supabase.from("kontak_rekanan").insert(payload)

    if (error) {
      console.error("Gagal menambahkan kontak massal ke Supabase:", error.message)
      return false
    }

    memoryCache.invalidate("contacts")
    return true
  },

  // Perbarui kontak rekanan
  async updateContact(id: string, contact: Partial<Contact>): Promise<boolean> {
    const updatePayload: KontakUpdate = {}
    if (contact.name !== undefined) updatePayload.nama_lengkap = contact.name
    if (contact.isCompany !== undefined) updatePayload.apakah_perusahaan = contact.isCompany
    if (contact.role !== undefined) updatePayload.peran = contact.role
    if (contact.email !== undefined) updatePayload.email = contact.email
    if (contact.phone !== undefined) updatePayload.nomor_telepon = contact.phone
    if (contact.city !== undefined) updatePayload.kota = contact.city
    if (contact.address !== undefined) updatePayload.alamat = contact.address
    if (contact.taxId !== undefined) updatePayload.nomor_npwp = contact.taxId || null
    if (contact.bankName !== undefined) updatePayload.nama_bank = contact.bankName || null
    if (contact.bankAccount !== undefined) updatePayload.nomor_rekening_bank = contact.bankAccount || null
    if (contact.status !== undefined) updatePayload.status_aktif = contact.status

    const numericId = Number(id)
    if (isNaN(numericId)) {
      memoryCache.invalidate("contacts")
      return true
    }

    const { error } = await supabase
      .from("kontak_rekanan")
      .update(updatePayload)
      .eq("id", numericId)

    if (!error) {
      memoryCache.invalidate("contacts")
    }
    return !error
  },

  // Hapus kontak rekanan
  async deleteContact(id: string): Promise<boolean> {
    const numericId = Number(id)
    if (isNaN(numericId)) {
      memoryCache.invalidate("contacts")
      return true
    }

    const { error } = await supabase
      .from("kontak_rekanan")
      .delete()
      .eq("id", numericId)

    if (!error) {
      memoryCache.invalidate("contacts")
    }
    return !error
  },

  // Hapus kontak rekanan secara massal
  async deleteContactsBulk(ids: string[]): Promise<boolean> {
    const numericIds = ids.map(Number).filter((n) => !isNaN(n))
    if (numericIds.length === 0) {
      memoryCache.invalidate("contacts")
      return true
    }

    const { error } = await supabase
      .from("kontak_rekanan")
      .delete()
      .in("id", numericIds)

    if (!error) {
      memoryCache.invalidate("contacts")
    }
    return !error
  },

  // Ubah status aktif/nonaktif kontak secara massal
  async updateContactsStatusBulk(ids: string[], status: "active" | "inactive"): Promise<boolean> {
    const numericIds = ids.map(Number).filter((n) => !isNaN(n))
    if (numericIds.length === 0) {
      memoryCache.invalidate("contacts")
      return true
    }

    const { error } = await supabase
      .from("kontak_rekanan")
      .update({ status_aktif: status })
      .in("id", numericIds)

    if (!error) {
      memoryCache.invalidate("contacts")
    }
    return !error
  },
}


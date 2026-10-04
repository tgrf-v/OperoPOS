import { supabase } from "@/lib/supabase"
import type { Contact } from "@/data/mockData"

export const contactsService = {
  // Ambil semua kontak rekanan (pelanggan & pemasok)
  async getContacts(): Promise<Contact[]> {
    const { data, error } = await supabase
      .from("kontak_rekanan")
      .select("*")
      .order("nama_lengkap", { ascending: true })

    if (error) {
      console.error("Gagal mengambil kontak dari Supabase:", error.message)
      return []
    }

    return (data || []).map((row) => ({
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

    return !error
  },
}

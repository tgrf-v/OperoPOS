import { supabase } from "@/lib/supabase"
import type { Employee } from "@/data/mockData"
import { memoryCache } from "./cache"

export const employeesService = {
  // Ambil data karyawan dari Supabase (dengan in-memory caching)
  async getEmployees(): Promise<Employee[]> {
    const cached = memoryCache.get<Employee[]>("employees")
    if (cached) return cached

    const { data, error } = await supabase
      .from("karyawan")
      .select(`
        *,
        departemen ( nama_departemen ),
        jabatan_kerja ( nama_jabatan )
      `)
      .order("nama_karyawan", { ascending: true })

    if (error) {
      console.error("Gagal mengambil karyawan dari Supabase:", error.message)
      return []
    }

    const result = (data || []).map((row: any) => ({
      id: String(row.id),
      employeeCode: row.kode_karyawan,
      name: row.nama_karyawan,
      jobTitle: row.jabatan_kerja?.nama_jabatan || "Staff Kasir",
      department: row.departemen?.nama_departemen || "Pelayanan Farmasi",
      managerId: row.atasan_langsung_id ? String(row.atasan_langsung_id) : undefined,
      email: row.email_kantor || "",
      phone: row.nomor_telepon || "",
      pin: row.kode_pin_kasir || undefined,
      role: (row.peran as Employee["role"]) || "cashier",
      status: (row.status as Employee["status"]) || "active",
    }))

    memoryCache.set("employees", result)
    return result
  },

  // Tambah karyawan baru
  async createEmployee(employee: Omit<Employee, "id">): Promise<boolean> {
    const { error } = await supabase.from("karyawan").insert({
      kode_karyawan: employee.employeeCode,
      nama_karyawan: employee.name,
      email_kantor: employee.email,
      nomor_telepon: employee.phone,
      kode_pin_kasir: employee.pin || null,
      peran: employee.role,
      status: employee.status,
    })

    if (!error) {
      memoryCache.invalidate("employees")
    }
    return !error
  },
}

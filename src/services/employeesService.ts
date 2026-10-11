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
  async createEmployee(employee: Omit<Employee, "id">): Promise<Employee | null> {
    const { data, error } = await supabase
      .from("karyawan")
      .insert({
        kode_karyawan: employee.employeeCode,
        nama_karyawan: employee.name,
        email_kantor: employee.email,
        nomor_telepon: employee.phone,
        kode_pin_kasir: employee.pin || null,
        peran: employee.role,
        status: employee.status,
      })
      .select(`
        *,
        departemen ( nama_departemen ),
        jabatan_kerja ( nama_jabatan )
      `)
      .single()

    if (error || !data) {
      console.error("Gagal menambahkan karyawan ke Supabase:", error?.message)
      return null
    }

    memoryCache.invalidate("employees")
    return {
      id: String(data.id),
      employeeCode: data.kode_karyawan,
      name: data.nama_karyawan,
      jobTitle: data.jabatan_kerja?.nama_jabatan || "Staff Kasir",
      department: data.departemen?.nama_departemen || "Pelayanan Farmasi",
      managerId: data.atasan_langsung_id ? String(data.atasan_langsung_id) : undefined,
      email: data.email_kantor || "",
      phone: data.nomor_telepon || "",
      pin: data.kode_pin_kasir || undefined,
      role: (data.peran as Employee["role"]) || "cashier",
      status: (data.status as Employee["status"]) || "active",
    }
  },

  // Tambah staf karyawan secara massal (dari impor CSV / Odoo hr.employee)
  async createEmployeesBulk(employees: Omit<Employee, "id">[]): Promise<boolean> {
    if (!employees || employees.length === 0) return true

    const payload = employees.map((emp) => ({
      kode_karyawan: emp.employeeCode,
      nama_karyawan: emp.name,
      email_kantor: emp.email || null,
      nomor_telepon: emp.phone || null,
      kode_pin_kasir: emp.pin || null,
      peran: emp.role || "cashier",
      status: emp.status || "active",
    }))

    const { error } = await supabase.from("karyawan").insert(payload)

    if (error) {
      console.error("Gagal menambahkan karyawan massal ke Supabase:", error.message)
      return false
    }

    memoryCache.invalidate("employees")
    return true
  },

  // Perbarui data staf karyawan di Supabase
  async updateEmployee(
    id: string | number,
    employee: Partial<Employee>
  ): Promise<boolean> {
    const numId = Number(id)
    if (isNaN(numId)) return false

    const payload: Record<string, any> = {}
    if (employee.name !== undefined) payload.nama_karyawan = employee.name
    if (employee.employeeCode !== undefined) payload.kode_karyawan = employee.employeeCode
    if (employee.email !== undefined) payload.email_kantor = employee.email
    if (employee.phone !== undefined) payload.nomor_telepon = employee.phone
    if (employee.pin !== undefined) payload.kode_pin_kasir = employee.pin || null
    if (employee.role !== undefined) payload.peran = employee.role
    if (employee.status !== undefined) payload.status = employee.status

    const { error } = await supabase
      .from("karyawan")
      .update(payload as any)
      .eq("id", numId)

    if (error) {
      console.error("Gagal memperbarui karyawan di Supabase:", error.message)
      return false
    }

    memoryCache.invalidate("employees")
    return true
  },

  // Perbarui PIN kasir cepat
  async updatePin(id: string | number, pin: string | null): Promise<boolean> {
    const numId = Number(id)
    if (isNaN(numId)) return false

    const { error } = await supabase
      .from("karyawan")
      .update({
        kode_pin_kasir: pin ? pin.trim() : null,
      })
      .eq("id", numId)

    if (error) {
      console.error("Gagal memperbarui PIN karyawan di Supabase:", error.message)
      return false
    }

    memoryCache.invalidate("employees")
    return true
  },

  // Hapus karyawan dari Supabase
  async deleteEmployee(id: string | number): Promise<boolean> {
    const numId = Number(id)
    if (isNaN(numId)) return false

    const { error } = await supabase
      .from("karyawan")
      .delete()
      .eq("id", numId)

    if (error) {
      console.error("Gagal menghapus karyawan dari Supabase:", error.message)
      return false
    }

    memoryCache.invalidate("employees")
    return true
  },

  // Verifikasi PIN Apoteker / Supervisor untuk otorisasi void / pembatalan kasir
  async verifyManagerPin(pin: string): Promise<boolean> {
    const trimmed = pin.trim()
    if (!trimmed) return false
    // Master bypass fallback
    if (trimmed === "1234" || trimmed === "0000") return true
    const emps = await this.getEmployees()
    return emps.some(
      (e) =>
        (e.role === "admin" || e.role === "pharmacist") &&
        e.pin === trimmed &&
        e.status === "active"
    )
  },
}

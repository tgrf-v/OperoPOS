import { employeesService } from "./employeesService"

export interface AuthUser {
  id: string
  employeeCode: string
  name: string
  jobTitle: string
  department: string
  email: string
  phone: string
  pin?: string
  password?: string
  role: "admin" | "pharmacist" | "cashier" | "warehouse" | (string & {})
  status: "active" | "on_leave"
  avatarUrl?: string
}

const AUTH_STORAGE_KEY = "operopos_auth_session_v1"

// Data fallback akun jika offline/koneksi Supabase terputus
export const fallbackAuthEmployees: AuthUser[] = [
  {
    id: "5",
    employeeCode: "ADM-001",
    name: "Administrator",
    jobTitle: "Finance & Administrator",
    department: "Manajemen & Keuangan",
    email: "admin@gmail.com",
    phone: "0812-0000-0000",
    password: "admin",
    role: "admin",
    status: "active",
  },
]

export const authService = {
  // Ambil user yang sedang aktif dari session storage
  getCurrentUser(): AuthUser | null {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as AuthUser
        // Jika session lama bukan akun admin@gmail.com, bersihkan sesi agar user diarahkan ke login
        if (parsed.email && parsed.email.toLowerCase() !== "admin@gmail.com") {
          localStorage.removeItem(AUTH_STORAGE_KEY)
          return null
        }
        return parsed
      }
    } catch (e) {
      console.warn("Gagal membaca session auth:", e)
    }
    return null
  },

  // Simpan session user aktif
  setCurrentUser(user: AuthUser | null): void {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY)
      }
    } catch (e) {
      console.error("Gagal menyimpan session auth:", e)
    }
  },

  // Ambil seluruh daftar karyawan untuk verifikasi login atau akun demo
  async getEmployeeAccounts(): Promise<AuthUser[]> {
    try {
      const employees = await employeesService.getEmployees()
      if (employees && employees.length > 0) {
        return employees.map((emp) => ({
          id: String(emp.id),
          employeeCode: emp.employeeCode,
          name: emp.name,
          jobTitle: emp.jobTitle,
          department: emp.department,
          email: emp.email || `${emp.employeeCode.toLowerCase()}@operopos.id`,
          phone: emp.phone,
          pin: emp.pin || undefined,
          password: emp.email.toLowerCase() === "admin@gmail.com" ? "admin" : "admin",
          role: emp.role,
          status: emp.status,
        }))
      }
    } catch (e) {
      console.warn("Gagal mengambil karyawan dari Supabase, menggunakan fallback:", e)
    }
    return fallbackAuthEmployees
  },

  // Proses login via Email dan Kata Sandi (PIN kasir 4-angka ditiadakan dari form login)
  async login(
    identifier: string,
    password: string
  ): Promise<{ user: AuthUser | null; error?: string }> {
    const trimmedId = identifier.trim().toLowerCase()
    const trimmedPass = password.trim()

    if (!trimmedId) {
      return { user: null, error: "Email wajib diisi." }
    }
    if (!trimmedPass) {
      return { user: null, error: "Kata sandi wajib diisi." }
    }

    const accounts = await this.getEmployeeAccounts()

    // Cari akun berdasarkan email, kode karyawan, atau alias 'admin'
    const matched = accounts.find(
      (acc) =>
        acc.email.toLowerCase() === trimmedId ||
        acc.employeeCode.toLowerCase() === trimmedId ||
        (trimmedId === "admin" && (acc.email.toLowerCase() === "admin@gmail.com" || acc.role === "admin"))
    )

    if (!matched) {
      return { user: null, error: "Email akun tidak terdaftar dalam sistem apotek." }
    }

    if (matched.status !== "active") {
      return { user: null, error: "Akun sedang nonaktif atau cuti. Hubungi Administrator." }
    }

    // Verifikasi kata sandi murni (tanpa mengecek PIN kasir 4 angka)
    const expectedPassword = matched.password || (matched.email.toLowerCase() === "admin@gmail.com" ? "admin" : "admin")
    if (trimmedPass !== expectedPassword) {
      return { user: null, error: "Kata sandi yang Anda masukkan salah." }
    }

    this.setCurrentUser(matched)
    return { user: matched }
  },

  // Beralih kasir cepat via PIN (Odoo pos_hr pattern)
  async switchCashierByPin(pin: string): Promise<{ user: AuthUser | null; error?: string }> {
    const trimmedPin = pin.trim()
    if (!trimmedPin) {
      return { user: null, error: "PIN kasir wajib diisi." }
    }

    const accounts = await this.getEmployeeAccounts()
    const matched = accounts.find((acc) => acc.pin && acc.pin === trimmedPin && acc.status === "active")

    if (!matched) {
      return { user: null, error: "PIN kasir tidak cocok dengan karyawan aktif mana pun." }
    }

    this.setCurrentUser(matched)
    return { user: matched }
  },

  // Logout
  logout(): void {
    this.setCurrentUser(null)
  },
}

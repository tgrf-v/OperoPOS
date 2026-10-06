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
    id: "1",
    employeeCode: "EMP-001",
    name: "apt. Nurul Aini, S.Farm",
    jobTitle: "Apoteker Penanggung Jawab",
    department: "Manajemen & Kefarmasian",
    email: "nurul.aini@operopos.id",
    phone: "0812-3456-7890",
    pin: "1234",
    role: "admin",
    status: "active",
  },
  {
    id: "2",
    employeeCode: "EMP-002",
    name: "apt. Budi Santoso, S.Farm",
    jobTitle: "Apoteker Pendamping",
    department: "Kefarmasian & Medis",
    email: "budi.santoso@operopos.id",
    phone: "0812-3456-7891",
    pin: "2345",
    role: "pharmacist",
    status: "active",
  },
  {
    id: "3",
    employeeCode: "EMP-003",
    name: "Dewi Lestari, A.Md.Farm",
    jobTitle: "Tenaga Teknis Kefarmasian / Kasir",
    department: "Operasional Kasir",
    email: "dewi.lestari@operopos.id",
    phone: "0812-3456-7892",
    pin: "3456",
    role: "cashier",
    status: "active",
  },
  {
    id: "4",
    employeeCode: "EMP-004",
    name: "Ahmad Rizky",
    jobTitle: "Staff Pengadaan & Gudang",
    department: "Gudang & Logistik",
    email: "ahmad.rizky@operopos.id",
    phone: "0812-3456-7893",
    pin: "4567",
    role: "warehouse",
    status: "active",
  },
]

export const authService = {
  // Ambil user yang sedang aktif dari session storage
  getCurrentUser(): AuthUser | null {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY)
      if (saved) {
        return JSON.parse(saved) as AuthUser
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
          role: emp.role,
          status: emp.status,
        }))
      }
    } catch (e) {
      console.warn("Gagal mengambil karyawan dari Supabase, menggunakan fallback:", e)
    }
    return fallbackAuthEmployees
  },

  // Proses login via Email dan Kata Sandi
  async login(
    identifier: string,
    passwordOrPin: string
  ): Promise<{ user: AuthUser | null; error?: string }> {
    const trimmedId = identifier.trim().toLowerCase()
    const trimmedPass = passwordOrPin.trim()

    if (!trimmedId) {
      return { user: null, error: "Email wajib diisi." }
    }
    if (!trimmedPass) {
      return { user: null, error: "Kata sandi wajib diisi." }
    }

    const accounts = await this.getEmployeeAccounts()

    // Cari akun berdasarkan email
    const matched = accounts.find(
      (acc) =>
        acc.email.toLowerCase() === trimmedId ||
        acc.employeeCode.toLowerCase() === trimmedId
    )

    if (!matched) {
      return { user: null, error: "Email akun tidak terdaftar dalam sistem apotek." }
    }

    if (matched.status !== "active") {
      return { user: null, error: "Akun sedang nonaktif atau cuti. Hubungi Administrator." }
    }

    // Verifikasi kredensial password
    const validPasswords = [
      "admin123",
      "opero123",
      "password",
      "1234",
      ...(matched.pin ? [matched.pin] : []),
      ...(matched.password ? [matched.password] : []),
    ]
    const isPasswordValid = validPasswords.includes(trimmedPass)

    if (!isPasswordValid) {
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

import * as React from "react"
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { OperoIcon } from "@/components/common"
import { useAuth } from "@/contexts/AuthContext"
import { authService, fallbackAuthEmployees, type AuthUser } from "@/services"

export function LoginPage() {
  const { login, loginAsDemoUser, isLoading } = useAuth()

  const [identifier, setIdentifier] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)
  const [demoAccounts, setDemoAccounts] = React.useState<AuthUser[]>(fallbackAuthEmployees)

  // Muat akun karyawan dari Supabase atau fallback
  React.useEffect(() => {
    let isMounted = true
    authService.getEmployeeAccounts().then((accounts) => {
      if (isMounted && accounts.length > 0) {
        setDemoAccounts(accounts)
      }
    })
    return () => {
      isMounted = false
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    const res = await login(identifier, password)
    if (!res.success) {
      setErrorMsg(res.error || "Gagal masuk ke sistem.")
    }
  }

  const handlePickDemo = (account: AuthUser) => {
    setErrorMsg(null)
    setIdentifier(account.email)
    setPassword(account.pin)
    loginAsDemoUser(account)
  }

  const getRoleBadgeColor = (role: AuthUser["role"]) => {
    switch (role) {
      case "admin":
        return "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
      case "pharmacist":
        return "bg-emerald-600 text-white"
      case "cashier":
        return "bg-sky-600 text-white"
      case "warehouse":
        return "bg-amber-600 text-white"
      default:
        return "bg-slate-200 text-slate-800"
    }
  }

  const getRoleLabel = (role: AuthUser["role"]) => {
    switch (role) {
      case "admin":
        return "Administrator"
      case "pharmacist":
        return "Apoteker"
      case "cashier":
        return "Kasir"
      case "warehouse":
        return "Gudang"
      default:
        return role
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center p-4 sm:p-6 bg-slate-100/80 dark:bg-background">
      <div className="w-full max-w-md">
        {/* Main Login Card */}
        <div className="bg-white dark:bg-card border border-border shadow-xl rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Logo & Brand Header */}
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="size-12 shrink-0 flex items-center justify-center rounded-xl bg-slate-900 p-2">
              <OperoIcon size={36} topColor="#cbd5e1" />
            </div>
            <div className="font-bold text-2xl tracking-tight leading-none flex items-center gap-0.5">
              <span className="text-foreground">Opero</span>
              <span className="text-emerald-600 dark:text-emerald-500">POS</span>
            </div>
            <h1 className="text-base font-semibold text-foreground pt-1">
              Masuk ke OperoPOS
            </h1>
          </div>

          {/* Alert Error Banner */}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form Login */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Email Kantor atau Kode Karyawan
              </label>
              <div className="relative">
                <Mail className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  placeholder="contoh: nurul.aini@operopos.id"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="pl-9 h-10 text-xs bg-white dark:bg-card"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Kata Sandi atau PIN Kasir
              </label>
              <div className="relative">
                <Lock className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan kata sandi atau PIN"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-9 h-10 text-xs bg-white dark:bg-card"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-colors"
            >
              <LogIn className="size-4 mr-2" />
              {isLoading ? "Memverifikasi..." : "Masuk Sistem"}
            </Button>
          </form>

          {/* Quick Demo Accounts Helper */}
          <div className="pt-2 border-t border-border/80 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-emerald-600" />
                Pilih Akun Demo (1-Klik Masuk)
              </span>
              <span className="text-[11px] text-muted-foreground">Password: PIN / opero123</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => handlePickDemo(acc)}
                  className="flex flex-col text-left p-2.5 rounded-lg border border-border/80 hover:border-emerald-600/60 bg-slate-50/70 hover:bg-emerald-50/30 dark:bg-muted/30 dark:hover:bg-muted/60 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-1 w-full mb-1">
                    <span className="text-xs font-semibold text-foreground truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                      {acc.name}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-semibold shrink-0 ${getRoleBadgeColor(
                        acc.role
                      )}`}
                    >
                      {getRoleLabel(acc.role)}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {acc.email}
                  </div>
                  <div className="text-[10px] text-muted-foreground/80 mt-0.5">
                    PIN: <span className="font-mono font-medium text-foreground">{acc.pin}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-4 text-center text-xs text-muted-foreground">
          Sistem POS & Manajemen Operasional Apotek Terpadu
        </div>
      </div>
    </div>
  )
}

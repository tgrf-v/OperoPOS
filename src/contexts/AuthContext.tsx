import * as React from "react"
import { authService, type AuthUser } from "@/services"
import type { PageId } from "@/components/layout/AppSidebar"

interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (identifier: string, passwordOrPin: string) => Promise<{ success: boolean; error?: string }>
  loginAsDemoUser: (demoUser: AuthUser) => void
  logout: () => void
  switchCashier: (pin: string) => Promise<{ success: boolean; error?: string }>
  canAccessPage: (pageId: PageId) => boolean
  hasRole: (...roles: Array<"admin" | "pharmacist" | "cashier" | "warehouse">) => boolean
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

const roleAllowedPages: Record<AuthUser["role"], PageId[]> = {
  admin: [
    "dashboard",
    "pos",
    "products",
    "contacts",
    "purchasing",
    "inventory",
    "invoicing",
    "employees",
    "settings",
    "design-system",
  ],
  pharmacist: [
    "dashboard",
    "pos",
    "products",
    "contacts",
    "purchasing",
    "inventory",
    "invoicing",
  ],
  cashier: [
    "pos",
    "products",
  ],
  warehouse: [
    "inventory",
    "purchasing",
    "products",
    "contacts",
  ],
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(() => authService.getCurrentUser())
  const [isLoading, setIsLoading] = React.useState(false)

  const login = React.useCallback(
    async (identifier: string, passwordOrPin: string) => {
      setIsLoading(true)
      try {
        const res = await authService.login(identifier, passwordOrPin)
        if (res.user) {
          setUser(res.user)
          return { success: true }
        }
        return { success: false, error: res.error || "Gagal masuk ke sistem." }
      } catch (err) {
        return { success: false, error: "Terjadi kesalahan koneksi sistem." }
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  const loginAsDemoUser = React.useCallback((demoUser: AuthUser) => {
    authService.setCurrentUser(demoUser)
    setUser(demoUser)
  }, [])

  const logout = React.useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  const switchCashier = React.useCallback(async (pin: string) => {
    const res = await authService.switchCashierByPin(pin)
    if (res.user) {
      setUser(res.user)
      return { success: true }
    }
    return { success: false, error: res.error || "PIN tidak valid." }
  }, [])

  const canAccessPage = React.useCallback(
    (pageId: PageId): boolean => {
      if (!user) return false
      const allowed = roleAllowedPages[user.role] || []
      return allowed.includes(pageId)
    },
    [user]
  )

  const hasRole = React.useCallback(
    (...roles: Array<"admin" | "pharmacist" | "cashier" | "warehouse">): boolean => {
      if (!user) return false
      return roles.includes(user.role)
    },
    [user]
  )

  const value = React.useMemo<AuthContextType>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      loginAsDemoUser,
      logout,
      switchCashier,
      canAccessPage,
      hasRole,
    }),
    [user, isLoading, login, loginAsDemoUser, logout, switchCashier, canAccessPage, hasRole]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextType {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

import * as React from "react"
import { authService, rolesService, type AuthUser } from "@/services"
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
  hasRole: (...roles: string[]) => boolean
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(() => authService.getCurrentUser())
  const [isLoading, setIsLoading] = React.useState(false)
  const [rolesVersion, setRolesVersion] = React.useState(0)

  // Pantau pembaruan hak akses peran secara real-time
  React.useEffect(() => {
    return rolesService.subscribe(() => {
      setRolesVersion((v) => v + 1)
    })
  }, [])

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
      const allowed = rolesService.getRoleAllowedPages(user.role)
      return allowed.includes(pageId)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, rolesVersion]
  )

  const hasRole = React.useCallback(
    (...roles: string[]): boolean => {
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

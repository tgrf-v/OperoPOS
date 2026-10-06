import * as React from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Bell, Settings, LogOut, User as UserIcon } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { rolesService } from "@/services"
import type { PageId } from "./AppSidebar"

interface AppHeaderProps {
  activePage: PageId
  onSelectPage?: (page: PageId) => void
}

const pageTitles: Record<PageId, { title: string }> = {
  dashboard: { title: "Dashboard" },
  pos: { title: "POS" },
  products: { title: "Produk" },
  contacts: { title: "Kontak" },
  purchasing: { title: "Pembelian" },
  inventory: { title: "Persediaan" },
  invoicing: { title: "Penagihan" },
  employees: { title: "Karyawan" },
  settings: { title: "Pengaturan Sistem" },
  "design-system": { title: "Design System Showcase & AST" },
}

export function AppHeader({ activePage, onSelectPage }: AppHeaderProps) {
  const { user, logout, canAccessPage } = useAuth()
  const current = pageTitles[activePage] || { title: "OperoPOS" }

  const getRoleBadge = (role?: string) => {
    if (!role) return { label: "Staff", bg: "bg-slate-200 text-slate-800" }
    const customRole = rolesService.getRole(role)
    if (customRole) {
      if (customRole.id === "admin") {
        return { label: "Admin", bg: "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900" }
      }
      return { label: customRole.name, bg: "bg-emerald-600 text-white" }
    }
    switch (role) {
      case "admin":
        return { label: "Admin", bg: "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900" }
      case "pharmacist":
        return { label: "Apoteker", bg: "bg-emerald-600 text-white" }
      case "cashier":
        return { label: "Kasir", bg: "bg-sky-600 text-white" }
      case "warehouse":
        return { label: "Gudang", bg: "bg-amber-600 text-white" }
      default:
        return { label: "Staff", bg: "bg-slate-200 text-slate-800" }
    }
  }

  const roleBadge = getRoleBadge(user?.role)

  const userInitials = React.useMemo(() => {
    if (!user?.name) return "OP"
    const parts = user.name.replace(/^(apt\.|dr\.|drg\.)\s*/i, "").trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return parts[0].slice(0, 2).toUpperCase()
  }, [user?.name])

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/95 backdrop-blur px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors" />
        <div className="h-4 w-px bg-border hidden sm:block" />
        <div className="flex flex-col justify-center">
          <h1 className="text-sm font-semibold text-foreground tracking-tight leading-none">
            {current.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Role Badge */}
        {user && (
          <span
            className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold tracking-wide ${roleBadge.bg}`}
          >
            {roleBadge.label}
          </span>
        )}

        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          title="Notifikasi"
        >
          <Bell className="size-4" />
          <span className="sr-only">Notifikasi</span>
        </Button>

        {/* Tombol Pengaturan Cepat jika berhak */}
        {canAccessPage("settings") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectPage?.("settings")}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
            title="Pengaturan Sistem"
          >
            <Settings className="size-4" />
            <span className="sr-only">Pengaturan</span>
          </Button>
        )}

        {/* User Profile & Logout Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-full hover:bg-muted/60 transition-colors cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <div className="size-7 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center text-[10px] font-bold">
                  {userInitials}
                </div>
                <span className="text-xs font-semibold text-foreground hidden md:inline truncate max-w-[120px]">
                  {user?.name?.split(",")[0] || "Akun"}
                </span>
              </button>
            }
          />
          <DropdownMenuContent align="end" sideOffset={8} className="w-56 p-1.5 z-50">
            <div className="p-2 border-b border-border/80">
              <div className="text-xs font-semibold text-foreground truncate">
                {user?.name || "Karyawan"}
              </div>
              <div className="text-[11px] text-muted-foreground truncate">
                {user?.email || "operopos@apotek.id"}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${roleBadge.bg}`}>
                  {roleBadge.label}
                </span>
                <span className="text-[10px] text-muted-foreground truncate">
                  {user?.jobTitle}
                </span>
              </div>
            </div>

            {canAccessPage("employees") && (
              <DropdownMenuItem
                onClick={() => onSelectPage?.("employees")}
                className="text-xs cursor-pointer flex items-center gap-2 py-1.5"
              >
                <UserIcon className="size-3.5 text-muted-foreground" />
                Data Karyawan
              </DropdownMenuItem>
            )}

            {canAccessPage("settings") && (
              <DropdownMenuItem
                onClick={() => onSelectPage?.("settings")}
                className="text-xs cursor-pointer flex items-center gap-2 py-1.5"
              >
                <Settings className="size-3.5 text-muted-foreground" />
                Pengaturan Sistem
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={logout}
              className="text-xs text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/30 cursor-pointer flex items-center gap-2 py-1.5"
            >
              <LogOut className="size-3.5 text-rose-600" />
              Keluar (Logout)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

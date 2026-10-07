import * as React from "react"
import {
  LayoutDashboard,
  ShoppingCart,
  Pill,
  Users,
  Truck,
  Boxes,
  Receipt,
  UserCheck,
  Settings,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { LogOut, ChevronsUpDown } from "lucide-react"
import { OperoIcon } from "@/components/common"
import { useAuth } from "@/contexts/AuthContext"
import { rolesService } from "@/services"
import { cn } from "@/lib/utils"

export type PageId =
  | "dashboard"
  | "pos"
  | "products"
  | "contacts"
  | "purchasing"
  | "inventory"
  | "invoicing"
  | "employees"
  | "settings"
  | "design-system"

interface NavItem {
  id: PageId
  title: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

interface AppSidebarProps {
  activePage: PageId
  onSelectPage: (page: PageId) => void
}

export function AppSidebar({ activePage, onSelectPage }: AppSidebarProps) {
  const { user, canAccessPage, logout } = useAuth()

  const allNavItems: NavItem[] = [
    {
      id: "dashboard" as PageId,
      title: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "pos" as PageId,
      title: "POS",
      icon: ShoppingCart,
    },
    {
      id: "products" as PageId,
      title: "Produk",
      icon: Pill,
    },
    {
      id: "contacts" as PageId,
      title: "Kontak",
      icon: Users,
    },
    {
      id: "purchasing" as PageId,
      title: "Pembelian",
      icon: Truck,
    },
    {
      id: "inventory" as PageId,
      title: "Persediaan",
      icon: Boxes,
    },
    {
      id: "invoicing" as PageId,
      title: "Penagihan",
      icon: Receipt,
    },
    {
      id: "employees" as PageId,
      title: "Karyawan",
      icon: UserCheck,
    },
    {
      id: "settings" as PageId,
      title: "Pengaturan",
      icon: Settings,
    },
  ]

  // Filter menu sesuai peranan (RBAC)
  const navItems = React.useMemo(() => {
    return allNavItems.filter((item) => canAccessPage(item.id))
  }, [allNavItems, canAccessPage])

  // Hitung inisial nama user
  const userInitials = React.useMemo(() => {
    if (!user?.name) return "OP"
    const parts = user.name.replace(/^(apt\.|dr\.|drg\.)\s*/i, "").trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return parts[0].slice(0, 2).toUpperCase()
  }, [user?.name])

  const roleBadge = React.useMemo(() => {
    const role = user?.role
    if (!role) return { label: "Staff", bg: "bg-slate-800 text-slate-300 border-slate-700" }
    const customRole = rolesService.getRole(role)
    if (customRole) {
      if (customRole.id === "admin") {
        return { label: "Admin", bg: "bg-slate-800 text-slate-200 border-slate-700" }
      }
      return { label: customRole.name, bg: "bg-emerald-950/70 text-emerald-300 border-emerald-800/80" }
    }
    switch (role) {
      case "admin":
        return { label: "Admin", bg: "bg-slate-800 text-slate-200 border-slate-700" }
      case "pharmacist":
        return { label: "Apoteker", bg: "bg-emerald-950/70 text-emerald-300 border-emerald-800/80" }
      case "cashier":
        return { label: "Kasir", bg: "bg-sky-950/70 text-sky-300 border-sky-800/80" }
      case "warehouse":
        return { label: "Gudang", bg: "bg-amber-950/70 text-amber-300 border-amber-800/80" }
      default:
        return { label: "Staff", bg: "bg-slate-800 text-slate-300 border-slate-700" }
    }
  }, [user?.role])

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <SidebarHeader className="border-b border-sidebar-border/80 h-14 p-2 justify-center bg-sidebar">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              onClick={() => onSelectPage("dashboard")}
              tooltip="OperoPOS"
              className="hover:bg-sidebar-accent/50 transition-colors"
            >
              <div className="size-8 shrink-0 flex items-center justify-center">
                <OperoIcon size={32} topColor="#cbd5e1" />
              </div>
              <div className="flex items-center min-w-0">
                <div className="font-bold text-lg tracking-tight leading-none flex items-center">
                  <span className="text-white">Opero</span>
                  <span className="text-emerald-400">POS</span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="p-0 overflow-hidden bg-sidebar">
        <SidebarGroup className="p-2">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = activePage === item.id
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => onSelectPage(item.id)}
                      tooltip={item.title}
                      className={cn(
                        "h-9 px-2.5 font-medium transition-colors text-xs rounded-md",
                        isActive
                          ? "bg-sidebar-accent text-white font-semibold shadow-xs"
                          : "text-slate-400 hover:bg-sidebar-accent/60 hover:text-slate-100"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", isActive ? "text-emerald-400" : "text-slate-400 group-hover/menu-button:text-slate-200")} />
                      <span className="truncate">{item.title}</span>
                      {item.badge && (
                        <span className="ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded border border-slate-700/80 bg-slate-800 text-slate-300 shrink-0 group-data-[collapsible=icon]:hidden">
                          {item.badge}
                        </span>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/80 h-14 p-2 justify-center bg-sidebar">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    tooltip={`${user?.name || "Karyawan"} (${roleBadge.label})`}
                    className="hover:bg-sidebar-accent/60 transition-colors cursor-pointer data-[state=open]:bg-sidebar-accent"
                  >
                    <div className="size-8 shrink-0 flex items-center justify-center">
                      <div className="size-7 rounded-full bg-sidebar-accent border border-slate-700 flex items-center justify-center text-[10px] font-semibold text-emerald-400">
                        {userInitials}
                      </div>
                    </div>
                    <div className="grid flex-1 text-left leading-tight min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-xs font-semibold text-slate-200 truncate">
                          {user?.name || "Karyawan Opero"}
                        </span>
                        <span className={cn("text-[9px] px-1 py-0.5 rounded border font-semibold shrink-0 leading-none", roleBadge.bg)}>
                          {roleBadge.label}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 truncate">
                        {user?.email || user?.jobTitle || "Staff Apotek"}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-3.5 text-slate-400 group-data-[collapsible=icon]:hidden shrink-0" />
                  </SidebarMenuButton>
                }
              />
              <DropdownMenuContent
                side="top"
                align="start"
                sideOffset={8}
                className="w-56 p-1.5 z-50 bg-sidebar text-slate-100 shadow-xl border border-sidebar-border ring-1 ring-sidebar-border"
              >
                <div className="p-2 border-b border-sidebar-border">
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    {user?.name || "Karyawan"}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {user?.email || "admin@gmail.com"}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className={cn("text-[9px] px-1 py-0.5 rounded border font-semibold shrink-0 leading-none", roleBadge.bg)}>
                      {roleBadge.label}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">
                      {user?.jobTitle || "Staff"}
                    </span>
                  </div>
                </div>

                <DropdownMenuItem
                  variant="destructive"
                  onClick={logout}
                  className="text-xs text-rose-400 hover:text-rose-300 focus:text-rose-300 focus:bg-sidebar-accent data-[variant=destructive]:text-rose-400 data-[variant=destructive]:focus:text-rose-300 data-[variant=destructive]:focus:bg-sidebar-accent cursor-pointer flex items-center gap-2 py-1.5 mt-1 rounded-md [&_svg]:text-rose-400 group-hover:[&_svg]:text-rose-300 group-focus:[&_svg]:text-rose-300"
                >
                  <LogOut className="size-3.5 text-rose-400" />
                  Keluar (Logout)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}


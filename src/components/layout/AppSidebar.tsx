import {
  LayoutDashboard,
  ShoppingCart,
  Pill,
  Users,
  Truck,
  Boxes,
  Receipt,
  UserCheck,
  Layers,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { OperoIcon } from "@/components/common"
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
  | "design-system"

interface AppSidebarProps {
  activePage: PageId
  onSelectPage: (page: PageId) => void
}

export function AppSidebar({ activePage, onSelectPage }: AppSidebarProps) {
  const mainNav = [
    {
      id: "dashboard" as PageId,
      title: "Dashboard",
      icon: LayoutDashboard,
      badge: "Ringkasan",
    },
    {
      id: "pos" as PageId,
      title: "Point of Sale (Kasir)",
      icon: ShoppingCart,
      badge: "Layar Kasir",
      highlight: true,
    },
  ]

  const operationsNav = [
    {
      id: "products" as PageId,
      title: "Katalog Obat & Produk",
      icon: Pill,
    },
    {
      id: "contacts" as PageId,
      title: "Kontak & Rekanan",
      icon: Users,
    },
    {
      id: "purchasing" as PageId,
      title: "Pengadaan (Purchasing)",
      icon: Truck,
    },
    {
      id: "inventory" as PageId,
      title: "Stok Persediaan",
      icon: Boxes,
    },
    {
      id: "invoicing" as PageId,
      title: "Faktur & Penagihan",
      icon: Receipt,
    },
  ]

  const managementNav = [
    {
      id: "employees" as PageId,
      title: "Karyawan & HR",
      icon: UserCheck,
    },
    {
      id: "design-system" as PageId,
      title: "Design System & AST",
      icon: Layers,
      badge: "Docs",
    },
  ]

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-card">
      <SidebarHeader className="border-b border-border/60 px-2.5 h-14 flex flex-row items-center justify-start overflow-hidden">
        <div className="flex items-center gap-2.5 overflow-hidden w-full">
          <div className="shrink-0 flex items-center justify-center size-8" title="OperoPOS">
            <OperoIcon size={28} />
          </div>
          <div className="flex flex-col min-w-0 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0 overflow-hidden whitespace-nowrap">
            <div className="font-bold text-lg tracking-tight leading-none flex items-center">
              <span className="text-slate-700 dark:text-slate-200">Opero</span>
              <span className="text-emerald-600 dark:text-emerald-400">POS</span>
            </div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3 gap-4">
        {/* Menu Utama */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-semibold text-muted-foreground tracking-wider uppercase px-2 mb-1">
            Menu Utama
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map((item) => {
                const Icon = item.icon
                const isActive = activePage === item.id
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => onSelectPage(item.id)}
                      tooltip={item.title}
                      className={cn(
                        "h-9 px-2.5 font-medium transition-colors text-xs",
                        isActive
                          ? "bg-sidebar-accent text-foreground font-semibold hover:bg-sidebar-accent hover:text-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", isActive ? "text-foreground" : "text-muted-foreground group-hover/menu-button:text-foreground")} />
                      <span className="truncate">{item.title}</span>
                      {item.highlight && !isActive && (
                        <span className="ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground font-medium shrink-0 group-data-[collapsible=icon]:hidden">
                          POS
                        </span>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Operasional Bisnis */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-semibold text-muted-foreground tracking-wider uppercase px-2 mb-1">
            Operasional
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {operationsNav.map((item) => {
                const Icon = item.icon
                const isActive = activePage === item.id
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => onSelectPage(item.id)}
                      tooltip={item.title}
                      className={cn(
                        "h-9 px-2.5 font-medium transition-colors text-xs",
                        isActive
                          ? "bg-sidebar-accent text-foreground font-semibold hover:bg-sidebar-accent hover:text-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", isActive ? "text-foreground" : "text-muted-foreground group-hover/menu-button:text-foreground")} />
                      <span className="truncate">{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Manajemen & Dokumentasi */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-semibold text-muted-foreground tracking-wider uppercase px-2 mb-1">
            Sistem & HR
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {managementNav.map((item) => {
                const Icon = item.icon
                const isActive = activePage === item.id
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => onSelectPage(item.id)}
                      tooltip={item.title}
                      className={cn(
                        "h-9 px-2.5 font-medium transition-colors text-xs",
                        isActive
                          ? "bg-sidebar-accent text-foreground font-semibold hover:bg-sidebar-accent hover:text-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", isActive ? "text-foreground" : "text-muted-foreground group-hover/menu-button:text-foreground")} />
                      <span className="truncate">{item.title}</span>
                      {item.badge && (
                        <span className="ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground shrink-0 group-data-[collapsible=icon]:hidden">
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

      <SidebarFooter className="border-t border-border/60 p-2 overflow-hidden">
        <div className="flex items-center gap-2.5 px-1 py-1 overflow-hidden" title="apt. Nurul Aini (Apoteker Pengelola)">
          <div className="size-7 shrink-0 rounded-full bg-muted border border-border flex items-center justify-center text-[10px] font-semibold text-foreground">
            NA
          </div>
          <div className="flex flex-col min-w-0 transition-all duration-300 ease-in-out group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0 overflow-hidden whitespace-nowrap">
            <span className="text-xs font-semibold text-foreground truncate">apt. Nurul Aini</span>
            <span className="text-[10px] text-muted-foreground truncate">Apoteker Pengelola</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

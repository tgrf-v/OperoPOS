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
  useSidebar,
} from "@/components/ui/sidebar"
import { OperoLogo, OperoIcon } from "@/components/common"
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
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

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
      <SidebarHeader className="border-b border-border/60 px-3 py-0 h-14 flex flex-row items-center justify-start">
        {isCollapsed ? (
          <div className="mx-auto" title="OperoPOS">
            <OperoIcon size={28} />
          </div>
        ) : (
          <div className="flex items-center">
            <OperoLogo size="md" variant="full" />
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="px-2 py-3 gap-4">
        {/* Menu Utama */}
        <SidebarGroup>
          {!isCollapsed && (
            <SidebarGroupLabel className="text-[11px] font-semibold text-muted-foreground tracking-wider uppercase px-2 mb-1">
              Menu Utama
            </SidebarGroupLabel>
          )}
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
                      {!isCollapsed && (
                        <div className="flex items-center justify-between w-full">
                          <span>{item.title}</span>
                          {item.highlight && !isActive && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground font-medium">
                              POS
                            </span>
                          )}
                        </div>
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
          {!isCollapsed && (
            <SidebarGroupLabel className="text-[11px] font-semibold text-muted-foreground tracking-wider uppercase px-2 mb-1">
              Operasional
            </SidebarGroupLabel>
          )}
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
                      {!isCollapsed && <span>{item.title}</span>}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Manajemen & Dokumentasi */}
        <SidebarGroup>
          {!isCollapsed && (
            <SidebarGroupLabel className="text-[11px] font-semibold text-muted-foreground tracking-wider uppercase px-2 mb-1">
              Sistem & HR
            </SidebarGroupLabel>
          )}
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
                      {!isCollapsed && (
                        <div className="flex items-center justify-between w-full">
                          <span>{item.title}</span>
                          {item.badge && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-border text-muted-foreground">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/60 p-2.5">
        {isCollapsed ? (
          <div className="flex items-center justify-center py-1" title="apt. Nurul Aini (Apoteker Pengelola)">
            <div className="size-7 rounded-full bg-muted border border-border flex items-center justify-center text-[10px] font-semibold text-foreground">
              NA
            </div>
          </div>
        ) : (
          <div className="flex items-center px-2 py-1">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-foreground">apt. Nurul Aini</span>
              <span className="text-[10px] text-muted-foreground">Apoteker Pengelola</span>
            </div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}

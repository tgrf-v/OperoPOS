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
  SidebarTrigger,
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
      <SidebarHeader className="border-b border-border/60 p-3 h-14 flex items-center justify-between">
        {isCollapsed ? (
          <div className="mx-auto" title="OperoPOS">
            <OperoIcon size={28} />
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <OperoLogo size="md" variant="full" />
            <SidebarTrigger className="h-7 w-7 text-muted-foreground hover:text-foreground" />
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
                          ? "bg-foreground text-background font-semibold hover:bg-foreground/90 hover:text-background"
                          : "text-foreground/80 hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", isActive ? "text-background" : "text-foreground")} />
                      {!isCollapsed && (
                        <div className="flex items-center justify-between w-full">
                          <span>{item.title}</span>
                          {item.highlight && !isActive && (
                            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-emerald-600/10 text-emerald-600 border border-emerald-600/20 font-semibold">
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
                          ? "bg-foreground text-background font-semibold hover:bg-foreground/90 hover:text-background"
                          : "text-foreground/80 hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", isActive ? "text-background" : "text-muted-foreground")} />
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
                          ? "bg-foreground text-background font-semibold hover:bg-foreground/90 hover:text-background"
                          : "text-foreground/80 hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", isActive ? "text-background" : "text-muted-foreground")} />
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
          <div className="flex flex-col items-center gap-2 py-1">
            <SidebarTrigger className="h-8 w-8 mx-auto text-muted-foreground hover:text-foreground" />
            <div className="size-2 rounded-full bg-emerald-500" title="Online & Sinkron" />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2 py-1.5 rounded-md bg-muted/40 border border-border/50 text-xs">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="font-medium text-foreground text-[11px]">Sistem Online</span>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">v1.0.0</span>
            </div>

            <div className="flex items-center justify-between px-2 py-1">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-foreground">apt. Nurul Aini</span>
                <span className="text-[10px] text-muted-foreground">Apoteker Pengelola</span>
              </div>
              <SidebarTrigger className="h-7 w-7 text-muted-foreground hover:text-foreground" />
            </div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}

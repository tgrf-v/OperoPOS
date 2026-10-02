import * as React from "react"
import {
  LayoutDashboard,
  Store,
  TrendingUp,
  PackageCheck,
  ChevronDown,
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
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar"
import { OperoIcon } from "@/components/common"
import { cn } from "@/lib/utils"

export type PageId =
  | "dashboard"
  | "dashboard-overview"
  | "dashboard-pos"
  | "dashboard-finance"
  | "dashboard-inventory"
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
  const [isDashboardExpanded, setIsDashboardExpanded] = React.useState(true)

  const dashboardSubItems = [
    {
      id: "dashboard-overview" as PageId,
      title: "Ringkasan Utama",
      icon: LayoutDashboard,
    },
    {
      id: "dashboard-pos" as PageId,
      title: "Laporan POS",
      icon: Store,
    },
    {
      id: "dashboard-finance" as PageId,
      title: "Analitik Penjualan & Tagihan",
      icon: TrendingUp,
    },
    {
      id: "dashboard-inventory" as PageId,
      title: "Analisis Pengadaan & Stok",
      icon: PackageCheck,
    },
  ]

  const navItems = [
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
      id: "contacts" as PageId,
      title: "Kontak",
      icon: Users,
    },
    {
      id: "employees" as PageId,
      title: "Karyawan",
      icon: UserCheck,
    },
    {
      id: "design-system" as PageId,
      title: "Design System & AST",
      icon: Layers,
      badge: "Docs",
    },
  ]

  const isDashboardActive = activePage.startsWith("dashboard")

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-card">
      <SidebarHeader className="border-b border-border/60 h-14 p-2 justify-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              onClick={() => onSelectPage("dashboard-overview")}
              tooltip="OperoPOS"
              className="hover:bg-muted/40 transition-colors"
            >
              <div className="size-8 shrink-0 flex items-center justify-center">
                <OperoIcon size={32} />
              </div>
              <div className="flex items-center min-w-0">
                <div className="font-bold text-lg tracking-tight leading-none flex items-center">
                  <span className="text-slate-800 dark:text-slate-100">Opero</span>
                  <span className="text-emerald-600 dark:text-emerald-400">POS</span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="p-0 overflow-y-auto no-scrollbar">
        <SidebarGroup className="p-2">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {/* Expandable Dashboard Item */}
              <SidebarMenuItem key="dashboard">
                <SidebarMenuButton
                  isActive={isDashboardActive}
                  onClick={() => {
                    if (!isDashboardActive) {
                      onSelectPage("dashboard-overview")
                      setIsDashboardExpanded(true)
                    } else {
                      setIsDashboardExpanded(!isDashboardExpanded)
                    }
                  }}
                  tooltip="Dashboard"
                  className={cn(
                    "h-9 px-2.5 font-medium transition-colors text-xs justify-between group/dash",
                    isDashboardActive
                      ? "bg-sidebar-accent text-foreground font-semibold hover:bg-sidebar-accent hover:text-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <LayoutDashboard
                      className={cn(
                        "size-4 shrink-0",
                        isDashboardActive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground group-hover/dash:text-foreground"
                      )}
                    />
                    <span className="truncate">Dashboard</span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[collapsible=icon]:hidden",
                      isDashboardExpanded ? "rotate-0" : "-rotate-90"
                    )}
                  />
                </SidebarMenuButton>

                {isDashboardExpanded && (
                  <SidebarMenuSub className="my-1 ml-4 pl-2 border-l border-border/70 space-y-0.5">
                    {dashboardSubItems.map((sub) => {
                      const isSubActive =
                        activePage === sub.id ||
                        (activePage === "dashboard" && sub.id === "dashboard-overview")
                      const SubIcon = sub.icon
                      return (
                        <SidebarMenuSubItem key={sub.id}>
                          <SidebarMenuSubButton
                            isActive={isSubActive}
                            onClick={() => onSelectPage(sub.id)}
                            className={cn(
                              "h-7 text-xs font-normal transition-colors cursor-pointer rounded-md flex items-center justify-between px-2",
                              isSubActive
                                ? "bg-sidebar-accent font-medium text-emerald-600 dark:text-emerald-400"
                                : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
                            )}
                          >
                            <div className="flex items-center gap-1.5 truncate">
                              <SubIcon
                                className={cn(
                                  "size-3.5 shrink-0",
                                  isSubActive ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                                )}
                              />
                              <span className="truncate">{sub.title}</span>
                            </div>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      )
                    })}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>

              {/* Other Navigation Items */}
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
                        "h-9 px-2.5 font-medium transition-colors text-xs",
                        isActive
                          ? "bg-sidebar-accent text-foreground font-semibold hover:bg-sidebar-accent hover:text-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          isActive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground group-hover/menu-button:text-foreground"
                        )}
                      />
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

      <SidebarFooter className="border-t border-border/60 h-14 p-2 justify-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="apt. Nurul Aini (Apoteker Pengelola)"
              className="hover:bg-muted/40 transition-colors cursor-default"
            >
              <div className="size-8 shrink-0 flex items-center justify-center">
                <div className="size-7 rounded-full bg-muted border border-border flex items-center justify-center text-[10px] font-semibold text-foreground">
                  NA
                </div>
              </div>
              <div className="grid flex-1 text-left leading-tight">
                <span className="text-xs font-semibold text-foreground truncate">apt. Nurul Aini</span>
                <span className="text-[10px] text-muted-foreground truncate">Apoteker Pengelola</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

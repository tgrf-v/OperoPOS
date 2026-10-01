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
  const navItems = [
    {
      id: "dashboard" as PageId,
      title: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "pos" as PageId,
      title: "Point of Sale (Kasir)",
      icon: ShoppingCart,
    },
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
      <SidebarHeader className="border-b border-border/60 h-14 p-2 justify-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              onClick={() => onSelectPage("dashboard")}
              tooltip="OperoPOS"
              className="hover:bg-muted/40 transition-colors"
            >
              <div className="size-8 shrink-0 flex items-center justify-center">
                <OperoIcon size={28} />
              </div>
              <div className="grid flex-1 text-left leading-tight">
                <div className="font-bold text-base tracking-tight leading-none flex items-center">
                  <span className="text-slate-700 dark:text-slate-200">Opero</span>
                  <span className="text-emerald-600 dark:text-emerald-400">POS</span>
                </div>
                <span className="text-[10px] text-muted-foreground truncate mt-0.5">Sistem Manajemen Apotek</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="p-0 overflow-hidden">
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

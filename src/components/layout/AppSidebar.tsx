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
                          ? "bg-primary/10 text-primary font-semibold hover:bg-primary/15 hover:text-primary"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", isActive ? "text-primary" : "text-muted-foreground group-hover/menu-button:text-foreground")} />
                      <span className="truncate">{item.title}</span>
                      {item.badge && (
                        <span className={cn(
                          "ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded border shrink-0 group-data-[collapsible=icon]:hidden",
                          isActive
                            ? "border-primary/30 text-primary bg-primary/5 font-semibold"
                            : "border-border text-muted-foreground"
                        )}>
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

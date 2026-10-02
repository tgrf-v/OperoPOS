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

interface NavItem {
  id: PageId
  title: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

interface NavSection {
  group?: string
  items: NavItem[]
}

export function AppSidebar({ activePage, onSelectPage }: AppSidebarProps) {
  const navSections: NavSection[] = [
    {
      items: [
        {
          id: "dashboard",
          title: "Dashboard",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      group: "SALES",
      items: [
        {
          id: "pos",
          title: "POS",
          icon: ShoppingCart,
        },
        {
          id: "products",
          title: "Produk",
          icon: Pill,
        },
      ],
    },
    {
      group: "FINANCE",
      items: [
        {
          id: "invoicing",
          title: "Penagihan",
          icon: Receipt,
        },
      ],
    },
    {
      group: "LOGISTICS",
      items: [
        {
          id: "purchasing",
          title: "Pembelian",
          icon: Truck,
        },
        {
          id: "inventory",
          title: "Persediaan",
          icon: Boxes,
        },
        {
          id: "contacts",
          title: "Kontak",
          icon: Users,
        },
      ],
    },
    {
      group: "HUMAN RESOURCES",
      items: [
        {
          id: "employees",
          title: "Karyawan",
          icon: UserCheck,
        },
      ],
    },
    {
      group: "SISTEM",
      items: [
        {
          id: "design-system",
          title: "Design System & AST",
          icon: Layers,
          badge: "Docs",
        },
      ],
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

      <SidebarContent className="px-2 py-2 overflow-y-auto no-scrollbar gap-2">
        {navSections.map((section, idx) => (
          <SidebarGroup key={section.group || `section-${idx}`} className="p-0">
            {section.group && (
              <SidebarGroupLabel className="text-[10px] font-bold tracking-wider text-muted-foreground/70 uppercase px-2.5 h-6 select-none">
                {section.group}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon
                  const isActive = activePage === item.id
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={isActive}
                        onClick={() => onSelectPage(item.id)}
                        tooltip={item.title}
                        className={cn(
                          "h-8 px-2.5 font-medium transition-colors text-xs rounded-md",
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
        ))}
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

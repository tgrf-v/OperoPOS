import { SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Bell, Settings } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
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
  const { canAccessPage } = useAuth()
  const current = pageTitles[activePage] || { title: "OperoPOS" }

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

      <div className="flex items-center gap-1.5">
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
      </div>
    </header>
  )
}


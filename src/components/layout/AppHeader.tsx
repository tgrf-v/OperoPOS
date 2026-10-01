import { SidebarTrigger } from "@/components/ui/sidebar"
import { SearchInput } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Database, Bell, Settings, ShoppingCart } from "lucide-react"
import type { PageId } from "./AppSidebar"

interface AppHeaderProps {
  activePage: PageId
  onOpenPos: () => void
}

const pageTitles: Record<PageId, { title: string; category: string }> = {
  dashboard: { title: "Dashboard & Analitik", category: "Utama" },
  pos: { title: "Point of Sale (Kasir)", category: "Utama" },
  products: { title: "Katalog Obat & Produk", category: "Operasional" },
  contacts: { title: "Kontak & Rekanan", category: "Operasional" },
  purchasing: { title: "Pengadaan (Purchasing)", category: "Operasional" },
  inventory: { title: "Stok Persediaan", category: "Operasional" },
  invoicing: { title: "Faktur & Penagihan", category: "Operasional" },
  employees: { title: "Karyawan & HR", category: "Sistem & HR" },
  "design-system": { title: "Design System Showcase & AST", category: "Dokumentasi" },
}

export function AppHeader({ activePage, onOpenPos }: AppHeaderProps) {
  const current = pageTitles[activePage] || { title: "OperoPOS", category: "App" }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/95 backdrop-blur px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="h-8 w-8 text-muted-foreground hover:text-foreground md:hidden" />
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>OperoPOS</span>
            <span>/</span>
            <span>{current.category}</span>
          </div>
          <h1 className="text-sm font-semibold text-foreground tracking-tight leading-none mt-0.5">
            {current.title}
          </h1>
        </div>
      </div>

      <div className="hidden md:flex items-center max-w-xs lg:max-w-sm w-full mx-4">
        <SearchInput
          placeholder="Cari obat, transaksi, atau rekanan..."
          className="h-8 text-xs bg-muted/40"
        />
      </div>

      <div className="flex items-center gap-2">
        {activePage !== "pos" && (
          <Button
            size="sm"
            onClick={onOpenPos}
            className="h-8 px-3 text-xs bg-foreground text-background font-medium hover:bg-foreground/90 hidden sm:inline-flex"
          >
            <ShoppingCart className="size-3.5 mr-1.5" />
            Layar Kasir
          </Button>
        )}

        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-muted/40 text-[11px] font-mono text-muted-foreground">
          <Database className="size-3 text-foreground" />
          <span>Supabase Ready</span>
        </div>

        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
          <Bell className="size-4" />
          <span className="sr-only">Notifikasi</span>
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
          <Settings className="size-4" />
          <span className="sr-only">Pengaturan</span>
        </Button>
      </div>
    </header>
  )
}

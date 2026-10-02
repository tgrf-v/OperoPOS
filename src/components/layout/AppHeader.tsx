import { SidebarTrigger } from "@/components/ui/sidebar"
import { SearchInput } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Bell, Settings } from "lucide-react"
import type { PageId } from "./AppSidebar"

interface AppHeaderProps {
  activePage: PageId
}

const pageTitles: Record<PageId, { title: string }> = {
  dashboard: { title: "Dashboard / Ringkasan Utama" },
  "dashboard-overview": { title: "Dashboard / Ringkasan Utama" },
  "dashboard-pos": { title: "Dashboard / Laporan POS Kasir" },
  "dashboard-finance": { title: "Dashboard / Analitik Penjualan & Tagihan" },
  "dashboard-inventory": { title: "Dashboard / Analisis Pengadaan & Stok" },
  pos: { title: "POS" },
  products: { title: "Produk" },
  contacts: { title: "Kontak" },
  purchasing: { title: "Pembelian" },
  inventory: { title: "Persediaan" },
  invoicing: { title: "Penagihan" },
  employees: { title: "Karyawan" },
  "design-system": { title: "Design System Showcase & AST" },
}

export function AppHeader({ activePage }: AppHeaderProps) {
  const current = pageTitles[activePage] || { title: "OperoPOS" }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/95 backdrop-blur px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors" />
        <div className="h-4 w-px bg-border hidden sm:block" />
        <div className="flex flex-col justify-center">
          <h1 className="text-sm font-semibold text-foreground tracking-tight leading-none">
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

import {
  Search,
  Barcode,
  Menu,
  Plus,
  ArrowLeft,
  LogOut,
  Store,
  User,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import type { PosOrder, PosRegister } from "./types"

interface PosTopBarProps {
  register: PosRegister
  orders: PosOrder[]
  activeOrderId: string
  searchQuery: string
  onSearchChange: (query: string) => void
  onSelectOrder: (orderId: string) => void
  onNewOrder: () => void
  onBackToDashboard: () => void
  onCloseSession: () => void
}

export function PosTopBar({
  register,
  orders,
  activeOrderId,
  searchQuery,
  onSearchChange,
  onSelectOrder,
  onNewOrder,
  onBackToDashboard,
  onCloseSession,
}: PosTopBarProps) {
  const cashierInitial = register.responsibleName
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)[0] || "A"

  return (
    <header className="h-12 border-b border-border bg-card px-3 flex items-center justify-between gap-3 shrink-0 select-none">
      {/* Left Navigation: Daftar, Orders Tabs, + Add Order */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
        {/* Tombol Daftar */}
        <button
          type="button"
          onClick={onBackToDashboard}
          className="h-8 px-3 rounded-md border border-border bg-muted/60 hover:bg-muted text-xs font-semibold text-foreground transition-colors flex items-center gap-1.5 shrink-0"
        >
          <span>Daftar</span>
        </button>

        {/* Tab Order Label */}
        <div className="text-xs font-semibold text-muted-foreground px-1 shrink-0">
          Order
        </div>

        {/* Tombol + Tambah Order Antrean Baru */}
        <button
          type="button"
          onClick={onNewOrder}
          className="size-8 rounded-md border border-border hover:bg-muted text-foreground flex items-center justify-center shrink-0 transition-colors"
          title="Tambah Antrean Order Baru"
          aria-label="Tambah Antrean Order Baru"
        >
          <Plus className="size-4" />
        </button>

        {/* Order Number Tabs (e.g. 2001, 2002) */}
        <div className="flex items-center gap-1.5">
          {orders.map((order) => {
            const isActive = order.id === activeOrderId
            return (
              <button
                type="button"
                key={order.id}
                onClick={() => onSelectOrder(order.id)}
                className={`h-8 px-3 rounded-md text-xs font-mono font-semibold transition-all shrink-0 flex items-center gap-1.5 border ${
                  isActive
                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-xs"
                    : "bg-muted/40 hover:bg-muted text-muted-foreground border-border"
                }`}
              >
                <span>{order.orderNumber}</span>
                {order.items.length > 0 && (
                  <span
                    className={`text-[10px] px-1 rounded ${
                      isActive
                        ? "bg-white/20 text-white dark:bg-black/20 dark:text-slate-900"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {order.items.reduce((s, i) => s + i.qty, 0)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Right Controls: Search bar, Barcode scanner icon, Cashier avatar, Hamburger Menu */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Search Bar matching Odoo */}
        <div className="relative w-44 sm:w-60 md:w-72">
          <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari produk..."
            className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-colors"
          />
        </div>

        {/* Barcode scanner icon button */}
        <button
          type="button"
          className="size-8 rounded-md border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
          title="Pemindai Barcode Aktif"
          aria-label="Pemindai Barcode"
        >
          <Barcode className="size-4" />
        </button>

        {/* Cashier avatar */}
        <div
          className="size-8 rounded-md bg-slate-700 text-white flex items-center justify-center text-xs font-bold shrink-0"
          title={`Kasir: ${register.responsibleName}`}
        >
          {cashierInitial}
        </div>

        {/* Garis 3 Hamburger Dropdown Menu (Menu Odoo POS) */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="size-8 rounded-md border border-border hover:bg-muted text-foreground flex items-center justify-center transition-colors"
                aria-label="Menu Opsi POS"
              />
            }
          >
            <Menu className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="text-xs">
              <div className="flex items-center gap-2">
                <Store className="size-3.5 text-emerald-600" />
                <span className="font-semibold truncate">{register.name}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                <User className="size-3" />
                <span className="truncate">{register.responsibleName}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onBackToDashboard} className="cursor-pointer">
              <ArrowLeft className="size-4 mr-2" />
              <span>Kembali ke Dashboard Kasir</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onCloseSession}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className="size-4 mr-2" />
              <span>Tutup Sesi POS</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

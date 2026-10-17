import * as React from "react"
import {
  Search,
  Menu,
  Plus,
  ArrowLeft,
  LogOut,
  Store,
  User,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PosOrder, PosRegister } from "./types"
import { useAuth } from "@/contexts/AuthContext"

interface PosTopBarProps {
  register: PosRegister
  orders: PosOrder[]
  activeOrderId: string
  activeViewMode: "daftar" | "orders"
  searchQuery: string
  onSearchChange: (query: string) => void
  onSelectViewMode: (mode: "daftar" | "orders") => void
  onSelectOrder: (orderId: string) => void
  onNewOrder: () => void
  onBackToDashboard: () => void
  onCloseSession: () => void
  onOpenCashOut?: () => void
  onOpenCashIn?: () => void
}

export function PosTopBar({
  register,
  orders,
  activeOrderId,
  activeViewMode,
  searchQuery,
  onSearchChange,
  onSelectViewMode,
  onSelectOrder,
  onNewOrder,
  onBackToDashboard,
  onCloseSession,
  onOpenCashOut,
  onOpenCashIn,
}: PosTopBarProps) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isMenuOpen])

  const { user } = useAuth()
  const effectiveCashier = user?.name || register.responsibleName

  const cashierInitial = React.useMemo(() => {
    const clean = effectiveCashier.replace(/^(apt\.|dr\.|drg\.)\s*/i, "").trim()
    const parts = clean.split(/\s+/)
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
    return clean.slice(0, 2).toUpperCase() || "A"
  }, [effectiveCashier])

  return (
    <header className="h-12 border-b border-border bg-card px-3 flex items-center justify-between gap-2.5 shrink-0 select-none relative z-50">
      {/* Left Navigation: Daftar (Katalog), Order (Daftar Pesanan), + Add Order, Order Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {/* Tombol Tab: Daftar (Tampilan Katalog & Transaksi) */}
        <button
          type="button"
          onClick={() => onSelectViewMode("daftar")}
          className={`h-9 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 shrink-0 border cursor-pointer ${
            activeViewMode === "daftar"
              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-xs"
              : "bg-card border-border hover:bg-muted text-foreground"
          }`}
        >
          <span>Daftar</span>
        </button>

        {/* Tombol Tab: Order (Tampilan Semua Pesanan Berlangsung ala Odoo) */}
        <button
          type="button"
          onClick={() => onSelectViewMode("orders")}
          className={`h-9 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 shrink-0 border cursor-pointer ${
            activeViewMode === "orders"
              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-xs"
              : "bg-card border-border hover:bg-muted text-foreground"
          }`}
        >
          <span>Order</span>
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded font-mono font-bold ${
              activeViewMode === "orders"
                ? "bg-white/20 text-white dark:bg-black/20 dark:text-slate-900"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {orders.length}
          </span>
        </button>

        {/* Tombol + Tambah Order Antrean Baru */}
        <button
          type="button"
          onClick={onNewOrder}
          className="size-9 rounded-lg border border-border hover:bg-muted text-foreground flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          title="Tambah Antrean Order Baru"
          aria-label="Tambah Antrean Order Baru"
        >
          <Plus className="size-4" />
        </button>

        {/* Order Number Tabs (e.g. 2001, 2002, 2003...) */}
        <div className="flex items-center gap-1.5">
          {orders.map((order) => {
            const isActive = order.id === activeOrderId && activeViewMode === "daftar"
            return (
              <button
                type="button"
                key={order.id}
                onClick={() => {
                  onSelectOrder(order.id)
                  onSelectViewMode("daftar")
                }}
                className={`h-9 px-3 rounded-lg text-xs sm:text-sm font-mono font-semibold transition-all shrink-0 flex items-center gap-1.5 border cursor-pointer ${
                  isActive
                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100 shadow-xs font-bold"
                    : "bg-card hover:bg-muted/10 text-muted-foreground border-border"
                }`}
              >
                <span>{order.orderNumber}</span>
                {order.items.length > 0 && (
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded font-bold ${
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

      {/* Right Controls: Search bar, Tarik/Setor Kas, Cashier avatar, Hamburger Menu */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Search Bar */}
        <div className="relative w-36 sm:w-52 md:w-64">
          <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari produk..."
            className="w-full h-9 pl-8.5 pr-3 text-xs sm:text-sm rounded-lg border border-input bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-colors"
          />
        </div>

        {/* Tombol Aksi Cepat: Tarik Kas & Setor Kas */}
        {onOpenCashOut && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenCashOut}
            className="h-9 px-2.5 text-xs font-semibold border-border hover:bg-muted text-foreground cursor-pointer shrink-0"
            title="Tarik Kas (Biaya Laci)"
          >
            Tarik Kas
          </Button>
        )}

        {onOpenCashIn && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenCashIn}
            className="h-9 px-2.5 text-xs font-semibold border-border hover:bg-muted text-foreground cursor-pointer shrink-0"
            title="Setor Kas (Tambah Modal)"
          >
            Setor Kas
          </Button>
        )}

        {/* Cashier avatar */}
        <div
          className="size-9 rounded-lg bg-slate-700 text-white flex items-center justify-center text-xs sm:text-sm font-bold shrink-0"
          title={`Kasir: ${effectiveCashier}`}
        >
          {cashierInitial}
        </div>

        {/* Garis 3 Hamburger Dropdown Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className={`size-9 rounded-lg border transition-colors flex items-center justify-center cursor-pointer ${
              isMenuOpen
                ? "bg-muted border-foreground/40 text-foreground"
                : "border-border hover:bg-muted text-foreground"
            }`}
            aria-label="Menu Opsi POS"
            title="Menu Opsi POS"
          >
            <Menu className="size-4.5" />
          </button>

          {/* Dropdown Popup Menu */}
          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-xl bg-popover p-2 text-popover-foreground shadow-lg border border-border z-[100] animate-in fade-in-0 zoom-in-95">
              <div className="px-3 py-2.5 border-b border-border/60 mb-1">
                <div className="flex items-center gap-2">
                  <Store className="size-4 text-emerald-600" />
                  <span className="font-semibold text-sm text-foreground truncate">
                    {register.name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                  <User className="size-3.5" />
                  <span className="truncate">{effectiveCashier}</span>
                </div>
              </div>

              {onOpenCashOut && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false)
                    onOpenCashOut()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-xs rounded-lg text-foreground hover:bg-muted cursor-pointer transition-colors text-left"
                >
                  <ArrowDownRight className="size-4 text-rose-600" />
                  <span className="font-medium">Tarik Kas (Biaya Laci)</span>
                </button>
              )}

              {onOpenCashIn && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false)
                    onOpenCashIn()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-xs rounded-lg text-foreground hover:bg-muted cursor-pointer transition-colors text-left"
                >
                  <ArrowUpRight className="size-4 text-emerald-600" />
                  <span className="font-medium">Setor Kas (Tambah Modal)</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false)
                  onBackToDashboard()
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-xs rounded-lg text-foreground hover:bg-muted cursor-pointer transition-colors text-left"
              >
                <ArrowLeft className="size-4 text-muted-foreground" />
                <span className="font-medium">Kembali ke Dashboard Kasir</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false)
                  onCloseSession()
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-xs rounded-lg text-destructive hover:bg-destructive/10 cursor-pointer transition-colors text-left"
              >
                <LogOut className="size-4 text-destructive" />
                <span className="font-medium">Tutup Sesi POS</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

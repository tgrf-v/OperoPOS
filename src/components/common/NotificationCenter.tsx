import * as React from "react"
import {
  Bell,
  Boxes,
  AlertTriangle,
  CalendarX2,
  Clock,
  FileText,
  Inbox,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  productsService,
  purchasesService,
  invoicingService,
} from "@/services"
import { supabase } from "@/lib/supabase"
import { memoryCache } from "@/services/cache"
import type { PageId } from "@/components/layout/AppSidebar"

export interface NotificationItem {
  id: string
  title: string
  message: string
  category: "inventory" | "purchasing" | "invoicing"
  severity: "critical" | "warning" | "info"
  targetPage: PageId
  date: string
}

interface NotificationCenterProps {
  onNavigate?: (page: PageId) => void
}

export function NotificationCenter({ onNavigate }: NotificationCenterProps) {
  const [open, setOpen] = React.useState(false)
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [activeTab, setActiveTab] = React.useState<"all" | "inventory" | "purchasing" | "invoicing">("all")
  const [isRealtimeActive, setIsRealtimeActive] = React.useState(false)
  const debounceTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const loadNotifications = React.useCallback(async () => {
    setLoading(true)
    try {
      const [products, pos, invoices] = await Promise.all([
        productsService.getProducts(),
        purchasesService.getPurchaseOrders(),
        invoicingService.getInvoices(),
      ])

      const list: NotificationItem[] = []
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      // 1. Notifikasi Persediaan (Stok Habis & Menipis)
      for (const p of products) {
        if (p.stock <= 0) {
          list.push({
            id: `stock-empty-${p.id}`,
            title: "Stok Obat Habis",
            message: `${p.name} habis (0 ${p.uom}). Perlu segera PO.`,
            category: "inventory",
            severity: "critical",
            targetPage: "inventory",
            date: "Hari Ini",
          })
        } else if (p.stock <= (p.minStock || 10)) {
          list.push({
            id: `stock-low-${p.id}`,
            title: "Stok Obat Menipis",
            message: `${p.name} tersisa ${p.stock} ${p.uom} (Batas min: ${p.minStock || 10}).`,
            category: "inventory",
            severity: "warning",
            targetPage: "inventory",
            date: "Hari Ini",
          })
        }

        // Pengecekan Kedaluwarsa
        if (p.expiryDate) {
          const exp = new Date(p.expiryDate)
          exp.setHours(0, 0, 0, 0)
          const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          if (diffDays <= 0) {
            list.push({
              id: `exp-overdue-${p.id}`,
              title: "Obat Kedaluwarsa",
              message: `${p.name} telah kedaluwarsa. Tarik dari rak display.`,
              category: "inventory",
              severity: "critical",
              targetPage: "products",
              date: "Penting",
            })
          } else if (diffDays <= 30) {
            list.push({
              id: `exp-near-${p.id}`,
              title: "Mendekati Kedaluwarsa",
              message: `${p.name} kedaluwarsa dalam ${diffDays} hari.`,
              category: "inventory",
              severity: "warning",
              targetPage: "products",
              date: `${diffDays} hari lagi`,
            })
          }
        }
      }

      // 2. Notifikasi Pesanan Pembelian (Pending / Terlambat)
      for (const po of pos) {
        if (po.status === "draft") {
          list.push({
            id: `po-draft-${po.id}`,
            title: "Draf PO Menunggu Konfirmasi",
            message: `${po.orderNumber} kepada ${po.vendorName} belum dikonfirmasi.`,
            category: "purchasing",
            severity: "info",
            targetPage: "purchasing",
            date: po.orderDate,
          })
        } else if (po.receiptStatus === "pending" || po.receiptStatus === "partial") {
          if (po.expectedArrival) {
            const expArr = new Date(po.expectedArrival)
            expArr.setHours(0, 0, 0, 0)
            if (expArr < today) {
              list.push({
                id: `po-late-${po.id}`,
                title: "Pengiriman PO Terlambat",
                message: `${po.orderNumber} (${po.vendorName}) melewati estimasi kedatangan.`,
                category: "purchasing",
                severity: "warning",
                targetPage: "purchasing",
                date: "Terlambat",
              })
            }
          }
        }
      }

      // 3. Notifikasi Faktur Tagihan (Jatuh Tempo)
      for (const inv of invoices) {
        if (inv.type === "vendor_bill" && inv.status !== "paid" && inv.dueDate) {
          const due = new Date(inv.dueDate)
          due.setHours(0, 0, 0, 0)
          const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          if (diffDays < 0) {
            list.push({
              id: `inv-overdue-${inv.id}`,
              title: "Tagihan PBF Jatuh Tempo",
              message: `${inv.invoiceNumber} (${inv.partnerName}) telah melewati jatuh tempo.`,
              category: "invoicing",
              severity: "critical",
              targetPage: "invoicing",
              date: "Lewat Tempo",
            })
          } else if (diffDays <= 7) {
            list.push({
              id: `inv-due-soon-${inv.id}`,
              title: "Tagihan Mendekati Jatuh Tempo",
              message: `${inv.invoiceNumber} jatuh tempo dalam ${diffDays} hari.`,
              category: "invoicing",
              severity: "warning",
              targetPage: "invoicing",
              date: `${diffDays} hari lagi`,
            })
          }
        }
      }

      setNotifications(list)
    } catch (err) {
      console.warn("Gagal memuat notifikasi operasional:", err)
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }, [])

  const triggerDebouncedReload = React.useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }
    debounceTimerRef.current = setTimeout(() => {
      loadNotifications()
    }, 300)
  }, [loadNotifications])

  React.useEffect(() => {
    loadNotifications()

    const channel = supabase
      .channel("opero-realtime-notifications")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "produk" },
        () => {
          memoryCache.invalidate("products")
          triggerDebouncedReload()
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pesanan_pembelian" },
        () => {
          memoryCache.invalidate("purchase_orders")
          triggerDebouncedReload()
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "faktur_tagihan" },
        () => {
          memoryCache.invalidate("invoices")
          triggerDebouncedReload()
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transaksi_kasir" },
        () => {
          memoryCache.invalidate("products")
          triggerDebouncedReload()
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "penyesuaian_stok" },
        () => {
          memoryCache.invalidate("products")
          triggerDebouncedReload()
        }
      )
      .subscribe((status) => {
        setIsRealtimeActive(status === "SUBSCRIBED")
      })

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      supabase.removeChannel(channel)
    }
  }, [loadNotifications, triggerDebouncedReload])

  const filteredNotifications = React.useMemo(() => {
    if (activeTab === "all") return notifications
    return notifications.filter((n) => n.category === activeTab)
  }, [notifications, activeTab])

  const unreadCount = notifications.length

  const handleItemClick = (page: PageId) => {
    setOpen(false)
    if (onNavigate) {
      onNavigate(page)
    }
  }

  const getCategoryIcon = (item: NotificationItem) => {
    if (item.id.startsWith("exp-")) {
      return <CalendarX2 className="size-4 text-destructive shrink-0 mt-0.5" />
    }
    if (item.severity === "critical") {
      return <AlertTriangle className="size-4 text-destructive shrink-0 mt-0.5" />
    }
    if (item.category === "inventory") {
      return <Boxes className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
    }
    if (item.category === "purchasing") {
      return <Clock className="size-4 text-emerald-600 shrink-0 mt-0.5" />
    }
    return <FileText className="size-4 text-foreground shrink-0 mt-0.5" />
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={(props) => (
          <Button
            {...props}
            variant="ghost"
            size="sm"
            className="relative h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
            title="Pusat Notifikasi"
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </span>
            )}
            <span className="sr-only">Notifikasi ({unreadCount})</span>
          </Button>
        )}
      />

      <PopoverContent
        align="end"
        sideOffset={6}
        className="w-80 sm:w-96 p-0 bg-white dark:bg-card border border-border shadow-xl rounded-xl overflow-hidden z-60"
      >
        {/* Header Popover */}
        <div className="flex items-center justify-between p-3.5 border-b border-border bg-slate-50 dark:bg-muted/20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-foreground">
              Notifikasi Operasional
            </span>
            {isRealtimeActive && (
              <span
                className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium"
                title="Tersambung Realtime ke Database"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live</span>
              </span>
            )}
            {unreadCount > 0 && (
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              memoryCache.invalidate("products")
              memoryCache.invalidate("purchase_orders")
              memoryCache.invalidate("invoices")
              loadNotifications()
            }}
            className="text-[11px] text-muted-foreground hover:text-foreground font-medium cursor-pointer transition-colors"
          >
            Segarkan
          </button>
        </div>

        {/* Tab Kategori Ringkas */}
        <div className="flex items-center border-b border-border text-[11px] font-medium px-2 bg-card">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`py-2 px-2.5 border-b-2 cursor-pointer transition-colors ${
              activeTab === "all"
                ? "border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Semua ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`py-2 px-2.5 border-b-2 cursor-pointer transition-colors ${
              activeTab === "inventory"
                ? "border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Stok & ED
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("purchasing")}
            className={`py-2 px-2.5 border-b-2 cursor-pointer transition-colors ${
              activeTab === "purchasing"
                ? "border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Pengadaan
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("invoicing")}
            className={`py-2 px-2.5 border-b-2 cursor-pointer transition-colors ${
              activeTab === "invoicing"
                ? "border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Tagihan
          </button>
        </div>

        {/* List Item Notifikasi */}
        <div className="max-h-80 overflow-y-auto divide-y divide-border/60">
          {loading ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              Memeriksa data notifikasi...
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <Inbox className="size-7 mx-auto mb-1 text-muted-foreground/60 stroke-[1.5]" />
              <p className="text-xs font-semibold text-foreground">Tidak Ada Peringatan</p>
              <p className="text-[11px] mt-0.5">Semua stok, PO, dan tagihan dalam kondisi aman.</p>
            </div>
          ) : (
            filteredNotifications.slice(0, 15).map((n) => (
              <button
                type="button"
                key={n.id}
                onClick={() => handleItemClick(n.targetPage)}
                className="w-full text-left p-3 hover:bg-muted/40 transition-colors flex items-start gap-2.5 cursor-pointer group select-none"
              >
                {getCategoryIcon(n)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h5 className="text-xs font-semibold text-foreground truncate">
                      {n.title}
                    </h5>
                    <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                      {n.date}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                    {n.message}
                  </p>
                </div>
                <ChevronRight className="size-3.5 text-muted-foreground/50 group-hover:text-foreground shrink-0 transition-colors mt-1" />
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

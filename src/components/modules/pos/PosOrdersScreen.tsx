import * as React from "react"
import {
  Search,
  Trash2,
  Info,
  ChevronLeft,
  ChevronRight,
  Package,
  ArrowRight,
} from "lucide-react"
import type { PosOrder } from "./types"
import { PosOrderDetailModal } from "./PosOrderDetailModal"

interface PosOrdersScreenProps {
  orders: PosOrder[]
  selectedOrderId: string
  onSelectOrder: (orderId: string) => void
  onLoadOrder: (orderId: string) => void
  onDeleteOrder: (orderId: string) => void
  sessionName?: string
  cashierName?: string
}

export function PosOrdersScreen({
  orders,
  selectedOrderId,
  onSelectOrder,
  onLoadOrder,
  onDeleteOrder,
  sessionName = "Shop Utama/00001",
  cashierName = "Administrator",
}: PosOrdersScreenProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active">("all")
  const [orderForDetailModal, setOrderForDetailModal] = React.useState<PosOrder | null>(null)

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.includes(searchQuery) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus =
      statusFilter === "all" || (statusFilter === "active" && order.items.length > 0)
    return matchesSearch && matchesStatus
  })

  // Selected order details
  const currentSelected =
    orders.find((o) => o.id === selectedOrderId) || filteredOrders[0] || orders[0]

  // Calculate totals for selected order
  const subtotal = currentSelected
    ? currentSelected.items.reduce((sum, item) => {
        const discounted = item.unitPrice * (1 - item.discountPercent / 100)
        return sum + discounted * item.qty
      }, 0)
    : 0

  const tax = Math.round(subtotal * 0.11)
  const total = subtotal + tax

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-card">
      {/* Sisi Kiri: Daftar Tabel Pesanan Sedang Proses (70%) */}
      <div className="flex-1 flex flex-col border-r border-border overflow-hidden bg-card">
        {/* Top Filter Bar ala Odoo */}
        <div className="p-2.5 border-b border-border bg-card flex flex-wrap items-center justify-between gap-2 shrink-0">
          {/* Search Pesanan Input */}
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari Pesanan..."
              className="w-full h-8 pl-8 pr-3 text-xs rounded-md border border-input bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring transition-colors"
            />
          </div>

          {/* Status Dropdown & Pagination Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === "all" ? "active" : "all"))
              }
              className="h-8 px-2.5 rounded-md border border-border bg-card hover:bg-muted text-xs font-medium text-foreground transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>{statusFilter === "all" ? "Semua" : "Aktif"}</span>
            </button>

            <span className="text-xs font-mono text-muted-foreground px-1">
              {filteredOrders.length > 0 ? `1-${filteredOrders.length}` : "0"} /{" "}
              {orders.length}
            </span>

            <div className="flex items-center gap-0.5 border border-border rounded-md bg-card">
              <button
                type="button"
                className="size-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
                disabled
                aria-label="Halaman sebelumnya"
                title="Halaman sebelumnya"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <button
                type="button"
                className="size-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
                disabled
                aria-label="Halaman berikutnya"
                title="Halaman berikutnya"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabel Baris Pesanan */}
        <div className="flex-1 overflow-y-auto bg-card">
          {filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground p-6">
              <Package className="size-10 stroke-[1.2] opacity-40 mb-2" />
              <p className="text-xs font-semibold text-foreground">
                Tidak Ada Pesanan Ditemukan
              </p>
              <p className="text-[11px] mt-0.5">
                Semua transaksi order yang sedang berlangsung akan ditampilkan di sini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredOrders.map((order) => {
                const isSelected = order.id === currentSelected?.id
                const orderSubtotal = order.items.reduce((s, i) => {
                  const disc = i.unitPrice * (1 - i.discountPercent / 100)
                  return s + disc * i.qty
                }, 0)
                const orderTotal = orderSubtotal + Math.round(orderSubtotal * 0.11)

                return (
                  <div
                    key={order.id}
                    onClick={() => onSelectOrder(order.id)}
                    className={`px-4 py-3.5 flex items-center justify-between gap-4 cursor-pointer transition-colors text-xs sm:text-sm select-none bg-card ${
                      isSelected
                        ? "bg-slate-100 dark:bg-muted/40 font-medium"
                        : "hover:bg-slate-50 dark:hover:bg-muted/20"
                    }`}
                  >
                    {/* Waktu & Referensi Order */}
                    <div className="w-36 shrink-0 leading-tight">
                      <div className="font-semibold text-foreground">Hari Ini</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                        {order.createdAt || "14:37"}
                      </div>
                    </div>

                    {/* Nomor Order */}
                    <div className="w-36 shrink-0 leading-tight">
                      <div className="font-mono font-bold text-foreground text-sm sm:text-base">
                        {order.orderNumber}
                      </div>
                      <div className="text-xs text-muted-foreground font-mono mt-0.5">
                        POS-{order.orderNumber}
                      </div>
                    </div>

                    {/* Total Tagihan */}
                    <div className="flex-1 font-mono font-bold text-foreground text-sm sm:text-base">
                      Rp {orderTotal.toLocaleString("id-ID")}
                    </div>

                    {/* Status & Jenis Tarif */}
                    <div className="w-32 shrink-0 flex flex-col items-start gap-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-muted text-foreground border border-border">
                        Berlangsung
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          order.pricingMode === "resep"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-muted-foreground"
                        }`}
                      >
                        {order.pricingMode === "resep" ? "Dengan Resep" : "Non-Resep"}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelectOrder(order.id)
                          setOrderForDetailModal(order)
                        }}
                        className="size-8 rounded-lg border border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
                        title="Lihat Detail Pesanan"
                        aria-label="Detail pesanan"
                      >
                        <Info className="size-4" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteOrder(order.id)
                        }}
                        className="size-8 rounded-lg border border-border/60 hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-colors cursor-pointer"
                        title="Hapus Order"
                        aria-label="Hapus pesanan"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sisi Kanan: Pratinjau Item Pesanan Terpilih & Tombol "Muat Pesanan" (30%) */}
      <div className="w-full lg:w-[380px] xl:w-[420px] flex flex-col border-t lg:border-t-0 bg-card shrink-0 select-none overflow-hidden">
        {/* Header Rincian */}
        <div className="p-3 border-b border-border bg-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-foreground">
              Rincian Pesanan #{currentSelected?.orderNumber}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Tarif:{" "}
              <span className={currentSelected?.pricingMode === "resep" ? "text-emerald-600 font-semibold" : "font-medium"}>
                {currentSelected?.pricingMode === "resep" ? "Dengan Resep (25%)" : "Non-Resep (Reguler)"}
              </span>
            </div>
          </div>
          <div className="text-[11px] text-muted-foreground font-medium">
            {currentSelected?.customerName}
          </div>
        </div>

        {/* Daftar Item Pesanan Terpilih */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1 bg-card">
          {!currentSelected || currentSelected.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
              <Package className="size-8 stroke-[1.2] opacity-40 mb-1.5" />
              <p className="text-xs font-medium">Belum ada item obat di pesanan ini</p>
            </div>
          ) : (
            currentSelected.items.map((item, idx) => {
              const itemTotal =
                item.unitPrice * (1 - item.discountPercent / 100) * item.qty
              return (
                <div
                  key={idx}
                  className="py-2.5 px-1 border-b border-border/60 flex items-start justify-between gap-2 text-xs last:border-b-0 bg-card"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-foreground line-clamp-1">
                      {item.product.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                      {item.qty} {item.product.uom} &times; Rp{" "}
                      {item.unitPrice.toLocaleString("id-ID")}
                    </div>
                  </div>
                  <div className="font-mono font-bold text-foreground shrink-0">
                    Rp {itemTotal.toLocaleString("id-ID")}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Ringkasan Biaya & Tombol Muat Pesanan */}
        <div className="p-3.5 border-t border-border bg-card space-y-3">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Pajak (11%)</span>
              <span className="font-mono">Rp {tax.toLocaleString("id-ID")}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-foreground border-t border-border/60 pt-1.5">
              <span>Total</span>
              <span className="font-mono text-emerald-600">
                Rp {total.toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          {/* Tombol Utama: Muat Pesanan */}
          <button
            type="button"
            disabled={!currentSelected}
            onClick={() => currentSelected && onLoadOrder(currentSelected.id)}
            className="w-full h-11 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Muat Pesanan</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Modal Detail Pesanan (Muncul saat Icon Info Diklik) */}
      <PosOrderDetailModal
        open={Boolean(orderForDetailModal)}
        onOpenChange={(open) => !open && setOrderForDetailModal(null)}
        order={orderForDetailModal}
        sessionName={sessionName}
        cashierName={cashierName}
      />
    </div>
  )
}

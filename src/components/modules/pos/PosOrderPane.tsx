import * as React from "react"
import {
  Users,
  FileText,
  FileSignature,
  MoreVertical,
  Trash2,
  Delete,
  Coins,
  ArrowRight,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { PosOrder, PricingMode } from "./types"

interface PosOrderPaneProps {
  order: PosOrder
  selectedItemIndex: number
  onSelectItem: (index: number) => void
  onUpdateQty: (itemIndex: number, newQty: number) => void
  onUpdateDiscount: (itemIndex: number, discountPercent: number) => void
  onUpdatePrice?: (itemIndex: number, newPrice: number) => void
  onRemoveItem: (itemIndex: number) => void
  onClearOrder: () => void
  onOpenCustomerModal: () => void
  onOpenNoteModal: () => void
  onProceedPayment: () => void
  onTogglePricingMode?: (mode: PricingMode) => void
}

type NumpadMode = "qty" | "disc" | "price"

export function PosOrderPane({
  order,
  selectedItemIndex,
  onSelectItem,
  onUpdateQty,
  onUpdateDiscount,
  onUpdatePrice,
  onRemoveItem,
  onClearOrder,
  onOpenCustomerModal,
  onOpenNoteModal,
  onProceedPayment,
  onTogglePricingMode,
}: PosOrderPaneProps) {
  const [numpadMode, setNumpadMode] = React.useState<NumpadMode>("qty")
  const currentPricingMode = order.pricingMode || "non_resep"

  // Calculations
  const subtotal = order.items.reduce((sum, item) => {
    const discountedPrice = item.unitPrice * (1 - item.discountPercent / 100)
    return sum + discountedPrice * item.qty
  }, 0)

  const ppn = Math.round(subtotal * 0.11)
  const total = subtotal + ppn

  const activeItem = order.items[selectedItemIndex]

  // Handle Numpad Key Press
  const handleKeyClick = (key: string) => {
    if (!activeItem || order.items.length === 0) return

    if (key === "backspace") {
      if (numpadMode === "qty") {
        const str = String(activeItem.qty)
        const next = str.length > 1 ? Number(str.slice(0, -1)) : 0
        if (next === 0) {
          onRemoveItem(selectedItemIndex)
        } else {
          onUpdateQty(selectedItemIndex, next)
        }
      } else if (numpadMode === "disc") {
        const str = String(activeItem.discountPercent)
        const next = str.length > 1 ? Number(str.slice(0, -1)) : 0
        onUpdateDiscount(selectedItemIndex, next)
      } else if (numpadMode === "price") {
        const str = String(activeItem.unitPrice)
        const next = str.length > 1 ? Number(str.slice(0, -1)) : 0
        onUpdatePrice?.(selectedItemIndex, next)
      }
      return
    }

    if (key === "+/-") {
      if (numpadMode === "qty") {
        onUpdateQty(selectedItemIndex, Math.max(1, activeItem.qty === 1 ? 1 : activeItem.qty))
      }
      return
    }

    if (numpadMode === "qty") {
      const currentStr = activeItem.qty === 1 ? "" : String(activeItem.qty)
      const nextVal = Number(`${currentStr}${key}`)
      if (nextVal <= activeItem.product.stock) {
        onUpdateQty(selectedItemIndex, nextVal)
      }
    } else if (numpadMode === "disc") {
      const currentStr = activeItem.discountPercent === 0 ? "" : String(activeItem.discountPercent)
      const nextVal = Math.min(100, Number(`${currentStr}${key}`))
      onUpdateDiscount(selectedItemIndex, nextVal)
    } else if (numpadMode === "price") {
      const currentStr = activeItem.unitPrice === 0 ? "" : String(activeItem.unitPrice)
      const nextVal = Number(`${currentStr}${key}`)
      onUpdatePrice?.(selectedItemIndex, nextVal)
    }
  }

  return (
    <div className="w-full lg:w-[420px] xl:w-[460px] flex flex-col h-full border-r border-border bg-card shrink-0 select-none overflow-hidden">
      {/* 0. Selector Jenis Pembelian Apotek: Non-Resep vs Resep */}
      <div className="p-2 border-b border-border bg-muted/20 flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onTogglePricingMode?.("non_resep")}
          className={`flex-1 h-8 px-2 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            currentPricingMode === "non_resep"
              ? "bg-background text-foreground shadow-xs border border-border"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          }`}
        >
          <span>Tanpa Resep (Reguler)</span>
        </button>
        <button
          type="button"
          onClick={() => onTogglePricingMode?.("resep")}
          className={`flex-1 h-8 px-2 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            currentPricingMode === "resep"
              ? "bg-emerald-600 text-white shadow-xs font-bold"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          }`}
        >
          <FileSignature className="size-3.5" />
          <span>Dengan Resep</span>
        </button>
      </div>

      {/* 1. Order Lines Cart Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {order.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
            <Coins className="size-8 stroke-[1.2] opacity-40 mb-2" />
            <p className="text-xs font-semibold text-foreground">
              Keranjang Masih Kosong
            </p>
            <p className="text-[11px] mt-0.5">
              Pilih produk dari katalog di sisi kanan untuk memulai transaksi.
            </p>
          </div>
        ) : (
          order.items.map((item, idx) => {
            const isSelected = idx === selectedItemIndex
            const lineTotal =
              item.unitPrice * (1 - item.discountPercent / 100) * item.qty

            return (
              <div
                key={item.product.id}
                onClick={() => onSelectItem(idx)}
                className={`p-2.5 rounded-lg border cursor-pointer transition-colors text-xs flex items-start justify-between gap-3 ${
                  isSelected
                    ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20"
                    : "border-border/60 hover:bg-muted/40"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-foreground line-clamp-1">
                    {item.product.name}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground font-mono">
                    <span>
                      {item.qty} {item.product.uom} &times; Rp{" "}
                      {item.unitPrice.toLocaleString("id-ID")}
                    </span>
                    {currentPricingMode === "resep" && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold font-sans">
                        Resep
                      </span>
                    )}
                    {item.discountPercent > 0 && (
                      <span className="text-destructive font-semibold">
                        Diskon {item.discountPercent}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono font-bold text-xs text-foreground">
                    Rp {lineTotal.toLocaleString("id-ID")}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemoveItem(idx)
                    }}
                    className="text-muted-foreground hover:text-destructive p-0.5 mt-1 transition-colors"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* 2. Order Summary & Active Note */}
      <div className="px-3 py-2 border-t border-border/80 bg-muted/20 text-xs space-y-1">
        {order.note && (
          <div className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-1.5 rounded border border-amber-200 dark:border-amber-900 truncate">
            <strong>Catatan:</strong> {order.note}
          </div>
        )}
        <div className="flex justify-between items-center text-muted-foreground text-[11px]">
          <span className="flex items-center gap-1">
            Tarif:{" "}
            <strong className={currentPricingMode === "resep" ? "text-emerald-600 font-medium" : "text-foreground font-medium"}>
              {currentPricingMode === "resep" ? "Dengan Resep (25%)" : "Tanpa Resep (Reguler)"}
            </strong>
          </span>
          <span>PPN (11%): Rp {ppn.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between text-sm font-bold text-foreground">
          <span>Total Tagihan:</span>
          <span className="font-mono text-emerald-600">
            Rp {total.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* 3. Action Buttons Bar matching Odoo 17/18 */}
      <div className="p-2 border-t border-border flex items-center gap-1.5 bg-card">
        {/* Tombol Pelanggan */}
        <button
          type="button"
          onClick={onOpenCustomerModal}
          className="flex-1 h-9 px-2 rounded-md border border-border bg-background hover:bg-muted text-xs font-semibold text-foreground flex items-center justify-center gap-1.5 transition-colors truncate"
        >
          <Users className="size-3.5 text-muted-foreground shrink-0" />
          <span className="truncate">{order.customerName}</span>
        </button>

        {/* Tombol Catatan */}
        <button
          type="button"
          onClick={onOpenNoteModal}
          className="h-9 px-3 rounded-md border border-border bg-background hover:bg-muted text-xs font-medium text-foreground flex items-center justify-center gap-1.5 transition-colors"
          title="Tambah Catatan Pesanan"
        >
          <FileText className="size-3.5 text-muted-foreground" />
          <span className="hidden sm:inline">Catatan</span>
        </button>

        {/* More Actions Dropdown Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="size-9 rounded-md border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
                aria-label="Aksi Keranjang"
              />
            }
          >
            <MoreVertical className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              disabled={order.items.length === 0}
              onClick={onClearOrder}
              className="text-destructive focus:text-destructive cursor-pointer"
            >
              <Trash2 className="size-3.5 mr-2" />
              <span>Kosongkan Order</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 4. Odoo Keypad Grid 4x4 & Tombol Besar Pembayaran di Bawah */}
      <div className="p-2 border-t border-border bg-muted/20 space-y-1.5">
        {/* Grid 4 Kolom: 1 2 3 Jml / 4 5 6 % / 7 8 9 Harga / +/- 0 , ⌫ */}
        <div className="grid grid-cols-4 gap-1">
          {/* Row 1: 1, 2, 3, Jml */}
          <button
            type="button"
            onClick={() => handleKeyClick("1")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            1
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("2")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            2
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("3")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            3
          </button>
          <button
            type="button"
            onClick={() => setNumpadMode("qty")}
            className={`h-10 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
              numpadMode === "qty"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 font-bold shadow-2xs"
                : "border-border bg-card hover:bg-muted text-foreground"
            }`}
          >
            Jml
          </button>

          {/* Row 2: 4, 5, 6, % */}
          <button
            type="button"
            onClick={() => handleKeyClick("4")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            4
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("5")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            5
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("6")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            6
          </button>
          <button
            type="button"
            onClick={() => setNumpadMode("disc")}
            className={`h-10 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
              numpadMode === "disc"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 font-bold shadow-2xs"
                : "border-border bg-card hover:bg-muted text-foreground"
            }`}
          >
            %
          </button>

          {/* Row 3: 7, 8, 9, Harga */}
          <button
            type="button"
            onClick={() => handleKeyClick("7")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            7
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("8")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            8
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("9")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            9
          </button>
          <button
            type="button"
            onClick={() => setNumpadMode("price")}
            className={`h-10 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
              numpadMode === "price"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 font-bold shadow-2xs"
                : "border-border bg-card hover:bg-muted text-foreground"
            }`}
          >
            Harga
          </button>

          {/* Row 4: +/-, 0, ,, ⌫ */}
          <button
            type="button"
            onClick={() => handleKeyClick("+/-")}
            className="h-10 rounded-md border border-amber-200/90 dark:border-amber-900/60 bg-amber-100/70 dark:bg-amber-950/40 hover:bg-amber-200/70 dark:hover:bg-amber-900/60 text-xs font-mono font-bold text-amber-900 dark:text-amber-200 transition-colors cursor-pointer"
          >
            +/-
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("0")}
            className="h-10 rounded-md border border-border bg-card hover:bg-muted text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick(".")}
            className="h-10 rounded-md border border-orange-200/70 dark:border-orange-950/50 bg-orange-50/70 dark:bg-orange-950/20 hover:bg-orange-100/70 dark:hover:bg-orange-900/30 text-sm font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            ,
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("backspace")}
            className="h-10 rounded-md border border-rose-200/90 dark:border-rose-900/60 bg-rose-100/80 dark:bg-rose-950/50 hover:bg-rose-200/80 dark:hover:bg-rose-900/60 text-rose-800 dark:text-rose-200 flex items-center justify-center transition-colors cursor-pointer"
            title="Hapus / Backspace"
          >
            <Delete className="size-4" />
          </button>
        </div>

        {/* Tombol Besar Pembayaran di Bawah Numpad ala Odoo */}
        <button
          type="button"
          disabled={order.items.length === 0}
          onClick={onProceedPayment}
          className="w-full h-11 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          title="Lanjut ke Pembayaran"
        >
          <span>Pembayaran</span>
          <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  )
}

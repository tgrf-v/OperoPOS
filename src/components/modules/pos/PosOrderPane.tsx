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
  Lock,
  ShieldAlert,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ActionModal } from "@/components/common"
import type { PosOrder, PricingMode } from "./types"
import { useSettings } from "@/hooks/useSettings"
import { employeesService } from "@/services/employeesService"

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

  const settings = useSettings()
  const taxRate = settings.purchasing?.defaultSalesTaxRate ?? 11
  const restrictPrice = settings.pos?.restrictPriceModification ?? false
  const requireManagerPin = settings.pos?.requireManagerPinForVoid ?? false

  // State otorisasi PIN untuk void / hapus item
  const [isVoidPinModalOpen, setIsVoidPinModalOpen] = React.useState(false)
  const [voidTarget, setVoidTarget] = React.useState<{ type: "item" | "clear"; index?: number } | null>(null)
  const [managerPin, setManagerPin] = React.useState("")
  const [pinError, setPinError] = React.useState("")

  const requestRemoveItem = (index: number) => {
    if (requireManagerPin) {
      setVoidTarget({ type: "item", index })
      setManagerPin("")
      setPinError("")
      setIsVoidPinModalOpen(true)
    } else {
      onRemoveItem(index)
    }
  }

  const requestClearOrder = () => {
    if (requireManagerPin) {
      setVoidTarget({ type: "clear" })
      setManagerPin("")
      setPinError("")
      setIsVoidPinModalOpen(true)
    } else {
      onClearOrder()
    }
  }

  const handleConfirmVoidPin = async () => {
    const isValid = await employeesService.verifyManagerPin(managerPin)
    if (!isValid) {
      setPinError("PIN Apoteker / Supervisor tidak valid atau salah.")
      return
    }
    if (voidTarget?.type === "item" && voidTarget.index !== undefined) {
      onRemoveItem(voidTarget.index)
    } else if (voidTarget?.type === "clear") {
      onClearOrder()
    }
    setIsVoidPinModalOpen(false)
    setVoidTarget(null)
  }

  // Calculations
  const subtotal = order.items.reduce((sum, item) => {
    const discountedPrice = item.unitPrice * (1 - item.discountPercent / 100)
    return sum + discountedPrice * item.qty
  }, 0)

  const ppn = Math.round(subtotal * (taxRate / 100))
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
          requestRemoveItem(selectedItemIndex)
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
    <div className="w-full lg:w-[440px] xl:w-[480px] 2xl:w-[500px] flex flex-col h-full border-r border-border bg-card shrink-0 select-none overflow-hidden">
      {/* 0. Selector Jenis Pembelian Apotek: Non-Resep vs Resep */}
      <div className="p-2 border-b border-border bg-card flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onTogglePricingMode?.("non_resep")}
          className={`flex-1 h-10 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            currentPricingMode === "non_resep"
              ? "bg-background text-foreground shadow-xs border border-border font-bold"
              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          }`}
        >
          <span>Tanpa Resep (Reguler)</span>
        </button>
        <button
          type="button"
          onClick={() => onTogglePricingMode?.("resep")}
          className={`flex-1 h-10 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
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
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {order.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
            <Coins className="size-9 stroke-[1.2] opacity-40 mb-2" />
            <p className="text-sm font-semibold text-foreground">
              Keranjang Masih Kosong
            </p>
            <p className="text-xs mt-1">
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
                className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-start justify-between gap-2.5 ${
                  isSelected
                    ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20"
                    : "border-border/60 hover:bg-muted/40"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-foreground line-clamp-1">
                    {item.product.name}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground font-mono">
                    <span>
                      {item.qty} {item.product.uom} &times; Rp{" "}
                      {item.unitPrice.toLocaleString("id-ID")}
                    </span>
                    {currentPricingMode === "resep" && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold font-sans">
                        Resep
                      </span>
                    )}
                    {item.discountPercent > 0 && (
                      <span className="text-destructive font-bold">
                        Diskon {item.discountPercent}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono font-bold text-sm text-foreground">
                    Rp {lineTotal.toLocaleString("id-ID")}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      requestRemoveItem(idx)
                    }}
                    className="text-muted-foreground hover:text-destructive p-0.5 mt-1 transition-colors cursor-pointer"
                    title="Hapus Produk"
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
      <div className="px-3.5 py-2.5 border-t border-border/80 bg-card text-xs space-y-1">
        {order.note && (
          <div className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-1.5 rounded-lg border border-amber-200 dark:border-amber-900 truncate">
            <strong>Catatan:</strong> {order.note}
          </div>
        )}
        <div className="flex justify-between items-center text-muted-foreground text-xs">
          <span className="flex items-center gap-1">
            Tarif:{" "}
            <strong className={currentPricingMode === "resep" ? "text-emerald-600 font-semibold" : "text-foreground font-semibold"}>
              {currentPricingMode === "resep" ? "Dengan Resep (25%)" : "Tanpa Resep (Reguler)"}
            </strong>
          </span>
          <span>PPN ({taxRate}%): Rp {ppn.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between items-center pt-1.5 border-t border-border/40">
          <span className="text-sm sm:text-base font-bold text-foreground">Total Tagihan:</span>
          <span className="text-2xl sm:text-3xl font-mono font-bold text-emerald-600 dark:text-emerald-400">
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
          className="flex-1 h-10 px-3 rounded-lg border border-border bg-background hover:bg-muted text-xs sm:text-sm font-semibold text-foreground flex items-center justify-center gap-1.5 transition-colors truncate cursor-pointer"
        >
          <Users className="size-3.5 text-muted-foreground shrink-0" />
          <span className="truncate">{order.customerName}</span>
        </button>

        {/* Tombol Catatan */}
        <button
          type="button"
          onClick={onOpenNoteModal}
          className="h-10 px-3 rounded-lg border border-border bg-background hover:bg-muted text-xs sm:text-sm font-semibold text-foreground flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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
                className="size-10 rounded-lg border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Aksi Keranjang"
              />
            }
          >
            <MoreVertical className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              disabled={order.items.length === 0}
              onClick={requestClearOrder}
              className="text-destructive focus:text-destructive cursor-pointer py-2 text-xs"
            >
              <Trash2 className="size-4 mr-2" />
              <span>Kosongkan Order</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 4. Odoo Keypad Grid 4x4 & Tombol Besar Pembayaran di Bawah */}
      <div className="p-2 border-t border-border bg-card space-y-1.5">
        {/* Grid 4 Kolom: 1 2 3 Jml / 4 5 6 % / 7 8 9 Harga / +/- 0 , ⌫ */}
        <div className="grid grid-cols-4 gap-1">
          {/* Row 1: 1, 2, 3, Jml */}
          <button
            type="button"
            onClick={() => handleKeyClick("1")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            1
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("2")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            2
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("3")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            3
          </button>
          <button
            type="button"
            onClick={() => setNumpadMode("qty")}
            className={`h-12 rounded-lg border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              numpadMode === "qty"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 shadow-2xs"
                : "border-border bg-card hover:bg-muted text-foreground"
            }`}
          >
            Jml
          </button>

          {/* Row 2: 4, 5, 6, % */}
          <button
            type="button"
            onClick={() => handleKeyClick("4")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            4
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("5")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            5
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("6")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            6
          </button>
          <button
            type="button"
            onClick={() => setNumpadMode("disc")}
            className={`h-12 rounded-lg border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              numpadMode === "disc"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 shadow-2xs"
                : "border-border bg-card hover:bg-muted text-foreground"
            }`}
          >
            %
          </button>

          {/* Row 3: 7, 8, 9, Harga */}
          <button
            type="button"
            onClick={() => handleKeyClick("7")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            7
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("8")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            8
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("9")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            9
          </button>
          <button
            type="button"
            disabled={restrictPrice}
            onClick={() => !restrictPrice && setNumpadMode("price")}
            className={`h-12 rounded-lg border text-xs sm:text-sm font-bold transition-colors ${
              restrictPrice
                ? "border-border/40 bg-muted/20 text-muted-foreground/40 cursor-not-allowed"
                : numpadMode === "price"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 shadow-2xs cursor-pointer"
                : "border-border bg-card hover:bg-muted text-foreground cursor-pointer"
            }`}
            title={restrictPrice ? "Perubahan harga satuan manual dikunci di Pengaturan POS" : "Ubah Harga Satuan"}
          >
            {restrictPrice ? (
              <div className="flex flex-col items-center justify-center gap-0.5">
                <Lock className="size-3 text-muted-foreground/50" />
                <span className="text-[10px] line-through">Harga</span>
              </div>
            ) : (
              "Harga"
            )}
          </button>

          {/* Row 4: +/-, 0, ,, ⌫ */}
          <button
            type="button"
            onClick={() => handleKeyClick("+/-")}
            className="h-12 rounded-lg border border-amber-200/90 dark:border-amber-900/60 bg-amber-100/70 dark:bg-amber-950/40 hover:bg-amber-200/70 dark:hover:bg-amber-900/60 text-xs sm:text-sm font-mono font-bold text-amber-900 dark:text-amber-200 transition-colors cursor-pointer"
          >
            +/-
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("0")}
            className="h-12 rounded-lg border border-border bg-card hover:bg-muted text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick(".")}
            className="h-12 rounded-lg border border-orange-200/70 dark:border-orange-950/50 bg-orange-50/70 dark:bg-orange-950/20 hover:bg-orange-100/70 dark:hover:bg-orange-900/30 text-lg font-mono font-bold text-foreground transition-colors cursor-pointer"
          >
            ,
          </button>
          <button
            type="button"
            onClick={() => handleKeyClick("backspace")}
            className="h-12 rounded-lg border border-rose-200/90 dark:border-rose-900/60 bg-rose-100/80 dark:bg-rose-950/50 hover:bg-rose-200/80 dark:hover:bg-rose-900/60 text-rose-800 dark:text-rose-200 flex items-center justify-center transition-colors cursor-pointer"
            title="Hapus / Backspace"
          >
            <Delete className="size-4.5" />
          </button>
        </div>

        {/* Tombol Pembayaran di Bawah Numpad ala Odoo */}
        <button
          type="button"
          disabled={order.items.length === 0}
          onClick={onProceedPayment}
          className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          title="Lanjut ke Pembayaran"
        >
          <span>Pembayaran</span>
          <ArrowRight className="size-4.5" />
        </button>
      </div>

      {/* Modal Otorisasi PIN Supervisor / Apoteker untuk Void */}
      <ActionModal
        open={isVoidPinModalOpen}
        onOpenChange={setIsVoidPinModalOpen}
        title="Otorisasi PIN Pembatalan (Void)"
        confirmLabel="Verifikasi & Batalkan"
        confirmVariant="destructive"
        onConfirm={handleConfirmVoidPin}
      >
        <div className="space-y-3">
          <div className="text-xs text-muted-foreground flex items-center gap-2 p-2.5 rounded-lg border border-border bg-muted/30">
            <ShieldAlert className="size-4 text-amber-600 shrink-0" />
            <span>
              Pengaturan apotek mewajibkan otorisasi PIN Apoteker/Supervisor untuk menghapus produk atau mengosongkan transaksi kasir.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">
              Masukkan 4 Digit PIN Apoteker / Supervisor
            </label>
            <Input
              type="password"
              maxLength={4}
              value={managerPin}
              onChange={(e) => {
                setManagerPin(e.target.value.replace(/\D/g, ""))
                setPinError("")
              }}
              placeholder="••••"
              className="h-10 text-center tracking-widest font-mono text-lg font-bold bg-card"
              autoFocus
            />
            {pinError && (
              <p className="text-[11px] text-destructive font-medium">{pinError}</p>
            )}
          </div>
        </div>
      </ActionModal>
    </div>
  )
}

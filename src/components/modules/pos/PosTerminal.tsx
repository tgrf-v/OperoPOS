import * as React from "react"
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  QrCode,
  Banknote,
  CheckCircle2,
  ArrowLeft,
  Store,
  LogOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  StatusBadge,
  ActionModal,
  KeyValueRow,
  SearchInput,
} from "@/components/common"
import { initialProducts, initialCategories, type Product } from "@/data/mockData"
import type { PosRegister } from "./types"

interface CartItem {
  product: Product
  qty: number
}

interface PosTerminalProps {
  register: PosRegister
  onBackToDashboard: () => void
  onCloseSession: (register: PosRegister) => void
}

export function PosTerminal({
  register,
  onBackToDashboard,
  onCloseSession,
}: PosTerminalProps) {
  const [selectedCategory, setSelectedCategory] = React.useState("Semua Kategori")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [activeTab, setActiveTab] = React.useState<"order-1" | "order-2">("order-1")

  // Two independent order carts for multi-order handling
  const [cart1, setCart1] = React.useState<CartItem[]>([
    { product: initialProducts[0], qty: 2 }, // Paracetamol 2 strip
    { product: initialProducts[1], qty: 1 }, // Amoxicillin 1 strip
  ])
  const [cart2, setCart2] = React.useState<CartItem[]>([])

  // Modal payment states
  const [isPaymentOpen, setIsPaymentOpen] = React.useState(false)
  const [paymentMethod, setPaymentMethod] = React.useState<"cash" | "qris" | "debit">("cash")
  const [cashTendered, setCashTendered] = React.useState<number>(50000)
  const [isReceiptOpen, setIsReceiptOpen] = React.useState(false)
  const [lastTransactionNumber, setLastTransactionNumber] = React.useState("")

  // Active cart references
  const currentCart = activeTab === "order-1" ? cart1 : cart2
  const setCurrentCart = activeTab === "order-1" ? setCart1 : setCart2

  // Filtered products
  const filteredProducts = initialProducts.filter((p) => {
    const matchesCategory =
      selectedCategory === "Semua Kategori" || p.category === selectedCategory
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery)
    return matchesCategory && matchesSearch
  })

  // Cart operations
  const addToCart = (product: Product) => {
    if (product.stock <= 0) return
    setCurrentCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, qty: Math.min(item.qty + 1, product.stock) }
            : item
        )
      }
      return [...prev, { product, qty: 1 }]
    })
  }

  const updateQty = (productId: string, delta: number) => {
    setCurrentCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.qty + delta
            return newQty > 0 ? { ...item, qty: newQty } : null
          }
          return item
        })
        .filter(Boolean) as CartItem[]
    )
  }

  const removeItem = (productId: string) => {
    setCurrentCart((prev) => prev.filter((item) => item.product.id !== productId))
  }

  const clearCart = () => {
    setCurrentCart([])
  }

  // Calculations
  const subtotal = currentCart.reduce(
    (sum, item) => sum + item.product.sellPrice * item.qty,
    0
  )
  const ppn = Math.round(subtotal * 0.11)
  const total = subtotal + ppn
  const changeDue = Math.max(0, cashTendered - total)

  const handleCompleteTransaction = () => {
    const transNo = `POS/${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`
    setLastTransactionNumber(transNo)
    setIsPaymentOpen(false)
    setIsReceiptOpen(true)
    clearCart()
  }

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-6.5rem)]">
      {/* Top Session Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-border bg-card shadow-xs shrink-0">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBackToDashboard}
            className="h-8 text-xs font-medium"
          >
            <ArrowLeft className="size-3.5 mr-1.5" />
            <span>Dashboard Kasir</span>
          </Button>

          <div className="h-4 w-px bg-border hidden sm:block" />

          <div className="flex items-center gap-2">
            <Store className="size-4 text-emerald-600" />
            <span className="font-semibold text-xs text-foreground">
              {register.name}
            </span>
            <span className="text-muted-foreground text-xs">&bull;</span>
            <span className="text-xs text-muted-foreground">
              Kasir: <strong className="text-foreground font-medium">{register.responsibleName}</strong>
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onCloseSession(register)}
          className="h-8 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
        >
          <LogOut className="size-3.5 mr-1.5" />
          <span>Tutup Sesi</span>
        </Button>
      </div>

      {/* Main Content: Catalog on Left, Cart on Right */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden min-h-0">
        {/* Left Column: Product Catalog & Category Filter */}
        <div className="flex-1 flex flex-col gap-3 overflow-hidden">
          {/* Top Controls: Search Bar & Multi-order Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <div className="w-full">
              <SearchInput
                placeholder="Pindai barcode atau ketik nama obat / SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery("")}
                className="bg-card h-9 text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActiveTab("order-1")}
                className={`px-3 py-1.5 text-xs rounded-md border font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === "order-1"
                    ? "bg-foreground text-background border-foreground font-semibold"
                    : "bg-card border-border text-foreground hover:bg-muted"
                }`}
              >
                <span>Antrean #1</span>
                {cart1.length > 0 && (
                  <span className="font-mono text-[10px] px-1 rounded bg-muted text-foreground border border-border">
                    {cart1.reduce((sum, i) => sum + i.qty, 0)}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("order-2")}
                className={`px-3 py-1.5 text-xs rounded-md border font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === "order-2"
                    ? "bg-foreground text-background border-foreground font-semibold"
                    : "bg-card border-border text-foreground hover:bg-muted"
                }`}
              >
                <span>Antrean #2</span>
                {cart2.length > 0 && (
                  <span className="font-mono text-[10px] px-1 rounded bg-muted text-foreground border border-border">
                    {cart2.reduce((sum, i) => sum + i.qty, 0)}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Horizontal Category Pill Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0 scrollbar-none">
            {initialCategories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-xs rounded-full whitespace-nowrap border transition-colors ${
                  selectedCategory === cat
                    ? "bg-foreground text-background border-foreground font-semibold"
                    : "bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="flex-1 overflow-y-auto pr-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredProducts.map((p) => {
                const isOut = p.stock <= 0
                return (
                  <Card
                    key={p.id}
                    onClick={() => !isOut && addToCart(p)}
                    className={`border-border transition-all select-none flex flex-col justify-between p-3 ${
                      isOut
                        ? "opacity-60 cursor-not-allowed bg-muted/20"
                        : "hover:border-emerald-600/40 hover:shadow-xs cursor-pointer bg-card active:scale-[0.98]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1 mb-1.5">
                        <span className="font-mono text-[10px] text-muted-foreground truncate">
                          {p.sku}
                        </span>
                        <StatusBadge
                          variant={
                            p.status === "available"
                              ? "success"
                              : p.status === "low_stock"
                              ? "warning"
                              : "danger"
                          }
                          className="text-[9px] px-1.5 py-0"
                        >
                          {p.status === "available"
                            ? `Stok ${p.stock}`
                            : p.status === "low_stock"
                            ? `Kritis ${p.stock}`
                            : "Habis"}
                        </StatusBadge>
                      </div>
                      <h3 className="font-semibold text-xs text-foreground line-clamp-2 leading-snug">
                        {p.name}
                      </h3>
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        {p.category} &bull; {p.uom}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/50">
                      <div className="font-mono font-bold text-xs text-foreground">
                        Rp {p.sellPrice.toLocaleString("id-ID")}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isOut}
                        className="h-6 w-6 p-0 text-foreground"
                      >
                        <Plus className="size-3" />
                      </Button>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Cashier Cart Panel */}
        <div className="w-full lg:w-96 flex flex-col bg-card border border-border rounded-lg overflow-hidden shrink-0 shadow-xs h-full">
          {/* Cart Header */}
          <div className="p-3.5 border-b border-border flex items-center justify-between bg-muted/20 shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingCart className="size-4 text-emerald-600" />
              <h2 className="text-xs font-semibold text-foreground">
                Keranjang ({activeTab === "order-1" ? "Antrean #1" : "Antrean #2"})
              </h2>
            </div>
            {currentCart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-[11px] text-destructive hover:underline font-medium"
              >
                Kosongkan
              </button>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {currentCart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12 text-muted-foreground">
                <ShoppingCart className="size-8 stroke-[1.5] mb-2 opacity-40" />
                <p className="text-xs font-medium">Keranjang masih kosong</p>
                <p className="text-[11px] mt-0.5">Pilih obat dari katalog di sisi kiri.</p>
              </div>
            ) : (
              currentCart.map((item) => (
                <div
                  key={item.product.id}
                  className="p-2.5 rounded-lg border border-border/80 bg-background/60 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground line-clamp-1">
                        {item.product.name}
                      </div>
                      <div className="font-mono text-[10px] text-muted-foreground">
                        Rp {item.product.sellPrice.toLocaleString("id-ID")} / {item.product.uom}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-border/40">
                    <div className="flex items-center gap-1.5 border border-border rounded-md bg-background px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.product.id, -1)}
                        className="size-5 flex items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="font-mono text-xs font-semibold px-2">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.product.id, 1)}
                        className="size-5 flex items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>

                    <div className="font-mono font-bold text-xs text-foreground">
                      Rp {(item.product.sellPrice * item.qty).toLocaleString("id-ID")}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Summary & Checkout Footer */}
          <div className="p-3.5 border-t border-border bg-muted/20 space-y-3 shrink-0">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal Item</span>
                <span className="font-mono">Rp {subtotal.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>PPN (11%)</span>
                <span className="font-mono">Rp {ppn.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-foreground border-t border-border/60 pt-2">
                <span>Total Akhir</span>
                <span className="font-mono text-base text-emerald-600">
                  Rp {total.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <Button
              type="button"
              size="default"
              disabled={currentCart.length === 0}
              onClick={() => {
                setCashTendered(total)
                setIsPaymentOpen(true)
              }}
              className="w-full h-10 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 shadow-xs"
            >
              <Banknote className="size-4 mr-1.5" />
              <span>Lanjut Pembayaran (Rp {total.toLocaleString("id-ID")})</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Payment ActionModal */}
      <ActionModal
        open={isPaymentOpen}
        onOpenChange={setIsPaymentOpen}
        title="Pembayaran Transaksi POS Kasir"
        description="Pilih metode pembayaran dan verifikasi nominal uang yang diterima dari pelanggan."
        footer={
          <div className="flex justify-end gap-2 w-full">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPaymentOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={paymentMethod === "cash" && cashTendered < total}
              onClick={handleCompleteTransaction}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <CheckCircle2 className="size-4 mr-1.5" />
              Selesaikan & Cetak Struk
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Payment Method Selector */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("cash")}
              className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                paymentMethod === "cash"
                  ? "bg-foreground text-background border-foreground shadow-xs"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <Banknote className="size-4" />
              <span>Tunai (Cash)</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("qris")}
              className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                paymentMethod === "qris"
                  ? "bg-foreground text-background border-foreground shadow-xs"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <QrCode className="size-4" />
              <span>QRIS / Transfer</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("debit")}
              className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                paymentMethod === "debit"
                  ? "bg-foreground text-background border-foreground shadow-xs"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <CreditCard className="size-4" />
              <span>Kartu Debit</span>
            </button>
          </div>

          {/* Cash Inputs & Change Calculation */}
          {paymentMethod === "cash" && (
            <div className="space-y-3 p-3 rounded-lg border border-border bg-muted/20">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Uang Diterima:</span>
                <div className="flex items-center gap-1">
                  <span className="text-muted-foreground font-mono">Rp</span>
                  <Input
                    type="number"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(Number(e.target.value))}
                    className="w-32 h-8 font-mono text-right text-xs"
                  />
                </div>
              </div>

              {/* Quick Cash Buttons */}
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setCashTendered(total)}
                  className="h-7 text-[11px] px-2 flex-1"
                >
                  Uang Pas
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setCashTendered(50000)}
                  className="h-7 text-[11px] px-2 flex-1 font-mono"
                >
                  Rp 50k
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setCashTendered(100000)}
                  className="h-7 text-[11px] px-2 flex-1 font-mono"
                >
                  Rp 100k
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setCashTendered(200000)}
                  className="h-7 text-[11px] px-2 flex-1 font-mono"
                >
                  Rp 200k
                </Button>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-border/60 text-xs">
                <span className="font-semibold text-foreground">Kembalian:</span>
                <span className="font-mono text-sm font-bold text-foreground">
                  Rp {changeDue.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          )}

          {paymentMethod === "qris" && (
            <div className="flex flex-col items-center justify-center p-4 border border-border rounded-lg bg-muted/10 text-center">
              <QrCode className="size-24 text-foreground mb-2" />
              <p className="text-xs font-medium">Pindai Kode QRIS OperoPOS</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Total: Rp {total.toLocaleString("id-ID")}
              </p>
            </div>
          )}

          {paymentMethod === "debit" && (
            <div className="p-3 border border-border rounded-lg bg-muted/10 text-xs space-y-2">
              <p className="font-medium text-foreground">Instruksi Terminal EDC:</p>
              <ol className="list-decimal list-inside text-muted-foreground space-y-1 text-[11px]">
                <li>Gesek / masukkan kartu debit pelanggan pada mesin EDC.</li>
                <li>Input nominal transaksi Rp {total.toLocaleString("id-ID")}.</li>
                <li>Minta pelanggan menginput nomor PIN rahasia.</li>
              </ol>
            </div>
          )}
        </div>
      </ActionModal>

      {/* Receipt Modal Simulation */}
      <ActionModal
        open={isReceiptOpen}
        onOpenChange={setIsReceiptOpen}
        title="Transaksi Berhasil Disimpan"
        description="Struk transaksi penjualan kasir telah diterbitkan dan tercatat pada buku jurnal."
        confirmLabel="Tutup & Transaksi Baru"
        onConfirm={() => setIsReceiptOpen(false)}
      >
        <div className="p-4 rounded-lg border border-border bg-muted/30 font-mono text-xs space-y-2">
          <div className="text-center font-bold pb-2 border-b border-border/60">
            <div>OperoPOS APOTEK</div>
            <div className="text-[11px] font-normal text-muted-foreground">
              Jl. Budi Utomo No. 1, Jakarta
            </div>
          </div>
          <KeyValueRow label="No. Struk" value={lastTransactionNumber} isMono />
          <KeyValueRow label="Metode" value={paymentMethod.toUpperCase()} />
          <KeyValueRow label="Total" value={`Rp ${total.toLocaleString("id-ID")}`} isMono isTotal />
          {paymentMethod === "cash" && (
            <KeyValueRow label="Kembalian" value={`Rp ${changeDue.toLocaleString("id-ID")}`} isMono />
          )}
        </div>
      </ActionModal>
    </div>
  )
}

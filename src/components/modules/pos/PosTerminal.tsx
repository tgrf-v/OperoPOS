import * as React from "react"
import { PosTopBar } from "./PosTopBar"
import { PosOrderPane } from "./PosOrderPane"
import { PosProductCatalog } from "./PosProductCatalog"
import { PosOrdersScreen } from "./PosOrdersScreen"
import { CustomerSelectModal } from "./CustomerSelectModal"
import { OrderNoteModal } from "./OrderNoteModal"
import { PosPaymentModal } from "./PosPaymentModal"
import { CloseSessionModal } from "./CloseSessionModal"
import { CashInOutModal, type CashInOutType } from "./CashInOutModal"
import { Toast } from "@/components/common"
import type { PosRegister, PosOrder, OrderItem, PricingMode, PaymentMethodType } from "./types"
import type { Product } from "@/data/mockData"
import { posService } from "@/services/posService"
import { productsService } from "@/services/productsService"
import { cashBankService } from "@/services/cashBankService"
import { useAuth } from "@/contexts/AuthContext"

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
  const { user, logout } = useAuth()
  const currentCashierName = user?.name || register.responsibleName

  // Navigation View: "daftar" (katalog & penjualan) atau "orders" (daftar pesanan aktif)
  const [activeViewMode, setActiveViewMode] = React.useState<"daftar" | "orders">("daftar")

  // Search & Category states
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("Semua")
  const [catalogProducts, setCatalogProducts] = React.useState<Product[]>([])

  // Ambil daftar produk obat terkini dari Supabase (dengan in-memory caching)
  React.useEffect(() => {
    async function fetchProducts() {
      try {
        const data = await productsService.getProducts()
        if (data && data.length > 0) {
          setCatalogProducts(data)
        }
      } catch (err) {
        console.error("Gagal memuat produk POS dari Supabase:", err)
      }
    }
    fetchProducts()
  }, [])

  // Multi-order states dimulai dengan 1 pesanan baru yang bersih
  const [orderCounter, setOrderCounter] = React.useState<number>(1)
  const [orders, setOrders] = React.useState<PosOrder[]>(() => [
    {
      id: "ord-1",
      orderNumber: "0001",
      createdAt: new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
      customerName: "Pelanggan Umum",
      pricingMode: "non_resep",
      items: [],
      selectedItemIndex: 0,
    },
  ])
  const [activeOrderId, setActiveOrderId] = React.useState<string>("ord-1")

  React.useEffect(() => {
    async function initOrderCounter() {
      try {
        const trxs = await posService.getTransactions()
        if (trxs && trxs.length > 0) {
          const nextCount = trxs.length + 1
          setOrderCounter(nextCount)
          setOrders((prev) =>
            prev.map((o) => ({
              ...o,
              orderNumber: String(nextCount).padStart(4, "0"),
            }))
          )
        }
      } catch {}
    }
    initOrderCounter()
  }, [])

  // Active Order Reference
  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0]
  const activeItemIndex = activeOrder?.selectedItemIndex ?? 0

  // Modals
  const [isCustomerModalOpen, setIsCustomerModalOpen] = React.useState(false)
  const [isNoteModalOpen, setIsNoteModalOpen] = React.useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = React.useState(false)
  const [isCloseSessionOpen, setIsCloseSessionOpen] = React.useState(false)
  const [isCashInOutOpen, setIsCashInOutOpen] = React.useState(false)
  const [cashInOutType, setCashInOutType] = React.useState<CashInOutType>("out")
  const [drawerOffset, setDrawerOffset] = React.useState<number>(0)
  const [cashBankDrawerBalance, setCashBankDrawerBalance] = React.useState<number | null>(null)
  const [toastMessage, setToastMessage] = React.useState<string>("")
  const [isToastOpen, setIsToastOpen] = React.useState(false)

  React.useEffect(() => {
    async function loadCashBalance() {
      try {
        const bal = await cashBankService.getBalances()
        if (bal && typeof bal.drawer === "number") {
          setCashBankDrawerBalance(bal.drawer)
        }
      } catch {}
    }
    loadCashBalance()
  }, [])

  const baseDrawer = cashBankDrawerBalance !== null
    ? cashBankDrawerBalance
    : (register.currentOpeningBalance || 0) + (register.todaySales || 0)

  const currentDrawerBalance = Math.max(0, baseDrawer + drawerOffset)

  const handleOpenCashOut = () => {
    setCashInOutType("out")
    setIsCashInOutOpen(true)
  }

  const handleOpenCashIn = () => {
    setCashInOutType("in")
    setIsCashInOutOpen(true)
  }

  const handleCashInOutSuccess = (type: CashInOutType, amount: number, notes: string) => {
    const isOut = type === "out"
    const delta = isOut ? -amount : amount
    setDrawerOffset((prev) => prev + delta)
    if (cashBankDrawerBalance !== null) {
      setCashBankDrawerBalance((prev) => (prev ?? 0) + delta)
    }
    const formatted = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount)
    setToastMessage(
      isOut
        ? `Tarik kas ${formatted} (${notes}) berhasil dicatat.`
        : `Setor kas ${formatted} (${notes}) berhasil dicatat.`
    )
    setIsToastOpen(true)
  }

  // Payment states
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodType>("cash")
  const [cashTendered, setCashTendered] = React.useState<number>(50000)

  // Calculations for active order
  const subtotal = activeOrder.items.reduce((sum, item) => {
    const discountedPrice = item.unitPrice * (1 - item.discountPercent / 100)
    return sum + discountedPrice * item.qty
  }, 0)
  const ppn = Math.round(subtotal * 0.11)
  const total = subtotal + ppn

  // Actions: Add New Order Tab
  const handleNewOrder = () => {
    const nextNumber = String(orders.length + 1).padStart(4, "0")
    const newOrd: PosOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: nextNumber,
      createdAt: "Hari Ini",
      customerName: "Pelanggan Umum",
      pricingMode: "non_resep",
      items: [],
      selectedItemIndex: 0,
    }
    setOrders((prev) => [...prev, newOrd])
    setActiveOrderId(newOrd.id)
    setActiveViewMode("daftar")
  }

  // Delete Order
  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => {
      if (prev.length <= 1) {
        const resetOrd: PosOrder = {
          id: `ord-${Date.now()}`,
          orderNumber: "0001",
          createdAt: "Hari Ini",
          customerName: "Pelanggan Umum",
          pricingMode: "non_resep",
          items: [],
          selectedItemIndex: 0,
        }
        setActiveOrderId(resetOrd.id)
        return [resetOrd]
      }
      const filtered = prev.filter((o) => o.id !== orderId)
      if (activeOrderId === orderId) {
        setActiveOrderId(filtered[0].id)
      }
      return filtered
    })
  }

  // Actions: Switch Pricing Mode (Tanpa Resep vs Dengan Resep)
  const handleTogglePricingMode = (mode: PricingMode) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== activeOrderId) return order
        const updatedItems = order.items.map((item) => {
          const newUnitPrice =
            mode === "resep"
              ? item.product.prescriptionPrice || item.product.sellPrice
              : item.product.sellPrice
          return {
            ...item,
            unitPrice: newUnitPrice,
          }
        })
        return {
          ...order,
          pricingMode: mode,
          items: updatedItems,
        }
      })
    )
  }

  // Actions: Add Product to Cart
  const handleAddToCart = (product: Product) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== activeOrderId) return order

        const existingIdx = order.items.findIndex(
          (item) => item.product.id === product.id
        )

        if (existingIdx >= 0) {
          const updatedItems = [...order.items]
          const existing = updatedItems[existingIdx]
          const nextQty = Math.min(existing.qty + 1, product.stock)
          updatedItems[existingIdx] = { ...existing, qty: nextQty }
          return {
            ...order,
            items: updatedItems,
            selectedItemIndex: existingIdx,
          }
        }

        const mode = order.pricingMode || "non_resep"
        const appliedPrice =
          mode === "resep"
            ? product.prescriptionPrice || product.sellPrice
            : product.sellPrice

        const newItem: OrderItem = {
          product,
          qty: 1,
          unitPrice: appliedPrice,
          discountPercent: 0,
        }

        return {
          ...order,
          items: [...order.items, newItem],
          selectedItemIndex: order.items.length,
        }
      })
    )
  }

  // Update Qty
  const handleUpdateQty = (itemIndex: number, newQty: number) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== activeOrderId) return order
        const updated = [...order.items]
        if (newQty <= 0) {
          updated.splice(itemIndex, 1)
          return {
            ...order,
            items: updated,
            selectedItemIndex: Math.max(0, itemIndex - 1),
          }
        }
        updated[itemIndex] = { ...updated[itemIndex], qty: newQty }
        return { ...order, items: updated }
      })
    )
  }

  // Update Discount
  const handleUpdateDiscount = (itemIndex: number, discountPercent: number) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== activeOrderId) return order
        const updated = [...order.items]
        updated[itemIndex] = { ...updated[itemIndex], discountPercent }
        return { ...order, items: updated }
      })
    )
  }

  // Update Unit Price
  const handleUpdatePrice = (itemIndex: number, newPrice: number) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== activeOrderId) return order
        const updated = [...order.items]
        updated[itemIndex] = { ...updated[itemIndex], unitPrice: Math.max(0, newPrice) }
        return { ...order, items: updated }
      })
    )
  }

  // Remove Item
  const handleRemoveItem = (itemIndex: number) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== activeOrderId) return order
        const updated = [...order.items]
        updated.splice(itemIndex, 1)
        return {
          ...order,
          items: updated,
          selectedItemIndex: Math.max(0, itemIndex - 1),
        }
      })
    )
  }

  // Clear Order
  const handleClearOrder = () => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === activeOrderId
          ? { ...order, items: [], selectedItemIndex: 0 }
          : order
      )
    )
  }

  // Set Customer
  const handleSelectCustomer = (customerName: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === activeOrderId ? { ...order, customerName } : order
      )
    )
  }

  // Set Note
  const handleSaveNote = (note: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === activeOrderId ? { ...order, note } : order
      )
    )
  }

  // Finish Transaction (setelah kasir klik "Lanjutkan" di layar Jumlah Lunas)
  const handleFinishTransaction = async (receiptNumber?: string) => {
    if (activeOrder.items.length > 0) {
      const now = new Date()
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "")
      const timeStr = `${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`
      const finalReceipt = receiptNumber || `POS/${dateStr}-${timeStr}-${activeOrder.orderNumber.padStart(4, "0")}`

      try {
        await posService.saveTransaction({
          order: activeOrder,
          receiptNumber: finalReceipt,
          subtotal,
          tax: ppn,
          total,
          cashTendered: paymentMethod === "cash" ? cashTendered : total,
          changeDue: paymentMethod === "cash" ? Math.max(0, cashTendered - total) : 0,
          paymentMethod,
          cashierName: currentCashierName,
        })

        // Rekam mutasi ke Buku Kas & Bank
        const targetAccount = paymentMethod === "cash" ? "drawer" : paymentMethod === "qris" ? "qris" : "bank"
        await cashBankService.addMutation({
          date: new Date().toISOString(),
          referenceNumber: finalReceipt,
          description: `Penjualan Kasir POS (${activeOrder.orderNumber})`,
          account: targetAccount,
          type: "in",
          amount: total,
          category: "pos_sale",
          author: currentCashierName,
        })
        if (paymentMethod === "cash") {
          setDrawerOffset((prev) => prev + total)
          if (cashBankDrawerBalance !== null) {
            setCashBankDrawerBalance((prev) => (prev ?? 0) + total)
          }
        }
      } catch (err) {
        console.error("Error saving transaction:", err)
      }
    }
    setIsPaymentOpen(false)
    const nextNum = orderCounter + 1
    setOrderCounter(nextNum)
    setOrders((prev) =>
      prev.map((order) =>
        order.id === activeOrderId
          ? {
              ...order,
              orderNumber: String(nextNum).padStart(4, "0"),
              items: [],
              selectedItemIndex: 0,
            }
          : order
      )
    )
  }

  // Confirm Close Session (Skenario A Shift)
  const handleConfirmCloseSession = async (
    registerId: string,
    closingBalance: number,
    notes?: string,
    shouldLogout?: boolean
  ) => {
    try {
      await posService.closeSession(registerId, closingBalance, notes)
    } catch (err) {
      console.error("Error closing session:", err)
    }
    setIsCloseSessionOpen(false)
    onCloseSession(register)
    if (shouldLogout) {
      logout()
    } else {
      onBackToDashboard()
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col select-none overflow-hidden">
      {/* 1. Odoo-Style Top Bar with Daftar/Order Tab Switcher */}
      <PosTopBar
        register={register}
        orders={orders}
        activeOrderId={activeOrderId}
        activeViewMode={activeViewMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectViewMode={setActiveViewMode}
        onSelectOrder={setActiveOrderId}
        onNewOrder={handleNewOrder}
        onBackToDashboard={onBackToDashboard}
        onCloseSession={() => setIsCloseSessionOpen(true)}
        onOpenCashOut={handleOpenCashOut}
        onOpenCashIn={handleOpenCashIn}
      />

      {/* 2. Main Workspace: Berdasarkan Tab Aktif (Daftar Produk vs Daftar Order) */}
      {activeViewMode === "daftar" ? (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
          {/* Sisi Kiri: Panel Keranjang & Numpad */}
          <PosOrderPane
            order={activeOrder}
            selectedItemIndex={activeItemIndex}
            onSelectItem={(idx) =>
              setOrders((prev) =>
                prev.map((o) =>
                  o.id === activeOrderId ? { ...o, selectedItemIndex: idx } : o
                )
              )
            }
            onTogglePricingMode={handleTogglePricingMode}
            onUpdateQty={handleUpdateQty}
            onUpdateDiscount={handleUpdateDiscount}
            onUpdatePrice={handleUpdatePrice}
            onRemoveItem={handleRemoveItem}
            onClearOrder={handleClearOrder}
            onOpenCustomerModal={() => setIsCustomerModalOpen(true)}
            onOpenNoteModal={() => setIsNoteModalOpen(true)}
            onProceedPayment={() => {
              setCashTendered(total)
              setIsPaymentOpen(true)
            }}
            onOpenCashOut={handleOpenCashOut}
            onOpenCashIn={handleOpenCashIn}
          />

          {/* Sisi Kanan: Katalog Produk */}
          <PosProductCatalog
            products={catalogProducts}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            pricingMode={activeOrder.pricingMode || "non_resep"}
            cartItems={activeOrder.items}
            onSelectCategory={setSelectedCategory}
            onAddToCart={handleAddToCart}
          />
        </div>
      ) : (
        /* Tampilan Layar Order (Semua Pesanan yang Sedang Diproses ala Odoo) */
        <PosOrdersScreen
          orders={orders}
          selectedOrderId={activeOrderId}
          onSelectOrder={setActiveOrderId}
          onLoadOrder={(orderId) => {
            setActiveOrderId(orderId)
            setActiveViewMode("daftar")
          }}
          onDeleteOrder={handleDeleteOrder}
          sessionName={register.name ? `${register.name}/00001` : "Shop Utama/00001"}
          cashierName={currentCashierName}
        />
      )}

      {/* Modal Pilih Pelanggan */}
      <CustomerSelectModal
        open={isCustomerModalOpen}
        onOpenChange={setIsCustomerModalOpen}
        currentCustomer={activeOrder.customerName}
        onSelectCustomer={handleSelectCustomer}
      />

      {/* Modal Catatan Order */}
      <OrderNoteModal
        open={isNoteModalOpen}
        onOpenChange={setIsNoteModalOpen}
        initialNote={activeOrder.note}
        onSaveNote={handleSaveNote}
      />

      {/* Modal Pembayaran Transaksi & Layar Jumlah Lunas Ala Odoo */}
      <PosPaymentModal
        open={isPaymentOpen}
        onOpenChange={setIsPaymentOpen}
        total={total}
        customerName={activeOrder.customerName}
        orderNumber={activeOrder.orderNumber}
        pricingMode={activeOrder.pricingMode}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        cashTendered={cashTendered}
        onCashTenderedChange={setCashTendered}
        onFinishTransaction={handleFinishTransaction}
        items={activeOrder.items}
        subtotal={subtotal}
        tax={ppn}
        cashierName={currentCashierName}
        registerName={register.name}
      />

      {/* Modal Rekonsiliasi Tutup Sesi Shift (Skenario A) */}
      <CloseSessionModal
        open={isCloseSessionOpen}
        onOpenChange={setIsCloseSessionOpen}
        register={register}
        onConfirmClose={handleConfirmCloseSession}
      />

      {/* Modal Tarik Kas & Setor Kas (Petty Cash Laci POS) */}
      <CashInOutModal
        open={isCashInOutOpen}
        onOpenChange={setIsCashInOutOpen}
        type={cashInOutType}
        currentDrawerBalance={currentDrawerBalance}
        onSuccess={handleCashInOutSuccess}
      />

      {/* Notifikasi Toast Sukses */}
      <Toast
        open={isToastOpen}
        onClose={() => setIsToastOpen(false)}
        message={toastMessage}
        variant="success"
      />
    </div>
  )
}


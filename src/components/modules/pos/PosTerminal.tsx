import * as React from "react"
import { ActionModal, KeyValueRow } from "@/components/common"
import { PosTopBar } from "./PosTopBar"
import { PosOrderPane } from "./PosOrderPane"
import { PosProductCatalog } from "./PosProductCatalog"
import { PosOrdersScreen } from "./PosOrdersScreen"
import { CustomerSelectModal } from "./CustomerSelectModal"
import { OrderNoteModal } from "./OrderNoteModal"
import { PosPaymentModal, type PaymentMethod } from "./PosPaymentModal"
import type { PosRegister, PosOrder, OrderItem, PricingMode } from "./types"
import { initialProducts, type Product } from "@/data/mockData"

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
  // Navigation View: "daftar" (katalog & penjualan) atau "orders" (daftar pesanan aktif)
  const [activeViewMode, setActiveViewMode] = React.useState<"daftar" | "orders">("daftar")

  // Search & Category states
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("Semua")

  // Multi-order states dengan pesanan awal bergaya Odoo
  const [orders, setOrders] = React.useState<PosOrder[]>(() => [
    {
      id: "ord-1",
      orderNumber: "2001",
      createdAt: "14:35",
      customerName: "Pelanggan Umum",
      pricingMode: "non_resep",
      items: [
        {
          product: initialProducts[0],
          qty: 2,
          unitPrice: initialProducts[0].sellPrice,
          discountPercent: 0,
        },
        {
          product: initialProducts[1],
          qty: 1,
          unitPrice: initialProducts[1].sellPrice,
          discountPercent: 0,
        },
      ],
      selectedItemIndex: 0,
    },
    {
      id: "ord-2",
      orderNumber: "2002",
      createdAt: "14:37",
      customerName: "Ibu Siti Aminah",
      pricingMode: "resep",
      items: [
        {
          product: initialProducts[2] || initialProducts[0],
          qty: 3,
          unitPrice: initialProducts[2]?.prescriptionPrice || 4301,
          discountPercent: 0,
        },
        {
          product: initialProducts[4] || initialProducts[1],
          qty: 1,
          unitPrice: initialProducts[4]?.prescriptionPrice || 44400,
          discountPercent: 0,
        },
      ],
      selectedItemIndex: 0,
    },
    {
      id: "ord-3",
      orderNumber: "2003",
      createdAt: "15:01",
      customerName: "Bpk. Bambang Sutrisno",
      pricingMode: "non_resep",
      items: [
        {
          product: initialProducts[3] || initialProducts[0],
          qty: 2,
          unitPrice: initialProducts[3]?.sellPrice || 8500,
          discountPercent: 0,
        },
      ],
      selectedItemIndex: 0,
    },
  ])
  const [activeOrderId, setActiveOrderId] = React.useState<string>("ord-1")

  // Active Order Reference
  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0]
  const activeItemIndex = activeOrder?.selectedItemIndex ?? 0

  // Modals
  const [isCustomerModalOpen, setIsCustomerModalOpen] = React.useState(false)
  const [isNoteModalOpen, setIsNoteModalOpen] = React.useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = React.useState(false)
  const [isReceiptOpen, setIsReceiptOpen] = React.useState(false)

  // Payment states
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("cash")
  const [cashTendered, setCashTendered] = React.useState<number>(50000)
  const [lastReceiptNumber, setLastReceiptNumber] = React.useState("")

  // Calculations for active order
  const subtotal = activeOrder.items.reduce((sum, item) => {
    const discountedPrice = item.unitPrice * (1 - item.discountPercent / 100)
    return sum + discountedPrice * item.qty
  }, 0)
  const ppn = Math.round(subtotal * 0.11)
  const total = subtotal + ppn
  const changeDue = Math.max(0, cashTendered - total)

  // Actions: Add New Order Tab
  const handleNewOrder = () => {
    const nextNumber = String(2000 + orders.length + 1)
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
          orderNumber: "2001",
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

  // Complete Payment
  const handleCompleteTransaction = () => {
    const transNo = `POS/${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${activeOrder.orderNumber}`
    setLastReceiptNumber(transNo)
    setIsPaymentOpen(false)
    setIsReceiptOpen(true)
    handleClearOrder()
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
        onCloseSession={() => onCloseSession(register)}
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
          />

          {/* Sisi Kanan: Katalog Produk */}
          <PosProductCatalog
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

      {/* Modal Pembayaran Transaksi Berukuran Besar */}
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
        onComplete={handleCompleteTransaction}
      />

      {/* Modal Struk Selesai Transaksi */}
      <ActionModal
        open={isReceiptOpen}
        onOpenChange={setIsReceiptOpen}
        title="Transaksi Berhasil Disimpan"
        description="Struk transaksi penjualan kasir telah diterbitkan dan tercatat pada jurnal."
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
          <KeyValueRow label="No. Struk" value={lastReceiptNumber} isMono />
          <KeyValueRow label="Pelanggan" value={activeOrder.customerName} />
          <KeyValueRow
            label="Jenis Transaksi"
            value={activeOrder.pricingMode === "resep" ? "Dengan Resep Dokter" : "Non-Resep (Reguler)"}
          />
          <KeyValueRow
            label="Metode"
            value={paymentMethod === "cash" ? "TUNAI" : paymentMethod === "qris" ? "QRIS" : "KARTU"}
          />
          <KeyValueRow label="Total" value={`Rp ${total.toLocaleString("id-ID")}`} isMono isTotal />
          {paymentMethod === "cash" && (
            <KeyValueRow label="Kembalian" value={`Rp ${changeDue.toLocaleString("id-ID")}`} isMono />
          )}
        </div>
      </ActionModal>
    </div>
  )
}

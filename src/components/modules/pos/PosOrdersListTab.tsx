import * as React from "react"
import { Search, Receipt } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge, ActionModal } from "@/components/common"
import { PosThermalReceipt } from "./PosThermalReceipt"
import { settingsService } from "@/services/settingsService"

export interface OrderRowData {
  id: string
  orderNumber: string
  receiptNumber: string
  sessionId: string
  createdAt: string
  cashierName: string
  customerName: string
  pricingMode: "non_resep" | "resep"
  paymentMethod: string
  totalAmount: number
  status: "paid" | "draft" | "cancelled"
  itemsCount: number
}

const MOCK_ORDERS_DATA: OrderRowData[] = [
  {
    id: "ord-1",
    orderNumber: "POS-1002",
    receiptNumber: "POS/20261007-1002",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 16:42",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Bpk. Hendra Gunawan",
    pricingMode: "non_resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 145000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-2",
    orderNumber: "POS-1001",
    receiptNumber: "POS/20261007-1001",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 16:15",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 85000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-3",
    orderNumber: "POS-1000",
    receiptNumber: "POS/20261007-1000",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 15:55",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Halodoc - dr. Rina (HD-9821)",
    pricingMode: "resep",
    paymentMethod: "Halodoc Merchant",
    totalAmount: 220000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-4",
    orderNumber: "POS-0999",
    receiptNumber: "POS/20261007-0999",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 14:20",
    cashierName: "Apoteker Budi S.",
    customerName: "Ibu Ratna Susanti",
    pricingMode: "resep",
    paymentMethod: "Transfer Bank (BCA)",
    totalAmount: 450000,
    status: "paid",
    itemsCount: 5,
  },
  {
    id: "ord-5",
    orderNumber: "POS-0998",
    receiptNumber: "POS/20261007-0998",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 13:10",
    cashierName: "Apoteker Budi S.",
    customerName: "Bu Doctor - dr. Kevin (BD-442)",
    pricingMode: "non_resep",
    paymentMethod: "Bu Doctor Telemedicine",
    totalAmount: 180000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-6",
    orderNumber: "POS-0997",
    receiptNumber: "POS/20261007-0997",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 11:35",
    cashierName: "Apoteker Budi S.",
    customerName: "Bu Apotek - Customer #812",
    pricingMode: "non_resep",
    paymentMethod: "Bu Apotek Order",
    totalAmount: 95000,
    status: "paid",
    itemsCount: 1,
  },
]

export function PosOrdersListTab() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedMethod, setSelectedMethod] = React.useState<string>("all")
  const [selectedOrder, setSelectedOrder] = React.useState<OrderRowData | null>(null)
  const [receiptModalOpen, setReceiptModalOpen] = React.useState(false)

  const settings = settingsService.getSettings()

  const filteredOrders = MOCK_ORDERS_DATA.filter((ord) => {
    const matchesSearch =
      ord.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.cashierName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesMethod =
      selectedMethod === "all" || ord.paymentMethod.toLowerCase().includes(selectedMethod.toLowerCase())

    return matchesSearch && matchesMethod
  })

  const totalOmzet = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0)

  const handleOpenReceipt = (order: OrderRowData) => {
    setSelectedOrder(order)
    setReceiptModalOpen(true)
  }

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Daftar Order Penjualan Kasir (POS Orders)
          </h2>
        </div>

        {/* Total Omzet Terfilter */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
              Total Nilai Order
            </span>
            <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
              Rp {totalOmzet.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no. order, kasir, pelanggan..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-lg border border-border bg-card self-start sm:self-auto overflow-x-auto text-xs">
          {[
            { id: "all", label: "Semua Metode" },
            { id: "qris", label: "QRIS" },
            { id: "tunai", label: "Tunai" },
            { id: "transfer", label: "Transfer" },
            { id: "halodoc", label: "Halodoc" },
            { id: "bu doctor", label: "Bu Doctor" },
            { id: "bu apotek", label: "Bu Apotek" },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMethod(m.id)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                selectedMethod === m.id
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabel Order Odoo */}
      <div className="border border-border rounded-lg overflow-hidden bg-background">
        <table className="w-full text-xs">
          <thead className="bg-muted/40 border-b border-border text-muted-foreground font-semibold select-none">
            <tr>
              <th className="py-2.5 px-3 text-left">Referensi Order</th>
              <th className="py-2.5 px-3 text-left">Sesi Kasir</th>
              <th className="py-2.5 px-3 text-left">Tanggal & Jam</th>
              <th className="py-2.5 px-3 text-left">Kasir</th>
              <th className="py-2.5 px-3 text-left">Pelanggan</th>
              <th className="py-2.5 px-3 text-left">Metode Bayar</th>
              <th className="py-2.5 px-3 text-right">Total Transaksi</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-2 text-center w-16">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-muted-foreground">
                  Tidak ada order kasir yang sesuai kriteria pencarian.
                </td>
              </tr>
            ) : (
              filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-muted/20 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {ord.orderNumber}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-muted-foreground">
                    {ord.sessionId}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-muted-foreground">
                    {ord.createdAt}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-foreground">
                    {ord.cashierName}
                  </td>
                  <td className="py-2.5 px-3 text-foreground truncate max-w-[180px]">
                    {ord.customerName}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border border-border bg-muted text-foreground">
                      {ord.paymentMethod}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                    Rp {ord.totalAmount.toLocaleString("id-ID")}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <StatusBadge variant="success">Lunas</StatusBadge>
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenReceipt(ord)}
                      className="h-7 w-7 p-0 cursor-pointer"
                      title="Lihat & Cetak Ulang Struk"
                    >
                      <Receipt className="size-3.5 text-foreground" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Detail Struk Kasir */}
      {selectedOrder && (
        <ActionModal
          open={receiptModalOpen}
          onOpenChange={setReceiptModalOpen}
          title={`Struk Kasir: ${selectedOrder.orderNumber}`}
          description={`Pelanggan: ${selectedOrder.customerName} • Kasir: ${selectedOrder.cashierName}`}
          confirmLabel="Cetak Struk"
          onConfirm={() => window.print()}
        >
          <div className="flex justify-center p-2 bg-neutral-100 dark:bg-neutral-900 rounded-lg">
            <PosThermalReceipt
              items={[]}
              subtotal={selectedOrder.totalAmount}
              tax={0}
              total={selectedOrder.totalAmount}
              orderNumber={selectedOrder.orderNumber}
              receiptNumber={selectedOrder.receiptNumber}
              cashierName={selectedOrder.cashierName}
              customerName={selectedOrder.customerName}
              pricingMode={selectedOrder.pricingMode}
              paymentMethod={selectedOrder.paymentMethod.toLowerCase().includes("tunai") ? "cash" : "card"}
              cashTendered={selectedOrder.totalAmount}
              changeDue={0}
              pharmacyName={settings.company?.name || "Apotek OperoPOS"}
              pharmacyAddress={settings.company?.address || "Jakarta Selatan"}
              pharmacyPhone={settings.company?.phone || "021-7258901"}
              showLogo={settings.receipt?.showLogo ?? true}
              logoUrl={settings.receipt?.logoUrl || settings.company?.logoUrl}
            />
          </div>
        </ActionModal>
      )}
    </div>
  )
}

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  ArrowUpDown,
  Receipt,
  Boxes,
  Send,
  Eye,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DataTable,
  StatusBadge,
  ActionModal,
  SideDrawer,
  KeyValueRow,
  FormSelect,
} from "@/components/common"
import type { PurchaseOrder, Contact, Product } from "@/data/mockData"
import { purchasesService } from "@/services/purchasesService"
import { contactsService } from "@/services/contactsService"
import { productsService } from "@/services/productsService"

export function PurchasingModule() {
  const [orders, setOrders] = React.useState<PurchaseOrder[]>([])
  const [vendors, setVendors] = React.useState<Contact[]>([])
  const [products, setProducts] = React.useState<Product[]>([])
  const [selectedOrder, setSelectedOrder] = React.useState<PurchaseOrder | null>(null)
  const [isDetailOpen, setIsDetailOpen] = React.useState(false)
  const [isNewPoOpen, setIsNewPoOpen] = React.useState(false)

  // New PO form states
  const [selectedVendorId, setSelectedVendorId] = React.useState("")
  const [selectedProductId, setSelectedProductId] = React.useState("")
  const [orderQty, setOrderQty] = React.useState(50)

  // Ambil PO, vendor, dan produk riil dari Supabase (dengan in-memory cache)
  React.useEffect(() => {
    async function loadData() {
      try {
        const [poData, contactData, prodData] = await Promise.all([
          purchasesService.getPurchaseOrders(),
          contactsService.getContacts(),
          productsService.getProducts(),
        ])
        if (poData && poData.length > 0) setOrders(poData)
        if (contactData && contactData.length > 0) {
          const vendorList = contactData.filter((c) => c.role === "vendor" || c.role === "both")
          setVendors(vendorList)
          if (vendorList.length > 0) setSelectedVendorId(vendorList[0].id)
        }
        if (prodData && prodData.length > 0) {
          setProducts(prodData)
          setSelectedProductId(prodData[0].id)
        }
      } catch (err) {
        console.error("Gagal memuat PO dari Supabase:", err)
      }
    }
    loadData()
  }, [])

  const handleCreatePo = () => {
    const vendor = vendors.find((c) => c.id === selectedVendorId) || vendors[0]
    const product = products.find((p) => p.id === selectedProductId) || products[0]
    if (!vendor || !product) return
    const subtotal = product.buyPrice * orderQty

    const newPo: PurchaseOrder = {
      id: `po-${Date.now()}`,
      orderNumber: `PO/2026/10/${String(orders.length + 1).padStart(4, "0")}`,
      vendorId: vendor.id,
      vendorName: vendor.name,
      orderDate: new Date().toISOString().slice(0, 10),
      expectedArrival: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      items: [
        {
          id: `poi-${Date.now()}`,
          productId: product.id,
          productName: product.name,
          orderedQty: orderQty,
          receivedQty: 0,
          billedQty: 0,
          uom: product.uom,
          unitPrice: product.buyPrice,
          subtotal,
        },
      ],
      totalAmount: subtotal,
      status: "po_confirmed",
      receiptStatus: "pending",
      billingStatus: "no_bill",
    }

    // Sinkronkan ke Supabase
    purchasesService
      .createPurchaseOrder({
        vendorId: Number(vendor.id) || 1,
        orderNumber: newPo.orderNumber,
        expectedArrival: newPo.expectedArrival,
        totalAmount: subtotal,
        items: [
          {
            productId: Number(product.id) || 1,
            productName: product.name,
            orderedQty: orderQty,
            uom: product.uom,
            unitPrice: product.buyPrice,
            subtotal,
          },
        ],
      })
      .catch((e) => console.error("Error creating PO in Supabase:", e))

    setOrders([newPo, ...orders])
    setIsNewPoOpen(false)
  }

  const columns: ColumnDef<PurchaseOrder>[] = [
    {
      id: "select",
      size: 40,
      minSize: 40,
      maxSize: 40,
      header: ({ table }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
            aria-label="Pilih semua baris"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(!!checked)}
            aria-label="Pilih baris"
          />
        </div>
      ),
      enableSorting: false,
      enableResizing: false,
    },
    {
      accessorKey: "orderNumber",
      header: "Nomor PO",
      size: 140,
      minSize: 120,
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-foreground">
          {row.getValue("orderNumber")}
        </span>
      ),
    },
    {
      accessorKey: "vendorName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-3 h-8 text-xs font-medium text-foreground hover:bg-muted"
        >
          Pemasok (PBF)
          <ArrowUpDown className="ml-1 size-3" />
        </Button>
      ),
      size: 250,
      minSize: 180,
      cell: ({ row }) => (
        <div className="font-medium text-foreground text-xs truncate">
          {row.getValue("vendorName")}
        </div>
      ),
    },
    {
      accessorKey: "orderDate",
      header: "Tanggal Order",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue("orderDate")}
        </span>
      ),
    },
    {
      accessorKey: "expectedArrival",
      header: "Estimasi Tiba",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue("expectedArrival")}
        </span>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: () => <div className="text-right w-full pr-1 font-medium">Total Nilai PO</div>,
      size: 130,
      minSize: 100,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("totalAmount"))
        const formatted = new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(amount)
        return <div className="text-right font-mono font-semibold text-xs text-foreground pr-1">{formatted}</div>
      },
    },
    {
      accessorKey: "status",
      header: "Status Pesanan",
      size: 130,
      minSize: 100,
      cell: ({ row }) => {
        const s = row.getValue("status") as string
        if (s === "done") return <StatusBadge variant="success">Selesai (Done)</StatusBadge>
        if (s === "po_confirmed") return <StatusBadge variant="warning">PO Dikonfirmasi</StatusBadge>
        if (s === "sent") return <StatusBadge variant="neutral">RFQ Terkirim</StatusBadge>
        return <StatusBadge variant="neutral">Draf RFQ</StatusBadge>
      },
    },
    {
      accessorKey: "receiptStatus",
      header: "Gudang (Receipt)",
      size: 120,
      minSize: 100,
      cell: ({ row }) => {
        const r = row.getValue("receiptStatus") as string
        if (r === "received") return <span className="font-mono text-[11px] text-emerald-600 font-medium">Lengkap</span>
        if (r === "partial") return <span className="font-mono text-[11px] text-amber-600 font-medium">Parsial</span>
        return <span className="font-mono text-[11px] text-muted-foreground">Menunggu</span>
      },
    },
    {
      id: "actions",
      header: "Detail",
      size: 80,
      minSize: 70,
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSelectedOrder(row.original)
            setIsDetailOpen(true)
          }}
          className="h-7 px-2 text-[11px] flex items-center gap-1"
        >
          <Eye className="size-3" />
          Lihat
        </Button>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Pengadaan Barang & Pembelian (Purchasing)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Siklus pengadaan terpadu: RFQ, konfirmasi PO resmi, pemicu penerimaan gudang, dan validasi 3-way matching.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setIsNewPoOpen(true)}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
          >
            <Plus className="size-3.5 mr-1.5" />
            Buat Draf Pesanan (PO)
          </Button>
        </div>
      </div>


      {/* Main Data Table */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={orders}
          searchKey="vendorName"
          searchPlaceholder="Cari berdasarkan nama pemasok PBF atau nomor PO..."
        />
      </div>

      {/* View PO Detail Modal */}
      {selectedOrder && (
        <ActionModal
          open={isDetailOpen}
          onOpenChange={setIsDetailOpen}
          title={`Detail Pesanan: ${selectedOrder.orderNumber}`}
          description={`Pemasok: ${selectedOrder.vendorName} | Tanggal: ${selectedOrder.orderDate}`}
          confirmLabel="Tutup"
          onConfirm={() => setIsDetailOpen(false)}
        >
          <div className="space-y-4">
            {/* Smart Button Bar */}
            <div className="flex items-center gap-2 p-2 rounded-md bg-muted/40 border border-border">
              <div className="flex items-center gap-1.5 text-xs text-foreground font-semibold px-2 py-1 rounded bg-background border border-border">
                <Boxes className="size-3.5 text-emerald-600" />
                <span>Penerimaan Gudang: {selectedOrder.receiptStatus.toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-foreground font-semibold px-2 py-1 rounded bg-background border border-border">
                <Receipt className="size-3.5 text-emerald-600" />
                <span>Tagihan: {selectedOrder.billingStatus.toUpperCase()}</span>
              </div>
            </div>

            {/* Line Items Table with 3-Way Matching Matrix */}
            <div className="border border-border rounded-md overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-muted/60 border-b border-border text-muted-foreground font-medium">
                  <tr>
                    <th className="p-2 text-left">Nama Produk Obat</th>
                    <th className="p-2 text-right">Dipesan</th>
                    <th className="p-2 text-right font-semibold text-emerald-600">Diterima</th>
                    <th className="p-2 text-right">Ditagih</th>
                    <th className="p-2 text-right">Harga Beli</th>
                    <th className="p-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {selectedOrder.items.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/20">
                      <td className="p-2 font-sans font-medium text-foreground">{item.productName}</td>
                      <td className="p-2 text-right">{item.orderedQty} {item.uom}</td>
                      <td className="p-2 text-right font-bold text-emerald-600">{item.receivedQty} {item.uom}</td>
                      <td className="p-2 text-right">{item.billedQty} {item.uom}</td>
                      <td className="p-2 text-right">Rp {item.unitPrice.toLocaleString("id-ID")}</td>
                      <td className="p-2 text-right font-bold text-foreground">
                        Rp {item.subtotal.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-1">
              <KeyValueRow
                label="Total Pembelian"
                value={`Rp ${selectedOrder.totalAmount.toLocaleString("id-ID")}`}
                isTotal
                isMono
              />
            </div>
          </div>
        </ActionModal>
      )}

      {/* Create New PO Drawer */}
      <SideDrawer
        open={isNewPoOpen}
        onOpenChange={setIsNewPoOpen}
        title="Buat Pesanan Pembelian Baru (PO)"
        description="Pilih pemasok dan tentukan item obat yang akan dipesan ke distributor PBF."
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsNewPoOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleCreatePo}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Send className="size-3.5 mr-1.5" />
              Konfirmasi PO Resmi
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Pilih Pemasok (PBF) *</label>
            <FormSelect
              value={selectedVendorId}
              onValueChange={(val) => setSelectedVendorId(val)}
              options={vendors.map((v) => ({
                value: v.id,
                label: `${v.name} (${v.city})`,
              }))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Pilih Produk Obat *</label>
            <FormSelect
              value={selectedProductId}
              onValueChange={(val) => setSelectedProductId(val)}
              options={products.map((p) => ({
                value: p.id,
                label: `${p.name} - Rp ${p.buyPrice.toLocaleString("id-ID")} / ${p.uom}`,
              }))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Kuantitas Pemesanan *</label>
            <Input
              type="number"
              min={1}
              value={orderQty}
              onChange={(e) => setOrderQty(Math.max(1, Number(e.target.value)))}
              className="text-xs h-9 font-mono"
            />
          </div>

          <div className="p-3 rounded-md border border-border bg-muted/20 text-xs space-y-1.5">
            <div className="text-muted-foreground text-[11px]">Ringkasan Estimasi:</div>
            <div className="flex justify-between font-mono">
              <span>Estimasi Subtotal:</span>
              <span className="font-bold text-foreground">
                Rp{" "}
                {(
                  (products.find((p) => p.id === selectedProductId)?.buyPrice || 0) * orderQty
                ).toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>
      </SideDrawer>
    </div>
  )
}

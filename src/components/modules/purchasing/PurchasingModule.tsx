import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  ArrowUpDown,
  Receipt,
  Boxes,
  Send,
  Trash2,
  FileText,
  Check,
  ShoppingCart,
  Download,
  Upload,
  MoreVertical,
  Eye,
  Printer,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { exportToCsv, downloadTemplate } from "@/lib/spreadsheet"
import {
  DataTable,
  StatusBadge,
  ActionModal,
  KeyValueRow,
  FormSelect,
  ImportModal,
} from "@/components/common"
import type { PurchaseOrder, Contact, Product } from "@/data/mockData"
import { purchasesService } from "@/services/purchasesService"
import { contactsService } from "@/services/contactsService"
import { productsService } from "@/services/productsService"
import { invoicingService } from "@/services/invoicingService"
import { PurchaseOrderFormView } from "./PurchaseOrderFormView"
import { useSettings } from "@/hooks/useSettings"

interface PoFormLineItem {
  id: string
  productId: string
  productName: string
  quantity: number
  uom: string
  unitPrice: number
  subtotal: number
}

const UOM_OPTIONS = [
  { value: "Strip", label: "Strip" },
  { value: "Box", label: "Box" },
  { value: "Botol", label: "Botol" },
  { value: "Tablet", label: "Tablet" },
  { value: "Kapsul", label: "Kapsul" },
  { value: "Tube", label: "Tube" },
  { value: "Sachet", label: "Sachet" },
  { value: "Fls", label: "Fls (Flask)" },
  { value: "Vial", label: "Vial" },
  { value: "Ampul", label: "Ampul" },
  { value: "Pcs", label: "Pcs" },
]

export function PurchasingModule() {
  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true
  const [orders, setOrders] = React.useState<PurchaseOrder[]>([])
  const [vendors, setVendors] = React.useState<Contact[]>([])
  const [products, setProducts] = React.useState<Product[]>([])
  const [viewMode, setViewMode] = React.useState<"list" | "form">("list")
  const [editingOrder, setEditingOrder] = React.useState<PurchaseOrder | null>(null)
  const [selectedOrder, setSelectedOrder] = React.useState<PurchaseOrder | null>(null)
  const [isDetailOpen, setIsDetailOpen] = React.useState(false)
  const [isNewPoOpen, setIsNewPoOpen] = React.useState(false)
  const [isCreatingBill, setIsCreatingBill] = React.useState(false)
  const [isImportOpen, setIsImportOpen] = React.useState(false)

  // New PO form states (Multi-Item & Pajak PPN ala Odoo)
  const [isLoading, setIsLoading] = React.useState(true)
  const [selectedVendorId, setSelectedVendorId] = React.useState("")
  const [poLines, setPoLines] = React.useState<PoFormLineItem[]>([])
  const [taxIncluded, setTaxIncluded] = React.useState(true)

  // Ambil PO, vendor, dan produk riil dari Supabase (dengan in-memory cache)
  React.useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        const [poData, contactData, prodData] = await Promise.all([
          purchasesService.getPurchaseOrders(),
          contactsService.getContacts(),
          productsService.getProducts(),
        ])
        if (poData && poData.length > 0) {
          setOrders(poData)
        } else {
          setOrders([
            {
              id: "po-demo-1",
              orderNumber: "PO/2026/001",
              vendorId: "cont-1",
              vendorName: "PT Kimia Farma Trading & Distribution",
              orderDate: "02/10/2026",
              expectedArrival: "06/10/2026",
              totalAmount: 1850000,
              status: "po_confirmed",
              receiptStatus: "partial",
              billingStatus: "partial",
              items: [
                {
                  id: "item-1",
                  productId: "prod-1",
                  productName: "Paracetamol 500mg Tablet",
                  orderedQty: 100,
                  receivedQty: 50,
                  billedQty: 50,
                  uom: "Strip",
                  unitPrice: 4200,
                  subtotal: 420000,
                },
                {
                  id: "item-2",
                  productId: "prod-2",
                  productName: "Amoxicillin 500mg Kapsul",
                  orderedQty: 150,
                  receivedQty: 100,
                  billedQty: 100,
                  uom: "Strip",
                  unitPrice: 9500,
                  subtotal: 1425000,
                },
              ],
            },
            {
              id: "po-demo-2",
              orderNumber: "PO/2026/002",
              vendorId: "cont-2",
              vendorName: "PT Anugrah Argon Medica (AAM)",
              orderDate: "04/10/2026",
              expectedArrival: "08/10/2026",
              totalAmount: 3240000,
              status: "sent",
              receiptStatus: "pending",
              billingStatus: "no_bill",
              items: [
                {
                  id: "item-3",
                  productId: "prod-3",
                  productName: "Cetirizine 10mg Tablet",
                  orderedQty: 200,
                  receivedQty: 0,
                  billedQty: 0,
                  uom: "Strip",
                  unitPrice: 8500,
                  subtotal: 1700000,
                },
              ],
            },
          ])
        }
        if (contactData && contactData.length > 0) {
          const vendorList = contactData.filter((c) => c.role === "vendor" || c.role === "both")
          setVendors(vendorList)
          if (vendorList.length > 0) setSelectedVendorId(vendorList[0].id)
        }
        if (prodData && prodData.length > 0) {
          setProducts(prodData)
          setPoLines([
            {
              id: `line-${Date.now()}`,
              productId: prodData[0].id,
              productName: prodData[0].name,
              quantity: 50,
              uom: prodData[0].uom,
              unitPrice: prodData[0].buyPrice,
              subtotal: 50 * prodData[0].buyPrice,
            },
          ])
        }
      } catch (err) {
        console.error("Gagal memuat PO dari Supabase:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const handleAddPoLine = () => {
    const defaultProduct = products[0]
    if (!defaultProduct) return
    const newLine: PoFormLineItem = {
      id: `line-${Date.now()}-${Math.random()}`,
      productId: defaultProduct.id,
      productName: defaultProduct.name,
      quantity: 20,
      uom: defaultProduct.uom,
      unitPrice: defaultProduct.buyPrice,
      subtotal: 20 * defaultProduct.buyPrice,
    }
    setPoLines([...poLines, newLine])
  }

  const handleUpdatePoLine = (index: number, field: keyof PoFormLineItem, value: any) => {
    const updated = [...poLines]
    const item = { ...updated[index] }

    if (field === "productId") {
      const p = products.find((prod) => prod.id === value)
      if (p) {
        item.productId = p.id
        item.productName = p.name
        item.uom = p.uom
        item.unitPrice = p.buyPrice
        item.subtotal = item.quantity * p.buyPrice
      }
    } else if (field === "uom") {
      item.uom = String(value)
    } else if (field === "quantity") {
      const q = Math.max(1, Number(value) || 1)
      item.quantity = q
      item.subtotal = q * item.unitPrice
    } else if (field === "unitPrice") {
      const price = Math.max(0, Number(value) || 0)
      item.unitPrice = price
      item.subtotal = item.quantity * price
    }

    updated[index] = item
    setPoLines(updated)
  }

  const handleRemovePoLine = (index: number) => {
    if (poLines.length <= 1) return
    setPoLines(poLines.filter((_, i) => i !== index))
  }

  // Kalkulasi Pajak & Grand Total PO ala Odoo
  const subtotalBeforeTax = poLines.reduce((sum, it) => sum + it.subtotal, 0)
  const taxAmount = taxIncluded ? Math.round(subtotalBeforeTax * 0.11) : 0
  const grandTotal = subtotalBeforeTax + taxAmount

  const handleCreatePo = () => {
    const vendor = vendors.find((c) => c.id === selectedVendorId) || vendors[0]
    if (!vendor || poLines.length === 0) return

    const totalAmount = grandTotal
    const newPoId = `po-${Date.now()}`
    const newPoNumber = `PO/2026/10/${String(orders.length + 1).padStart(4, "0")}`

    const newPo: PurchaseOrder = {
      id: newPoId,
      orderNumber: newPoNumber,
      vendorId: vendor.id,
      vendorName: vendor.name,
      orderDate: new Date().toISOString().slice(0, 10),
      expectedArrival: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      items: poLines.map((it) => ({
        id: `poi-${Date.now()}-${it.productId}`,
        productId: it.productId,
        productName: it.productName,
        orderedQty: it.quantity,
        receivedQty: 0,
        billedQty: 0,
        uom: it.uom,
        unitPrice: it.unitPrice,
        subtotal: it.subtotal,
      })),
      totalAmount,
      status: "po_confirmed",
      receiptStatus: "pending",
      billingStatus: "no_bill",
    }

    // Sinkronkan ke Supabase & otomatis generate Surat Jalan Gudang
    purchasesService
      .createPurchaseOrder({
        vendorId: Number(vendor.id) || 1,
        orderNumber: newPo.orderNumber,
        expectedArrival: newPo.expectedArrival,
        totalAmount,
        items: poLines.map((it) => ({
          productId: Number(it.productId) || 1,
          productName: it.productName,
          orderedQty: it.quantity,
          uom: it.uom,
          unitPrice: it.unitPrice,
          subtotal: it.subtotal,
        })),
      })
      .catch((e) => console.error("Error creating PO in Supabase:", e))

    setOrders([newPo, ...orders])
    setIsNewPoOpen(false)
  }

  // Aksi Odoo: Buat Tagihan Vendor langsung dari PO (Create Bill)
  const handleCreateBillFromPo = async (orderToBill?: PurchaseOrder) => {
    const target = orderToBill || selectedOrder || editingOrder
    if (!target) return
    setIsCreatingBill(true)
    try {
      const billNumber = `BILL/2026/10/${String(Date.now()).slice(-4)}`
      await invoicingService.createInvoice({
        invoiceNumber: billNumber,
        type: "vendor_bill",
        partnerId: Number(target.vendorId) || undefined,
        partnerName: target.vendorName,
        invoiceDate: new Date().toISOString().slice(0, 10),
        dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        totalAmount: target.totalAmount,
        status: "draft",
        purchaseOrderId: Number(target.id) || undefined,
        threeWayMatched: target.receiptStatus === "received",
        items: target.items.map((it) => ({
          productId: Number(it.productId) || undefined,
          productName: it.productName,
          quantity: it.orderedQty,
          unitPrice: it.unitPrice,
          subtotal: it.subtotal,
        })),
      })

      await purchasesService.updateBillingStatus(target.id, "billed")

      const updated = { ...target, billingStatus: "billed" as const }
      if (editingOrder?.id === target.id) setEditingOrder(updated)
      if (selectedOrder?.id === target.id) setSelectedOrder(updated)
      setOrders((prev) => prev.map((o) => (o.id === target.id ? updated : o)))
    } finally {
      setIsCreatingBill(false)
    }
  }

  // Ekspor Rekap Surat Pesanan (PO) ke Spreadsheet CSV / Excel
  const handleExportPurchaseOrders = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToCsv(
      `rekap_pembelian_po_${today}`,
      [
        { key: "orderNumber", label: "Nomor PO" },
        { key: "vendorName", label: "Pemasok (PBF)" },
        { key: "orderDate", label: "Tanggal Order" },
        { key: "expectedArrival", label: "Estimasi Tiba" },
        { key: "totalAmount", label: "Total Nilai PO", format: (v) => v || 0 },
        {
          key: "status",
          label: "Status Pesanan",
          format: (v) =>
            v === "done"
              ? "Selesai"
              : v === "po_confirmed"
              ? "PO Dikonfirmasi"
              : v === "sent"
              ? "RFQ Terkirim"
              : "Draf RFQ",
        },
        {
          key: "receiptStatus",
          label: "Status Gudang",
          format: (v) => (v === "received" ? "Lengkap" : v === "partial" ? "Sebagian" : "Menunggu"),
        },
        {
          key: "billingStatus",
          label: "Status Tagihan",
          format: (v) => (v === "billed" ? "Ditagih" : v === "partial" ? "Sebagian" : "Belum Ditagih"),
        },
      ],
      orders
    )
  }

  // Unduh Format Template CSV untuk Impor PO
  const handleDownloadPoTemplate = () => {
    downloadTemplate(
      "template_impor_po",
      [
        { key: "orderNumber", label: "Nomor PO", sample: "PO/2026/001", required: true },
        { key: "vendorName", label: "Pemasok (PBF)", sample: "PT Kimia Farma Trading & Distribution", required: true },
        { key: "orderDate", label: "Tanggal Order", sample: "08/10/2026", required: true },
        { key: "expectedArrival", label: "Estimasi Tiba", sample: "12/10/2026" },
        { key: "totalAmount", label: "Total Nilai PO", sample: 2450000, required: true },
        { key: "status", label: "Status Pesanan", sample: "po_confirmed" },
        { key: "receiptStatus", label: "Status Gudang", sample: "pending" },
        { key: "billingStatus", label: "Status Tagihan", sample: "no_bill" },
      ]
    )
  }

  // Impor Data Purchase Order dari Berkas CSV / Spreadsheet Odoo
  const handleImportPurchaseOrders = async (rows: Record<string, string>[]) => {
    const newPoList: PurchaseOrder[] = []

    for (const row of rows) {
      const orderNumber = (
        row["Nomor PO"] ||
        row["orderNumber"] ||
        row["name"] ||
        row["Reference"] ||
        `PO/${Date.now().toString().slice(-4)}`
      ).trim()

      const vendorName = (
        row["Pemasok (PBF)"] ||
        row["vendorName"] ||
        row["partner_id"] ||
        row["Pemasok"] ||
        "Pemasok PBF"
      ).trim()

      const orderDate = (
        row["Tanggal Order"] ||
        row["orderDate"] ||
        row["date_order"] ||
        new Date().toLocaleDateString("id-ID")
      ).trim()

      const expectedArrival = (
        row["Estimasi Tiba"] ||
        row["expectedArrival"] ||
        row["date_planned"] ||
        ""
      ).trim()

      const totalAmount = Number(
        row["Total Nilai PO"] ||
        row["totalAmount"] ||
        row["amount_total"] ||
        row["Total"] ||
        0
      )

      // Parsing status toleran (Odoo states & Indonesia)
      const rawStatus = (row["Status Pesanan"] || row["status"] || row["state"] || "").toLowerCase()
      let status: PurchaseOrder["status"] = "po_confirmed"
      if (rawStatus.includes("done") || rawStatus.includes("selesai")) status = "done"
      else if (rawStatus.includes("draft") || rawStatus.includes("draf")) status = "draft"
      else if (rawStatus.includes("sent") || rawStatus.includes("terkirim")) status = "sent"

      const rawReceipt = (row["Status Gudang"] || row["receiptStatus"] || "").toLowerCase()
      let receiptStatus: PurchaseOrder["receiptStatus"] = "pending"
      if (rawReceipt.includes("lengkap") || rawReceipt.includes("received")) receiptStatus = "received"
      else if (rawReceipt.includes("sebagian") || rawReceipt.includes("partial")) receiptStatus = "partial"

      const rawBilling = (row["Status Tagihan"] || row["billingStatus"] || "").toLowerCase()
      let billingStatus: PurchaseOrder["billingStatus"] = "no_bill"
      if (rawBilling.includes("ditagih") || rawBilling.includes("billed")) billingStatus = "billed"
      else if (rawBilling.includes("sebagian") || rawBilling.includes("partial")) billingStatus = "partial"

      const matchedVendor = vendors.find(
        (v) => v.name.toLowerCase() === vendorName.toLowerCase()
      )
      const vendorId = matchedVendor ? matchedVendor.id : `ven-${Date.now()}`

      const newPo: PurchaseOrder = {
        id: `imported-po-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderNumber,
        vendorId,
        vendorName,
        orderDate,
        expectedArrival,
        totalAmount,
        status,
        receiptStatus,
        billingStatus,
        items: [],
      }

      newPoList.push(newPo)
    }

    if (newPoList.length > 0) {
      setOrders((prev) => [...newPoList, ...prev])
    }
  }

  const handleBulkExportPo = (selected: PurchaseOrder[]) => {
    exportToCsv(
      `pesanan_pembelian_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: "orderNumber", label: "Nomor PO" },
        { key: "vendorName", label: "Pemasok PBF" },
        { key: "orderDate", label: "Tanggal Pesan" },
        { key: "expectedArrival", label: "Perkiraan Tiba" },
        { key: "totalAmount", label: "Total Nominal" },
        { key: "status", label: "Status PO" },
        { key: "receiptStatus", label: "Status Penerimaan" },
        { key: "billingStatus", label: "Status Tagihan" },
        {
          key: "items",
          label: "Jumlah Item",
          format: (_v, row) => row.items?.length || 0,
        },
      ],
      selected
    )
  }

  const handleBulkConfirmPo = async (selected: PurchaseOrder[]) => {
    const draftOrders = selected.filter((o) => o.status === "draft" || o.status === "sent")
    if (draftOrders.length === 0) return

    for (const ord of draftOrders) {
      await purchasesService.updatePurchaseOrder(ord.id, {
        status: "po_confirmed",
      })
    }

    setOrders((prev) =>
      prev.map((o) =>
        draftOrders.some((d) => d.id === o.id) ? { ...o, status: "po_confirmed" } : o
      )
    )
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
        <button
          type="button"
          onClick={() => {
            setEditingOrder(row.original)
            setViewMode("form")
          }}
          className="font-mono text-xs font-semibold text-foreground hover:text-emerald-600 hover:underline cursor-pointer text-left transition-colors"
        >
          {row.getValue("orderNumber")}
        </button>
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
      size: 280,
      minSize: 180,
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => {
            setEditingOrder(row.original)
            setViewMode("form")
          }}
          className="font-medium text-foreground text-xs truncate hover:text-emerald-600 hover:underline cursor-pointer text-left transition-colors block max-w-full"
        >
          {row.getValue("vendorName")}
        </button>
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
      size: 140,
      minSize: 110,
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
        if (s === "done") return <StatusBadge variant="success">Selesai</StatusBadge>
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
        if (r === "partial") return <span className="font-mono text-[11px] text-amber-600 font-medium">Sebagian</span>
        return <span className="font-mono text-[11px] text-muted-foreground">Menunggu</span>
      },
    },
    {
      id: "actions",
      header: () => null,
      size: 42,
      minSize: 42,
      maxSize: 42,
      enableSorting: false,
      enableResizing: false,
      cell: ({ row }) => {
        const order = row.original
        return (
          <div className="flex items-center justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    aria-label={`Opsi tindakan pesanan ${order.orderNumber}`}
                  />
                }
              >
                <MoreVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  onClick={() => {
                    setSelectedOrder(order)
                    setIsDetailOpen(true)
                  }}
                  className="cursor-pointer text-xs gap-2"
                >
                  <Eye className="size-3.5" />
                  <span>Lihat Detail</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setEditingOrder(order)
                    setViewMode("form")
                    setTimeout(() => {
                      window.print()
                    }, 150)
                  }}
                  className="cursor-pointer text-xs gap-2"
                >
                  <Printer className="size-3.5" />
                  <span>Cetak PO</span>
                </DropdownMenuItem>
                {(order.status === "po_confirmed" || order.status === "done") && order.billingStatus !== "billed" && (
                  <DropdownMenuItem
                    onClick={() => handleCreateBillFromPo(order)}
                    className="cursor-pointer text-xs gap-2 text-emerald-600 focus:text-emerald-600"
                  >
                    <Receipt className="size-3.5" />
                    <span>Buat Tagihan</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]

  if (viewMode === "form") {
    return (
      <div key="form" className="animate-in fade-in-0 duration-200 ease-out">
        <PurchaseOrderFormView
          order={editingOrder}
          vendors={vendors}
          products={products}
          onBack={() => {
            setViewMode("list")
            setEditingOrder(null)
          }}
          onSave={async (savedPo) => {
            if (savedPo.id && !savedPo.id.startsWith("po-")) {
              await purchasesService.updatePurchaseOrder(savedPo.id, {
                expectedArrival: savedPo.expectedArrival,
                totalAmount: savedPo.totalAmount,
                status: savedPo.status,
              })
            }
            setOrders((prev) => {
              const exists = prev.some((o) => o.id === savedPo.id)
              if (exists) return prev.map((o) => (o.id === savedPo.id ? savedPo : o))
              return [savedPo, ...prev]
            })
            setEditingOrder(savedPo)
          }}
          onCreateBill={handleCreateBillFromPo}
          onConfirmPo={(confirmedPo) => {
            const updated = { ...confirmedPo, status: "po_confirmed" as const }
            setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
            setEditingOrder(updated)
            purchasesService.updateBillingStatus(updated.id, updated.billingStatus)
          }}
        />
      </div>
    )
  }

  return (
    <div key={viewMode} className="flex flex-col gap-5 animate-in fade-in-0 duration-200 ease-out">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Pembelian
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {allowImportExport && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImportOpen(true)}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                title="Impor surat pesanan (PO) dari berkas CSV/Excel Odoo"
                aria-label="Impor surat pesanan dari CSV"
              >
                <Upload className="size-3.5" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportPurchaseOrders}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                title="Ekspor rekap surat pesanan ke spreadsheet CSV/Excel"
                aria-label="Ekspor rekap surat pesanan ke CSV"
              >
                <Download className="size-3.5" />
              </Button>
            </>
          )}

          <Button
            size="sm"
            onClick={() => {
              setEditingOrder(null)
              setViewMode("form")
            }}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs cursor-pointer"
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
          isLoading={isLoading}
          renderBulkActions={(selectedRows, clearSelection) => (
            <>
              {allowImportExport && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkExportPo(selectedRows)}
                  className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
                >
                  <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                  Ekspor Terpilih
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await handleBulkConfirmPo(selectedRows)
                  clearSelection()
                }}
                className="h-7 text-xs bg-white dark:bg-card border-border text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 cursor-pointer"
              >
                <Check className="size-3.5 mr-1.5" />
                Konfirmasi PO ({selectedRows.length})
              </Button>
            </>
          )}
        />
      </div>

      {/* View PO Detail Modal */}
      {selectedOrder && (
        <ActionModal
          open={isDetailOpen}
          onOpenChange={setIsDetailOpen}
          size="2xl"
          title={`Detail Pesanan: ${selectedOrder.orderNumber}`}
          confirmLabel="Tutup"
          onConfirm={() => setIsDetailOpen(false)}
        >
          <div className="space-y-4">
            {/* Smart Button Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-md bg-card border border-border">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs text-foreground font-semibold px-2 py-1 rounded bg-background border border-border">
                  <Boxes className="size-3.5 text-emerald-600" />
                  <span>Gudang: {selectedOrder.receiptStatus.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-foreground font-semibold px-2 py-1 rounded bg-background border border-border">
                  <Receipt className="size-3.5 text-emerald-600" />
                  <span>Tagihan: {selectedOrder.billingStatus.toUpperCase()}</span>
                </div>
              </div>

              {/* Aksi Odoo: Tombol Buat Tagihan Vendor */}
              {selectedOrder.billingStatus !== "billed" ? (
                <Button
                  size="sm"
                  onClick={() => handleCreateBillFromPo(selectedOrder)}
                  disabled={isCreatingBill}
                  className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                >
                  <FileText className="size-3 mr-1" />
                  {isCreatingBill ? "Memproses Tagihan..." : "Buat Tagihan (Create Bill)"}
                </Button>
              ) : (
                <span className="text-[11px] font-mono font-semibold text-emerald-600 flex items-center gap-1">
                  <Check className="size-3.5" />
                  Tagihan Vendor Telah Diterbitkan
                </span>
              )}
            </div>

            {/* Line Items Table with 3-Way Matching Matrix */}
            <div className="border border-border rounded-md overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-transparent border-b border-border text-muted-foreground font-medium">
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

      {/* Create New PO Modal (Multi-Item ala Odoo) */}
      <ActionModal
        open={isNewPoOpen}
        onOpenChange={setIsNewPoOpen}
        size="4xl"
        title={
          <div className="flex items-center gap-2 pr-8">
            <ShoppingCart className="size-4 text-emerald-600" />
            <span className="text-sm font-semibold">Buat Pesanan Pembelian Baru (PO)</span>
          </div>
        }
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
        <div className="space-y-4 pt-1">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-foreground">Pilih Pemasok (Distributor PBF) *</label>
            <FormSelect
              value={selectedVendorId}
              onValueChange={(val) => setSelectedVendorId(val)}
              className="h-9.5"
              options={vendors.map((v) => ({
                value: v.id,
                label: `${v.name} (${v.city})`,
              }))}
              placeholder="Cari atau pilih distributor..."
            />
          </div>

          {/* Tabel Baris Pemesanan Obat Multi-Line */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Daftar Obat yang Dipesan
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddPoLine}
                className="h-7 text-xs flex items-center gap-1 border-dashed"
              >
                <Plus className="size-3 text-emerald-600" />
                Tambahkan Baris
              </Button>
            </div>

            <div className="border border-border rounded-md overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-transparent border-b border-border text-muted-foreground font-medium">
                  <tr>
                    <th className="p-2.5 text-left min-w-[220px]">Produk Obat</th>
                    <th className="p-2.5 text-center w-24">Jumlah</th>
                    <th className="p-2.5 text-center w-28">Satuan</th>
                    <th className="p-2.5 text-right w-36">Harga Beli</th>
                    <th className="p-2.5 text-right w-36">Subtotal</th>
                    <th className="p-2.5 text-center w-12">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {poLines.map((line, index) => (
                    <tr key={line.id} className="hover:bg-muted/20">
                      <td className="p-2">
                        <FormSelect
                          value={line.productId}
                          onValueChange={(val) => handleUpdatePoLine(index, "productId", val)}
                          options={products.map((p) => ({
                            value: p.id,
                            label: `${p.name} (Rp ${p.buyPrice.toLocaleString("id-ID")})`,
                          }))}
                          className="h-8"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <Input
                          type="number"
                          min={1}
                          value={line.quantity}
                          onChange={(e) => handleUpdatePoLine(index, "quantity", e.target.value)}
                          className="h-8 text-center font-mono text-xs w-full"
                        />
                      </td>
                      <td className="p-2">
                        <FormSelect
                          value={line.uom}
                          onValueChange={(val) => handleUpdatePoLine(index, "uom", val)}
                          options={UOM_OPTIONS}
                          className="h-8"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <Input
                          type="number"
                          min={0}
                          value={line.unitPrice}
                          onChange={(e) => handleUpdatePoLine(index, "unitPrice", e.target.value)}
                          className="h-8 text-right font-mono text-xs w-full"
                        />
                      </td>
                      <td className="p-2 text-right font-mono font-semibold text-foreground whitespace-nowrap">
                        Rp {line.subtotal.toLocaleString("id-ID")}
                      </td>
                      <td className="p-2 text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={poLines.length <= 1}
                          onClick={() => handleRemovePoLine(index)}
                          className="size-7 text-muted-foreground hover:text-red-600"
                          aria-label="Hapus baris"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Opsi PPN 11% & Ringkasan Keuangan Odoo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end pt-1">
            <div className="p-3 rounded-lg border border-border bg-card space-y-2">
              <span className="text-[11px] font-semibold text-foreground uppercase tracking-wider block">
                Kalkulasi Pajak Masukan (PPN)
              </span>
              <div className="flex items-center gap-1 border border-border rounded-md p-0.5 bg-card w-fit">
                <button
                  type="button"
                  onClick={() => setTaxIncluded(false)}
                  className={`px-2.5 py-1 text-xs rounded transition-colors ${
                    !taxIncluded ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:bg-muted/50"
                  }`}
                >
                  Non-PPN (0%)
                </button>
                <button
                  type="button"
                  onClick={() => setTaxIncluded(true)}
                  className={`px-2.5 py-1 text-xs rounded transition-colors ${
                    taxIncluded ? "bg-foreground text-background font-semibold" : "text-muted-foreground hover:bg-muted/50"
                  }`}
                >
                  Termasuk PPN (11%)
                </button>
              </div>
            </div>

            {/* Ringkasan 3 Baris Keuangan ala Odoo */}
            <div className="p-3 rounded-lg border border-border bg-card text-xs space-y-1.5 font-mono">
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Jumlah Sebelum Pajak:</span>
                <span>Rp {subtotalBeforeTax.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Pajak PPN (11%):</span>
                <span>Rp {taxAmount.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between items-center font-bold text-foreground text-sm pt-1.5 border-t border-border">
                <span>Total Estimasi Tagihan:</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  Rp {grandTotal.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </ActionModal>

      {/* PO Import Modal */}
      <ImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        title="Impor Surat Pesanan Pembelian (PO)"
        description="Unggah berkas CSV atau spreadsheet PO dari Odoo untuk memasukkan riwayat pesanan pembelian ke dalam OperoPOS."
        templateFilename="template_impor_po.csv"
        onDownloadTemplate={handleDownloadPoTemplate}
        onImportData={handleImportPurchaseOrders}
        requiredHeaders={["Nomor PO", "Pemasok (PBF)", "Total Nilai PO"]}
      />
    </div>
  )
}

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Receipt, ArrowUpDown, Download, Upload, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTable, StatusBadge, ActionModal, ImportModal } from "@/components/common"
import { PosThermalReceipt } from "./PosThermalReceipt"
import { useSettings } from "@/hooks/useSettings"
import { posService } from "@/services/posService"
import { exportToXlsx, downloadTemplateXlsx, getRowValue } from "@/lib/spreadsheet"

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
  rawItems?: any[]
}

// Data transaksi kasir riil dimulai dari nol
export const GENERATED_ORDERS_DATA: OrderRowData[] = []
export function PosOrdersListTab() {
  const [orders, setOrders] = React.useState<OrderRowData[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [selectedOrder, setSelectedOrder] = React.useState<OrderRowData | null>(null)
  const [receiptModalOpen, setReceiptModalOpen] = React.useState(false)
  const [isImportOpen, setIsImportOpen] = React.useState(false)

  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true

  React.useEffect(() => {
    async function loadTransactions() {
      try {
        setIsLoading(true)
        const realData = await posService.getTransactions()
        if (realData && realData.length > 0) {
          const mappedReal: OrderRowData[] = realData.map((t: any) => {
            const rawDate = t.created_at || t.dibuat_pada
            const d = rawDate ? new Date(rawDate) : new Date()
            const dateStr = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`

            const lines = Array.isArray(t.baris_transaksi_kasir) ? t.baris_transaksi_kasir : []
            return {
              id: String(t.id),
              orderNumber: t.nomor_order || `POS-${t.id}`,
              receiptNumber: t.nomor_struk || `POS/${t.id}`,
              sessionId: t.sesi_id || "POS/2026/10/00376",
              createdAt: dateStr,
              cashierName: t.nama_kasir || "Kasir Apotek",
              customerName: t.nama_pelanggan || "Pelanggan Umum",
              pricingMode: t.mode_tarif === "resep" ? "resep" : "non_resep",
              paymentMethod:
                t.metode_bayar === "cash"
                  ? "Tunai (Cash)"
                  : t.metode_bayar === "qris"
                  ? "QRIS Apotek"
                  : t.metode_bayar === "transfer"
                  ? "Transfer Bank (BCA)"
                  : t.metode_bayar || "Non-Tunai",
              totalAmount: Number(t.total_belanja || 0),
              status: "paid",
              itemsCount:
                lines.length > 0
                  ? lines.reduce((acc: number, l: any) => acc + Number(l.jumlah_item || 1), 0)
                  : 1,
              rawItems: lines,
            }
          })
          setOrders(mappedReal)
        }
      } catch (err) {
        console.warn("Gagal memuat transaksi kasir dari Supabase:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadTransactions()
  }, [])

  const handleOpenReceipt = (order: OrderRowData) => {
    setSelectedOrder(order)
    setReceiptModalOpen(true)
  }

  const handleBulkExport = (selected: OrderRowData[]) => {
    exportToXlsx(
      `Riwayat_Order_POS_Terpilih_${new Date().toISOString().slice(0, 10)}.xlsx`,
      [
        { key: "orderNumber", label: "Referensi Order" },
        { key: "receiptNumber", label: "Nomor Struk" },
        { key: "sessionId", label: "Sesi Kasir" },
        { key: "createdAt", label: "Tanggal & Jam" },
        { key: "cashierName", label: "Kasir" },
        { key: "customerName", label: "Pelanggan" },
        {
          key: "pricingMode",
          label: "Tarif",
          format: (v) => (v === "resep" ? "Resep Dokter" : "Non-Resep"),
        },
        { key: "paymentMethod", label: "Metode Bayar" },
        { key: "totalAmount", label: "Total (Rp)" },
        { key: "status", label: "Status" },
      ],
      selected,
      "Riwayat Order"
    )
  }

  // Ekspor Seluruh Riwayat Order Kasir ke Spreadsheet Excel (.xlsx) / CSV
  const handleExportAllOrders = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToXlsx(
      `Riwayat_Order_POS_Semua_${today}.xlsx`,
      [
        { key: "orderNumber", label: "Referensi Order" },
        { key: "receiptNumber", label: "Nomor Struk" },
        { key: "sessionId", label: "Sesi Kasir" },
        { key: "createdAt", label: "Tanggal & Jam" },
        { key: "cashierName", label: "Kasir" },
        { key: "customerName", label: "Pelanggan" },
        {
          key: "pricingMode",
          label: "Tarif",
          format: (v) => (v === "resep" ? "Resep Dokter" : "Non-Resep"),
        },
        { key: "paymentMethod", label: "Metode Bayar" },
        { key: "totalAmount", label: "Total (Rp)" },
        { key: "status", label: "Status" },
      ],
      orders,
      "Semua Order"
    )
  }

  // Unduh Template Format Excel (.xlsx) untuk Impor Riwayat Transaksi Kasir
  const handleDownloadTemplate = () => {
    downloadTemplateXlsx(
      "template_riwayat_order_pos.xlsx",
      [
        { key: "orderNumber", label: "Referensi Order", sample: "POS-2001", required: true },
        { key: "receiptNumber", label: "Nomor Struk", sample: "POS/20261011-2001" },
        { key: "cashierName", label: "Nama Kasir", sample: "Siti Rahma (Kasir Shift 2)", required: true },
        { key: "customerName", label: "Pelanggan", sample: "Pelanggan Umum" },
        { key: "pricingMode", label: "Mode Tarif", sample: "non_resep", description: "non_resep / resep" },
        { key: "paymentMethod", label: "Metode Bayar", sample: "cash", description: "cash / qris / transfer" },
        { key: "totalAmount", label: "Total Belanja", sample: 75000, required: true },
        { key: "date", label: "Tanggal & Jam", sample: "11/10/2026 14:30" },
      ],
      "Template Order POS"
    )
  }

  // Impor Riwayat Transaksi Kasir dari Berkas Excel / CSV / Odoo pos.order
  const handleImportOrders = async (rows: Record<string, string>[]) => {
    const newItems: Array<{
      orderNumber: string
      receiptNumber: string
      cashierName: string
      customerName: string
      pricingMode?: "non_resep" | "resep"
      paymentMethod?: string
      subtotal: number
      tax?: number
      totalAmount: number
      createdAt?: string
    }> = []

    for (const row of rows) {
      const orderNumber = (
        getRowValue(row, "Referensi Order", "nomor_order", "orderNumber", "pos_reference", "Reference", "Order Reference", "Name") ||
        `POS-${Date.now().toString().slice(-4)}`
      ).trim()

      const receiptNumber = (
        getRowValue(row, "Nomor Struk", "nomor_struk", "receiptNumber", "Receipt Number") ||
        `POS/${orderNumber}`
      ).trim()

      const cashierName = (
        getRowValue(row, "Nama Kasir", "Kasir", "cashier", "user_id", "Cashier", "Salesperson") ||
        "Kasir Apotek"
      ).trim()
      const customerName = (
        getRowValue(row, "Pelanggan", "Nama Pelanggan", "partner_id", "Customer") ||
        "Pelanggan Umum"
      ).trim()
      const rawMode = (
        getRowValue(row, "Mode Tarif", "Tarif", "pricingMode") || ""
      ).toLowerCase()
      const pricingMode: "non_resep" | "resep" = rawMode.includes("resep") ? "resep" : "non_resep"
      const rawMethod = (
        getRowValue(row, "Metode Bayar", "Metode", "paymentMethod", "Payment Method") || "cash"
      ).toLowerCase()
      const paymentMethod = rawMethod.includes("qris") ? "qris" : rawMethod.includes("transfer") ? "transfer" : "cash"
      const totalAmount = Number(
        getRowValue(row, "Total Belanja", "Total", "totalAmount", "amount_total", "Total (Rp)") || 0
      )
      const rawDate = (
        getRowValue(row, "Tanggal & Jam", "Tanggal", "date_order", "Order Date", "Date") || ""
      ).trim()

      newItems.push({
        orderNumber,
        receiptNumber,
        cashierName,
        customerName,
        pricingMode,
        paymentMethod,
        subtotal: totalAmount,
        tax: 0,
        totalAmount,
        createdAt: rawDate ? new Date(rawDate).toISOString() : new Date().toISOString(),
      })
    }

    if (newItems.length > 0) {
      const success = await posService.importTransactionsBulk(newItems)
      if (success) {
        const realData = await posService.getTransactions()
        if (realData && realData.length > 0) {
          const mappedReal: OrderRowData[] = realData.map((t: any) => {
            const rawDate = t.created_at || t.dibuat_pada
            const d = rawDate ? new Date(rawDate) : new Date()
            const dateStr = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
            const lines = Array.isArray(t.baris_transaksi_kasir) ? t.baris_transaksi_kasir : []
            return {
              id: String(t.id),
              orderNumber: t.nomor_order || `POS-${t.id}`,
              receiptNumber: t.nomor_struk || `POS/${t.id}`,
              sessionId: t.sesi_id || "POS/2026/10/00376",
              createdAt: dateStr,
              cashierName: t.nama_kasir || "Kasir Apotek",
              customerName: t.nama_pelanggan || "Pelanggan Umum",
              pricingMode: t.mode_tarif === "resep" ? "resep" : "non_resep",
              paymentMethod:
                t.metode_bayar === "cash"
                  ? "Tunai (Cash)"
                  : t.metode_bayar === "qris"
                  ? "QRIS Apotek"
                  : t.metode_bayar === "transfer"
                  ? "Transfer Bank (BCA)"
                  : t.metode_bayar || "Non-Tunai",
              totalAmount: Number(t.total_belanja || 0),
              status: "paid",
              itemsCount: lines.length > 0 ? lines.reduce((acc: number, l: any) => acc + Number(l.jumlah_item || 1), 0) : 1,
              rawItems: lines,
            }
          })
          setOrders([
            ...mappedReal,
            ...GENERATED_ORDERS_DATA.filter((g) => !mappedReal.some((m) => m.orderNumber === g.orderNumber)),
          ])
        }
      }
    }
  }

  const columns = React.useMemo<ColumnDef<OrderRowData>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Pilih semua baris"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Pilih baris"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40,
      },
      {
        accessorKey: "orderNumber",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 text-xs font-semibold text-foreground hover:bg-transparent cursor-pointer"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Referensi Order
            <ArrowUpDown className="ml-1.5 size-3 text-muted-foreground" />
          </Button>
        ),
        cell: ({ row }) => {
          const ref = row.original.receiptNumber || row.original.orderNumber
          const queueNum = row.original.orderNumber.replace(/^(POS-|ORD-)/, "")
          return (
            <button
              type="button"
              onClick={() => handleOpenReceipt(row.original)}
              className="font-mono text-xs font-semibold text-foreground hover:text-emerald-600 hover:underline cursor-pointer text-left transition-colors flex items-center gap-1.5"
            >
              <span>{ref}</span>
              {queueNum && queueNum !== ref && (
                <span className="font-sans text-[10px] px-1.5 py-0.2 rounded border border-border text-muted-foreground font-normal">
                  #{queueNum}
                </span>
              )}
            </button>
          )
        },
        size: 160,
      },
      {
        accessorKey: "sessionId",
        header: "Sesi Kasir",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.sessionId}
          </span>
        ),
        size: 140,
      },
      {
        accessorKey: "createdAt",
        header: "Tanggal & Jam",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.createdAt}
          </span>
        ),
        size: 130,
      },
      {
        accessorKey: "cashierName",
        header: "Kasir",
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground">
            {row.original.cashierName}
          </span>
        ),
        size: 160,
      },
      {
        accessorKey: "customerName",
        header: "Pelanggan",
        cell: ({ row }) => (
          <span className="text-xs text-foreground truncate block max-w-[200px]" title={row.original.customerName}>
            {row.original.customerName}
          </span>
        ),
        size: 180,
      },
      {
        accessorKey: "paymentMethod",
        header: "Metode Bayar",
        cell: ({ row }) => (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border border-border bg-muted/60 text-foreground">
            {row.original.paymentMethod}
          </span>
        ),
        size: 140,
      },
      {
        accessorKey: "totalAmount",
        header: ({ column }) => (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              className="-mr-3 h-8 text-xs font-semibold text-foreground hover:bg-transparent cursor-pointer"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Total Transaksi
              <ArrowUpDown className="ml-1.5 size-3 text-muted-foreground" />
            </Button>
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-right font-mono font-semibold text-xs text-foreground pr-1">
            Rp {row.original.totalAmount.toLocaleString("id-ID")}
          </div>
        ),
        size: 140,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: () => (
          <div className="text-center">
            <StatusBadge variant="success">Lunas</StatusBadge>
          </div>
        ),
        size: 90,
      },
      {
        id: "actions",
        header: () => null,
        size: 42,
        minSize: 40,
        maxSize: 45,
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    aria-label="Opsi tindakan order"
                  />
                }
              >
                <MoreVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  onClick={() => handleOpenReceipt(row.original)}
                  className="cursor-pointer text-xs gap-2"
                >
                  <Receipt className="size-3.5" />
                  <span>Cetak Struk</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Penjualan
          </h2>
        </div>

        {allowImportExport && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsImportOpen(true)}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
              title="Impor riwayat order kasir dari berkas CSV/Excel"
              aria-label="Impor Riwayat Order"
            >
              <Upload className="size-3.5" />
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportAllOrders}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
              title="Ekspor seluruh riwayat order POS ke spreadsheet CSV"
              aria-label="Ekspor Riwayat Order"
            >
              <Download className="size-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Main Reusable DataTable dengan Resizable Column */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={orders}
          searchKey="orderNumber"
          searchPlaceholder="Cari nomor order atau referensi..."
          defaultPageSize={20}
          isLoading={isLoading}
          renderBulkActions={(selectedRows) =>
            allowImportExport ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkExport(selectedRows)}
                className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
              >
                <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                Ekspor Terpilih
              </Button>
            ) : null
          }
        />
      </div>

      {/* Modal Preview Struk Kasir */}
      {selectedOrder && (
        <ActionModal
          open={receiptModalOpen}
          onOpenChange={setReceiptModalOpen}
          title={`Struk Kasir: ${selectedOrder.orderNumber}`}
          description={`Diterbitkan oleh ${selectedOrder.cashierName} • ${selectedOrder.createdAt}`}
          confirmLabel="Cetak"
          onConfirm={() => window.print()}
        >
          <div className="flex justify-center p-2 bg-neutral-100 dark:bg-neutral-900 rounded-lg">
            <PosThermalReceipt
              items={
                selectedOrder.rawItems && selectedOrder.rawItems.length > 0
                  ? selectedOrder.rawItems.map((it: any) => ({
                      product: {
                        id: String(it.produk_id || it.id || "prod-item"),
                        name: it.nama_produk || "Obat Farmasi",
                        sku: "MED-001",
                        barcode: "",
                        category: "Farmasi",
                        uom: it.satuan_uom || "Pcs",
                        buyPrice: Math.round(Number(it.harga_satuan || 0) * 0.7),
                        sellPrice: Number(it.harga_satuan || 0),
                        stock: 100,
                        minStock: 10,
                        maxStock: 500,
                        location: "Rak Utama",
                        status: "available" as const,
                      },
                      qty: Number(it.jumlah_item || 1),
                      unitPrice: Number(it.harga_satuan || 0),
                      discountPercent: Number(it.diskon_persen || 0),
                    }))
                  : [
                      {
                        product: {
                          id: "prod-item-1",
                          name:
                            selectedOrder.pricingMode === "resep"
                              ? "Racikan Resep Dokter / Obat Keras"
                              : "Obat Bebas & Kebutuhan Farmasi",
                          sku: "MED-001",
                          barcode: "",
                          category: "Farmasi",
                          uom: "Pcs",
                          buyPrice: Math.round(selectedOrder.totalAmount * 0.7),
                          sellPrice: selectedOrder.totalAmount,
                          stock: 100,
                          minStock: 10,
                          maxStock: 500,
                          location: "Rak Utama",
                          status: "available" as const,
                        },
                        qty: 1,
                        unitPrice: selectedOrder.totalAmount,
                        discountPercent: 0,
                      },
                    ]
              }
              subtotal={selectedOrder.totalAmount}
              tax={0}
              total={selectedOrder.totalAmount}
              orderNumber={selectedOrder.orderNumber}
              receiptNumber={selectedOrder.receiptNumber}
              date={selectedOrder.createdAt}
              cashierName={selectedOrder.cashierName}
              customerName={selectedOrder.customerName}
              pricingMode={selectedOrder.pricingMode}
              paymentMethod={
                selectedOrder.paymentMethod.toLowerCase().includes("tunai") ? "cash" : "card"
              }
              cashTendered={selectedOrder.totalAmount}
              changeDue={0}
              pharmacyName={
                settings.receipt?.headerLine || settings.company?.name || "OperoPOS Farma"
              }
              pharmacyAddress={
                settings.company?.address || "Jalan Wonorejo Selatan I Kav 102"
              }
              pharmacyPhone={settings.company?.phone || "081245712002"}
              showLogo={settings.receipt?.showLogo ?? true}
              logoUrl={settings.receipt?.logoUrl || settings.company?.logoUrl}
            />
          </div>
        </ActionModal>
      )}

      {/* Import Modal */}
      <ImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        title="Impor Riwayat Order Kasir POS"
        description="Unggah berkas CSV atau spreadsheet Excel untuk menambahkan rekaman riwayat transaksi penjualan kasir (pos.order)."
        templateFilename="template_riwayat_order_pos.xlsx"
        onDownloadTemplate={handleDownloadTemplate}
        onImportData={handleImportOrders}
        requiredHeaders={["Referensi Order", "Total Belanja"]}
      />
    </div>
  )
}

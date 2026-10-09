import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Check,
  PackageCheck,
  Download,
  Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DataTable,
  StatusBadge,
  ActionModal,
  DatePicker,
  ImportModal,
  ResponsiveTabs,
} from "@/components/common"
import { exportToCsv, downloadTemplate } from "@/lib/spreadsheet"
import { cn } from "@/lib/utils"
import {
  type Product,
  type StockReceipt,
  type StockAdjustmentItem,
} from "@/data/mockData"
import { inventoryService } from "@/services/inventoryService"
import { productsService } from "@/services/productsService"
import { useSettings } from "@/hooks/useSettings"

export function InventoryModule() {
  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true

  const [activeTab, setActiveTab] = React.useState<"stock" | "receipts" | "opname">("stock")
  const [products, setProducts] = React.useState<Product[]>([])
  const [receipts, setReceipts] = React.useState<StockReceipt[]>([])
  const [adjustments, setAdjustments] = React.useState<StockAdjustmentItem[]>([])
  const [isAdjustmentSuccessOpen, setIsAdjustmentSuccessOpen] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)

  // Muat data produk dan penerimaan dari Supabase (dengan in-memory caching)
  React.useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        const [prodList, receiptList] = await Promise.all([
          productsService.getProducts(),
          inventoryService.getStockReceipts(),
        ])
        if (prodList && prodList.length > 0) {
          setProducts(prodList)
          setAdjustments(
            prodList.map((p) => ({
              id: `adj-${p.id}`,
              productId: p.id,
              productName: p.name,
              sku: p.sku,
              location: p.location,
              onHandQty: p.stock,
              countedQty: p.stock,
              difference: 0,
              uom: p.uom,
            }))
          )
        }
        if (receiptList && receiptList.length > 0) {
          setReceipts(receiptList)
        } else {
          setReceipts([
            {
              id: "rcp-demo-1",
              receiptNumber: "WH/IN/0001",
              poNumber: "PO/2026/001",
              vendorName: "PT Kimia Farma Trading & Distribution",
              date: "04/10/2026",
              status: "ready",
              items: [
                {
                  productId: "prod-1",
                  productName: "Paracetamol 500mg Tablet",
                  demandQty: 50,
                  doneQty: 0,
                  uom: "Strip",
                },
              ],
            },
          ])
        }
      } catch (err) {
        console.error("Gagal memuat data persediaan dari Supabase:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  // Receipt validate modal state
  interface ValidationItemState {
    productId: string
    productName: string
    demandQty: number
    doneQty: number
    uom: string
    batchNumber: string
    expiryDate: string
  }
  const [selectedReceipt, setSelectedReceipt] = React.useState<StockReceipt | null>(null)
  const [isValidateOpen, setIsValidateOpen] = React.useState(false)
  const [isStockImportOpen, setIsStockImportOpen] = React.useState(false)
  const [isOpnameImportOpen, setIsOpnameImportOpen] = React.useState(false)
  const [validationItems, setValidationItems] = React.useState<ValidationItemState[]>([])

  // Validate receiving goods (dengan Batch Number & Expired Date Farmasi per obat)
  const handleValidateReceipt = async () => {
    if (!selectedReceipt) return

    const receiptItemsToUpdate = validationItems.map((item) => ({
      productId: item.productId,
      doneQty: item.doneQty || item.demandQty,
      batchNumber: item.batchNumber,
      expiryDate: item.expiryDate,
    }))

    await inventoryService.validateReceipt(selectedReceipt.id, receiptItemsToUpdate)

    setReceipts((prev) =>
      prev.map((r) =>
        r.id === selectedReceipt.id
          ? {
              ...r,
              status: "done",
              items: r.items.map((item) => {
                const updated = receiptItemsToUpdate.find((u) => String(u.productId) === String(item.productId))
                return updated
                  ? { ...item, doneQty: updated.doneQty, batchNumber: updated.batchNumber, expiryDate: updated.expiryDate }
                  : item
              }),
            }
          : r
      )
    )

    // Automatically increase product stock in internal warehouse!
    setProducts((prev) =>
      prev.map((p) => {
        const itemReceived = receiptItemsToUpdate.find((i) => String(i.productId) === String(p.id))
        if (itemReceived) {
          const added = itemReceived.doneQty
          const newStock = p.stock + added
          return {
            ...p,
            stock: newStock,
            status: newStock > p.minStock ? "available" : "low_stock",
          }
        }
        return p
      })
    )

    setIsValidateOpen(false)
  }

  // Update stock opname counted qty
  const handleCountChange = (id: string, counted: number) => {
    setAdjustments((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const diff = counted - item.onHandQty
          return { ...item, countedQty: counted, difference: diff }
        }
        return item
      })
    )
  }

  // Apply stock opname adjustment to real products
  const handleApplyAdjustment = async () => {
    await inventoryService.saveStockAdjustment(adjustments)

    setProducts((prev) =>
      prev.map((p) => {
        const adj = adjustments.find((a) => a.productId === p.id)
        if (adj) {
          return {
            ...p,
            stock: adj.countedQty,
            status: adj.countedQty > p.minStock ? "available" : adj.countedQty > 0 ? "low_stock" : "out_of_stock",
          }
        }
        return p
      })
    )
    setIsAdjustmentSuccessOpen(true)
  }

  // Ekspor Saldo Stok Fisik
  const handleExportStock = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToCsv(
      `saldo_stok_gudang_${today}`,
      [
        { key: "sku", label: "Kode SKU" },
        { key: "name", label: "Nama Produk Obat" },
        { key: "category", label: "Kategori" },
        { key: "location", label: "Lokasi Rak" },
        { key: "stock", label: "Stok On-Hand", format: (v) => v || 0 },
        { key: "uom", label: "Satuan" },
        { key: "minStock", label: "Min Stok", format: (v) => v ?? 10 },
        { key: "maxStock", label: "Max Stok", format: (v) => v ?? 200 },
        {
          key: "status",
          label: "Status Saldo",
          format: (v) => (v === "available" ? "Tersedia" : v === "low_stock" ? "Stok Kritis" : "Habis"),
        },
      ],
      products
    )
  }

  // Unduh Template Format Saldo Stok Fisik Odoo (stock.quant)
  const handleDownloadStockTemplate = () => {
    downloadTemplate(
      "template_impor_saldo_stok_odoo",
      [
        { key: "sku", label: "Kode SKU", sample: "SKU-001", required: true },
        { key: "name", label: "Nama Produk Obat", sample: "Paracetamol 500mg Tablet", required: true },
        { key: "location", label: "Lokasi Rak", sample: "Rak A-01" },
        { key: "stock", label: "Stok On-Hand", sample: 150, required: true },
        { key: "uom", label: "Satuan", sample: "Strip" },
        { key: "minStock", label: "Min Stok", sample: 10 },
        { key: "maxStock", label: "Max Stok", sample: 200 },
      ],
      products.slice(0, 3).map((p) => ({
        sku: p.sku,
        name: p.name,
        location: p.location,
        stock: p.stock,
        uom: p.uom,
        minStock: p.minStock,
        maxStock: p.maxStock,
      }))
    )
  }

  // Impor Saldo Stok Fisik dari Berkas CSV Odoo (stock.quant)
  const handleImportStock = async (rows: Record<string, string>[]) => {
    const updatedProducts: Product[] = [...products]
    let matchCount = 0

    for (const row of rows) {
      const sku = (row["Kode SKU"] || row["kode_sku"] || row["sku"] || row["default_code"] || "").trim()
      const name = (row["Nama Produk Obat"] || row["Nama Produk"] || row["product_id"] || row["name"] || "").trim()
      const rawStock = row["Stok On-Hand"] || row["Stok"] || row["stok"] || row["quantity"] || row["stock"]
      const location = (row["Lokasi Rak"] || row["location_id"] || row["location"] || "").trim()
      const minStockRaw = row["Min Stok"] || row["min_stock"] || row["stok_minimum"]
      const maxStockRaw = row["Max Stok"] || row["max_stock"] || row["stok_maksimum"]
      const uom = (row["Satuan"] || row["uom"] || row["product_uom_id"] || "").trim()

      if (!sku && !name) continue
      if (rawStock === undefined || rawStock === "") continue

      const stockVal = Math.max(0, Number(rawStock) || 0)
      const minStockVal = minStockRaw !== undefined && minStockRaw !== "" ? Number(minStockRaw) : undefined
      const maxStockVal = maxStockRaw !== undefined && maxStockRaw !== "" ? Number(maxStockRaw) : undefined

      const targetIndex = updatedProducts.findIndex((p) =>
        (sku && p.sku.toLowerCase() === sku.toLowerCase()) ||
        (name && p.name.toLowerCase() === name.toLowerCase())
      )

      if (targetIndex !== -1) {
        const current = updatedProducts[targetIndex]
        const finalMinStock = minStockVal !== undefined && !isNaN(minStockVal) ? minStockVal : current.minStock
        const finalMaxStock = maxStockVal !== undefined && !isNaN(maxStockVal) ? maxStockVal : current.maxStock
        const finalLocation = location || current.location
        const finalUom = uom || current.uom
        const finalStatus: Product["status"] =
          stockVal <= 0 ? "out_of_stock" : stockVal <= finalMinStock ? "low_stock" : "available"

        const updated: Product = {
          ...current,
          stock: stockVal,
          minStock: finalMinStock,
          maxStock: finalMaxStock,
          location: finalLocation,
          uom: finalUom,
          status: finalStatus,
        }

        updatedProducts[targetIndex] = updated
        matchCount++

        try {
          const numId = Number(current.id)
          if (!isNaN(numId)) {
            await productsService.updateProduct(numId, {
              stok: stockVal,
              lokasi_rak: finalLocation,
              stok_minimum: finalMinStock,
              stok_maksimum: finalMaxStock,
              satuan_uom: finalUom,
              status: finalStatus,
            })
          }
        } catch (e) {
          console.warn("Gagal update stok produk ke database:", e)
        }
      } else {
        const finalMinStock = minStockVal !== undefined && !isNaN(minStockVal) ? minStockVal : 10
        const finalMaxStock = maxStockVal !== undefined && !isNaN(maxStockVal) ? maxStockVal : 200
        const finalLocation = location || "Rak A-01"
        const finalUom = uom || "Strip"
        const finalStatus: Product["status"] =
          stockVal <= 0 ? "out_of_stock" : stockVal <= finalMinStock ? "low_stock" : "available"

        const newProd: Product = {
          id: `prod-${Date.now()}-${matchCount}`,
          sku: sku || `SKU-${Date.now().toString().slice(-4)}`,
          barcode: "",
          name: name || "Produk Farmasi Baru",
          category: "Obat Bebas",
          uom: finalUom,
          buyPrice: 0,
          buyPriceWithPpn: 0,
          marginPercent: 25,
          sellPrice: 0,
          marginPrescriptionPercent: 20,
          prescriptionPrice: 0,
          stock: stockVal,
          minStock: finalMinStock,
          maxStock: finalMaxStock,
          location: finalLocation,
          status: finalStatus,
        }

        updatedProducts.push(newProd)
        matchCount++
      }
    }

    if (matchCount === 0) {
      throw new Error("Tidak ditemukan kolom 'Kode SKU' atau 'Nama Produk Obat' yang valid dalam berkas.")
    }

    setProducts(updatedProducts)
    setAdjustments(
      updatedProducts.map((p) => ({
        id: `adj-${p.id}`,
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        location: p.location,
        onHandQty: p.stock,
        countedQty: p.stock,
        difference: 0,
        uom: p.uom,
      }))
    )
  }

  // Ekspor Rekap Surat Jalan Penerimaan Barang
  const handleExportReceipts = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToCsv(
      `surat_jalan_penerimaan_${today}`,
      [
        { key: "receiptNumber", label: "Nomor Surat Jalan" },
        { key: "poNumber", label: "Sumber PO" },
        { key: "vendorName", label: "Pemasok (PBF)" },
        { key: "date", label: "Tanggal Tiba" },
        {
          key: "status",
          label: "Status Penerimaan",
          format: (v) => (v === "done" ? "Selesai" : v === "backorder" ? "Backorder" : "Menunggu Truk"),
        },
      ],
      receipts
    )
  }

  // Ekspor Lembar Hitung Fisik Stock Opname (Count Sheet)
  const handleExportCountSheet = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToCsv(
      `lembar_hitung_stock_opname_${today}`,
      [
        { key: "sku", label: "Kode SKU" },
        { key: "productName", label: "Nama Produk Obat" },
        { key: "location", label: "Lokasi Rak" },
        { key: "uom", label: "Satuan" },
        { key: "onHandQty", label: "Stok Sistem (On-Hand)" },
        { key: "countedQty", label: "Hasil Hitung Fisik" },
      ],
      adjustments
    )
  }

  // Unduh Template Format Opname
  const handleDownloadOpnameTemplate = () => {
    downloadTemplate(
      "template_hasil_stock_opname",
      [
        { key: "sku", label: "Kode SKU", sample: "SKU-001", required: true },
        { key: "productName", label: "Nama Produk Obat", sample: "Paracetamol 500mg Tablet" },
        { key: "location", label: "Lokasi Rak", sample: "Rak A-01" },
        { key: "uom", label: "Satuan", sample: "Strip" },
        { key: "countedQty", label: "Hasil Hitung Fisik", sample: 48, required: true },
      ],
      adjustments.slice(0, 3).map((a) => ({
        sku: a.sku,
        productName: a.productName,
        location: a.location,
        uom: a.uom,
        countedQty: a.countedQty,
      }))
    )
  }

  // Impor Hasil Hitung Fisik Opname dari Berkas CSV
  const handleImportOpname = (rows: Record<string, string>[]) => {
    const countMap = new Map<string, number>()
    for (const row of rows) {
      const sku = (row["Kode SKU"] || row["kode_sku"] || row["sku"] || "").trim().toLowerCase()
      const rawCount =
        row["Hasil Hitung Fisik"] ||
        row["Hitung Fisik"] ||
        row["countedQty"] ||
        row["counted_qty"] ||
        row["Jumlah Fisik"]

      if (sku && rawCount !== undefined && rawCount !== "") {
        const num = Number(rawCount)
        if (!isNaN(num)) {
          countMap.set(sku, num)
        }
      }
    }

    if (countMap.size === 0) {
      throw new Error("Tidak ditemukan kolom 'Kode SKU' dan 'Hasil Hitung Fisik' yang valid dalam berkas.")
    }

    setAdjustments((prev) =>
      prev.map((item) => {
        const key = item.sku.toLowerCase()
        if (countMap.has(key)) {
          const counted = countMap.get(key)!
          return {
            ...item,
            countedQty: counted,
            difference: counted - item.onHandQty,
          }
        }
        return item
      })
    )
  }

  // Stock table columns
  const stockColumns: ColumnDef<Product>[] = [
    {
      accessorKey: "sku",
      header: "Kode SKU",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-foreground">
          {row.getValue("sku")}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: "Nama Produk Obat",
      size: 250,
      minSize: 180,
      cell: ({ row }) => (
        <div className="font-medium text-foreground text-xs truncate">
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: "Kategori",
      size: 140,
      minSize: 110,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("category")}
        </span>
      ),
    },
    {
      accessorKey: "location",
      header: "Lokasi Rak",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-foreground font-medium">
          {row.getValue("location")}
        </span>
      ),
    },
    {
      accessorKey: "stock",
      header: "Stok On-Hand",
      size: 120,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-foreground font-bold">
          {row.original.stock} {row.original.uom}
        </span>
      ),
    },
    {
      accessorKey: "minStock",
      header: "Min / Max",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.minStock} / {row.original.maxStock}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status Saldo",
      size: 120,
      minSize: 100,
      cell: ({ row }) => {
        const s = row.getValue("status") as string
        if (s === "available") return <StatusBadge variant="success">Tersedia</StatusBadge>
        if (s === "low_stock") return <StatusBadge variant="warning">Stok Kritis</StatusBadge>
        return <StatusBadge variant="danger">Habis</StatusBadge>
      },
    },
  ]

  // Receipt table columns
  const receiptColumns: ColumnDef<StockReceipt>[] = [
    {
      accessorKey: "receiptNumber",
      header: "Nomor Surat Jalan",
      size: 150,
      minSize: 120,
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-foreground">
          {row.getValue("receiptNumber")}
        </span>
      ),
    },
    {
      accessorKey: "poNumber",
      header: "Sumber PO",
      size: 140,
      minSize: 110,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue("poNumber")}
        </span>
      ),
    },
    {
      accessorKey: "vendorName",
      header: "Pemasok (PBF)",
      size: 240,
      minSize: 180,
      cell: ({ row }) => (
        <div className="font-medium text-foreground text-xs truncate">
          {row.getValue("vendorName")}
        </div>
      ),
    },
    {
      accessorKey: "date",
      header: "Tanggal Tiba",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue("date")}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status Penerimaan",
      size: 130,
      minSize: 100,
      cell: ({ row }) => {
        const s = row.getValue("status") as string
        if (s === "done") return <StatusBadge variant="success">Selesai</StatusBadge>
        if (s === "backorder") return <StatusBadge variant="warning">Backorder</StatusBadge>
        return <StatusBadge variant="neutral">Menunggu Truk</StatusBadge>
      },
    },
    {
      id: "actions",
      header: "Aksi",
      size: 110,
      minSize: 90,
      cell: ({ row }) => {
        const isDone = row.original.status === "done"
        return (
          <Button
            size="sm"
            variant={isDone ? "outline" : "default"}
            disabled={isDone}
            onClick={() => {
              setSelectedReceipt(row.original)
              setValidationItems(
                row.original.items.map((it) => ({
                  productId: it.productId,
                  productName: it.productName,
                  demandQty: it.demandQty,
                  doneQty: it.doneQty > 0 ? it.doneQty : it.demandQty,
                  uom: it.uom,
                  batchNumber: it.batchNumber || `BATCH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
                  expiryDate: it.expiryDate || new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10),
                }))
              )
              setIsValidateOpen(true)
            }}
            className={cn("h-7 px-2.5 text-[11px]", !isDone && "bg-emerald-600 hover:bg-emerald-700 text-white")}
          >
            {isDone ? "Terverifikasi" : "Validasi Fisik"}
          </Button>
        )
      },
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Stok Persediaan & Operasi Gudang (Inventory)
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {allowImportExport && activeTab === "stock" && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsStockImportOpen(true)}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                title="Impor Saldo Stok Gudang dari CSV/Excel (Odoo stock.quant)"
              >
                <Upload className="size-3.5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportStock}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                title="Ekspor Saldo Stok Gudang ke CSV/Excel"
              >
                <Download className="size-3.5" />
              </Button>
            </>
          )}

          {allowImportExport && activeTab === "receipts" && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportReceipts}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
              title="Ekspor Rekap Surat Jalan ke CSV/Excel"
            >
              <Download className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Tabs Bar (Responsive: Dropdown di Mobile, Clean Underline di Desktop) */}
      <ResponsiveTabs
        tabs={[
          { id: "stock", label: `Saldo Stok Fisik (${products.length})` },
          { id: "receipts", label: `Penerimaan Barang / Surat Jalan (${receipts.length})` },
          { id: "opname", label: "Stock Opname & Audit Fisik" },
        ]}
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab as "stock" | "receipts" | "opname")}
      />

      {/* Active Tab View Container with subtle entrance transition */}
      <div key={activeTab} className="animate-in fade-in-0 duration-200 ease-out">
        {/* Tab 1: Saldo Stok Fisik */}
        {activeTab === "stock" && (
          <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
            <DataTable
              columns={stockColumns}
              data={products}
              searchKey="name"
              searchPlaceholder="Cari nama produk obat di gudang..."
              isLoading={isLoading}
            />
          </div>
        )}

        {/* Tab 2: Penerimaan Barang (Incoming Receipts) */}
        {activeTab === "receipts" && (
          <div className="flex flex-col gap-4">
            <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
              <DataTable
                columns={receiptColumns}
                data={receipts}
                searchKey="vendorName"
                searchPlaceholder="Cari pemasok atau nomor surat jalan..."
                isLoading={isLoading}
              />
            </div>
          </div>
        )}

        {/* Tab 3: Stock Opname & Audit */}
        {activeTab === "opname" && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border border-border bg-card">
              <div>
                <h3 className="text-xs font-semibold text-foreground">Audit Fisik Rak Apotek (Stock Opname)</h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Masukkan jumlah riil yang dihitung di rak. Selisih akan otomatis dihitung dan dibukukan ke jurnal penyesuaian.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {allowImportExport && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleExportCountSheet}
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                      title="Unduh Lembar Kerja Hitung Fisik Rak"
                    >
                      <Download className="size-3.5" />
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsOpnameImportOpen(true)}
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                      title="Impor Hasil Hitungan Fisik dari Spreadsheet CSV"
                    >
                      <Upload className="size-3.5" />
                    </Button>
                  </>
                )}

                <Button
                  size="sm"
                  onClick={handleApplyAdjustment}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 cursor-pointer shadow-xs"
                >
                  <Check className="size-3.5 mr-1.5" />
                  Terapkan Penyesuaian
                </Button>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg overflow-hidden shadow-xs">
              <table className="w-full text-xs">
                <thead className="bg-transparent border-b border-border text-muted-foreground font-medium">
                  <tr>
                    <th className="p-3 text-left">SKU</th>
                    <th className="p-3 text-left">Nama Obat</th>
                    <th className="p-3 text-left">Lokasi Rak</th>
                    <th className="p-3 text-right">Stok Sistem (On-Hand)</th>
                    <th className="p-3 text-right">Hitungan Fisik (Counted)</th>
                    <th className="p-3 text-right">Selisih (Difference)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {adjustments.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/20">
                      <td className="p-3 font-semibold text-foreground">{item.sku}</td>
                      <td className="p-3 font-sans font-medium text-foreground">{item.productName}</td>
                      <td className="p-3 text-muted-foreground">{item.location}</td>
                      <td className="p-3 text-right font-bold text-foreground">
                        {item.onHandQty} {item.uom}
                      </td>
                      <td className="p-3 text-right">
                        <Input
                          type="number"
                          value={item.countedQty}
                          onChange={(e) => handleCountChange(item.id, Number(e.target.value))}
                          className="w-24 h-7 text-right font-mono text-xs ml-auto inline-block"
                        />
                      </td>
                      <td
                        className={`p-3 text-right font-bold ${
                          item.difference === 0
                            ? "text-muted-foreground"
                            : item.difference < 0
                            ? "text-red-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {item.difference > 0 ? `+${item.difference}` : item.difference} {item.uom}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Validate Receipt Modal */}
      {selectedReceipt && (
        <ActionModal
          open={isValidateOpen}
          onOpenChange={setIsValidateOpen}
          size="4xl"
          title={
            <div className="flex items-center gap-2 pr-8">
              <PackageCheck className="size-4 text-emerald-600" />
              <span className="text-sm font-semibold">Validasi Barang Masuk Gudang</span>
            </div>
          }
          description={`Surat Jalan: ${selectedReceipt.receiptNumber} dari ${selectedReceipt.vendorName}`}
          confirmLabel="Validasi & Masukkan ke Stok"
          onConfirm={handleValidateReceipt}
        >
          <div className="space-y-3.5 pt-1">
            <div className="text-xs text-muted-foreground">
              Periksa fisik barang dari distributor. Masukkan kuantiti riil yang diterima, nomor batch pabrikan, dan tanggal kedaluwarsa untuk tiap item obat:
            </div>

            <div className="border border-border rounded-md overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-transparent border-b border-border text-muted-foreground font-medium">
                  <tr>
                    <th className="p-2.5 text-left min-w-[200px]">Nama Obat</th>
                    <th className="p-2.5 text-center w-24">Kebutuhan</th>
                    <th className="p-2.5 text-center w-28">Diterima Riil</th>
                    <th className="p-2.5 text-left w-40">Nomor Batch (Lot)</th>
                    <th className="p-2.5 text-left w-48">Kedaluwarsa (ED)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {validationItems.map((item, idx) => (
                    <tr key={`${item.productId}-${idx}`} className="hover:bg-muted/20">
                      <td className="p-2.5 font-medium text-foreground">
                        {item.productName}
                      </td>
                      <td className="p-2.5 text-center font-mono text-muted-foreground">
                        {item.demandQty} {item.uom}
                      </td>
                      <td className="p-2.5 text-center">
                        <Input
                          type="number"
                          min={0}
                          value={item.doneQty}
                          onChange={(e) => {
                            const val = Number(e.target.value)
                            setValidationItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, doneQty: val } : it))
                            )
                          }}
                          className="h-8 text-center font-mono text-xs w-full"
                        />
                      </td>
                      <td className="p-2.5">
                        <Input
                          value={item.batchNumber}
                          onChange={(e) => {
                            const val = e.target.value
                            setValidationItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, batchNumber: val } : it))
                            )
                          }}
                          placeholder="BATCH-..."
                          className="h-8 font-mono text-xs w-full"
                        />
                      </td>
                      <td className="p-2.5">
                        <DatePicker
                          value={item.expiryDate}
                          onChange={(val) => {
                            setValidationItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, expiryDate: val } : it))
                            )
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ActionModal>
      )}

      {/* Stock Balance Import Modal */}
      <ImportModal
        open={isStockImportOpen}
        onOpenChange={setIsStockImportOpen}
        title="Impor Saldo Stok Gudang"
        description="Unggah berkas spreadsheet CSV/Excel dari Odoo (stock.quant) untuk memperbarui saldo stok fisik on-hand, lokasi rak, dan batas minimum stok apotek."
        templateFilename="template_impor_saldo_stok_odoo.csv"
        onDownloadTemplate={handleDownloadStockTemplate}
        onImportData={handleImportStock}
        requiredHeaders={["Kode SKU", "Stok On-Hand"]}
      />

      {/* Opname Import Modal */}
      <ImportModal
        open={isOpnameImportOpen}
        onOpenChange={setIsOpnameImportOpen}
        title="Impor Hasil Stock Opname Fisik"
        description="Unggah berkas lembar hitung fisik (.csv) yang telah diisi angka riil di rak untuk menghitung selisih dan memperbarui saldo gudang otomatis."
        templateFilename="template_hasil_stock_opname.csv"
        onDownloadTemplate={handleDownloadOpnameTemplate}
        onImportData={handleImportOpname}
        requiredHeaders={["Kode SKU", "Hasil Hitung Fisik"]}
      />

      {/* Stock Opname Success Modal */}
      <ActionModal
        open={isAdjustmentSuccessOpen}
        onOpenChange={setIsAdjustmentSuccessOpen}
        title="Penyesuaian Stok Opname Berhasil"
        confirmLabel="Selesai"
        onConfirm={() => setIsAdjustmentSuccessOpen(false)}
      >
        <p className="text-xs text-muted-foreground leading-relaxed">
          Hasil penyesuaian stok opname fisik apotek telah berhasil dibukukan dan disinkronkan ke saldo gudang serta database obat.
        </p>
      </ActionModal>
    </div>
  )
}

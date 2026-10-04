import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Boxes,
  Truck,
  Check,
  ClipboardList,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DataTable,
  StatusBadge,
  ActionModal,
} from "@/components/common"
import { cn } from "@/lib/utils"
import {
  type Product,
  type StockReceipt,
  type StockAdjustmentItem,
} from "@/data/mockData"
import { inventoryService } from "@/services/inventoryService"
import { productsService } from "@/services/productsService"

export function InventoryModule() {
  const [activeTab, setActiveTab] = React.useState<"stock" | "receipts" | "opname">("stock")
  const [products, setProducts] = React.useState<Product[]>([])
  const [receipts, setReceipts] = React.useState<StockReceipt[]>([])
  const [adjustments, setAdjustments] = React.useState<StockAdjustmentItem[]>([])

  // Muat data produk dan penerimaan dari Supabase (dengan in-memory caching)
  React.useEffect(() => {
    async function loadData() {
      try {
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
        }
      } catch (err) {
        console.error("Gagal memuat data persediaan dari Supabase:", err)
      }
    }
    loadData()
  }, [])

  // Receipt validate modal state
  const [selectedReceipt, setSelectedReceipt] = React.useState<StockReceipt | null>(null)
  const [isValidateOpen, setIsValidateOpen] = React.useState(false)
  const [inputQty, setInputQty] = React.useState<number>(0)
  const [batchNumber, setBatchNumber] = React.useState("BATCH-2026-X1")
  const [expiryDate, setExpiryDate] = React.useState(
    () => new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10)
  )

  // Validate receiving goods (dengan Batch Number & Expired Date Farmasi)
  const handleValidateReceipt = async () => {
    if (!selectedReceipt) return

    const receiptItemsToUpdate = selectedReceipt.items.map((item) => ({
      productId: item.productId,
      doneQty: inputQty || item.demandQty,
      batchNumber,
      expiryDate,
    }))

    await inventoryService.validateReceipt(selectedReceipt.id, receiptItemsToUpdate)

    setReceipts((prev) =>
      prev.map((r) =>
        r.id === selectedReceipt.id
          ? {
              ...r,
              status: "done",
              items: r.items.map((item) => ({ ...item, doneQty: inputQty || item.demandQty })),
            }
          : r
      )
    )

    // Automatically increase product stock in internal warehouse!
    setProducts((prev) =>
      prev.map((p) => {
        const itemReceived = selectedReceipt.items.find((i) => i.productId === p.id)
        if (itemReceived) {
          const added = inputQty || itemReceived.demandQty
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
    alert("Penyesuaian stok opname berhasil dibukukan ke saldo gudang!")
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
        if (s === "done") return <StatusBadge variant="success">Selesai (Done)</StatusBadge>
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
              setInputQty(row.original.items[0]?.demandQty || 0)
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
          <p className="text-xs text-muted-foreground mt-0.5">
            Manajemen persediaan buku-ganda: saldo on-hand, penerimaan barang dari PBF, dan audit stock opname fisik.
          </p>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-1.5 border-b border-border pb-2">
        <button
          onClick={() => setActiveTab("stock")}
          className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors flex items-center gap-1.5 ${
            activeTab === "stock"
              ? "bg-foreground text-background font-semibold"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          <Boxes className="size-3.5" />
          <span>Saldo Stok Fisik ({products.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("receipts")}
          className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors flex items-center gap-1.5 ${
            activeTab === "receipts"
              ? "bg-foreground text-background font-semibold"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          <Truck className="size-3.5" />
          <span>Penerimaan Barang / Surat Jalan ({receipts.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("opname")}
          className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors flex items-center gap-1.5 ${
            activeTab === "opname"
              ? "bg-foreground text-background font-semibold"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          <ClipboardList className="size-3.5" />
          <span>Stock Opname & Audit Fisik</span>
        </button>
      </div>

      {/* Tab 1: Saldo Stok Fisik */}
      {activeTab === "stock" && (
        <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
          <DataTable
            columns={stockColumns}
            data={products}
            searchKey="name"
            searchPlaceholder="Cari nama produk obat di gudang..."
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
            />
          </div>
        </div>
      )}

      {/* Tab 3: Stock Opname & Audit */}
      {activeTab === "opname" && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between p-3.5 rounded-lg border border-border bg-card">
            <div>
              <h3 className="text-xs font-semibold text-foreground">Audit Fisik Rak Apotek (Stock Opname)</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Masukkan jumlah riil yang dihitung di rak. Selisih akan otomatis dihitung dan dibukukan ke jurnal penyesuaian.
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleApplyAdjustment}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
            >
              <Check className="size-3.5 mr-1.5" />
              Terapkan Penyesuaian Saldo
            </Button>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden shadow-xs">
            <table className="w-full text-xs">
              <thead className="bg-muted/60 border-b border-border text-muted-foreground font-medium">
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

      {/* Validate Receipt Modal */}
      {selectedReceipt && (
        <ActionModal
          open={isValidateOpen}
          onOpenChange={setIsValidateOpen}
          title="Validasi Barang Masuk Gudang"
          description={`Surat Jalan: ${selectedReceipt.receiptNumber} dari ${selectedReceipt.vendorName}`}
          confirmLabel="Validasi & Masukkan ke Stok"
          onConfirm={handleValidateReceipt}
        >
          <div className="space-y-3">
            <div className="p-3 rounded-md border border-border bg-muted/20 text-xs space-y-2">
              <div className="font-semibold text-foreground">Rincian Barang:</div>
              {selectedReceipt.items.map((it, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <span>{it.productName}</span>
                  <span className="font-mono text-muted-foreground">Kebutuhan: {it.demandQty} {it.uom}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Nomor Batch (Lot No) *
                </label>
                <Input
                  value={batchNumber}
                  onChange={(e) => setBatchNumber(e.target.value)}
                  placeholder="Contoh: BATCH-2026-X1"
                  className="h-9 font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Tanggal Kedaluwarsa (ED) *
                </label>
                <Input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="h-9 font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Kuantitas Fisik Riil yang Diterima (Done Qty) *
              </label>
              <Input
                type="number"
                value={inputQty}
                onChange={(e) => setInputQty(Number(e.target.value))}
                className="h-9 font-mono text-xs"
              />
            </div>
          </div>
        </ActionModal>
      )}
    </div>
  )
}

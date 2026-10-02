import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  ArrowUpDown,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DataTable,
  StatusBadge,
  SideDrawer,
  FormSelect,
} from "@/components/common"
import { initialProducts, initialCategories, type Product } from "@/data/mockData"

export function ProductsModule() {
  const [products, setProducts] = React.useState<Product[]>(initialProducts)
  const [selectedCategory, setSelectedCategory] = React.useState("Semua Kategori")
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false)

  // Form states
  const [newName, setNewName] = React.useState("")
  const [newSku, setNewSku] = React.useState("")
  const [newBarcode, setNewBarcode] = React.useState("")
  const [newCategory, setNewCategory] = React.useState("Obat Bebas")
  const [newUom, setNewUom] = React.useState("Strip")
  const [newBuyPrice, setNewBuyPrice] = React.useState(5000)
  const [newSellPrice, setNewSellPrice] = React.useState(7500)
  const [newStock, setNewStock] = React.useState(50)
  const [newLocation, setNewLocation] = React.useState("Rak A-01")

  const filteredProducts = products.filter(
    (p) => selectedCategory === "Semua Kategori" || p.category === selectedCategory
  )

  const handleAddProduct = () => {
    if (!newName.trim() || !newSku.trim()) return

    const newProd: Product = {
      id: `prod-${Date.now()}`,
      sku: newSku,
      barcode: newBarcode || "899" + Math.floor(1000000000 + Math.random() * 9000000000),
      name: newName,
      category: newCategory,
      uom: newUom,
      buyPrice: Number(newBuyPrice),
      sellPrice: Number(newSellPrice),
      stock: Number(newStock),
      minStock: 15,
      maxStock: 200,
      location: newLocation,
      status: Number(newStock) > 15 ? "available" : Number(newStock) > 0 ? "low_stock" : "out_of_stock",
    }

    setProducts([newProd, ...products])
    setIsDrawerOpen(false)
    setNewName("")
    setNewSku("")
    setNewBarcode("")
  }

  const columns: ColumnDef<Product>[] = [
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
      accessorKey: "barcode",
      header: "Barcode",
      size: 130,
      minSize: 110,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue("barcode")}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-3 h-8 text-xs font-medium text-foreground hover:bg-muted"
        >
          Nama Produk Farmasi
          <ArrowUpDown className="ml-1 size-3" />
        </Button>
      ),
      size: 240,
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
      accessorKey: "uom",
      header: "Satuan",
      size: 80,
      minSize: 70,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground font-mono">
          {row.getValue("uom")}
        </span>
      ),
    },
    {
      accessorKey: "buyPrice",
      header: () => <div className="text-right w-full pr-1 font-medium">Harga Beli</div>,
      size: 110,
      minSize: 90,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("buyPrice"))
        const formatted = new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(amount)
        return <div className="text-right font-mono text-xs text-muted-foreground pr-1">{formatted}</div>
      },
    },
    {
      accessorKey: "sellPrice",
      header: () => <div className="text-right w-full pr-1 font-medium">Harga Jual</div>,
      size: 120,
      minSize: 100,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("sellPrice"))
        const formatted = new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(amount)
        return <div className="text-right font-mono text-xs text-foreground font-semibold pr-1">{formatted}</div>
      },
    },
    {
      accessorKey: "stock",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-3 h-8 text-xs font-medium text-foreground hover:bg-muted"
        >
          Stok Fisik
          <ArrowUpDown className="ml-1 size-3" />
        </Button>
      ),
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-foreground font-medium">
          {row.original.stock} {row.original.uom}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status Stok",
      size: 120,
      minSize: 100,
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        if (status === "available") {
          return <StatusBadge variant="success">Tersedia</StatusBadge>
        }
        if (status === "low_stock") {
          return <StatusBadge variant="warning">Stok Kritis</StatusBadge>
        }
        return <StatusBadge variant="danger">Habis</StatusBadge>
      },
    },
    {
      accessorKey: "location",
      header: "Rak Gudang",
      size: 100,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue("location")}
        </span>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Katalog Obat & Produk Farmasi
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Kelola master data obat, satuan ukuran, harga beli/jual, dan batas stok minimum.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setIsDrawerOpen(true)}
            className="h-8 text-xs bg-primary text-primary-foreground font-medium hover:bg-primary/90"
          >
            <Plus className="size-3.5 mr-1.5" />
            Tambah Produk Baru
          </Button>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {initialCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 text-xs rounded-full border transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? "bg-primary text-primary-foreground border-primary font-semibold"
                : "bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted/40"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Odoo-Style Resizable Data Table */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={filteredProducts}
          searchKey="name"
          searchPlaceholder="Cari nama produk obat (contoh: Paracetamol)..."
        />
      </div>

      {/* Add Product SideDrawer */}
      <SideDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        title="Tambah Produk Farmasi Baru"
        description="Daftarkan entitas obat baru ke master katalog dan tentukan kuantitas stok awal."
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDrawerOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleAddProduct}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <CheckCircle2 className="size-4 mr-1.5" />
              Simpan Produk
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Nama Produk / Obat *</label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Contoh: Paracetamol 500mg Kaplet"
              className="text-xs h-9"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Kode SKU *</label>
              <Input
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                placeholder="MED-00120"
                className="text-xs h-9 font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Barcode EAN-13</label>
              <Input
                value={newBarcode}
                onChange={(e) => setNewBarcode(e.target.value)}
                placeholder="8992345100120"
                className="text-xs h-9 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Kategori Obat</label>
              <FormSelect
                value={newCategory}
                onValueChange={(val) => setNewCategory(val)}
                options={initialCategories
                  .filter((cat) => cat !== "Semua Kategori")
                  .map((cat) => ({ value: cat, label: cat }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Satuan (UoM)</label>
              <Input
                value={newUom}
                onChange={(e) => setNewUom(e.target.value)}
                placeholder="Strip / Botol / Box"
                className="text-xs h-9 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Harga Beli PBF (Rp)</label>
              <Input
                type="number"
                value={newBuyPrice}
                onChange={(e) => setNewBuyPrice(Number(e.target.value))}
                className="text-xs h-9 font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Harga Jual Kasir (Rp)</label>
              <Input
                type="number"
                value={newSellPrice}
                onChange={(e) => setNewSellPrice(Number(e.target.value))}
                className="text-xs h-9 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Stok Awal Fisik</label>
              <Input
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(Number(e.target.value))}
                className="text-xs h-9 font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Lokasi Rak Gudang</label>
              <Input
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="Rak A-03"
                className="text-xs h-9 font-mono"
              />
            </div>
          </div>
        </div>
      </SideDrawer>
    </div>
  )
}

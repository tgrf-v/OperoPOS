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
import { productsService } from "@/services/productsService"
import { supabase } from "@/lib/supabase"

export function ProductsModule() {
  const [products, setProducts] = React.useState<Product[]>(initialProducts)
  const [selectedCategory, setSelectedCategory] = React.useState("Semua Kategori")
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false)

  // Ambil data produk riil dari Supabase
  React.useEffect(() => {
    async function loadProducts() {
      try {
        const data = await productsService.getProducts()
        if (data && data.length > 0) {
          setProducts(data)
        }
      } catch (err) {
        console.error("Gagal memuat produk dari Supabase:", err)
      }
    }
    loadProducts()
  }, [])

  // Form states
  const [newName, setNewName] = React.useState("")
  const [newSku, setNewSku] = React.useState("")
  const [newBarcode, setNewBarcode] = React.useState("")
  const [newCategory, setNewCategory] = React.useState("Obat Bebas")
  const [newUom, setNewUom] = React.useState("Strip")

  // Pricing & Margin calculation states
  const [newBuyPrice, setNewBuyPrice] = React.useState<number>(10000) // Modal
  const [newBuyPriceWithPpn, setNewBuyPriceWithPpn] = React.useState<number>(11100) // Modal x PPN (11%)
  const [newMarginPercent, setNewMarginPercent] = React.useState<number>(30) // Margin Non-Resep (%)
  const [newSellPrice, setNewSellPrice] = React.useState<number>(14430) // Harga Jual Satuan (Non-Resep)
  const [newMarginPrescriptionPercent, setNewMarginPrescriptionPercent] = React.useState<number>(25) // Margin Resep (%)
  const [newPrescriptionPrice, setNewPrescriptionPrice] = React.useState<number>(13875) // Harga Resep

  // Stock & Inventory
  const [newStock, setNewStock] = React.useState<number>(50)
  const [newLocation, setNewLocation] = React.useState("Rak A-01")

  // Handlers for reactive two-way calculations
  const handleBuyPriceChange = (modal: number) => {
    setNewBuyPrice(modal)
    const modalPpn = Math.round(modal * 1.11)
    setNewBuyPriceWithPpn(modalPpn)

    // Recalculate sell price based on current non-resep margin
    const sell = Math.round(modalPpn * (1 + newMarginPercent / 100))
    setNewSellPrice(sell)

    // Recalculate prescription price based on current prescription margin
    const presc = Math.round(modalPpn * (1 + newMarginPrescriptionPercent / 100))
    setNewPrescriptionPrice(presc)
  }

  const handleMarginChange = (margin: number) => {
    setNewMarginPercent(margin)
    const sell = Math.round(newBuyPriceWithPpn * (1 + margin / 100))
    setNewSellPrice(sell)
  }

  const handleSellPriceChange = (sell: number) => {
    setNewSellPrice(sell)
    if (newBuyPriceWithPpn > 0) {
      const margin = Math.round(((sell - newBuyPriceWithPpn) / newBuyPriceWithPpn) * 100)
      setNewMarginPercent(margin)
    }
  }

  const handleMarginPrescriptionChange = (margin: number) => {
    setNewMarginPrescriptionPercent(margin)
    const presc = Math.round(newBuyPriceWithPpn * (1 + margin / 100))
    setNewPrescriptionPrice(presc)
  }

  const handlePrescriptionPriceChange = (presc: number) => {
    setNewPrescriptionPrice(presc)
    if (newBuyPriceWithPpn > 0) {
      const margin = Math.round(((presc - newBuyPriceWithPpn) / newBuyPriceWithPpn) * 100)
      setNewMarginPrescriptionPercent(margin)
    }
  }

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
      buyPriceWithPpn: Number(newBuyPriceWithPpn),
      marginPercent: Number(newMarginPercent),
      sellPrice: Number(newSellPrice),
      marginPrescriptionPercent: Number(newMarginPrescriptionPercent),
      prescriptionPrice: Number(newPrescriptionPrice),
      stock: Number(newStock),
      minStock: 15,
      maxStock: 200,
      location: newLocation,
      status: Number(newStock) > 15 ? "available" : Number(newStock) > 0 ? "low_stock" : "out_of_stock",
    }

    // Sinkronkan ke Supabase
    supabase
      .from("produk")
      .insert({
        nama_produk: newName,
        kode_sku: newSku,
        kode_barcode: newBarcode || "899" + Math.floor(1000000000 + Math.random() * 9000000000),
        satuan_uom: newUom,
        harga_modal: Number(newBuyPrice),
        harga_modal_ppn: Number(newBuyPriceWithPpn),
        margin_persen: Number(newMarginPercent),
        harga_jual: Number(newSellPrice),
        margin_resep_persen: Number(newMarginPrescriptionPercent),
        harga_resep: Number(newPrescriptionPrice),
        stok: Number(newStock),
        lokasi_rak: newLocation,
        aktif_di_kasir: true,
      })
      .then(({ error }) => {
        if (error) console.error("Error creating product in Supabase:", error.message)
      })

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
      size: 100,
      minSize: 85,
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-foreground">
          {row.getValue("sku")}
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
      size: 220,
      minSize: 170,
      cell: ({ row }) => (
        <div className="font-medium text-foreground text-xs truncate">
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: "Kategori",
      size: 130,
      minSize: 100,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("category")}
        </span>
      ),
    },
    {
      accessorKey: "buyPrice",
      header: () => <div className="text-right w-full pr-1 font-medium">Modal</div>,
      size: 100,
      minSize: 85,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("buyPrice"))
        return (
          <div className="text-right font-mono text-xs text-muted-foreground pr-1">
            Rp {amount.toLocaleString("id-ID")}
          </div>
        )
      },
    },
    {
      accessorKey: "buyPriceWithPpn",
      header: () => <div className="text-right w-full pr-1 font-medium">Modal &times; PPN</div>,
      size: 110,
      minSize: 95,
      cell: ({ row }) => {
        const buy = row.original.buyPrice
        const val = row.original.buyPriceWithPpn || Math.round(buy * 1.11)
        return (
          <div className="text-right font-mono text-xs text-muted-foreground pr-1">
            Rp {val.toLocaleString("id-ID")}
          </div>
        )
      },
    },
    {
      accessorKey: "sellPrice",
      header: () => <div className="text-right w-full pr-1 font-medium">Harga Jual (Non-Resep)</div>,
      size: 150,
      minSize: 130,
      cell: ({ row }) => {
        const sell = row.original.sellPrice
        const margin = row.original.marginPercent ?? 30
        return (
          <div className="text-right pr-1">
            <div className="font-mono text-xs text-foreground font-semibold">
              Rp {sell.toLocaleString("id-ID")}
            </div>
            <div className="text-[10px] text-muted-foreground font-mono">
              Margin {margin}%
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "prescriptionPrice",
      header: () => <div className="text-right w-full pr-1 font-medium">Harga Resep</div>,
      size: 140,
      minSize: 120,
      cell: ({ row }) => {
        const buyPpn = row.original.buyPriceWithPpn || Math.round(row.original.buyPrice * 1.11)
        const presc = row.original.prescriptionPrice || Math.round(buyPpn * 1.25)
        const margin = row.original.marginPrescriptionPercent ?? 25
        return (
          <div className="text-right pr-1">
            <div className="font-mono text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
              Rp {presc.toLocaleString("id-ID")}
            </div>
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
              Margin {margin}%
            </div>
          </div>
        )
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
      size: 100,
      minSize: 85,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-foreground font-medium">
          {row.original.stock} {row.original.uom}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status Stok",
      size: 110,
      minSize: 95,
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
            Kelola master data obat, modal PBF, margin non-resep, margin resep dokter, dan stok persediaan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setIsDrawerOpen(true)}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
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
                ? "bg-foreground text-background border-foreground font-semibold"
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

      {/* Add Product SideDrawer dengan Form Margin Resep & Non-Resep */}
      <SideDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        title="Tambah Produk Farmasi Baru"
        description="Lengkapi nama produk, modal PBF, formula margin resep & non-resep, serta stok awal obat."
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
        <div className="space-y-5">
          {/* Section 1: Identitas Produk */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-foreground border-b border-border/60 pb-1.5">
              1. Identitas Produk Obat
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Nama Produk / Obat <span className="text-destructive">*</span>
              </label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: Paracetamol 500mg Tablet"
                className="text-xs h-9"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Kode SKU <span className="text-destructive">*</span>
                </label>
                <Input
                  value={newSku}
                  onChange={(e) => setNewSku(e.target.value)}
                  placeholder="MED-00125"
                  className="text-xs h-9 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Barcode EAN-13</label>
                <Input
                  value={newBarcode}
                  onChange={(e) => setNewBarcode(e.target.value)}
                  placeholder="8992345100125"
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
                  placeholder="Strip / Botol / Box / Tablet"
                  className="text-xs h-9 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Modal, PPN, dan Formula Margin */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-foreground border-b border-border/60 pb-1.5">
              2. Modal & Perhitungan Margin Apotek
            </div>

            {/* Modal & Modal x PPN */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Modal / Harga Beli PBF (Rp) <span className="text-destructive">*</span>
                </label>
                <Input
                  type="number"
                  value={newBuyPrice}
                  onChange={(e) => handleBuyPriceChange(Number(e.target.value))}
                  placeholder="10000"
                  className="text-xs h-9 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Modal &times; PPN 11% (Rp)
                </label>
                <Input
                  type="number"
                  value={newBuyPriceWithPpn}
                  readOnly
                  className="text-xs h-9 font-mono bg-muted/40 cursor-default"
                />
                <p className="text-[10px] text-muted-foreground">
                  Dihitung otomatis: Modal &times; 1,11
                </p>
              </div>
            </div>

            {/* Margin Non-Resep & Harga Jual Satuan */}
            <div className="p-3 rounded-lg border border-border bg-slate-50 dark:bg-muted/20 space-y-2.5">
              <div className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Penjualan Tanpa Resep (Obat Bebas / OTC)</span>
                <span className="text-[10px] text-muted-foreground">Standar apotek &gt; 25%</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">Margin (%)</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={newMarginPercent}
                      onChange={(e) => handleMarginChange(Number(e.target.value))}
                      className="text-xs h-8 font-mono pr-7"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
                      %
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">Harga Jual Satuan (Rp)</label>
                  <Input
                    type="number"
                    value={newSellPrice}
                    onChange={(e) => handleSellPriceChange(Number(e.target.value))}
                    className="text-xs h-8 font-mono font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* Margin Resep & Harga Resep */}
            <div className="p-3 rounded-lg border border-emerald-600/30 bg-emerald-50/30 dark:bg-emerald-950/20 space-y-2.5">
              <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
                <span>Penjualan Dengan Resep Dokter</span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400">Standar apotek 25%</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">Margin Resep (%)</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={newMarginPrescriptionPercent}
                      onChange={(e) => handleMarginPrescriptionChange(Number(e.target.value))}
                      className="text-xs h-8 font-mono pr-7"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
                      %
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground">Harga Resep (Rp)</label>
                  <Input
                    type="number"
                    value={newPrescriptionPrice}
                    onChange={(e) => handlePrescriptionPriceChange(Number(e.target.value))}
                    className="text-xs h-8 font-mono font-semibold text-emerald-700 dark:text-emerald-300"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Stok Fisik & Lokasi */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-foreground border-b border-border/60 pb-1.5">
              3. Stok Persediaan & Lokasi Rak
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Stok Awal Fisik <span className="text-destructive">*</span>
                </label>
                <Input
                  type="number"
                  value={newStock}
                  onChange={(e) => setNewStock(Number(e.target.value))}
                  placeholder="50"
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
        </div>
      </SideDrawer>
    </div>
  )
}

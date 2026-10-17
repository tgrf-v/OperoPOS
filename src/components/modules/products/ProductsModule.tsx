import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  ArrowUpDown,
  CheckCircle2,
  Pencil,
  Trash2,
  MoreVertical,
  RotateCcw,
  Download,
  Upload,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { exportToXlsx, downloadTemplateXlsx, getRowValue, parseNumber } from "@/lib/spreadsheet"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  DataTable,
  StatusBadge,
  SideDrawer,
  ActionModal,
  ImportModal,
  CreatableSelect,
} from "@/components/common"
import type { Product } from "@/data/mockData"
import { productsService } from "@/services/productsService"
import { categoriesService, type ProductCategory, uomService, type ProductUom } from "@/services"
import { useSettings } from "@/hooks/useSettings"

export function ProductsModule() {
  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true
  const storageLocations = settings.inventory?.storageLocations || []
  const purchaseTaxRate = settings.purchasing?.defaultPurchaseTaxRate ?? 11

  const [products, setProducts] = React.useState<Product[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [selectedCategory, setSelectedCategory] = React.useState("Semua Kategori")
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false)
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null)
  const [deleteCandidate, setDeleteCandidate] = React.useState<Product | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false)
  const [bulkDeleteProducts, setBulkDeleteProducts] = React.useState<Product[]>([])
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [isImportOpen, setIsImportOpen] = React.useState(false)

  // Ambil data produk riil dari Supabase
  const loadProducts = React.useCallback(async () => {
    try {
      setIsLoading(true)
      const data = await productsService.getProducts()
      if (data && data.length > 0) {
        setProducts(data)
      } else {
        setProducts([])
      }
    } catch (err) {
      console.error("Gagal memuat produk dari Supabase:", err)
      setProducts([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadProducts()

    const handleProductsChanged = () => {
      loadProducts()
    }
    window.addEventListener("operopos_products_changed", handleProductsChanged)
    return () => window.removeEventListener("operopos_products_changed", handleProductsChanged)
  }, [loadProducts])

  // Kategori dinamis dari master data kategori
  const [categories, setCategories] = React.useState<ProductCategory[]>([])

  const loadCategories = React.useCallback(async () => {
    try {
      const data = await categoriesService.getCategories()
      setCategories(data)
    } catch (err) {
      console.error("Gagal memuat kategori:", err)
    }
  }, [])

  React.useEffect(() => {
    loadCategories()

    const handleCategoriesChanged = () => {
      loadCategories()
    }
    window.addEventListener("operopos_categories_changed", handleCategoriesChanged)
    return () => window.removeEventListener("operopos_categories_changed", handleCategoriesChanged)
  }, [loadCategories])

  // Master Satuan dinamis
  const [uoms, setUoms] = React.useState<ProductUom[]>([])

  const loadUoms = React.useCallback(async () => {
    try {
      const data = await uomService.getUoms()
      setUoms(data)
    } catch (err) {
      console.error("Gagal memuat satuan:", err)
    }
  }, [])

  React.useEffect(() => {
    loadUoms()

    const handleUomChanged = () => {
      loadUoms()
    }
    window.addEventListener("operopos_uom_changed", handleUomChanged)
    return () => window.removeEventListener("operopos_uom_changed", handleUomChanged)
  }, [loadUoms])

  // Opsi kategori untuk filter tabel
  const categoryFilterOptions = React.useMemo(() => {
    const set = new Set<string>()
    set.add("Semua Kategori")
    for (const c of categories) {
      if (c.nama_kategori) set.add(c.nama_kategori)
    }
    return Array.from(set)
  }, [categories])

  // Form states
  const [newName, setNewName] = React.useState("")
  const [newSku, setNewSku] = React.useState("")
  const [newBarcode, setNewBarcode] = React.useState("")
  const [newCategory, setNewCategory] = React.useState("")
  const [newUom, setNewUom] = React.useState("")

  // Opsi kategori untuk CreatableSelect di drawer produk
  const creatableCategoryOptions = React.useMemo(() => {
    const set = new Set<string>()
    for (const c of categories) {
      if (c.nama_kategori) set.add(c.nama_kategori)
    }
    if (newCategory) set.add(newCategory)
    return Array.from(set).map((cat) => ({ value: cat, label: cat }))
  }, [categories, newCategory])

  // Opsi satuan untuk CreatableSelect di drawer produk
  const creatableUomOptions = React.useMemo(() => {
    const set = new Set<string>()
    for (const u of uoms) {
      if (u.name) set.add(u.name)
    }
    if (newUom) set.add(newUom)
    return Array.from(set).map((u) => ({ value: u, label: u }))
  }, [uoms, newUom])

  // Pricing & Margin calculation states
  const [newBuyPrice, setNewBuyPrice] = React.useState<number>(10000) // Modal
  const [newBuyPriceWithPpn, setNewBuyPriceWithPpn] = React.useState<number>(() =>
    Math.round(10000 * (1 + purchaseTaxRate / 100))
  )
  const [newMarginPercent, setNewMarginPercent] = React.useState<number>(30) // Margin Non-Resep (%)
  const [newSellPrice, setNewSellPrice] = React.useState<number>(() => {
    const ppn = Math.round(10000 * (1 + purchaseTaxRate / 100))
    return Math.round(ppn * 1.3)
  })
  const [newMarginPrescriptionPercent, setNewMarginPrescriptionPercent] = React.useState<number>(25) // Margin Resep (%)
  const [newPrescriptionPrice, setNewPrescriptionPrice] = React.useState<number>(() => {
    const ppn = Math.round(10000 * (1 + purchaseTaxRate / 100))
    return Math.round(ppn * 1.25)
  })

  // Stock & Inventory
  const [newStock, setNewStock] = React.useState<number>(50)
  const [newLocation, setNewLocation] = React.useState("Rak A-01")

  // Handlers for reactive two-way calculations
  const handleBuyPriceChange = (modal: number) => {
    setNewBuyPrice(modal)
    const modalPpn = Math.round(modal * (1 + purchaseTaxRate / 100))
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

  // Ekspor Data Produk ke Spreadsheet Excel (.xlsx)
  const handleExportProducts = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToXlsx(
      `master_obat_${today}.xlsx`,
      [
        { key: "sku", label: "Kode SKU" },
        { key: "barcode", label: "Barcode" },
        { key: "name", label: "Nama Produk Farmasi" },
        { key: "category", label: "Kategori" },
        { key: "uom", label: "Satuan UoM" },
        { key: "buyPrice", label: "Modal (Harga Beli)", format: (v) => v || 0 },
        {
          key: "buyPriceWithPpn",
          label: "Modal x PPN",
          format: (v, r) => v || Math.round((r.buyPrice || 0) * (1 + purchaseTaxRate / 100)),
        },
        { key: "marginPercent", label: "Margin (%)", format: (v) => v ?? 30 },
        { key: "sellPrice", label: "Harga Jual Non-Resep", format: (v) => v || 0 },
        { key: "marginPrescriptionPercent", label: "Margin Resep (%)", format: (v) => v ?? 25 },
        { key: "prescriptionPrice", label: "Harga Resep", format: (v) => v || 0 },
        { key: "stock", label: "Stok Fisik", format: (v) => v || 0 },
        { key: "location", label: "Lokasi Rak" },
        { key: "minStock", label: "Min Stok", format: (v) => v ?? 10 },
        { key: "maxStock", label: "Max Stok", format: (v) => v ?? 200 },
        {
          key: "status",
          label: "Status Stok",
          format: (v) => (v === "available" ? "Tersedia" : v === "low_stock" ? "Stok Kritis" : "Habis"),
        },
      ],
      filteredProducts
    )
  }

  // Unduh Format Template Excel (.xlsx) untuk Impor Obat
  const handleDownloadTemplate = () => {
    downloadTemplateXlsx(
      "template_master_obat.xlsx",
      [
        { key: "sku", label: "Kode SKU", sample: "SKU-9001", required: true },
        { key: "barcode", label: "Barcode", sample: "8999900112233" },
        { key: "name", label: "Nama Produk Farmasi", sample: "Amoxicillin 500mg Kapsul", required: true },
        { key: "category", label: "Kategori", sample: "Obat Keras", required: true },
        { key: "uom", label: "Satuan UoM", sample: "Strip", required: true },
        { key: "buyPrice", label: "Modal (Harga Beli)", sample: 12000, required: true },
        { key: "sellPrice", label: "Harga Jual Non-Resep", sample: 16000, required: true },
        { key: "prescriptionPrice", label: "Harga Resep", sample: 15500 },
        { key: "stock", label: "Stok Fisik", sample: 100, required: true },
        { key: "location", label: "Lokasi Rak", sample: "Rak B-02" },
        { key: "minStock", label: "Min Stok", sample: 15 },
        { key: "maxStock", label: "Max Stok", sample: 300 },
      ]
    )
  }

  // Impor Data dari Berkas Excel (.xlsx / .xls) maupun CSV (.csv)
  const handleImportProducts = async (rows: Record<string, string>[]) => {
    const newItems: Product[] = []
    const dbInserts: any[] = []
    const baseCode = Date.now().toString().slice(-6)

    for (const [idx, row] of rows.entries()) {
      // Ambil nilai dengan toleransi nama kolom dan format eksternal
      const name = getRowValue(
        row,
        "Nama Produk Farmasi",
        "Nama Produk",
        "Nama Obat",
        "Name",
        "display_name",
        "Product",
        "Nama Barang",
        "Nama"
      )
      if (!name) continue

      const sku = (
        getRowValue(
          row,
          "Kode SKU",
          "SKU",
          "Internal Reference",
          "default_code",
          "Referensi Internal",
          "Kode",
          "Kode Barang",
          "Code"
        ) || `SKU-${baseCode}-${idx + 1}`
      ).trim()

      const barcode = getRowValue(row, "Barcode", "Kode Barcode", "ean13", "upc", "Kode Batang").trim()
      const category = (getRowValue(row, "Kategori", "Product Category", "Category", "Kategori Produk", "categ_id") || "Umum").trim()
      const uom = (getRowValue(row, "Satuan UoM", "Satuan", "Unit of Measure", "UoM", "uom", "Satuan Ukuran", "uom_id", "Unit") || "Pcs").trim()

      const rawBuy = getRowValue(row, "Modal (Harga Beli)", "Modal", "Harga Modal", "Harga Beli", "Cost", "standard_price", "Biaya", "buyPrice")
      const buyPrice = parseNumber(rawBuy, 0)
      const buyPriceWithPpn = Math.round(buyPrice * (1 + purchaseTaxRate / 100))

      const rawSell = getRowValue(row, "Harga Jual Non-Resep", "Harga Jual", "Sales Price", "list_price", "Harga Jual Umum", "sellPrice", "Price")
      const sellPrice = parseNumber(rawSell, Math.round(buyPriceWithPpn * 1.3))
      const marginPercent = buyPriceWithPpn > 0 ? Math.round(((sellPrice - buyPriceWithPpn) / buyPriceWithPpn) * 100) : 30

      const rawPrescription = getRowValue(row, "Harga Resep", "Prescription Price", "prescriptionPrice", "Harga Jual Resep")

      // Kebijakan penetapan harga resep:
      let defaultPrescriptionPrice = sellPrice
      if (settings.pos?.prescriptionPricingPolicy === "ratio") {
        const ratio = 1 + (settings.pos.prescriptionRatioPercent || 0) / 100
        defaultPrescriptionPrice = Math.round(sellPrice * ratio)
      }

      const prescriptionPrice = rawPrescription !== "" ? parseNumber(rawPrescription, defaultPrescriptionPrice) : defaultPrescriptionPrice
      const marginPrescriptionPercent = buyPriceWithPpn > 0 ? Math.round(((prescriptionPrice - buyPriceWithPpn) / buyPriceWithPpn) * 100) : marginPercent

      const rawStock = getRowValue(
        row,
        "Stok Fisik",
        "Stok",
        "Stock",
        "Quantity On Hand",
        "qty_available",
        "Kuantitas Di Tangan",
        "kuantitas di tangan",
        "Jumlah di Tangan",
        "Kuantitas",
        "Counted Quantity"
      )
      const stock = parseNumber(rawStock, 0)

      const location = (getRowValue(row, "Lokasi Rak", "Lokasi", "Location", "Rak", "Rack") || "Rak A-01").trim()
      const minStock = Number(getRowValue(row, "Min Stok", "Stok Minimum", "Min Stock", "Minimum Quantity")) || 10
      const maxStock = Number(getRowValue(row, "Max Stok", "Stok Maksimum", "Max Stock", "Maximum Quantity")) || 200

      const productItem: Product = {
        id: `imported-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        sku,
        barcode,
        name,
        category,
        uom,
        buyPrice,
        buyPriceWithPpn,
        marginPercent,
        sellPrice,
        marginPrescriptionPercent,
        prescriptionPrice,
        stock,
        minStock,
        maxStock,
        location,
        status: stock > minStock ? "available" : stock > 0 ? "low_stock" : "out_of_stock",
      }

      newItems.push(productItem)

      dbInserts.push({
        nama_produk: name,
        kode_sku: sku,
        kode_barcode: barcode || null,
        satuan_uom: uom,
        harga_modal: buyPrice,
        harga_modal_ppn: buyPriceWithPpn,
        margin_persen: marginPercent,
        harga_jual: sellPrice,
        margin_resep_persen: marginPrescriptionPercent,
        harga_resep: prescriptionPrice,
        stok: stock,
        lokasi_rak: location,
        aktif_di_kasir: true,
      })
    }

    if (newItems.length === 0) return

    // 1. Otomatis daftarkan satuan unik yang belum ada ke master data
    const uniqueUoms = Array.from(new Set(newItems.map((p) => p.uom).filter(Boolean)))
    for (const u of uniqueUoms) {
      try {
        await uomService.createUom(u)
      } catch {
        // Abaikan duplikasi
      }
    }
    await loadUoms()

    // 2. Otomatis daftarkan kategori unik yang belum ada ke master data
    const uniqueCats = Array.from(new Set(newItems.map((p) => p.category).filter(Boolean)))
    for (const c of uniqueCats) {
      try {
        await categoriesService.createCategory(c)
      } catch {
        // Abaikan duplikasi
      }
    }
    await loadCategories()

    // 3. Simpan ke database Supabase secara batch (cepat & andal)
    await productsService.createProducts(dbInserts)

    // 4. Muat ulang daftar produk dari Supabase
    const refreshed = await productsService.getProducts()
    if (refreshed && refreshed.length > 0) {
      setProducts(refreshed)
    } else {
      setProducts((prev) => [...newItems, ...prev])
    }
  }

  const handleOpenAddDrawer = () => {
    setEditingProduct(null)
    setNewName("")
    setNewSku(`SKU-${Date.now().toString().slice(-4)}`)
    setNewBarcode("")
    setNewCategory("")
    setNewUom("")
    const modal = 10000
    const modalPpn = Math.round(modal * (1 + purchaseTaxRate / 100))
    setNewBuyPrice(modal)
    setNewBuyPriceWithPpn(modalPpn)
    const sell = Math.round(modalPpn * 1.3)
    setNewSellPrice(sell)

    let presc = sell
    let prescMargin = 30
    if (settings.pos?.prescriptionPricingPolicy === "ratio") {
      const ratio = 1 + (settings.pos.prescriptionRatioPercent || 0) / 100
      presc = Math.round(sell * ratio)
      prescMargin = modalPpn > 0 ? Math.round(((presc - modalPpn) / modalPpn) * 100) : 30
    }
    setNewMarginPrescriptionPercent(prescMargin)
    setNewPrescriptionPrice(presc)
    setNewStock(50)
    setNewLocation("Rak A-01")
    setIsDrawerOpen(true)
  }

  const handleOpenEditDrawer = (product: Product) => {
    setEditingProduct(product)
    setNewName(product.name)
    setNewSku(product.sku)
    setNewBarcode(product.barcode)
    setNewCategory(product.category)
    setNewUom(product.uom)
    setNewBuyPrice(product.buyPrice)
    const fallbackPpn = Math.round(product.buyPrice * (1 + purchaseTaxRate / 100))
    const currentPpn = product.buyPriceWithPpn || fallbackPpn
    setNewBuyPriceWithPpn(currentPpn)
    setNewMarginPercent(product.marginPercent ?? 30)
    setNewSellPrice(product.sellPrice)
    setNewMarginPrescriptionPercent(product.marginPrescriptionPercent ?? 25)
    setNewPrescriptionPrice(product.prescriptionPrice ?? Math.round(currentPpn * 1.25))
    setNewStock(product.stock)
    setNewLocation(product.location)
    setIsDrawerOpen(true)
  }

  const handleSaveProduct = async () => {
    if (!newName.trim() || !newSku.trim()) return

    try {
      setIsSaving(true)
      const matchedCat = categories.find(
        (c) => c.nama_kategori.toLowerCase() === newCategory.toLowerCase().trim()
      )
      const categoryId = matchedCat ? matchedCat.id : null

      if (editingProduct) {
        const updatedProd: Product = {
          ...editingProduct,
          name: newName,
          sku: newSku,
          barcode: newBarcode || editingProduct.barcode,
          category: newCategory,
          uom: newUom,
          buyPrice: Number(newBuyPrice),
          buyPriceWithPpn: Number(newBuyPriceWithPpn),
          marginPercent: Number(newMarginPercent),
          sellPrice: Number(newSellPrice),
          marginPrescriptionPercent: Number(newMarginPrescriptionPercent),
          prescriptionPrice: Number(newPrescriptionPrice),
          stock: Number(newStock),
          location: newLocation,
          status: Number(newStock) > 15 ? "available" : Number(newStock) > 0 ? "low_stock" : "out_of_stock",
        }

        await productsService.updateProduct(editingProduct.id, {
          nama_produk: newName,
          kode_sku: newSku,
          kode_barcode: newBarcode || editingProduct.barcode,
          satuan_uom: newUom,
          harga_modal: Number(newBuyPrice),
          harga_modal_ppn: Number(newBuyPriceWithPpn),
          margin_persen: Number(newMarginPercent),
          harga_jual: Number(newSellPrice),
          margin_resep_persen: Number(newMarginPrescriptionPercent),
          harga_resep: Number(newPrescriptionPrice),
          stok: Number(newStock),
          lokasi_rak: newLocation,
          kategori_id: categoryId,
        })

        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? updatedProd : p)))
        setIsDrawerOpen(false)
        setEditingProduct(null)
      } else {
        const finalBarcode = newBarcode.trim() || ""
        const newProd: Product = {
          id: `prod-${Date.now()}`,
          sku: newSku,
          barcode: finalBarcode,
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

        await productsService.createProduct({
          nama_produk: newName,
          kode_sku: newSku,
          kode_barcode: finalBarcode || null,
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
          kategori_id: categoryId,
        })

        setProducts([newProd, ...products])
        setIsDrawerOpen(false)
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return
    setIsDeleting(true)
    try {
      await productsService.deleteProduct(deleteCandidate.id)
      setProducts((prev) => prev.filter((p) => p.id !== deleteCandidate.id))
      setIsDeleteOpen(false)
      setDeleteCandidate(null)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleBulkExport = (selected: Product[]) => {
    exportToXlsx(
      `produk_terpilih_${new Date().toISOString().slice(0, 10)}.xlsx`,
      [
        { key: "sku", label: "Kode SKU" },
        { key: "barcode", label: "Barcode" },
        { key: "name", label: "Nama Produk" },
        { key: "category", label: "Kategori" },
        { key: "uom", label: "Satuan" },
        { key: "buyPrice", label: "Modal (Beli)" },
        { key: "buyPriceWithPpn", label: "Modal + PPN" },
        { key: "sellPrice", label: "Harga Jual" },
        { key: "prescriptionPrice", label: "Harga Resep" },
        { key: "stock", label: "Stok" },
        { key: "location", label: "Lokasi" },
        { key: "status", label: "Status" },
      ],
      selected
    )
  }

  const handleConfirmBulkDelete = async () => {
    if (bulkDeleteProducts.length === 0) return
    setIsDeleting(true)
    try {
      for (const p of bulkDeleteProducts) {
        await productsService.deleteProduct(p.id)
      }
      setProducts((prev) => prev.filter((p) => !bulkDeleteProducts.some((b) => b.id === p.id)))
      setIsBulkDeleteOpen(false)
      setBulkDeleteProducts([])
    } finally {
      setIsDeleting(false)
    }
  }

  const columns: ColumnDef<Product>[] = [
    {
      id: "select",
      size: 36,
      minSize: 36,
      maxSize: 36,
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
      size: 85,
      minSize: 75,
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
      size: 190,
      minSize: 150,
      cell: ({ row }) => (
        <div className="font-medium text-foreground text-xs truncate">
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: "Kategori",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("category")}
        </span>
      ),
    },
    {
      accessorKey: "buyPrice",
      header: () => <div className="text-right w-full pr-1 font-medium">Modal</div>,
      size: 85,
      minSize: 75,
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
      size: 95,
      minSize: 85,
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
      size: 120,
      minSize: 110,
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
      size: 120,
      minSize: 110,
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
      size: 85,
      minSize: 75,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-foreground font-medium">
          {row.original.stock} {row.original.uom}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status Stok",
      size: 95,
      minSize: 85,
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
                  aria-label="Opsi tindakan obat"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem
                onClick={() => handleOpenEditDrawer(row.original)}
                className="cursor-pointer text-xs gap-2"
              >
                <Pencil className="size-3.5" />
                <span>Edit Produk</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => {
                  setDeleteCandidate(row.original)
                  setIsDeleteOpen(true)
                }}
                className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive"
              >
                <Trash2 className="size-3.5" />
                <span>Hapus Produk</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Produk
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Dropdown Filter Kategori Ringkas (Pola Terintegrasi seperti di Dashboard) */}
          <Select
            value={selectedCategory}
            onValueChange={(val) => setSelectedCategory(val ?? "Semua Kategori")}
          >
            <SelectTrigger className="h-8 text-xs bg-white dark:bg-card border-border min-w-[190px]">
              <span className="font-medium text-foreground">
                Kategori: {selectedCategory}
              </span>
            </SelectTrigger>
            <SelectContent className="z-[80]">
              {categoryFilterOptions.map((cat) => (
                <SelectItem key={cat} value={cat} className="text-xs">
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedCategory !== "Semua Kategori" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedCategory("Semua Kategori")}
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              title="Reset Kategori"
              aria-label="Reset kategori obat"
            >
              <RotateCcw className="size-3.5" />
            </Button>
          )}

          {allowImportExport && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImportOpen(true)}
                className="h-8 w-8 p-0 bg-card text-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer shadow-2xs"
                title="Impor"
                aria-label="Impor data obat"
              >
                <Upload className="size-3.5" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportProducts}
                className="h-8 w-8 p-0 bg-card text-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer shadow-2xs"
                title="Ekspor"
                aria-label="Ekspor data obat"
              >
                <Download className="size-3.5" />
              </Button>
            </>
          )}

          <Button
            size="sm"
            onClick={handleOpenAddDrawer}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs cursor-pointer"
          >
            <Plus className="size-3.5 mr-1.5" />
            Tambah Produk Baru
          </Button>
        </div>
      </div>

      {/* Main Odoo-Style Resizable Data Table */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={filteredProducts}
          searchKey="name"
          searchPlaceholder="Cari nama produk obat (contoh: Paracetamol)..."
          isLoading={isLoading}
          renderBulkActions={(selectedRows, clearSelection) => (
            <>
              {allowImportExport && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleBulkExport(selectedRows)
                    clearSelection()
                  }}
                  className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
                >
                  <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                  Ekspor Terpilih
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setBulkDeleteProducts(selectedRows)
                  setIsBulkDeleteOpen(true)
                }}
                className="h-7 text-xs bg-white dark:bg-card border-border text-destructive hover:bg-destructive/10 cursor-pointer"
              >
                <Trash2 className="size-3.5 mr-1.5" />
                Hapus ({selectedRows.length})
              </Button>
            </>
          )}
        />
      </div>

      {/* Add / Edit Product SideDrawer dengan Form Margin Resep & Non-Resep */}
      <SideDrawer
        open={isDrawerOpen}
        onOpenChange={(op) => {
          setIsDrawerOpen(op)
          if (!op) setEditingProduct(null)
        }}
        title={editingProduct ? "Edit Data Obat & Produk Farmasi" : "Tambah Produk Farmasi Baru"}
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsDrawerOpen(false)
                setEditingProduct(null)
              }}
            >
              Batal
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={isSaving}
              onClick={handleSaveProduct}
              className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[145px] h-9 cursor-pointer flex items-center justify-center transition-all disabled:opacity-70"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="size-4 mr-1.5" />
                  <span>{editingProduct ? "Perbarui Produk" : "Simpan Produk"}</span>
                </>
              )}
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
                <label className="text-xs font-semibold text-foreground">
                  Barcode EAN-13 <span className="text-muted-foreground font-normal">(Opsional)</span>
                </label>
                <Input
                  value={newBarcode}
                  onChange={(e) => setNewBarcode(e.target.value)}
                  placeholder="Opsional (misal: 8992345100125)"
                  className="text-xs h-9 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Kategori Obat</label>
                <CreatableSelect
                  value={newCategory}
                  onValueChange={(val) => setNewCategory(val)}
                  options={creatableCategoryOptions}
                  onCreateOption={async (name) => {
                    const created = await categoriesService.createCategory(name)
                    await loadCategories()
                    setNewCategory(created.nama_kategori)
                    return created.nama_kategori
                  }}
                  placeholder="Pilih atau ketik kategori..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Satuan (UoM)</label>
                <CreatableSelect
                  value={newUom}
                  onValueChange={(val) => setNewUom(val)}
                  options={creatableUomOptions}
                  onCreateOption={async (name) => {
                    const created = await uomService.createUom(name)
                    await loadUoms()
                    setNewUom(created.name)
                    return created.name
                  }}
                  placeholder="Pilih atau ketik satuan..."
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
                  Modal &times; PPN {purchaseTaxRate}% (Rp)
                </label>
                <p className="text-xs font-mono font-semibold text-foreground py-2">
                  Rp {newBuyPriceWithPpn.toLocaleString("id-ID")}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Dihitung otomatis: Modal &times; {(1 + purchaseTaxRate / 100).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            {/* Margin Non-Resep & Harga Jual Satuan */}
            <div className="p-3 rounded-lg border border-border bg-card space-y-2.5">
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
            <div className="p-3 rounded-lg border border-border bg-card space-y-2.5">
              <div className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Penjualan Dengan Resep Dokter</span>
                <span className="text-[10px] text-muted-foreground">Standar apotek 25%</span>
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
                    className="text-xs h-8 font-mono font-semibold"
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
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">Lokasi Rak Gudang</label>
                  {storageLocations.length > 0 && (
                    <span className="text-[10px] text-muted-foreground font-sans">
                      Pilihan dari Pengaturan
                    </span>
                  )}
                </div>
                <Input
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Rak A-03"
                  className="text-xs h-9 font-mono"
                />
                {storageLocations.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {storageLocations.map((loc) => (
                      <button
                        type="button"
                        key={loc.id}
                        onClick={() => setNewLocation(loc.name)}
                        className={`text-[10px] px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                          newLocation === loc.name
                            ? "bg-emerald-600 text-white border-emerald-600 font-semibold"
                            : "bg-muted text-muted-foreground border-border hover:text-foreground"
                        }`}
                      >
                        {loc.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </SideDrawer>

      {/* Delete Confirmation ActionModal */}
      {deleteCandidate && (
        <ActionModal
          open={isDeleteOpen}
          onOpenChange={(op) => {
            setIsDeleteOpen(op)
            if (!op) setDeleteCandidate(null)
          }}
          title="Konfirmasi Hapus Produk Obat"
          description={`Apakah Anda yakin ingin menghapus produk "${deleteCandidate.name}" (${deleteCandidate.sku})? Tindakan ini akan menghapus data master obat dari database.`}
          confirmLabel={isDeleting ? "Menghapus..." : "Hapus Permanen"}
          confirmVariant="destructive"
          onConfirm={handleConfirmDelete}
        >
          <div className="p-3 rounded-md border border-border bg-card text-xs text-muted-foreground space-y-1">
            <div className="font-semibold text-foreground">Detail Obat yang Akan Dihapus:</div>
            <div>Nama: <span className="font-medium text-foreground">{deleteCandidate.name}</span></div>
            <div>Kategori: <span className="font-medium text-foreground">{deleteCandidate.category}</span></div>
            <div>Stok Tersisa: <span className="font-mono font-medium text-foreground">{deleteCandidate.stock} {deleteCandidate.uom}</span></div>
          </div>
        </ActionModal>
      )}

      {/* Import Modal */}
      <ImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        title="Impor Produk"
        description="Unggah berkas Excel (.xlsx) atau CSV (.csv)."
        templateFilename="template_master_obat.xlsx"
        onDownloadTemplate={handleDownloadTemplate}
        onImportData={handleImportProducts}
        requiredHeaders={[
          "Nama Produk Farmasi",
          "Modal (Harga Beli)",
          "Harga Jual Non-Resep",
          "Satuan UoM",
          "Stok Fisik",
        ]}
      />

      {/* Modal Konfirmasi Hapus Produk Massal */}
      <ActionModal
        open={isBulkDeleteOpen}
        onOpenChange={setIsBulkDeleteOpen}
        title="Hapus Produk Terpilih Secara Massal"
        confirmLabel={isDeleting ? "Menghapus..." : "Hapus Produk"}
        confirmVariant="destructive"
        cancelLabel="Batal"
        confirmDisabled={isDeleting}
        onConfirm={handleConfirmBulkDelete}
      >
        <div className="space-y-2 text-xs text-foreground leading-relaxed">
          <p>
            Apakah Anda yakin ingin menghapus{" "}
            <strong>{bulkDeleteProducts.length} produk obat terpilih</strong>? Tindakan ini akan menghapus data produk dari katalog master apotek secara permanen.
          </p>
          <div className="max-h-36 overflow-y-auto rounded border border-border p-2 bg-muted/30 font-mono text-[11px] space-y-1">
            {bulkDeleteProducts.slice(0, 10).map((p) => (
              <div key={p.id} className="truncate">
                • {p.name} ({p.sku})
              </div>
            ))}
            {bulkDeleteProducts.length > 10 && (
              <div className="text-muted-foreground italic">
                ...dan {bulkDeleteProducts.length - 10} produk lainnya
              </div>
            )}
          </div>
        </div>
      </ActionModal>
    </div>
  )
}

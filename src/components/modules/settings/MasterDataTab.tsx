import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2, MoreVertical } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { ActionModal, DataTable } from "@/components/common"
import {
  categoriesService,
  productsService,
  uomService,
  type ProductCategory,
  type ProductUom,
} from "@/services"
import type { Product } from "@/data/mockData"
import { cn } from "@/lib/utils"

export function MasterDataTab() {
  const [activeSubTab, setActiveSubTab] = React.useState<"category" | "uom">("category")
  const [categories, setCategories] = React.useState<ProductCategory[]>([])
  const [uoms, setUoms] = React.useState<ProductUom[]>([])
  const [products, setProducts] = React.useState<Product[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  // Modal State Kategori
  const [isAddCatOpen, setIsAddCatOpen] = React.useState(false)
  const [isEditCatOpen, setIsEditCatOpen] = React.useState(false)
  const [isDeleteCatOpen, setIsDeleteCatOpen] = React.useState(false)
  const [selectedCat, setSelectedCat] = React.useState<ProductCategory | null>(null)

  // Modal State Satuan (UoM)
  const [isAddUomOpen, setIsAddUomOpen] = React.useState(false)
  const [isEditUomOpen, setIsEditUomOpen] = React.useState(false)
  const [isDeleteUomOpen, setIsDeleteUomOpen] = React.useState(false)
  const [selectedUom, setSelectedUom] = React.useState<ProductUom | null>(null)

  const [formName, setFormName] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)

  // Muat data master kategori, satuan, dan produk
  const loadData = React.useCallback(async () => {
    try {
      setIsLoading(true)
      const [cats, uomList, prods] = await Promise.all([
        categoriesService.getCategories(),
        uomService.getUoms(),
        productsService.getProducts(),
      ])
      setCategories(cats)
      setUoms(uomList)
      setProducts(prods)
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadData()

    const handleDataChanged = () => {
      loadData()
    }

    window.addEventListener("operopos_categories_changed", handleDataChanged)
    window.addEventListener("operopos_uom_changed", handleDataChanged)
    return () => {
      window.removeEventListener("operopos_categories_changed", handleDataChanged)
      window.removeEventListener("operopos_uom_changed", handleDataChanged)
    }
  }, [loadData])

  // Hitung jumlah produk per nama kategori
  const categoryProductCountMap = React.useMemo(() => {
    const map = new Map<string, number>()
    for (const prod of products) {
      if (prod.category) {
        const key = prod.category.toLowerCase().trim()
        map.set(key, (map.get(key) || 0) + 1)
      }
    }
    return map
  }, [products])

  // Hitung jumlah produk per nama satuan (UoM)
  const uomProductCountMap = React.useMemo(() => {
    const map = new Map<string, number>()
    for (const prod of products) {
      if (prod.uom) {
        const key = prod.uom.toLowerCase().trim()
        map.set(key, (map.get(key) || 0) + 1)
      }
    }
    return map
  }, [products])


  // --- Handlers Kategori ---
  const handleOpenAddCat = () => {
    setSelectedCat(null)
    setFormName("")
    setIsAddCatOpen(true)
  }

  const handleSaveAddCat = async () => {
    const trimmed = formName.trim()
    if (!trimmed) return

    try {
      setIsSaving(true)
      await categoriesService.createCategory(trimmed)
      await loadData()
      setIsAddCatOpen(false)
      setFormName("")
    } finally {
      setIsSaving(false)
    }
  }

  const handleOpenEditCat = (cat: ProductCategory) => {
    setSelectedCat(cat)
    setFormName(cat.nama_kategori)
    setIsEditCatOpen(true)
  }

  const handleSaveEditCat = async () => {
    if (!selectedCat) return
    const trimmed = formName.trim()
    if (!trimmed) return

    try {
      setIsSaving(true)
      await categoriesService.updateCategory(selectedCat.id, trimmed)
      await loadData()
      setIsEditCatOpen(false)
      setSelectedCat(null)
      setFormName("")
    } finally {
      setIsSaving(false)
    }
  }

  const handleOpenDeleteCat = (cat: ProductCategory) => {
    setSelectedCat(cat)
    setIsDeleteCatOpen(true)
  }

  const handleConfirmDeleteCat = async () => {
    if (!selectedCat) return

    try {
      setIsSaving(true)
      await categoriesService.deleteCategory(selectedCat.id)
      await loadData()
      setIsDeleteCatOpen(false)
      setSelectedCat(null)
    } finally {
      setIsSaving(false)
    }
  }

  // --- Handlers Satuan (UoM) ---
  const handleOpenAddUom = () => {
    setSelectedUom(null)
    setFormName("")
    setIsAddUomOpen(true)
  }

  const handleSaveAddUom = async () => {
    const trimmed = formName.trim()
    if (!trimmed) return

    try {
      setIsSaving(true)
      await uomService.createUom(trimmed)
      await loadData()
      setIsAddUomOpen(false)
      setFormName("")
    } finally {
      setIsSaving(false)
    }
  }

  const handleOpenEditUom = (uom: ProductUom) => {
    setSelectedUom(uom)
    setFormName(uom.name)
    setIsEditUomOpen(true)
  }

  const handleSaveEditUom = async () => {
    if (!selectedUom) return
    const trimmed = formName.trim()
    if (!trimmed) return

    try {
      setIsSaving(true)
      await uomService.updateUom(selectedUom.id, trimmed)
      await loadData()
      setIsEditUomOpen(false)
      setSelectedUom(null)
      setFormName("")
    } finally {
      setIsSaving(false)
    }
  }

  const handleOpenDeleteUom = (uom: ProductUom) => {
    setSelectedUom(uom)
    setIsDeleteUomOpen(true)
  }

  const handleConfirmDeleteUom = async () => {
    if (!selectedUom) return

    try {
      setIsSaving(true)
      await uomService.deleteUom(selectedUom.id)
      await loadData()
      setIsDeleteUomOpen(false)
      setSelectedUom(null)
    } finally {
      setIsSaving(false)
    }
  }

  const categoryColumns = React.useMemo<ColumnDef<ProductCategory>[]>(
    () => [
      {
        accessorKey: "nama_kategori",
        header: "Nama Kategori",
        cell: ({ row }) => (
          <span className="font-semibold text-xs text-foreground">
            {row.original.nama_kategori}
          </span>
        ),
      },
      {
        id: "usage_count",
        header: () => <div className="text-center">Jumlah Produk</div>,
        cell: ({ row }) => {
          const usageCount =
            categoryProductCountMap.get(row.original.nama_kategori.toLowerCase().trim()) || 0
          return (
            <div className="text-center">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground">
                {usageCount} produk
              </span>
            </div>
          )
        },
      },
      {
        id: "actions",
        header: () => null,
        size: 42,
        minSize: 40,
        maxSize: 45,
        cell: ({ row }) => (
          <div className="flex items-center justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    aria-label="Opsi tindakan kategori"
                  />
                }
              >
                <MoreVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem
                  onClick={() => handleOpenEditCat(row.original)}
                  className="cursor-pointer text-xs gap-2"
                >
                  <Pencil className="size-3.5" />
                  <span>Edit</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => handleOpenDeleteCat(row.original)}
                  className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                  <span>Hapus</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        enableSorting: false,
        enableResizing: false,
      },
    ],
    [categoryProductCountMap]
  )

  const uomColumns = React.useMemo<ColumnDef<ProductUom>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Nama Satuan (UoM)",
        cell: ({ row }) => (
          <span className="font-semibold text-xs text-foreground">
            {row.original.name}
          </span>
        ),
      },
      {
        id: "usage_count",
        header: () => <div className="text-center">Jumlah Produk</div>,
        cell: ({ row }) => {
          const usageCount =
            uomProductCountMap.get(row.original.name.toLowerCase().trim()) || 0
          return (
            <div className="text-center">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground">
                {usageCount} produk
              </span>
            </div>
          )
        },
      },
      {
        id: "actions",
        header: () => null,
        size: 42,
        minSize: 40,
        maxSize: 45,
        cell: ({ row }) => (
          <div className="flex items-center justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    aria-label="Opsi tindakan satuan"
                  />
                }
              >
                <MoreVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem
                  onClick={() => handleOpenEditUom(row.original)}
                  className="cursor-pointer text-xs gap-2"
                >
                  <Pencil className="size-3.5" />
                  <span>Edit</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => handleOpenDeleteUom(row.original)}
                  className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                  <span>Hapus</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        enableSorting: false,
        enableResizing: false,
      },
    ],
    [uomProductCountMap]
  )

  const selectedCategoryUsageCount = selectedCat
    ? categoryProductCountMap.get(selectedCat.nama_kategori.toLowerCase().trim()) || 0
    : 0

  const selectedUomUsageCount = selectedUom
    ? uomProductCountMap.get(selectedUom.name.toLowerCase().trim()) || 0
    : 0

  return (
    <div className="space-y-4">
      <Card className="border-border shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          {/* Sub-Tab Bar: Kategori vs Satuan */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
            <div className="flex items-center gap-1.5 p-1 bg-muted/40 rounded-lg w-fit border border-border/50">
              <button
                type="button"
                onClick={() => setActiveSubTab("category")}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer",
                  activeSubTab === "category"
                    ? "bg-card text-foreground shadow-xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Kategori ({categories.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab("uom")}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer",
                  activeSubTab === "uom"
                    ? "bg-card text-foreground shadow-xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Satuan ({uoms.length})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={activeSubTab === "category" ? handleOpenAddCat : handleOpenAddUom}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs h-8 px-3 cursor-pointer"
              >
                Tambah
              </Button>
            </div>
          </div>

          {/* Tabel Konten Menggunakan Reusable DataTable */}
          {activeSubTab === "category" ? (
            <DataTable
              columns={categoryColumns}
              data={categories}
              searchKey="nama_kategori"
              searchPlaceholder="Cari kategori..."
              isLoading={isLoading}
            />
          ) : (
            <DataTable
              columns={uomColumns}
              data={uoms}
              searchKey="name"
              searchPlaceholder="Cari satuan..."
              isLoading={isLoading}
            />
          )}
        </CardContent>
      </Card>

      {/* Modal Tambah Kategori */}
      <ActionModal
        open={isAddCatOpen}
        onOpenChange={setIsAddCatOpen}
        title="Tambah Kategori"
        confirmLabel="Simpan"
        cancelLabel="Batal"
        onConfirm={handleSaveAddCat}
        confirmLoading={isSaving}
      >
        <div className="space-y-3 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">Nama Kategori</label>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Misal: Antibiotik Topikal"
              autoFocus
              className="text-xs h-9 bg-card border-input"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleSaveAddCat()
                }
              }}
            />
          </div>
        </div>
      </ActionModal>

      {/* Modal Edit Kategori */}
      <ActionModal
        open={isEditCatOpen}
        onOpenChange={setIsEditCatOpen}
        title="Edit Kategori"
        confirmLabel="Simpan"
        cancelLabel="Batal"
        onConfirm={handleSaveEditCat}
        confirmLoading={isSaving}
      >
        <div className="space-y-3 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">Nama Kategori</label>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Nama kategori obat"
              autoFocus
              className="text-xs h-9 bg-card border-input"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleSaveEditCat()
                }
              }}
            />
          </div>
        </div>
      </ActionModal>

      {/* Modal Konfirmasi Hapus Kategori */}
      <ActionModal
        open={isDeleteCatOpen}
        onOpenChange={setIsDeleteCatOpen}
        title="Hapus Kategori"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        confirmVariant="destructive"
        onConfirm={handleConfirmDeleteCat}
        confirmLoading={isSaving}
      >
        <div className="space-y-2 text-xs text-foreground">
          <p>
            Apakah Anda yakin ingin menghapus kategori{" "}
            <span className="font-bold text-foreground">
              &quot;{selectedCat?.nama_kategori}&quot;
            </span>
            ?
          </p>
          {selectedCategoryUsageCount > 0 && (
            <p className="text-muted-foreground">
              Kategori ini saat ini digunakan oleh{" "}
              <span className="font-semibold text-foreground">
                {selectedCategoryUsageCount} produk
              </span>
              .
            </p>
          )}
        </div>
      </ActionModal>

      {/* Modal Tambah Satuan */}
      <ActionModal
        open={isAddUomOpen}
        onOpenChange={setIsAddUomOpen}
        title="Tambah Satuan"
        confirmLabel="Simpan"
        cancelLabel="Batal"
        onConfirm={handleSaveAddUom}
        confirmLoading={isSaving}
      >
        <div className="space-y-3 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">Nama Satuan</label>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Misal: Blister, Supp, Ampul"
              autoFocus
              className="text-xs h-9 bg-card border-input"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleSaveAddUom()
                }
              }}
            />
          </div>
        </div>
      </ActionModal>

      {/* Modal Edit Satuan */}
      <ActionModal
        open={isEditUomOpen}
        onOpenChange={setIsEditUomOpen}
        title="Edit Satuan"
        confirmLabel="Simpan"
        cancelLabel="Batal"
        onConfirm={handleSaveEditUom}
        confirmLoading={isSaving}
      >
        <div className="space-y-3 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">Nama Satuan</label>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Nama satuan (UoM)"
              autoFocus
              className="text-xs h-9 bg-card border-input"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleSaveEditUom()
                }
              }}
            />
          </div>
        </div>
      </ActionModal>

      {/* Modal Konfirmasi Hapus Satuan */}
      <ActionModal
        open={isDeleteUomOpen}
        onOpenChange={setIsDeleteUomOpen}
        title="Hapus Satuan"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        confirmVariant="destructive"
        onConfirm={handleConfirmDeleteUom}
        confirmLoading={isSaving}
      >
        <div className="space-y-2 text-xs text-foreground">
          <p>
            Apakah Anda yakin ingin menghapus satuan{" "}
            <span className="font-bold text-foreground">
              &quot;{selectedUom?.name}&quot;
            </span>
            ?
          </p>
          {selectedUomUsageCount > 0 && (
            <p className="text-muted-foreground">
              Satuan ini saat ini digunakan oleh{" "}
              <span className="font-semibold text-foreground">
                {selectedUomUsageCount} produk
              </span>
              .
            </p>
          )}
        </div>
      </ActionModal>
    </div>
  )
}

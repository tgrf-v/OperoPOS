import * as React from "react"
import { Pencil, Trash2, MoreVertical } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { ActionModal, SearchInput } from "@/components/common"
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
  const [searchQuery, setSearchQuery] = React.useState("")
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

  // Filter list sesuai sub-tab & search query
  const filteredCategories = React.useMemo(() => {
    if (!searchQuery.trim()) return categories
    const q = searchQuery.toLowerCase().trim()
    return categories.filter((c) => c.nama_kategori.toLowerCase().includes(q))
  }, [categories, searchQuery])

  const filteredUoms = React.useMemo(() => {
    if (!searchQuery.trim()) return uoms
    const q = searchQuery.toLowerCase().trim()
    return uoms.filter((u) => u.name.toLowerCase().includes(q))
  }, [uoms, searchQuery])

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
                onClick={() => {
                  setActiveSubTab("category")
                  setSearchQuery("")
                }}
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
                onClick={() => {
                  setActiveSubTab("uom")
                  setSearchQuery("")
                }}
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

          {/* Baris Pencarian */}
          <div className="w-full sm:max-w-xs">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery("")}
              placeholder={
                activeSubTab === "category" ? "Cari kategori..." : "Cari satuan..."
              }
              className="h-8 text-xs bg-card"
            />
          </div>

          {/* Tabel Konten: Kategori atau Satuan */}
          {activeSubTab === "category" ? (
            <div className="rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-border">
                    <TableHead className="text-xs font-semibold text-foreground py-2.5">
                      Nama Kategori
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-foreground py-2.5 text-center w-36">
                      Jumlah Produk
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-foreground py-2.5 text-right w-24">
                      Aksi
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-6 text-xs text-muted-foreground">
                        Memuat data kategori...
                      </TableCell>
                    </TableRow>
                  ) : filteredCategories.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-6 text-xs text-muted-foreground">
                        Tidak ada kategori ditemukan
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCategories.map((cat) => {
                      const usageCount =
                        categoryProductCountMap.get(cat.nama_kategori.toLowerCase().trim()) || 0

                      return (
                        <TableRow key={cat.id} className="border-border hover:bg-muted/20 transition-colors">
                          <TableCell className="py-2.5 text-xs">
                            <span className="font-medium text-foreground">
                              {cat.nama_kategori}
                            </span>
                          </TableCell>
                          <TableCell className="py-2.5 text-xs text-center">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground">
                              {usageCount} produk
                            </span>
                          </TableCell>
                          <TableCell className="py-2.5 text-xs text-right">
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
                                  onClick={() => handleOpenEditCat(cat)}
                                  className="cursor-pointer text-xs gap-2"
                                >
                                  <Pencil className="size-3.5" />
                                  <span>Edit</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() => handleOpenDeleteCat(cat)}
                                  className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="size-3.5" />
                                  <span>Hapus</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow className="border-border">
                    <TableHead className="text-xs font-semibold text-foreground py-2.5">
                      Nama Satuan (UoM)
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-foreground py-2.5 text-center w-36">
                      Jumlah Produk
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-foreground py-2.5 text-right w-24">
                      Aksi
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-6 text-xs text-muted-foreground">
                        Memuat data satuan...
                      </TableCell>
                    </TableRow>
                  ) : filteredUoms.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-6 text-xs text-muted-foreground">
                        Tidak ada satuan ditemukan
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUoms.map((uom) => {
                      const usageCount =
                        uomProductCountMap.get(uom.name.toLowerCase().trim()) || 0

                      return (
                        <TableRow key={uom.id} className="border-border hover:bg-muted/20 transition-colors">
                          <TableCell className="py-2.5 text-xs">
                            <span className="font-medium text-foreground">
                              {uom.name}
                            </span>
                          </TableCell>
                          <TableCell className="py-2.5 text-xs text-center">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-muted text-muted-foreground">
                              {usageCount} produk
                            </span>
                          </TableCell>
                          <TableCell className="py-2.5 text-xs text-right">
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
                                  onClick={() => handleOpenEditUom(uom)}
                                  className="cursor-pointer text-xs gap-2"
                                >
                                  <Pencil className="size-3.5" />
                                  <span>Edit</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() => handleOpenDeleteUom(uom)}
                                  className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="size-3.5" />
                                  <span>Hapus</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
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
        confirmDisabled={isSaving}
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
        confirmDisabled={isSaving}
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
        confirmDisabled={isSaving}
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
        confirmDisabled={isSaving}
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
        confirmDisabled={isSaving}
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
        confirmDisabled={isSaving}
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

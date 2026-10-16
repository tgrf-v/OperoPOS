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
import { categoriesService, productsService, type ProductCategory } from "@/services"
import type { Product } from "@/data/mockData"

export function MasterDataTab() {
  const [categories, setCategories] = React.useState<ProductCategory[]>([])
  const [products, setProducts] = React.useState<Product[]>([])
  const [searchQuery, setSearchQuery] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(true)

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false)
  const [selectedCategory, setSelectedCategory] = React.useState<ProductCategory | null>(null)
  const [formName, setFormName] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)

  // Muat data kategori dan produk
  const loadData = React.useCallback(async () => {
    try {
      setIsLoading(true)
      const [cats, prods] = await Promise.all([
        categoriesService.getCategories(),
        productsService.getProducts(),
      ])
      setCategories(cats)
      setProducts(prods)
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    loadData()

    const handleCategoryChanged = () => {
      loadData()
    }

    window.addEventListener("operopos_categories_changed", handleCategoryChanged)
    return () => window.removeEventListener("operopos_categories_changed", handleCategoryChanged)
  }, [loadData])

  // Hitung jumlah produk per nama kategori
  const productCountMap = React.useMemo(() => {
    const map = new Map<string, number>()
    for (const prod of products) {
      if (prod.category) {
        const key = prod.category.toLowerCase().trim()
        map.set(key, (map.get(key) || 0) + 1)
      }
    }
    return map
  }, [products])

  // Filter kategori berdasarkan query pencarian
  const filteredCategories = React.useMemo(() => {
    if (!searchQuery.trim()) return categories
    const q = searchQuery.toLowerCase().trim()
    return categories.filter((c) => c.nama_kategori.toLowerCase().includes(q))
  }, [categories, searchQuery])

  // Handler Tambah Kategori
  const handleOpenAdd = () => {
    setSelectedCategory(null)
    setFormName("")
    setIsAddModalOpen(true)
  }

  const handleSaveAdd = async () => {
    const trimmed = formName.trim()
    if (!trimmed) return

    try {
      setIsSaving(true)
      await categoriesService.createCategory(trimmed)
      await loadData()
      setIsAddModalOpen(false)
      setFormName("")
    } finally {
      setIsSaving(false)
    }
  }

  // Handler Edit Kategori
  const handleOpenEdit = (cat: ProductCategory) => {
    setSelectedCategory(cat)
    setFormName(cat.nama_kategori)
    setIsEditModalOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!selectedCategory) return
    const trimmed = formName.trim()
    if (!trimmed) return

    try {
      setIsSaving(true)
      await categoriesService.updateCategory(selectedCategory.id, trimmed)
      await loadData()
      setIsEditModalOpen(false)
      setSelectedCategory(null)
      setFormName("")
    } finally {
      setIsSaving(false)
    }
  }

  // Handler Hapus Kategori
  const handleOpenDelete = (cat: ProductCategory) => {
    setSelectedCategory(cat)
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!selectedCategory) return

    try {
      setIsSaving(true)
      await categoriesService.deleteCategory(selectedCategory.id)
      await loadData()
      setIsDeleteModalOpen(false)
      setSelectedCategory(null)
    } finally {
      setIsSaving(false)
    }
  }

  const selectedCategoryUsageCount = selectedCategory
    ? productCountMap.get(selectedCategory.nama_kategori.toLowerCase().trim()) || 0
    : 0

  return (
    <div className="space-y-4">
      <Card className="border-border shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          {/* Header Bagian: Judul & Tombol Aksi Tambah */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-foreground">Kategori Produk</div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={handleOpenAdd}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs h-8 px-3 cursor-pointer"
              >
                Tambah
              </Button>
            </div>
          </div>

          {/* Baris Pencarian Kategori */}
          <div className="w-full sm:max-w-xs">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery("")}
              placeholder="Cari kategori..."
              className="h-8 text-xs bg-card"
            />
          </div>

          {/* Tabel Mini Kategori */}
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
                      productCountMap.get(cat.nama_kategori.toLowerCase().trim()) || 0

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
                                onClick={() => handleOpenEdit(cat)}
                                className="cursor-pointer text-xs gap-2"
                              >
                                <Pencil className="size-3.5" />
                                <span>Edit</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => handleOpenDelete(cat)}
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
        </CardContent>
      </Card>

      {/* Modal Tambah Kategori */}
      <ActionModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        title="Tambah Kategori"
        confirmLabel="Simpan"
        cancelLabel="Batal"
        onConfirm={handleSaveAdd}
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
                  handleSaveAdd()
                }
              }}
            />
          </div>
        </div>
      </ActionModal>

      {/* Modal Edit Kategori */}
      <ActionModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        title="Edit Kategori"
        confirmLabel="Simpan"
        cancelLabel="Batal"
        onConfirm={handleSaveEdit}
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
                  handleSaveEdit()
                }
              }}
            />
          </div>
        </div>
      </ActionModal>

      {/* Modal Konfirmasi Hapus Kategori */}
      <ActionModal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Hapus Kategori"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        confirmVariant="destructive"
        onConfirm={handleConfirmDelete}
        confirmDisabled={isSaving}
      >
        <div className="space-y-2 text-xs text-foreground">
          <p>
            Apakah Anda yakin ingin menghapus kategori{" "}
            <span className="font-bold text-foreground">
              &quot;{selectedCategory?.nama_kategori}&quot;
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
    </div>
  )
}

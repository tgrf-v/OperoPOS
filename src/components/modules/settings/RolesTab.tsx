import * as React from "react"
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Lock,
  RotateCcw,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { ActionModal, FormSelect } from "@/components/common"
import {
  rolesService,
  SYSTEM_MODULES,
  type AppRole,
  type ModulePermissionInfo,
} from "@/services"
import type { PageId } from "@/components/layout/AppSidebar"

const MODULE_CATEGORIES: Array<ModulePermissionInfo["category"]> = [
  "Operasional",
  "Manajemen",
  "Sistem",
]

export function RolesTab() {
  const [roles, setRoles] = React.useState<AppRole[]>(() => rolesService.getRoles())
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false)
  const [isResetModalOpen, setIsResetModalOpen] = React.useState(false)
  const [targetDeleteRole, setTargetDeleteRole] = React.useState<AppRole | null>(null)
  const [editingRole, setEditingRole] = React.useState<AppRole | null>(null)

  // Form states
  const [formId, setFormId] = React.useState("")
  const [formName, setFormName] = React.useState("")
  const [formDescription, setFormDescription] = React.useState("")
  const [formDefaultPage, setFormDefaultPage] = React.useState<PageId>("pos")
  const [formAllowedPages, setFormAllowedPages] = React.useState<PageId[]>([])
  const [formError, setFormError] = React.useState("")

  const reloadRoles = React.useCallback(() => {
    setRoles(rolesService.getRoles())
  }, [])

  React.useEffect(() => {
    return rolesService.subscribe(reloadRoles)
  }, [reloadRoles])

  const handleOpenCreateModal = () => {
    setEditingRole(null)
    setFormId("")
    setFormName("")
    setFormDescription("")
    setFormDefaultPage("pos")
    setFormAllowedPages(SYSTEM_MODULES.map((m) => m.id))
    setFormError("")
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (role: AppRole) => {
    setEditingRole(role)
    setFormId(role.id)
    setFormName(role.name)
    setFormDescription(role.description || "")
    setFormDefaultPage(role.defaultPage)
    setFormAllowedPages([...role.allowedPages])
    setFormError("")
    setIsModalOpen(true)
  }

  const handleToggleModule = (moduleId: PageId) => {
    setFormAllowedPages((prev) => {
      const exists = prev.includes(moduleId)
      if (exists) {
        // Jangan izinkan kosong total
        if (prev.length <= 1) return prev
        const filtered = prev.filter((id) => id !== moduleId)
        // Jika defaultPage dihapus dari checklist, ganti default ke modul pertama yang tersisa
        if (formDefaultPage === moduleId && filtered.length > 0) {
          setFormDefaultPage(filtered[0])
        }
        return filtered
      } else {
        return [...prev, moduleId]
      }
    })
  }

  const handleSelectAllCategory = (category: ModulePermissionInfo["category"]) => {
    const categoryModules = SYSTEM_MODULES.filter((m) => m.category === category).map((m) => m.id)
    const allSelected = categoryModules.every((id) => formAllowedPages.includes(id))

    if (allSelected) {
      // Uncheck all in category (kecuali jika menjadi kosong total)
      const remaining = formAllowedPages.filter((id) => !categoryModules.includes(id))
      if (remaining.length > 0) {
        setFormAllowedPages(remaining)
        if (categoryModules.includes(formDefaultPage)) {
          setFormDefaultPage(remaining[0])
        }
      }
    } else {
      // Check all in category
      const merged = Array.from(new Set([...formAllowedPages, ...categoryModules]))
      setFormAllowedPages(merged)
    }
  }

  const handleSaveRole = () => {
    setFormError("")
    if (!formName.trim()) {
      setFormError("Nama peran wajib diisi.")
      return
    }

    if (formAllowedPages.length === 0) {
      setFormError("Pilih minimal satu modul hak akses.")
      return
    }

    const roleId =
      editingRole?.id ||
      formId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-") ||
      `role-${Date.now()}`

    const roleData: AppRole = {
      id: roleId,
      name: formName.trim(),
      description: formDescription.trim(),
      allowedPages: formAllowedPages,
      defaultPage: formAllowedPages.includes(formDefaultPage)
        ? formDefaultPage
        : formAllowedPages[0],
      isSystem: editingRole?.isSystem || false,
    }

    const res = rolesService.saveRole(roleData)
    if (!res.success) {
      setFormError(res.error || "Gagal menyimpan peran.")
      return
    }

    setIsModalOpen(false)
    reloadRoles()
  }

  const [deleteError, setDeleteError] = React.useState("")

  const handleConfirmDelete = () => {
    if (!targetDeleteRole) return
    const res = rolesService.deleteRole(targetDeleteRole.id)
    if (!res.success) {
      setDeleteError(res.error || "Gagal menghapus peran.")
      return
    }
    setDeleteError("")
    setIsDeleteModalOpen(false)
    setTargetDeleteRole(null)
    reloadRoles()
  }

  const pageOptions = SYSTEM_MODULES.map((m) => ({
    value: m.id,
    label: m.name,
  }))

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-border bg-card">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-emerald-600" />
            <h3 className="text-base font-bold text-foreground">
              Hak Akses & Peran Pengguna (RBAC)
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Kelola peran pengguna apotek dan atur modul mana saja yang dapat dibuka oleh masing-masing staf.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsResetModalOpen(true)}
            className="h-8 text-xs cursor-pointer"
          >
            <RotateCcw className="size-3.5 mr-1.5" />
            Reset Bawaan
          </Button>

          <Button
            size="sm"
            onClick={handleOpenCreateModal}
            className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium cursor-pointer"
          >
            <Plus className="size-3.5 mr-1.5" />
            Tambah Peran Baru
          </Button>
        </div>
      </div>

      {/* Grid Daftar Peran */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((role) => {
          const isSystemRole = !!role.isSystem || role.id === "admin"
          const defaultModuleInfo = SYSTEM_MODULES.find((m) => m.id === role.defaultPage)

          return (
            <div
              key={role.id}
              className="rounded-lg border border-border bg-card p-4 flex flex-col justify-between shadow-xs hover:border-foreground/30 transition-colors"
            >
              <div className="space-y-3">
                {/* Title & Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-foreground">{role.name}</h4>
                      {isSystemRole ? (
                        <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border flex items-center gap-1">
                          <Lock className="size-2.5" />
                          Sistem
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          Kustom
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                      ID: {role.id} | Landing: {defaultModuleInfo?.name || role.defaultPage}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEditModal(role)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                      title="Edit Peran"
                      aria-label="Edit Peran"
                    >
                      <Pencil className="size-3.5" />
                    </Button>

                    {!isSystemRole && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setTargetDeleteRole(role)
                          setDeleteError("")
                          setIsDeleteModalOpen(true)
                        }}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive cursor-pointer"
                        title="Hapus Peran"
                        aria-label="Hapus Peran"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Deskripsi */}
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {role.description || "Tidak ada deskripsi peran."}
                </p>

                {/* Modul yang diizinkan */}
                <div className="space-y-1.5 pt-2 border-t border-border/60">
                  <div className="text-[11px] font-medium text-foreground">
                    Modul yang Diizinkan ({role.allowedPages.length}):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {role.allowedPages.map((pageId) => {
                      const mod = SYSTEM_MODULES.find((m) => m.id === pageId)
                      const isDefault = role.defaultPage === pageId
                      return (
                        <span
                          key={pageId}
                          className={`text-[10px] font-medium px-2 py-0.5 rounded border ${
                            isDefault
                              ? "bg-foreground text-background border-foreground font-semibold"
                              : "bg-muted text-foreground border-border"
                          }`}
                          title={isDefault ? "Halaman utama saat login" : undefined}
                        >
                          {mod?.name || pageId}
                          {isDefault && " (Utama)"}
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal Tambah / Edit Peran */}
      <ActionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        size="2xl"
        title={editingRole ? `Edit Peran: ${editingRole.name}` : "Tambah Peran Pengguna Baru"}
        confirmLabel="Simpan Peran"
        cancelLabel="Batal"
        onConfirm={handleSaveRole}
      >
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {formError && (
            <div className="p-2.5 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">
                Nama Peran *
              </label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Contoh: Kurir Resep, Staf Purchasing"
                className="h-9.5 text-xs bg-card border-border"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">
                Halaman Awal Saat Login (Landing Page)
              </label>
              <FormSelect
                value={formDefaultPage}
                onValueChange={(val: string) => setFormDefaultPage(val as PageId)}
                className="h-9.5"
                options={pageOptions}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-foreground">
              Deskripsi Tugas & Wewenang
            </label>
            <Input
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Contoh: Khusus pengantaran obat ke pasien dan verifikasi alamat."
              className="h-9.5 text-xs bg-card border-border"
            />
          </div>

          {/* Modul Checklist Matrix */}
          <div className="space-y-3 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground">
                Pilih Modul yang Boleh Diakses ({formAllowedPages.length} Dipilih)
              </label>
              <span className="text-[11px] text-muted-foreground">
                Centang modul untuk memberikan izin akses
              </span>
            </div>

            {MODULE_CATEGORIES.map((cat) => {
              const catModules = SYSTEM_MODULES.filter((m) => m.category === cat)
              const allChecked = catModules.every((m) => formAllowedPages.includes(m.id))

              return (
                <div key={cat} className="rounded-lg border border-border bg-card p-3 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
                    <span className="text-xs font-bold text-foreground">
                      Kategori {cat}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectAllCategory(cat)}
                      className="text-[11px] font-medium text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer"
                    >
                      {allChecked ? "Batal Pilih Semua" : "Pilih Semua"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {catModules.map((mod) => {
                      const isChecked = formAllowedPages.includes(mod.id)
                      const isDefault = formDefaultPage === mod.id

                      return (
                        <label
                          key={mod.id}
                          className={`flex items-start gap-2.5 p-2 rounded-md border cursor-pointer transition-colors ${
                            isChecked
                              ? "bg-card border-emerald-600/30 shadow-xs"
                              : "bg-card border-border/40 opacity-60 hover:opacity-100"
                          }`}
                        >
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => handleToggleModule(mod.id)}
                            className="mt-0.5"
                          />
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                              <span>{mod.name}</span>
                              {isDefault && (
                                <span className="text-[9px] font-mono px-1 rounded bg-foreground text-background">
                                  Landing
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground leading-tight">
                              {mod.description}
                            </p>
                          </div>
                        </label>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </ActionModal>

      {/* Modal Konfirmasi Hapus Peran */}
      {targetDeleteRole && (
        <ActionModal
          open={isDeleteModalOpen}
          onOpenChange={setIsDeleteModalOpen}
          size="sm"
          title="Hapus Peran Pengguna"
          confirmLabel="Hapus Peran"
          confirmVariant="destructive"
          cancelLabel="Batal"
          onConfirm={handleConfirmDelete}
        >
          <div className="text-xs text-foreground space-y-2">
            <p>
              Apakah Anda yakin ingin menghapus peran{" "}
              <strong>{targetDeleteRole.name}</strong>?
            </p>
            <p className="text-muted-foreground text-[11px]">
              Karyawan yang saat ini menggunakan peran ini perlu dialihkan ke peran lain.
            </p>
            {deleteError && (
              <p className="text-xs text-destructive font-medium pt-1">{deleteError}</p>
            )}
          </div>
        </ActionModal>
      )}

      {/* Modal Konfirmasi Reset Peran Bawaan */}
      <ActionModal
        open={isResetModalOpen}
        onOpenChange={setIsResetModalOpen}
        size="sm"
        title="Reset Peran ke Standar Awal"
        confirmLabel="Ya, Kembalikan ke Standar"
        cancelLabel="Batal"
        confirmVariant="destructive"
        onConfirm={() => {
          rolesService.resetRolesToDefault()
          reloadRoles()
          setIsResetModalOpen(false)
        }}
      >
        <p className="text-xs text-muted-foreground leading-relaxed">
          Apakah Anda yakin ingin mengembalikan seluruh daftar peran pengguna ke setelan awal sistem apotek? Seluruh penyesuaian hak akses yang telah diubah akan disetel ulang ke konfigurasi bawaan.
        </p>
      </ActionModal>
    </div>
  )
}

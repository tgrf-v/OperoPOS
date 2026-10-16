import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  ArrowUpDown,
  Building2,
  User,
  Pencil,
  Trash2,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  MoreVertical,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  DataTable,
  StatusBadge,
  ActionModal,
  ImportModal,
} from "@/components/common"
import type { Contact } from "@/data/mockData"
import { contactsService } from "@/services/contactsService"
import { exportToXlsx, downloadTemplateXlsx, getRowValue } from "@/lib/spreadsheet"
import { ContactFormView } from "./ContactFormView"
import { useSettings } from "@/hooks/useSettings"

export function ContactsModule() {
  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true
  const [contacts, setContacts] = React.useState<Contact[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [viewMode, setViewMode] = React.useState<"list" | "form">("list")
  const [roleFilter, setRoleFilter] = React.useState<"all" | "vendor" | "customer">("all")
  const [isImportOpen, setIsImportOpen] = React.useState(false)

  // Edit & Delete state
  const [editingContact, setEditingContact] = React.useState<Contact | null>(null)
  const [contactToDelete, setContactToDelete] = React.useState<Contact | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false)
  const [bulkDeleteContacts, setBulkDeleteContacts] = React.useState<Contact[]>([])
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = React.useState(false)

  // Ambil kontak dari Supabase
  React.useEffect(() => {
    async function loadContacts() {
      try {
        setIsLoading(true)
        const data = await contactsService.getContacts()
        if (data && data.length > 0) {
          setContacts(data)
        } else {
          setContacts([])
        }
      } catch (err) {
        console.error("Gagal memuat kontak dari Supabase:", err)
        setContacts([])
      } finally {
        setIsLoading(false)
      }
    }
    loadContacts()
  }, [])

  const filteredContacts = contacts.filter((c) => {
    if (roleFilter === "all") return true
    if (roleFilter === "vendor") return c.role === "vendor" || c.role === "both"
    if (roleFilter === "customer") return c.role === "customer" || c.role === "both"
    return true
  })

  const handleOpenCreate = () => {
    setEditingContact(null)
    setViewMode("form")
  }

  const handleOpenEdit = (contact: Contact) => {
    setEditingContact(contact)
    setViewMode("form")
  }

  const handleSaveContactFromForm = async (data: Omit<Contact, "id"> & { id?: string }) => {
    if (data.id) {
      const existing = contacts.find((c) => c.id === data.id) || editingContact
      const updated: Contact = {
        ...(existing || {} as Contact),
        ...data,
        id: data.id,
        status: existing?.status || "active",
        totalTransactions: existing?.totalTransactions ?? 0,
      }
      setContacts((prev) => prev.map((c) => (c.id === data.id ? updated : c)))
      setEditingContact(updated)
      try {
        await contactsService.updateContact(data.id, {
          name: data.name,
          isCompany: data.isCompany,
          role: data.role,
          email: data.email,
          phone: data.phone,
          city: data.city,
          address: data.address,
          taxId: data.taxId,
          bankName: data.bankName,
          bankAccount: data.bankAccount,
        })
      } catch (err) {
        console.error("Error updating contact in Supabase:", err)
      }
    } else {
      const newId = `cont-${Date.now()}`
      const newContact: Contact = {
        ...data,
        id: newId,
        totalTransactions: 0,
        status: "active",
      }
      setContacts((prev) => [newContact, ...prev])
      setEditingContact(newContact)
      try {
        await contactsService.createContact({
          name: data.name,
          isCompany: data.isCompany,
          role: data.role,
          email: data.email,
          phone: data.phone,
          city: data.city,
          address: data.address,
          taxId: data.taxId,
          bankName: data.bankName,
          bankAccount: data.bankAccount,
          totalTransactions: 0,
          status: "active",
        })
      } catch (err) {
        console.error("Error creating contact in Supabase:", err)
      }
    }
  }

  const handleDeleteContact = () => {
    if (!contactToDelete) return
    const id = contactToDelete.id
    setContacts((prev) => prev.filter((c) => c.id !== id))
    setIsDeleteDialogOpen(false)
    setContactToDelete(null)
    contactsService.deleteContact(id).catch((e) => console.error("Error deleting contact:", e))
  }

  const handleBulkDelete = () => {
    if (bulkDeleteContacts.length === 0) return
    const ids = bulkDeleteContacts.map((c) => c.id)
    setContacts((prev) => prev.filter((c) => !ids.includes(c.id)))
    setIsBulkDeleteDialogOpen(false)
    setBulkDeleteContacts([])
    contactsService.deleteContactsBulk(ids).catch((e) => console.error("Error deleting contacts bulk:", e))
  }

  const handleBulkStatusChange = (selected: Contact[], status: "active" | "inactive") => {
    const ids = selected.map((c) => c.id)
    setContacts((prev) =>
      prev.map((c) => (ids.includes(c.id) ? { ...c, status } : c))
    )
    contactsService.updateContactsStatusBulk(ids, status).catch((e) =>
      console.error("Error updating contacts status bulk:", e)
    )
  }

  const handleBulkExport = (selected: Contact[]) => {
    exportToXlsx(
      `Kontak_Rekanan_Terpilih_${new Date().toISOString().slice(0, 10)}.xlsx`,
      [
        { key: "name", label: "Nama Rekanan" },
        {
          key: "role",
          label: "Peran",
          format: (v) => (v === "vendor" ? "Pemasok" : v === "customer" ? "Pelanggan" : "Mitra Keduanya"),
        },
        { key: "isCompany", label: "Tipe", format: (v) => (v ? "Badan Usaha" : "Perorangan") },
        { key: "phone", label: "Telepon" },
        { key: "email", label: "Email" },
        { key: "address", label: "Alamat" },
        { key: "city", label: "Kota" },
        { key: "taxId", label: "NPWP" },
        { key: "bankName", label: "Nama Bank" },
        { key: "bankAccount", label: "Nomor Rekening" },
        { key: "status", label: "Status" },
      ],
      selected
    )
  }

  // Ekspor Seluruh Kontak ke Spreadsheet Excel (.xlsx)
  const handleExportAllContacts = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToXlsx(
      `Kontak_Rekanan_Semua_${today}.xlsx`,
      [
        { key: "name", label: "Nama Rekanan" },
        {
          key: "role",
          label: "Peran",
          format: (v) => (v === "vendor" ? "Pemasok" : v === "customer" ? "Pelanggan" : "Mitra Keduanya"),
        },
        { key: "isCompany", label: "Tipe", format: (v) => (v ? "Badan Usaha" : "Perorangan") },
        { key: "phone", label: "Telepon" },
        { key: "email", label: "Email" },
        { key: "address", label: "Alamat" },
        { key: "city", label: "Kota" },
        { key: "taxId", label: "NPWP" },
        { key: "bankName", label: "Nama Bank" },
        { key: "bankAccount", label: "Nomor Rekening" },
        { key: "status", label: "Status", format: (v) => (v === "active" ? "Aktif" : "Nonaktif") },
      ],
      filteredContacts
    )
  }

  // Unduh Template Format Excel (.xlsx) untuk Impor Kontak
  const handleDownloadTemplate = () => {
    downloadTemplateXlsx(
      "template_kontak_rekanan.xlsx",
      [
        { key: "name", label: "Nama Rekanan", sample: "PT Anugrah Argon Medica (PBF)", required: true },
        { key: "role", label: "Peran", sample: "Pemasok", required: true, description: "Pemasok / Pelanggan / Mitra Keduanya" },
        { key: "isCompany", label: "Tipe", sample: "Badan Usaha", description: "Badan Usaha / Perorangan" },
        { key: "phone", label: "Telepon", sample: "021-89901234" },
        { key: "email", label: "Email", sample: "order@argon.co.id" },
        { key: "address", label: "Alamat", sample: "Jl. Industri Raya No. 45" },
        { key: "city", label: "Kota", sample: "Jakarta Timur" },
        { key: "taxId", label: "NPWP", sample: "01.234.567.8-012.000" },
        { key: "bankName", label: "Nama Bank", sample: "BCA" },
        { key: "bankAccount", label: "Nomor Rekening", sample: "7880192831" },
      ]
    )
  }

  // Impor Data Kontak Rekanan dari Berkas Excel / CSV Odoo
  const handleImportContacts = async (rows: Record<string, string>[]) => {
    const newItems: Omit<Contact, "id">[] = []

    for (const row of rows) {
      const name = getRowValue(row, "Nama Rekanan", "Nama", "name", "Name", "partner_name", "display_name")
      if (!name) continue

      const rawRole = getRowValue(row, "Peran Rekanan", "Peran", "Role", "role", "Tipe Rekanan", "type").toLowerCase()
      let role: Contact["role"] = "customer"
      if (
        rawRole.includes("pemasok") ||
        rawRole.includes("vendor") ||
        rawRole.includes("supplier") ||
        rawRole.includes("pbf") ||
        row["supplier_rank"] === "1" ||
        row["is_vendor"] === "true"
      ) {
        role = "vendor"
      } else if (rawRole.includes("kedua") || rawRole.includes("both")) {
        role = "both"
      }

      const rawType = getRowValue(row, "Tipe", "Type", "is_company", "Badan Usaha", "company_type").toLowerCase()
      const isCompany =
        rawType.includes("badan") ||
        rawType.includes("pt") ||
        rawType.includes("cv") ||
        rawType.includes("company") ||
        rawType.includes("true") ||
        rawType.includes("1") ||
        name.startsWith("PT") ||
        name.startsWith("CV")

      const phone = getRowValue(row, "Telepon", "No Telepon", "Phone", "phone", "mobile", "WhatsApp", "wa")
      const email = getRowValue(row, "Email", "email", "work_email")
      const address = getRowValue(row, "Alamat", "Address", "address", "street", "street2")
      const city = getRowValue(row, "Kota", "City", "city")
      const taxId = getRowValue(row, "NPWP", "npwp", "Vat", "vat")
      const bankName = getRowValue(row, "Nama Bank", "Bank", "bank", "bank_name")
      const bankAccount = getRowValue(row, "Nomor Rekening", "Rekening", "bank_account", "account_number")

      newItems.push({
        name,
        isCompany,
        role,
        phone,
        email,
        address,
        city,
        taxId: taxId || undefined,
        bankName: bankName || undefined,
        bankAccount: bankAccount || undefined,
        totalTransactions: 0,
        status: "active",
      })
    }

    if (newItems.length > 0) {
      const success = await contactsService.createContactsBulk(newItems)
      if (success) {
        const reloaded = await contactsService.getContacts()
        setContacts(reloaded)
      }
    }
  }

  const columns: ColumnDef<Contact>[] = [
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
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-3 h-8 text-xs font-medium text-foreground hover:bg-muted"
        >
          Nama Rekanan / Bisnis
          <ArrowUpDown className="ml-1 size-3" />
        </Button>
      ),
      size: 240,
      minSize: 180,
      cell: ({ row }) => (
        <div
          onClick={() => handleOpenEdit(row.original)}
          className="flex items-center gap-2 truncate cursor-pointer group"
          title="Klik untuk melihat dan mengedit data rekanan"
        >
          {row.original.isCompany ? (
            <Building2 className="size-3.5 text-muted-foreground shrink-0 group-hover:text-emerald-600 transition-colors" />
          ) : (
            <User className="size-3.5 text-muted-foreground shrink-0 group-hover:text-emerald-600 transition-colors" />
          )}
          <span className="font-semibold text-foreground text-xs truncate group-hover:text-emerald-600 transition-colors">
            {row.getValue("name")}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "Peran Rekanan",
      size: 130,
      minSize: 100,
      cell: ({ row }) => {
        const r = row.getValue("role") as string
        return (
          <StatusBadge
            variant={r === "vendor" ? "warning" : r === "customer" ? "success" : "neutral"}
          >
            {r === "vendor" ? "Pemasok (PBF)" : r === "customer" ? "Pelanggan" : "Mitra Keduanya"}
          </StatusBadge>
        )
      },
    },
    {
      accessorKey: "phone",
      header: "Telepon / WA",
      size: 130,
      minSize: 100,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-foreground">
          {row.getValue("phone")}
        </span>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      size: 180,
      minSize: 140,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("email")}
        </span>
      ),
    },
    {
      accessorKey: "city",
      header: "Kota / Wilayah",
      size: 130,
      minSize: 100,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("city")}
        </span>
      ),
    },
    {
      accessorKey: "taxId",
      header: "NPWP Fiskal",
      size: 160,
      minSize: 120,
      cell: ({ row }) => (
        <span className="font-mono text-[11px] text-muted-foreground truncate block">
          {row.getValue("taxId") || "-"}
        </span>
      ),
    },
    {
      accessorKey: "totalTransactions",
      header: () => <div className="text-right w-full pr-1 font-medium">Transaksi</div>,
      size: 100,
      minSize: 80,
      cell: ({ row }) => (
        <div className="text-right font-mono text-xs text-foreground pr-1">
          {row.getValue("totalTransactions")} order
        </div>
      ),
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
                  aria-label="Opsi tindakan rekanan"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem
                onClick={() => handleOpenEdit(row.original)}
                className="cursor-pointer text-xs gap-2"
              >
                <Pencil className="size-3.5" />
                <span>Edit Rekanan</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => {
                  setContactToDelete(row.original)
                  setIsDeleteDialogOpen(true)
                }}
                className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive"
              >
                <Trash2 className="size-3.5" />
                <span>Hapus Rekanan</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
      enableSorting: false,
      enableResizing: false,
    },
  ]

  if (viewMode === "form") {
    return (
      <ContactFormView
        contact={editingContact}
        allContacts={contacts}
        onBack={() => {
          setViewMode("list")
          setEditingContact(null)
        }}
        onSave={handleSaveContactFromForm}
        onNewContact={handleOpenCreate}
        onSelectContact={(c) => {
          setEditingContact(c)
        }}
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Kontak
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {allowImportExport && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImportOpen(true)}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                title="Impor kontak rekanan dari berkas CSV/Excel"
                aria-label="Impor kontak rekanan dari CSV"
              >
                <Upload className="size-3.5" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportAllContacts}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                title="Ekspor seluruh kontak ke spreadsheet CSV"
                aria-label="Ekspor seluruh kontak ke CSV"
              >
                <Download className="size-3.5" />
              </Button>
            </>
          )}

          <Button
            size="sm"
            onClick={handleOpenCreate}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs cursor-pointer"
          >
            <Plus className="size-3.5 mr-1.5" />
            Tambah Rekanan Baru
          </Button>
        </div>
      </div>

      {/* Role Filter Tabs */}
      <div className="flex items-center gap-5 pt-0.5">
        <button
          type="button"
          onClick={() => setRoleFilter("all")}
          className={`pb-1.5 text-xs font-medium transition-colors shrink-0 select-none cursor-pointer border-b-2 ${
            roleFilter === "all"
              ? "border-emerald-600 text-foreground font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Semua Rekanan ({contacts.length})
        </button>
        <button
          type="button"
          onClick={() => setRoleFilter("vendor")}
          className={`pb-1.5 text-xs font-medium transition-colors shrink-0 select-none cursor-pointer border-b-2 ${
            roleFilter === "vendor"
              ? "border-emerald-600 text-foreground font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Pemasok / PBF ({contacts.filter((c) => c.role === "vendor" || c.role === "both").length})
        </button>
        <button
          type="button"
          onClick={() => setRoleFilter("customer")}
          className={`pb-1.5 text-xs font-medium transition-colors shrink-0 select-none cursor-pointer border-b-2 ${
            roleFilter === "customer"
              ? "border-emerald-600 text-foreground font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Pelanggan & Faskes ({contacts.filter((c) => c.role === "customer" || c.role === "both").length})
        </button>
      </div>

      {/* Main Data Table dengan Bilah Aksi Massal */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={filteredContacts}
          searchKey="name"
          searchPlaceholder="Cari nama rekanan, PBF, atau instansi..."
          isLoading={isLoading}
          renderBulkActions={(selectedRows, clearSelection) => (
            <>
              {allowImportExport && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkExport(selectedRows)}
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
                  handleBulkStatusChange(selectedRows, "active")
                  clearSelection()
                }}
                className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
              >
                <CheckCircle2 className="size-3.5 mr-1.5 text-emerald-600" />
                Aktifkan
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  handleBulkStatusChange(selectedRows, "inactive")
                  clearSelection()
                }}
                className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
              >
                <XCircle className="size-3.5 mr-1.5 text-muted-foreground" />
                Nonaktifkan
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setBulkDeleteContacts(selectedRows)
                  setIsBulkDeleteDialogOpen(true)
                }}
                className="h-7 text-xs cursor-pointer"
              >
                <Trash2 className="size-3.5 mr-1.5" />
                Hapus Terpilih
              </Button>
            </>
          )}
        />
      </div>

      {/* Delete Single Contact Confirmation */}
      <ActionModal
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Hapus Rekanan Bisnis"
        confirmLabel="Hapus Rekanan"
        confirmVariant="destructive"
        onConfirm={handleDeleteContact}
      >
        <p className="text-xs text-foreground leading-relaxed">
          Apakah Anda yakin ingin menghapus rekanan <strong className="font-semibold text-foreground">{contactToDelete?.name}</strong>? Data kontak yang dihapus tidak dapat dipulihkan.
        </p>
      </ActionModal>

      {/* Bulk Delete Contacts Confirmation */}
      <ActionModal
        open={isBulkDeleteDialogOpen}
        onOpenChange={setIsBulkDeleteDialogOpen}
        title="Hapus Massal Rekanan Bisnis"
        confirmLabel={`Hapus ${bulkDeleteContacts.length} Rekanan`}
        confirmVariant="destructive"
        onConfirm={handleBulkDelete}
      >
        <p className="text-xs text-foreground leading-relaxed">
          Apakah Anda yakin ingin menghapus <strong className="font-semibold text-foreground">{bulkDeleteContacts.length} rekanan terpilih</strong>? Tindakan ini akan menghapus data tersebut secara permanen.
        </p>
      </ActionModal>

      {/* Import Modal */}
      <ImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        title="Impor Kontak Rekanan & Mitra"
        description="Unggah berkas Excel (.xlsx / .xls) atau CSV (.csv) termasuk ekspor resmi dari Odoo ERP."
        templateFilename="template_kontak_rekanan.xlsx"
        onDownloadTemplate={handleDownloadTemplate}
        onImportData={handleImportContacts}
        requiredHeaders={["Nama Rekanan"]}
      />
    </div>
  )
}

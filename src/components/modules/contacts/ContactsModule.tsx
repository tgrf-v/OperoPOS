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
import { Input } from "@/components/ui/input"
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
  FormSelect,
} from "@/components/common"
import type { Contact } from "@/data/mockData"
import { contactsService } from "@/services/contactsService"
import { exportToCsv, downloadTemplate } from "@/lib/spreadsheet"

export function ContactsModule() {
  const [contacts, setContacts] = React.useState<Contact[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [roleFilter, setRoleFilter] = React.useState<"all" | "vendor" | "customer">("all")
  const [isModalOpen, setIsModalOpen] = React.useState(false)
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
        }
      } catch (err) {
        console.error("Gagal memuat kontak dari Supabase:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadContacts()
  }, [])

  // Form states
  const [name, setName] = React.useState("")
  const [isCompany, setIsCompany] = React.useState(true)
  const [role, setRole] = React.useState<"customer" | "vendor" | "both">("vendor")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [city, setCity] = React.useState("Jakarta")
  const [address, setAddress] = React.useState("")
  const [taxId, setTaxId] = React.useState("")
  const [bankName, setBankName] = React.useState("")
  const [bankAccount, setBankAccount] = React.useState("")

  const filteredContacts = contacts.filter((c) => {
    if (roleFilter === "all") return true
    if (roleFilter === "vendor") return c.role === "vendor" || c.role === "both"
    if (roleFilter === "customer") return c.role === "customer" || c.role === "both"
    return true
  })

  const handleOpenCreate = () => {
    setEditingContact(null)
    setName("")
    setIsCompany(true)
    setRole("vendor")
    setEmail("")
    setPhone("")
    setCity("Jakarta")
    setAddress("")
    setTaxId("")
    setBankName("")
    setBankAccount("")
    setIsModalOpen(true)
  }

  const handleOpenEdit = (contact: Contact) => {
    setEditingContact(contact)
    setName(contact.name)
    setIsCompany(contact.isCompany)
    setRole(contact.role)
    setEmail(contact.email === "-" ? "" : contact.email)
    setPhone(contact.phone === "-" ? "" : contact.phone)
    setCity(contact.city === "-" ? "" : contact.city)
    setAddress(contact.address === "-" ? "" : contact.address)
    setTaxId(contact.taxId && contact.taxId !== "-" ? contact.taxId : "")
    setBankName(contact.bankName && contact.bankName !== "-" ? contact.bankName : "")
    setBankAccount(contact.bankAccount && contact.bankAccount !== "-" ? contact.bankAccount : "")
    setIsModalOpen(true)
  }

  const handleSaveContact = () => {
    if (!name.trim()) return

    if (editingContact) {
      const updated: Contact = {
        ...editingContact,
        name,
        isCompany,
        role,
        email: email || "-",
        phone: phone || "-",
        city: city || "-",
        address: address || "-",
        taxId: taxId || "-",
        bankName: bankName || "-",
        bankAccount: bankAccount || "-",
      }
      setContacts((prev) => prev.map((c) => (c.id === editingContact.id ? updated : c)))
      setIsModalOpen(false)
      contactsService
        .updateContact(editingContact.id, {
          name,
          isCompany,
          role,
          email: email || "-",
          phone: phone || "-",
          city: city || "-",
          address: address || "-",
          taxId: taxId || undefined,
          bankName: bankName || undefined,
          bankAccount: bankAccount || undefined,
        })
        .catch((e) => console.error("Error updating contact in Supabase:", e))
    } else {
      const newContact: Contact = {
        id: `cont-${Date.now()}`,
        name,
        isCompany,
        role,
        email: email || "-",
        phone: phone || "-",
        city: city || "-",
        address: address || "-",
        taxId: taxId || "-",
        bankName: bankName || "-",
        bankAccount: bankAccount || "-",
        totalTransactions: 0,
        status: "active",
      }

      setContacts([newContact, ...contacts])
      setIsModalOpen(false)
      contactsService
        .createContact({
          name,
          isCompany,
          role,
          email: email || "-",
          phone: phone || "-",
          city: city || "-",
          address: address || "-",
          taxId: taxId || undefined,
          bankName: bankName || undefined,
          bankAccount: bankAccount || undefined,
          totalTransactions: 0,
          status: "active",
        })
        .catch((e) => console.error("Error creating contact in Supabase:", e))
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
    exportToCsv(
      `Kontak_Rekanan_Terpilih_${new Date().toISOString().slice(0, 10)}.csv`,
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

  // Ekspor Seluruh Kontak ke Spreadsheet CSV / Excel
  const handleExportAllContacts = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToCsv(
      `Kontak_Rekanan_Semua_${today}.csv`,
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

  // Unduh Template Format CSV untuk Impor Kontak
  const handleDownloadTemplate = () => {
    downloadTemplate(
      "template_kontak_rekanan.csv",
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

  // Impor Data Kontak Rekanan dari Berkas CSV
  const handleImportContacts = async (rows: Record<string, string>[]) => {
    const newItems: Omit<Contact, "id">[] = []

    for (const row of rows) {
      const name = (row["Nama Rekanan"] || row["Nama"] || row["name"] || row["Name"] || row["partner_name"] || "").trim()
      if (!name) continue

      const rawRole = (row["Peran"] || row["Role"] || row["role"] || row["Tipe Rekanan"] || "").toLowerCase()
      let role: Contact["role"] = "customer"
      if (rawRole.includes("pemasok") || rawRole.includes("vendor") || rawRole.includes("supplier") || rawRole.includes("pbf")) {
        role = "vendor"
      } else if (rawRole.includes("kedua") || rawRole.includes("both")) {
        role = "both"
      }

      const rawType = (row["Tipe"] || row["Type"] || row["is_company"] || row["Badan Usaha"] || "").toLowerCase()
      const isCompany = rawType.includes("badan") || rawType.includes("pt") || rawType.includes("cv") || rawType.includes("true") || rawType.includes("1") || name.startsWith("PT") || name.startsWith("CV")

      const phone = (row["Telepon"] || row["No Telepon"] || row["Phone"] || row["phone"] || row["mobile"] || "").trim()
      const email = (row["Email"] || row["email"] || "").trim()
      const address = (row["Alamat"] || row["Address"] || row["address"] || row["street"] || "").trim()
      const city = (row["Kota"] || row["City"] || row["city"] || "").trim()
      const taxId = (row["NPWP"] || row["npwp"] || row["Vat"] || row["vat"] || "").trim()
      const bankName = (row["Nama Bank"] || row["Bank"] || row["bank"] || "").trim()
      const bankAccount = (row["Nomor Rekening"] || row["Rekening"] || row["bank_account"] || "").trim()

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

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Direktori Kontak & Rekanan (Partners)
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsImportOpen(true)}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
            title="Impor kontak rekanan dari berkas CSV/Excel"
          >
            <Upload className="size-3.5" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportAllContacts}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
            title="Ekspor seluruh kontak ke spreadsheet CSV"
          >
            <Download className="size-3.5" />
          </Button>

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
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkExport(selectedRows)}
                className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
              >
                <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                Ekspor Terpilih
              </Button>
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

      {/* Add / Edit Contact Modal */}
      <ActionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        size="xl"
        title={editingContact ? "Edit Data Rekanan Bisnis" : "Tambah Rekanan Bisnis Baru"}
        confirmLabel={editingContact ? "Simpan Perubahan" : "Simpan Rekanan"}
        confirmVariant="default"
        onConfirm={handleSaveContact}
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIsCompany(true)}
              className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                isCompany
                  ? "bg-foreground text-background border-foreground shadow-xs"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <Building2 className="size-3.5" />
              Badan Usaha / PT / PBF
            </button>
            <button
              type="button"
              onClick={() => setIsCompany(false)}
              className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                !isCompany
                  ? "bg-foreground text-background border-foreground shadow-xs"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <User className="size-3.5" />
              Perorangan / Dokter
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-foreground">Nama Rekanan / Perusahaan *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: PT Anugrah Argon Medica"
              className="text-xs h-9.5 bg-card"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">Peran Utama</label>
              <FormSelect
                value={role}
                onValueChange={(val) => setRole(val as "customer" | "vendor" | "both")}
                className="h-9.5"
                options={[
                  { value: "vendor", label: "Pemasok (PBF / Vendor)" },
                  { value: "customer", label: "Pelanggan / Member" },
                  { value: "both", label: "Keduanya (Vendor & Pelanggan)" },
                ]}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">Kota</label>
              <Input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Jakarta Pusat"
                className="text-xs h-9.5 bg-card"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">Telepon / WhatsApp</label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="021-xxxxxxx"
                className="text-xs h-9.5 font-mono bg-card"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">Email</label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="order@pbf.co.id"
                className="text-xs h-9.5 bg-card"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-foreground">Alamat Lengkap</label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Jl. Gajah Mada No. 10..."
              className="text-xs h-9.5 bg-card"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">NPWP (Tax ID)</label>
              <Input
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="01.xxx.xxx.x-xxx.xxx"
                className="text-xs h-9.5 font-mono bg-card"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">Nama Bank</label>
              <Input
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="BCA / Mandiri"
                className="text-xs h-9.5 bg-card"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">Nomor Rekening</label>
              <Input
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder="1234567890"
                className="text-xs h-9.5 font-mono bg-card"
              />
            </div>
          </div>
        </div>
      </ActionModal>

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
        description="Unggah berkas CSV atau spreadsheet Excel untuk menambahkan direktori rekanan, pemasok PBF, atau pasien secara massal."
        templateFilename="template_kontak_rekanan.csv"
        onDownloadTemplate={handleDownloadTemplate}
        onImportData={handleImportContacts}
        requiredHeaders={["Nama Rekanan"]}
      />
    </div>
  )
}

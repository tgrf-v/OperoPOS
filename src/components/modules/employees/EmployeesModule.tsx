import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  ArrowUpDown,
  KeyRound,
  ShieldCheck,
  Download,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Pencil,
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
} from "@/components/common"
import { EmployeeFormPage } from "./EmployeeFormPage"
import type { ExtendedEmployee } from "./types"
import { employeesService } from "@/services/employeesService"
import { useAuth } from "@/contexts/AuthContext"
import { exportToCsv } from "@/lib/spreadsheet"

export function EmployeesModule() {
  const { user, loginAsDemoUser } = useAuth()
  const [employees, setEmployees] = React.useState<ExtendedEmployee[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [viewMode, setViewMode] = React.useState<"list" | "org-chart">("list")
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingEmployee, setEditingEmployee] = React.useState<ExtendedEmployee | null>(null)

  // Ambil data karyawan riil dari Supabase
  React.useEffect(() => {
    async function loadEmployees() {
      try {
        setIsLoading(true)
        const data = await employeesService.getEmployees()
        if (data && data.length > 0) {
          setEmployees(
            data.map((emp) => ({
              ...emp,
              shiftType: "fleksibel",
              joinDate: "2024-01-15",
              permissions: {
                canVoidTransaction: emp.role === "pharmacist" || emp.role === "admin",
                canGiveDiscount: emp.role === "pharmacist" || emp.role === "admin",
                canOpenCashDrawer: true,
              },
            }))
          )
        }
      } catch (err) {
        console.error("Gagal memuat karyawan dari Supabase:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadEmployees()
  }, [])

  // PIN quick modal states
  const [selectedEmployeeForPin, setSelectedEmployeeForPin] = React.useState<ExtendedEmployee | null>(null)
  const [isPinModalOpen, setIsPinModalOpen] = React.useState(false)
  const [newPin, setNewPin] = React.useState("")

  const handleUpdatePin = async () => {
    if (!selectedEmployeeForPin) return
    const trimmed = newPin.trim()
    if (trimmed && trimmed.length !== 4) {
      alert("Jika diisi, PIN harus berupa 4 digit angka!")
      return
    }

    const pinValue = trimmed || null

    // 1. Simpan PIN ke Supabase
    await employeesService.updatePin(selectedEmployeeForPin.id, pinValue)

    // 2. Perbarui state lokal
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === selectedEmployeeForPin.id ? { ...emp, pin: pinValue || undefined } : emp
      )
    )

    // 3. Sinkronkan sesi login aktif jika staf ini adalah user yang sedang aktif
    if (
      user &&
      (user.id === selectedEmployeeForPin.id ||
        user.email.toLowerCase() === selectedEmployeeForPin.email.toLowerCase())
    ) {
      loginAsDemoUser({
        ...user,
        pin: pinValue || undefined,
      })
    }

    setIsPinModalOpen(false)
    setNewPin("")
  }

  const handleBulkExport = (selected: ExtendedEmployee[]) => {
    exportToCsv(
      `Daftar_Karyawan_Terpilih_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: "employeeCode", label: "Kode Karyawan" },
        { key: "name", label: "Nama Lengkap" },
        { key: "jobTitle", label: "Jabatan" },
        { key: "department", label: "Departemen" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Telepon" },
        { key: "role", label: "Peran Akses" },
        { key: "status", label: "Status" },
      ],
      selected
    )
  }

  const handleBulkStatusChange = (selected: ExtendedEmployee[], status: "active" | "on_leave") => {
    const ids = selected.map((e) => e.id)
    setEmployees((prev) =>
      prev.map((e) => (ids.includes(e.id) ? { ...e, status } : e))
    )
  }

  const handleOpenCreateForm = () => {
    setEditingEmployee(null)
    setIsFormOpen(true)
  }

  const handleOpenEditForm = (emp: ExtendedEmployee) => {
    setEditingEmployee(emp)
    setIsFormOpen(true)
  }

  const handleSaveEmployee = async (employeeData: ExtendedEmployee) => {
    if (editingEmployee) {
      // 1. Kirim update langsung ke tabel Supabase
      await employeesService.updateEmployee(employeeData.id, {
        name: employeeData.name,
        employeeCode: employeeData.employeeCode,
        email: employeeData.email,
        phone: employeeData.phone,
        role: employeeData.role,
        status: employeeData.status,
        pin: employeeData.pin,
      })

      // 2. Update state memori lokal
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === employeeData.id ? employeeData : emp))
      )

      // 3. Sinkronkan sesi akun login jika yang diubah adalah user yang sedang aktif (misal Admin)
      if (
        user &&
        (user.id === employeeData.id ||
          user.email.toLowerCase() === employeeData.email.toLowerCase() ||
          user.employeeCode === employeeData.employeeCode)
      ) {
        loginAsDemoUser({
          ...user,
          name: employeeData.name,
          email: employeeData.email,
          phone: employeeData.phone,
          jobTitle: employeeData.jobTitle,
          department: employeeData.department,
          role: employeeData.role,
          pin: employeeData.pin,
        })
      }
    } else {
      // Tambah karyawan baru ke Supabase
      const created = await employeesService.createEmployee({
        employeeCode: employeeData.employeeCode,
        name: employeeData.name,
        jobTitle: employeeData.jobTitle,
        department: employeeData.department,
        managerId: employeeData.managerId,
        email: employeeData.email,
        phone: employeeData.phone,
        pin: employeeData.pin,
        role: employeeData.role,
        status: employeeData.status,
      })

      if (created) {
        setEmployees((prev) => [
          {
            ...created,
            shiftType: employeeData.shiftType || "fleksibel",
            joinDate: employeeData.joinDate || "2026-10-01",
            permissions: employeeData.permissions || {
              canVoidTransaction: created.role === "pharmacist" || created.role === "admin",
              canGiveDiscount: created.role === "pharmacist" || created.role === "admin",
              canOpenCashDrawer: true,
            },
          },
          ...prev,
        ])
      } else {
        setEmployees((prev) => [employeeData, ...prev])
      }
    }
    setIsFormOpen(false)
    setEditingEmployee(null)
  }

  const columns: ColumnDef<ExtendedEmployee>[] = [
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
      accessorKey: "employeeCode",
      header: "NIP / Kode",
      size: 95,
      minSize: 85,
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-foreground">
          {row.getValue("employeeCode")}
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
          Nama Staf Karyawan
          <ArrowUpDown className="ml-1 size-3" />
        </Button>
      ),
      size: 180,
      minSize: 150,
      cell: ({ row }) => (
        <button
          onClick={() => handleOpenEditForm(row.original)}
          className="font-semibold text-foreground text-xs truncate text-left hover:underline hover:text-emerald-700 transition-colors cursor-pointer"
        >
          {row.getValue("name")}
        </button>
      ),
    },
    {
      accessorKey: "jobTitle",
      header: "Posisi Jabatan",
      size: 160,
      minSize: 130,
      cell: ({ row }) => (
        <div className="text-xs text-foreground truncate">
          {row.getValue("jobTitle")}
        </div>
      ),
    },
    {
      accessorKey: "department",
      header: "Departemen",
      size: 150,
      minSize: 120,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("department")}
        </span>
      ),
    },
    {
      accessorKey: "managerName",
      header: "Atasan Langsung",
      size: 150,
      minSize: 120,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("managerName") || "Pimpinan Utama"}
        </span>
      ),
    },
    {
      accessorKey: "pin",
      header: "Akses PIN Kasir",
      size: 130,
      minSize: 110,
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSelectedEmployeeForPin(row.original)
            setIsPinModalOpen(true)
          }}
          className="h-6 px-2 text-[11px] font-mono flex items-center gap-1 border-dashed"
        >
          <KeyRound className="size-3 text-muted-foreground" />
          <span>{row.getValue("pin") ? "**** (Aktif)" : "Tanpa PIN"}</span>
        </Button>
      ),
    },
    {
      accessorKey: "status",
      header: "Status Kerja",
      size: 110,
      minSize: 95,
      cell: ({ row }) => {
        const s = row.getValue("status") as string
        return (
          <StatusBadge variant={s === "active" ? "success" : "warning"}>
            {s === "active" ? "Aktif" : "Cuti"}
          </StatusBadge>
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
        <div className="flex items-center justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  aria-label="Opsi tindakan karyawan"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem
                onClick={() => handleOpenEditForm(row.original)}
                className="cursor-pointer text-xs gap-2"
              >
                <Pencil className="size-3.5" />
                <span>Edit Karyawan</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedEmployeeForPin(row.original)
                  setIsPinModalOpen(true)
                }}
                className="cursor-pointer text-xs gap-2"
              >
                <KeyRound className="size-3.5" />
                <span>Atur PIN Kasir</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
      enableSorting: false,
      enableResizing: false,
    },
  ]

  // If in dedicated detail/form mode, render EmployeeFormPage
  if (isFormOpen) {
    return (
      <EmployeeFormPage
        employee={editingEmployee}
        allEmployees={employees}
        onSave={handleSaveEmployee}
        onBack={() => {
          setIsFormOpen(false)
          setEditingEmployee(null)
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
            Manajemen Karyawan & Otorisasi Kasir (HR)
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              window.location.hash = "settings"
              window.dispatchEvent(
                new CustomEvent("operopos_switch_settings_tab", { detail: "roles" })
              )
            }}
            className="h-8 text-xs cursor-pointer"
          >
            <ShieldCheck className="size-3.5 mr-1.5" />
            Kelola Hak Akses
          </Button>

          <Button
            size="sm"
            onClick={handleOpenCreateForm}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs cursor-pointer"
          >
            <Plus className="size-3.5 mr-1.5" />
            Tambah Karyawan
          </Button>
        </div>
      </div>

      {/* Switch View Modes (Underline Tab Style Tanpa Pembatas Tebal) */}
      <div className="flex items-center gap-5 pt-0.5">
        <button
          type="button"
          onClick={() => setViewMode("list")}
          className={`pb-1.5 text-xs font-medium transition-colors shrink-0 select-none cursor-pointer border-b-2 ${
            viewMode === "list"
              ? "border-emerald-600 text-foreground font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Daftar Karyawan ({employees.length})
        </button>
        <button
          type="button"
          onClick={() => setViewMode("org-chart")}
          className={`pb-1.5 text-xs font-medium transition-colors shrink-0 select-none cursor-pointer border-b-2 ${
            viewMode === "org-chart"
              ? "border-emerald-600 text-foreground font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Bagan Organisasi (Org Chart)
        </button>
      </div>

      {/* Active View Mode Container with subtle entrance transition */}
      <div key={viewMode} className="animate-in fade-in-0 duration-200 ease-out">
        {/* View 1: List View Table */}
        {viewMode === "list" && (
        <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
          <DataTable
            columns={columns}
            data={employees}
            searchKey="name"
            searchPlaceholder="Cari nama staf atau jabatan..."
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
                  Set Aktif
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleBulkStatusChange(selectedRows, "on_leave")
                    clearSelection()
                  }}
                  className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
                >
                  <XCircle className="size-3.5 mr-1.5 text-muted-foreground" />
                  Set Cuti
                </Button>
              </>
            )}
          />
        </div>
      )}

      {/* View 2: Visual Org Chart */}
      {viewMode === "org-chart" && (
        employees.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-12 text-center text-xs text-muted-foreground">
            Belum ada struktur organisasi karyawan.
          </div>
        ) : (
          <div className="bg-card border border-border rounded-lg p-6 flex flex-col items-center gap-6 shadow-xs">
            {/* Top Leader (APA) */}
            <div
              onClick={() => handleOpenEditForm(employees[0])}
              className="p-4 rounded-lg border-2 border-foreground bg-card w-72 text-center shadow-xs cursor-pointer hover:bg-muted/10 transition-colors"
            >
              <span className="font-mono text-[10px] text-muted-foreground px-2 py-0.5 rounded bg-background border border-border">
                Pimpinan Apotek
              </span>
              <h3 className="font-bold text-sm text-foreground mt-2">{employees[0].name}</h3>
              <p className="text-xs text-muted-foreground">{employees[0].jobTitle}</p>
              <div className="mt-2 pt-2 border-t border-border/60 text-[11px] text-muted-foreground">
                {employees[0].email}
              </div>
            </div>

          {/* Hierarchy Connector Line */}
          <div className="w-0.5 h-6 bg-border" />

          {/* Subordinates Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-4xl">
            {employees.slice(1).map((sub) => (
              <div
                key={sub.id}
                onClick={() => handleOpenEditForm(sub)}
                className="p-3.5 rounded-lg border border-border bg-card text-center hover:border-foreground/40 transition-colors cursor-pointer"
              >
                <span className="font-mono text-[10px] text-muted-foreground px-2 py-0.5 rounded bg-background border border-border">
                  {sub.department}
                </span>
                <h4 className="font-semibold text-xs text-foreground mt-2">{sub.name}</h4>
                <p className="text-[11px] text-muted-foreground">{sub.jobTitle}</p>
                <div className="mt-2 pt-2 border-t border-border/40 text-[10px] text-muted-foreground font-mono">
                  PIN Kasir: {sub.pin ? "****" : "Tanpa PIN"}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      </div>

      {/* Quick PIN Change Modal */}
      {selectedEmployeeForPin && (
        <ActionModal
          open={isPinModalOpen}
          onOpenChange={setIsPinModalOpen}
          title="Pengaturan PIN Akses Kasir POS"
          description={`Karyawan: ${selectedEmployeeForPin.name} (${selectedEmployeeForPin.jobTitle})`}
          confirmLabel="Simpan PIN"
          onConfirm={handleUpdatePin}
        >
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground">
              PIN kasir 4-digit digunakan untuk verifikasi cepat saat kasir berganti shift di terminal Point of Sale tanpa harus logout akun email.
            </div>

            <div className="p-2.5 rounded-lg border border-border bg-card text-xs flex items-center justify-between">
              <span className="text-muted-foreground">Status PIN saat ini:</span>
              <span className="font-mono font-bold text-foreground">
                {selectedEmployeeForPin.pin ? "Terpasang (****)" : "Tanpa PIN"}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">
                {selectedEmployeeForPin.pin
                  ? "Ubah PIN Baru (4 Digit - Kosongkan jika ingin menghapus PIN)"
                  : "Nomor PIN Baru (4 Digit - Opsional)"}
              </label>
              <Input
                type="password"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                placeholder={
                  selectedEmployeeForPin.pin
                    ? "Kosongkan lalu Simpan untuk menghapus PIN"
                    : "Kosongkan jika tanpa PIN"
                }
                className="h-10 text-center tracking-widest font-mono text-lg font-bold"
              />
            </div>
          </div>
        </ActionModal>
      )}
    </div>
  )
}

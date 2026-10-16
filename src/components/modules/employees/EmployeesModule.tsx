import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  ArrowUpDown,
  ShieldCheck,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Pencil,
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
  ImportModal,
} from "@/components/common"
import { EmployeeFormPage } from "./EmployeeFormPage"
import type { ExtendedEmployee } from "./types"
import { employeesService } from "@/services/employeesService"
import { useAuth } from "@/contexts/AuthContext"
import { useSettings } from "@/hooks/useSettings"
import { exportToXlsx, downloadTemplateXlsx, getRowValue, matchRequiredHeader } from "@/lib/spreadsheet"

export function EmployeesModule() {
  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true
  const { user, loginAsDemoUser } = useAuth()
  const [employees, setEmployees] = React.useState<ExtendedEmployee[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [viewMode, setViewMode] = React.useState<"list" | "org-chart">("list")
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingEmployee, setEditingEmployee] = React.useState<ExtendedEmployee | null>(null)
  const [isImportOpen, setIsImportOpen] = React.useState(false)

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
        } else {
          setEmployees([])
        }
      } catch (err) {
        console.error("Gagal memuat karyawan dari Supabase:", err)
        setEmployees([])
      } finally {
        setIsLoading(false)
      }
    }
    loadEmployees()
  }, [])



  const handleBulkExport = (selected: ExtendedEmployee[]) => {
    exportToXlsx(
      `Daftar_Karyawan_Terpilih_${new Date().toISOString().slice(0, 10)}.xlsx`,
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

  // Ekspor Seluruh Karyawan ke Spreadsheet Excel (.xlsx)
  const handleExportAllEmployees = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToXlsx(
      `Karyawan_OperoPOS_Semua_${today}.xlsx`,
      [
        { key: "employeeCode", label: "Kode Karyawan" },
        { key: "name", label: "Nama Lengkap" },
        { key: "jobTitle", label: "Jabatan" },
        { key: "department", label: "Departemen" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Telepon" },
        {
          key: "role",
          label: "Peran Akses",
          format: (v) =>
            v === "admin"
              ? "Administrator"
              : v === "pharmacist"
              ? "Apoteker (Pharmacist)"
              : v === "cashier"
              ? "Kasir POS"
              : "Staf",
        },
        {
          key: "status",
          label: "Status",
          format: (v) => (v === "active" ? "Aktif" : v === "on_leave" ? "Cuti" : "Nonaktif"),
        },
      ],
      employees
    )
  }

  // Unduh Template Format Excel (.xlsx) untuk Impor Karyawan
  const handleDownloadTemplate = () => {
    downloadTemplateXlsx(
      "template_karyawan.xlsx",
      [
        { key: "employeeCode", label: "Kode Karyawan", sample: "EMP-010", required: true },
        { key: "name", label: "Nama Lengkap", sample: "apt. Annisa Zahra, S.Farm", required: true },
        { key: "jobTitle", label: "Jabatan", sample: "Apoteker Pendamping (APING)" },
        { key: "department", label: "Departemen", sample: "Pelayanan Farmasi" },
        { key: "role", label: "Peran Akses", sample: "pharmacist", description: "admin / pharmacist / cashier / staff" },
        { key: "email", label: "Email", sample: "annisa@apotek.com" },
        { key: "phone", label: "Telepon", sample: "081234567890" },
        { key: "status", label: "Status", sample: "active", description: "active / on_leave / inactive" },
      ]
    )
  }

  // Impor Data Karyawan dari Berkas Excel (.xlsx / .xls) atau CSV (.csv) Odoo
  const handleImportEmployees = async (rows: Record<string, string>[]) => {
    const newItems: Omit<ExtendedEmployee, "id">[] = []
    const baseCode = Date.now().toString().slice(-6)

    for (const [idx, row] of rows.entries()) {
      let name = getRowValue(
        row,
        "Nama Lengkap",
        "Nama Karyawan",
        "Nama",
        "name",
        "Name",
        "employee_name",
        "display_name",
        "karyawan",
        "pegawai",
        "staf",
        "staff"
      )

      // Fallback 1: Cocokkan melalui matchRequiredHeader terhadap semua key yang ada di row
      if (!name) {
        for (const [k, v] of Object.entries(row)) {
          if (matchRequiredHeader("Nama Lengkap", [k]) && v && String(v).trim()) {
            name = String(v).trim()
            break
          }
        }
      }

      // Fallback 2: Jika berkas hanya memiliki 1 kolom (misal daftar nama staf)
      if (!name && Object.keys(row).length === 1) {
        const singleVal = Object.values(row)[0]
        if (singleVal && String(singleVal).trim()) {
          name = String(singleVal).trim()
        }
      }

      if (!name) continue

      const employeeCode = (
        getRowValue(
          row,
          "Kode Karyawan",
          "NIP",
          "Kode",
          "employeeCode",
          "identification_id",
          "barcode"
        ) || `EMP-${baseCode}-${idx + 1}`
      ).trim()

      const jobTitle = (getRowValue(row, "Jabatan", "jobTitle", "job_id", "job_title", "position") || "Staff Kasir").trim()
      const department = (getRowValue(row, "Departemen", "department", "department_id") || "Pelayanan Farmasi").trim()
      const email = getRowValue(row, "Email", "email", "work_email")
      const phone = getRowValue(row, "Telepon", "phone", "work_phone", "mobile")

      const rawRole = getRowValue(row, "Peran Akses", "Peran", "Role", "role").toLowerCase()
      let role: ExtendedEmployee["role"] = "cashier"
      if (rawRole.includes("admin")) {
        role = "admin"
      } else if (rawRole.includes("apoteker") || rawRole.includes("pharmacist")) {
        role = "pharmacist"
      } else if (rawRole.includes("staff") || rawRole.includes("staf")) {
        role = "staff"
      }

      const rawStatus = getRowValue(row, "Status", "status").toLowerCase()
      let status: ExtendedEmployee["status"] = "active"
      if (rawStatus.includes("cuti") || rawStatus.includes("leave")) {
        status = "on_leave"
      }

      newItems.push({
        employeeCode,
        name,
        jobTitle,
        department,
        email,
        phone,
        role,
        status,
        shiftType: "fleksibel",
        joinDate: new Date().toISOString().slice(0, 10),
        permissions: {
          canVoidTransaction: role === "pharmacist" || role === "admin",
          canGiveDiscount: role === "pharmacist" || role === "admin",
          canOpenCashDrawer: true,
        },
      })
    }

    if (newItems.length === 0) {
      throw new Error("Tidak ada data karyawan yang valid untuk diimpor. Pastikan kolom Nama Lengkap terisi.")
    }

    const success = await employeesService.createEmployeesBulk(newItems)
    if (!success) {
      throw new Error("Gagal menyimpan data karyawan ke basis data. Pastikan format kolom sesuai.")
    }

    const reloaded = await employeesService.getEmployees()
    setEmployees(
      reloaded.map((emp) => ({
        ...emp,
        shiftType: "fleksibel",
        joinDate: "2026-10-01",
        permissions: {
          canVoidTransaction: emp.role === "pharmacist" || emp.role === "admin",
          canGiveDiscount: emp.role === "pharmacist" || emp.role === "admin",
          canOpenCashDrawer: true,
        },
      }))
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
            Karyawan
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {allowImportExport && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImportOpen(true)}
                className="h-8 w-8 p-0 bg-card text-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer shadow-2xs"
                title="Impor"
                aria-label="Impor data karyawan"
              >
                <Upload className="size-3.5" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportAllEmployees}
                className="h-8 w-8 p-0 bg-card text-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer shadow-2xs"
                title="Ekspor"
                aria-label="Ekspor data karyawan"
              >
                <Download className="size-3.5" />
              </Button>
            </>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              window.location.hash = "settings"
              window.dispatchEvent(
                new CustomEvent("operopos_switch_settings_tab", { detail: "roles" })
              )
            }}
            className="h-8 text-xs bg-card text-foreground cursor-pointer shadow-2xs"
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
              </div>
            ))}
          </div>
        </div>
      )
    )}
      </div>

      {/* Import Modal */}
      <ImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        title="Impor Karyawan"
        description="Unggah berkas Excel (.xlsx) atau CSV (.csv)."
        templateFilename="template_karyawan.xlsx"
        onDownloadTemplate={handleDownloadTemplate}
        onImportData={handleImportEmployees}
        requiredHeaders={["Nama Lengkap"]}
      />
    </div>
  )
}

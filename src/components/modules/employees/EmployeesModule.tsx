import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  ArrowUpDown,
  KeyRound,
  GitFork,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DataTable,
  StatusBadge,
  ActionModal,
  SideDrawer,
  FormSelect,
} from "@/components/common"
import { initialEmployees, type Employee } from "@/data/mockData"

export function EmployeesModule() {
  const [employees, setEmployees] = React.useState<Employee[]>(initialEmployees)
  const [viewMode, setViewMode] = React.useState<"list" | "org-chart">("list")
  const [selectedEmployee, setSelectedEmployee] = React.useState<Employee | null>(null)
  const [isPinModalOpen, setIsPinModalOpen] = React.useState(false)
  const [newPin, setNewPin] = React.useState("")
  const [isAddDrawerOpen, setIsAddDrawerOpen] = React.useState(false)

  // Add form states
  const [name, setName] = React.useState("")
  const [jobTitle, setJobTitle] = React.useState("Tenaga Teknis Kefarmasian")
  const [department, setDepartment] = React.useState("Kefarmasian & Medis")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [role, setRole] = React.useState<"pharmacist" | "cashier" | "warehouse">("pharmacist")

  const handleUpdatePin = () => {
    if (!selectedEmployee || newPin.length !== 4) {
      alert("PIN harus berupa 4 digit angka!")
      return
    }

    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === selectedEmployee.id ? { ...emp, pin: newPin } : emp
      )
    )
    setIsPinModalOpen(false)
    setNewPin("")
  }

  const handleAddEmployee = () => {
    if (!name.trim()) return

    const newEmp: Employee = {
      id: `emp-${Date.now()}`,
      employeeCode: `EMP-00${employees.length + 1}`,
      name,
      jobTitle,
      department,
      managerId: "emp-1",
      managerName: "apt. Nurul Aini, S.Farm",
      email: email || `${name.toLowerCase().replace(/\s+/g, ".")}@operopos.id`,
      phone: phone || "0812-xxxx-xxxx",
      pin: "0000",
      role,
      status: "active",
    }

    setEmployees([...employees, newEmp])
    setIsAddDrawerOpen(false)
    setName("")
  }

  const columns: ColumnDef<Employee>[] = [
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
      accessorKey: "employeeCode",
      header: "NIP / Kode",
      size: 110,
      minSize: 90,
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
      size: 220,
      minSize: 180,
      cell: ({ row }) => (
        <div className="font-semibold text-foreground text-xs truncate">
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "jobTitle",
      header: "Posisi Jabatan",
      size: 230,
      minSize: 180,
      cell: ({ row }) => (
        <div className="text-xs text-foreground truncate">
          {row.getValue("jobTitle")}
        </div>
      ),
    },
    {
      accessorKey: "department",
      header: "Departemen",
      size: 170,
      minSize: 130,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("department")}
        </span>
      ),
    },
    {
      accessorKey: "managerName",
      header: "Atasan Langsung",
      size: 180,
      minSize: 140,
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
      minSize: 100,
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSelectedEmployee(row.original)
            setIsPinModalOpen(true)
          }}
          className="h-6 px-2 text-[11px] font-mono flex items-center gap-1 border-dashed"
        >
          <KeyRound className="size-3 text-muted-foreground" />
          <span>**** ({row.getValue("pin") ? "Aktif" : "Kosong"})</span>
        </Button>
      ),
    },
    {
      accessorKey: "status",
      header: "Status Kerja",
      size: 120,
      minSize: 100,
      cell: ({ row }) => {
        const s = row.getValue("status") as string
        return (
          <StatusBadge variant={s === "active" ? "success" : "warning"}>
            {s === "active" ? "Aktif" : "Cuti"}
          </StatusBadge>
        )
      },
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Manajemen Karyawan & Otorisasi Kasir (HR)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Direktori profil staf apotek, hierarki bagan organisasi, dan manajemen 4-digit PIN akses kasir POS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setIsAddDrawerOpen(true)}
            className="h-8 text-xs bg-primary text-primary-foreground font-medium hover:bg-primary/90"
          >
            <Plus className="size-3.5 mr-1.5" />
            Tambah Karyawan
          </Button>
        </div>
      </div>

      {/* Switch View Modes */}
      <div className="flex items-center gap-1.5 border-b border-border pb-2">
        <button
          onClick={() => setViewMode("list")}
          className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors flex items-center gap-1.5 ${
            viewMode === "list"
              ? "bg-primary text-primary-foreground font-semibold"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          <Users className="size-3.5" />
          <span>Daftar Karyawan ({employees.length})</span>
        </button>
        <button
          onClick={() => setViewMode("org-chart")}
          className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors flex items-center gap-1.5 ${
            viewMode === "org-chart"
              ? "bg-primary text-primary-foreground font-semibold"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          <GitFork className="size-3.5" />
          <span>Bagan Organisasi (Org Chart)</span>
        </button>
      </div>

      {/* View 1: List View Table */}
      {viewMode === "list" && (
        <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
          <DataTable
            columns={columns}
            data={employees}
            searchKey="name"
            searchPlaceholder="Cari nama staf atau jabatan..."
          />
        </div>
      )}

      {/* View 2: Visual Org Chart */}
      {viewMode === "org-chart" && (
        <div className="bg-card border border-border rounded-lg p-6 flex flex-col items-center gap-6 shadow-xs">
          {/* Top Leader (APA) */}
          <div className="p-4 rounded-lg border-2 border-foreground bg-muted/30 w-72 text-center shadow-xs">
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
          <div className="w-0.5 h-6 bg-border"></div>

          {/* Subordinates Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-4xl">
            {employees.slice(1).map((sub) => (
              <div
                key={sub.id}
                className="p-3.5 rounded-lg border border-border bg-muted/10 text-center hover:border-foreground/40 transition-colors"
              >
                <span className="font-mono text-[10px] text-muted-foreground px-2 py-0.5 rounded bg-card border border-border">
                  {sub.department}
                </span>
                <h4 className="font-semibold text-xs text-foreground mt-2">{sub.name}</h4>
                <p className="text-[11px] text-muted-foreground">{sub.jobTitle}</p>
                <div className="mt-2 pt-2 border-t border-border/40 text-[10px] text-muted-foreground font-mono">
                  PIN Kasir: ****
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PIN Change Modal */}
      {selectedEmployee && (
        <ActionModal
          open={isPinModalOpen}
          onOpenChange={setIsPinModalOpen}
          title="Pengaturan PIN Akses Kasir POS"
          description={`Karyawan: ${selectedEmployee.name} (${selectedEmployee.jobTitle})`}
          confirmLabel="Simpan PIN Baru"
          onConfirm={handleUpdatePin}
        >
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              PIN kasir 4-digit digunakan untuk verifikasi cepat saat kasir berganti shift di terminal Point of Sale tanpa harus logout akun email.
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Nomor PIN Baru (4 Digit Angka) *</label>
              <Input
                type="password"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                placeholder="Contoh: 1234"
                className="h-10 text-center tracking-widest font-mono text-lg font-bold"
              />
            </div>
          </div>
        </ActionModal>
      )}

      {/* Add Employee Drawer */}
      <SideDrawer
        open={isAddDrawerOpen}
        onOpenChange={setIsAddDrawerOpen}
        title="Daftarkan Staf Karyawan Baru"
        description="Lengkapi profil kerja dan departemen staf apotek baru."
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddDrawerOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleAddEmployee}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Simpan Profil Staf
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Nama Lengkap & Gelar *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Rina Anggraini, S.Farm"
              className="text-xs h-9"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Jabatan Kerja *</label>
            <Input
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Asisten Apoteker"
              className="text-xs h-9"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Departemen</label>
            <Input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Kefarmasian & Medis"
              className="text-xs h-9"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Hak Akses & Peran POS *</label>
            <FormSelect
              value={role}
              onValueChange={(val) => setRole(val as "pharmacist" | "cashier" | "warehouse")}
              options={[
                { value: "pharmacist", label: "Apoteker (Pharmacist - Full Control)" },
                { value: "cashier", label: "Kasir POS (Front Desk)" },
                { value: "warehouse", label: "Staf Logistik & Gudang" },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Email Kantor</label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@operopos.id"
                className="text-xs h-9"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Nomor Telepon</label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="text-xs h-9 font-mono"
              />
            </div>
          </div>
        </div>
      </SideDrawer>
    </div>
  )
}

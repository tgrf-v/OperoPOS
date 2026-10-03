import * as React from "react"
import {
  ArrowLeft,
  Save,
  KeyRound,
  Briefcase,
  ShieldCheck,
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  FileText,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { FormSelect, ActionModal } from "@/components/common"
import type { Employee } from "@/data/mockData"
import type { ExtendedEmployee } from "./types"

interface EmployeeFormPageProps {
  employee: ExtendedEmployee | null
  allEmployees: Employee[]
  onSave: (employeeData: ExtendedEmployee) => void
  onBack: () => void
}

export function EmployeeFormPage({
  employee,
  allEmployees,
  onSave,
  onBack,
}: EmployeeFormPageProps) {
  const isEditing = !!employee

  // Form states
  const [name, setName] = React.useState(employee?.name || "")
  const [employeeCode, setEmployeeCode] = React.useState(
    employee?.employeeCode || `EMP-${String(allEmployees.length + 1).padStart(3, "0")}`
  )
  const [jobTitle, setJobTitle] = React.useState(
    employee?.jobTitle || "Tenaga Teknis Kefarmasian"
  )
  const [department, setDepartment] = React.useState(
    employee?.department || "Kefarmasian & Medis"
  )
  const [managerId, setManagerId] = React.useState(employee?.managerId || "emp-1")
  const [straSipa, setStraSipa] = React.useState(employee?.straSipa || "")
  const [joinDate, setJoinDate] = React.useState(
    employee?.joinDate || new Date().toISOString().slice(0, 10)
  )
  const [shiftType, setShiftType] = React.useState(
    employee?.shiftType || "fleksibel"
  )

  // Security & POS states
  const [role, setRole] = React.useState<"admin" | "pharmacist" | "cashier" | "warehouse">(
    employee?.role || "pharmacist"
  )
  const [pin, setPin] = React.useState(employee?.pin || "1234")
  const [canVoid, setCanVoid] = React.useState(
    employee?.permissions?.canVoidTransaction ?? (role === "admin" || role === "pharmacist")
  )
  const [canDiscount, setCanDiscount] = React.useState(
    employee?.permissions?.canGiveDiscount ?? (role === "admin" || role === "pharmacist")
  )
  const [canOpenDrawer, setCanOpenDrawer] = React.useState(
    employee?.permissions?.canOpenCashDrawer ?? true
  )

  // Personal & Contact states
  const [email, setEmail] = React.useState(employee?.email || "")
  const [phone, setPhone] = React.useState(employee?.phone || "")
  const [address, setAddress] = React.useState(employee?.address || "")
  const [emergencyContact, setEmergencyContact] = React.useState(
    employee?.emergencyContact || ""
  )
  const [status, setStatus] = React.useState<"active" | "on_leave">(
    employee?.status || "active"
  )

  // PIN modal state
  const [isPinModalOpen, setIsPinModalOpen] = React.useState(false)
  const [tempPin, setTempPin] = React.useState("")

  const departmentOptions = [
    { value: "Kefarmasian & Medis", label: "Kefarmasian & Medis" },
    { value: "Operasional Ritel", label: "Operasional Ritel" },
    { value: "Gudang & Pengadaan", label: "Gudang & Pengadaan" },
    { value: "Manajemen & Keuangan", label: "Manajemen & Keuangan" },
  ]

  const shiftOptions = [
    { value: "pagi", label: "Shift Pagi (07.00 - 15.00)" },
    { value: "siang", label: "Shift Siang (14.00 - 22.00)" },
    { value: "malam", label: "Shift Malam (21.30 - 07.30)" },
    { value: "fleksibel", label: "Penuh Waktu / Fleksibel" },
  ]

  const roleOptions = [
    { value: "pharmacist", label: "Apoteker (Pharmacist - Full Control)" },
    { value: "cashier", label: "Kasir POS (Front Desk)" },
    { value: "warehouse", label: "Staf Logistik & Gudang" },
    { value: "admin", label: "Administrator Sistem" },
  ]

  const managerOptions = [
    { value: "none", label: "Tanpa Atasan (Pimpinan Utama)" },
    ...allEmployees
      .filter((e) => !employee || e.id !== employee.id)
      .map((e) => ({
        value: e.id,
        label: `${e.name} (${e.jobTitle})`,
      })),
  ]

  const getInitials = (fullName: string) => {
    if (!fullName) return "OP"
    const cleaned = fullName.replace(/^(apt\.|dr\.|drg\.)\s*/i, "")
    const parts = cleaned.trim().split(" ")
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return parts[0].substring(0, 2).toUpperCase()
  }

  const handleSave = () => {
    if (!name.trim()) {
      alert("Nama staf karyawan wajib diisi!")
      return
    }

    const selectedManager = allEmployees.find((e) => e.id === managerId)

    const updatedEmployee: ExtendedEmployee = {
      id: employee?.id || `emp-${Date.now()}`,
      employeeCode,
      name,
      jobTitle,
      department,
      managerId: managerId === "none" ? undefined : managerId,
      managerName: managerId === "none" ? undefined : selectedManager?.name,
      email: email || `${name.toLowerCase().replace(/[^a-z0-9]/g, ".")}@operopos.id`,
      phone: phone || "0812-xxxx-xxxx",
      pin,
      role,
      status,
      straSipa,
      joinDate,
      shiftType: shiftType as "pagi" | "siang" | "malam" | "fleksibel",
      address,
      emergencyContact,
      permissions: {
        canVoidTransaction: canVoid,
        canGiveDiscount: canDiscount,
        canOpenCashDrawer: canOpenDrawer,
      },
    }

    onSave(updatedEmployee)
  }

  const handleUpdatePin = () => {
    if (tempPin.length !== 4) {
      alert("PIN harus berupa 4 digit angka!")
      return
    }
    setPin(tempPin)
    setIsPinModalOpen(false)
    setTempPin("")
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Top Navigation & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onBack}
            className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground border-border"
          >
            <ArrowLeft className="size-3.5 mr-1" />
            Kembali
          </Button>

          <div className="h-4 w-px bg-border" />

          <nav className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span
              onClick={onBack}
              className="cursor-pointer hover:text-foreground transition-colors"
            >
              Karyawan
            </span>
            <span>/</span>
            <span className="text-foreground font-semibold truncate max-w-[200px] sm:max-w-xs">
              {isEditing ? name || "Detail Karyawan" : "Karyawan Baru"}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onBack}
            className="h-8 text-xs font-medium border-border"
          >
            Batal
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
          >
            <Save className="size-3.5 mr-1.5" />
            {isEditing ? "Simpan Perubahan" : "Daftarkan Staf"}
          </Button>
        </div>
      </div>

      {/* Primary Identity Card */}
      <div className="bg-card border border-border rounded-lg p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4 flex-1">
            <div className="size-16 rounded-lg bg-muted border border-border flex items-center justify-center text-foreground font-bold text-lg select-none shrink-0">
              {getInitials(name)}
            </div>

            <div className="flex-1 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground">
                    Nama Lengkap & Gelar Staf *
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: apt. Nurul Aini, S.Farm"
                    className="h-9 text-xs font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">
                    NIP / Kode Karyawan *
                  </label>
                  <Input
                    value={employeeCode}
                    onChange={(e) => setEmployeeCode(e.target.value)}
                    placeholder="EMP-001"
                    className="h-9 text-xs font-mono font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">
                    Posisi Jabatan *
                  </label>
                  <Input
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Apoteker Pengelola Apotek (APA)"
                    className="h-8 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-foreground">
                    Departemen
                  </label>
                  <FormSelect
                    value={department}
                    onValueChange={setDepartment}
                    options={departmentOptions}
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between md:justify-start gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-border">
            <div className="flex items-center gap-2 bg-muted/40 border border-border rounded-lg p-2.5">
              <div className="text-right">
                <div className="text-xs font-semibold text-foreground">
                  Status Staf
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {status === "active" ? "Aktif Bertugas" : "Sedang Cuti"}
                </div>
              </div>
              <Switch
                checked={status === "active"}
                onCheckedChange={(checked) =>
                  setStatus(checked ? "active" : "on_leave")
                }
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTempPin(pin)
                setIsPinModalOpen(true)
              }}
              className="h-8 text-xs font-mono border-dashed flex items-center gap-1.5"
            >
              <KeyRound className="size-3.5 text-muted-foreground" />
              <span>PIN: {pin ? "****" : "Belum Diatur"}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Detailed Form Tabs */}
      <Tabs defaultValue="job-info" className="w-full">
        <TabsList className="bg-muted/80 p-1 rounded-lg border border-border w-full sm:w-auto justify-start">
          <TabsTrigger value="job-info" className="text-xs gap-1.5 px-3 py-1.5">
            <Briefcase className="size-3.5" />
            <span>Informasi Pekerjaan</span>
          </TabsTrigger>
          <TabsTrigger value="security-pos" className="text-xs gap-1.5 px-3 py-1.5">
            <ShieldCheck className="size-3.5" />
            <span>Akses & Keamanan POS</span>
          </TabsTrigger>
          <TabsTrigger value="personal-contact" className="text-xs gap-1.5 px-3 py-1.5">
            <User className="size-3.5" />
            <span>Kontak & Data Pribadi</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Info Pekerjaan & Legalitas */}
        <TabsContent value="job-info" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-5 shadow-xs space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Building2 className="size-3.5 text-muted-foreground" />
                  Atasan Langsung (Manager)
                </label>
                <FormSelect
                  value={managerId}
                  onValueChange={setManagerId}
                  options={managerOptions}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Clock className="size-3.5 text-muted-foreground" />
                  Shift Jam Kerja
                </label>
                <FormSelect
                  value={shiftType}
                  onValueChange={setShiftType}
                  options={shiftOptions}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <FileText className="size-3.5 text-muted-foreground" />
                  No. Registrasi STRA / SIPA / SIPTTK
                </label>
                <Input
                  value={straSipa}
                  onChange={(e) => setStraSipa(e.target.value)}
                  placeholder="Contoh: 19930815/SIPA_32.73/2023/2001"
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Clock className="size-3.5 text-muted-foreground" />
                  Tanggal Mulai Bekerja
                </label>
                <Input
                  type="date"
                  value={joinDate}
                  onChange={(e) => setJoinDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Akses & Keamanan POS */}
        <TabsContent value="security-pos" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-5 shadow-xs space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Peran & Hak Akses POS *
                </label>
                <FormSelect
                  value={role}
                  onValueChange={(val) =>
                    setRole(val as "admin" | "pharmacist" | "cashier" | "warehouse")
                  }
                  options={roleOptions}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  PIN Otorisasi Kasir (4 Digit) *
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    placeholder="1234"
                    className="h-9 text-xs font-mono tracking-widest font-bold"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setTempPin(pin)
                      setIsPinModalOpen(true)
                    }}
                    className="h-9 text-xs shrink-0"
                  >
                    Ganti PIN
                  </Button>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <h3 className="text-xs font-bold text-foreground">
                Izin Khusus Otorisasi Kasir POS
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg border border-border bg-muted/20 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      Void Transaksi
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Izin membatalkan transaksi atau menghapus item dari nota berjalan
                    </div>
                  </div>
                  <Switch
                    checked={canVoid}
                    onCheckedChange={setCanVoid}
                  />
                </div>

                <div className="p-3 rounded-lg border border-border bg-muted/20 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      Diskon Manual
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Izin memberikan potongan harga manual per item transaksi
                    </div>
                  </div>
                  <Switch
                    checked={canDiscount}
                    onCheckedChange={setCanDiscount}
                  />
                </div>

                <div className="p-3 rounded-lg border border-border bg-muted/20 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      Buka Cash Drawer
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Izin membuka laci kasir manual tanpa melakukan pembayaran
                    </div>
                  </div>
                  <Switch
                    checked={canOpenDrawer}
                    onCheckedChange={setCanOpenDrawer}
                  />
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Kontak & Data Pribadi */}
        <TabsContent value="personal-contact" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-5 shadow-xs space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Mail className="size-3.5 text-muted-foreground" />
                  Email Kantor Resmi
                </label>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staf@operopos.id"
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Phone className="size-3.5 text-muted-foreground" />
                  Nomor Telepon / WhatsApp
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812-3456-7890"
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Phone className="size-3.5 text-muted-foreground" />
                  Kontak Darurat (Nama & Nomor HP)
                </label>
                <Input
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Contoh: Suami/Istri - 0819-xxxx-xxxx"
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-muted-foreground" />
                  Alamat Domisili
                </label>
                <Textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Alamat tempat tinggal lengkap..."
                  rows={2}
                  className="text-xs min-h-[72px]"
                />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modal Pengaturan PIN Cepat */}
      <ActionModal
        open={isPinModalOpen}
        onOpenChange={setIsPinModalOpen}
        title="Pengaturan PIN Akses Kasir POS"
        description={`Karyawan: ${name || "Staf"} (${jobTitle})`}
        confirmLabel="Simpan PIN Baru"
        onConfirm={handleUpdatePin}
      >
        <div className="space-y-3">
          <div className="text-xs text-muted-foreground">
            PIN 4-digit digunakan untuk otorisasi cepat saat kasir berganti shift di Point of Sale.
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Nomor PIN Baru (4 Digit Angka) *
            </label>
            <Input
              type="password"
              maxLength={4}
              value={tempPin}
              onChange={(e) => setTempPin(e.target.value.replace(/\D/g, ""))}
              placeholder="Contoh: 1234"
              className="h-10 text-center tracking-widest font-mono text-lg font-bold"
            />
          </div>
        </div>
      </ActionModal>
    </div>
  )
}

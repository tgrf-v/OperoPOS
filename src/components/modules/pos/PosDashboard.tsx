import * as React from "react"
import { Plus, Store, CheckCircle2, Clock, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SearchInput, ActionModal } from "@/components/common"
import { PosRegisterCard } from "./PosRegisterCard"
import { NewRegisterModal } from "./NewRegisterModal"
import { OpenSessionModal } from "./OpenSessionModal"
import { CloseSessionModal } from "./CloseSessionModal"
import type { PosRegister } from "./types"

interface PosDashboardProps {
  registers: PosRegister[]
  onAddRegister: (newRegister: PosRegister) => void
  onOpenSession: (
    registerId: string,
    openingBalance: number,
    responsibleName: string
  ) => void
  onContinueSelling: (register: PosRegister) => void
  onCloseSession: (
    registerId: string,
    closingBalance: number,
    notes?: string,
    shouldLogout?: boolean
  ) => void
  onDeleteRegister?: (registerId: string) => void
}

type FilterStatus = "all" | "opened" | "closed"

export function PosDashboard({
  registers,
  onAddRegister,
  onOpenSession,
  onContinueSelling,
  onCloseSession,
  onDeleteRegister,
}: PosDashboardProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [filterStatus, setFilterStatus] = React.useState<FilterStatus>("all")

  // Modal states
  const [isAddOpen, setIsAddOpen] = React.useState(false)
  const [sessionToOpen, setSessionToOpen] = React.useState<PosRegister | null>(null)
  const [sessionToClose, setSessionToClose] = React.useState<PosRegister | null>(null)
  const [registerToDelete, setRegisterToDelete] = React.useState<PosRegister | null>(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false)
  const [deleteWarning, setDeleteWarning] = React.useState<string | null>(null)

  const handleRequestDelete = (reg: PosRegister) => {
    if (reg.status === "opened") {
      setDeleteWarning("Meja kasir ini masih memiliki sesi shift yang aktif (Berjalan). Harap tutup sesi kasir terlebih dahulu sebelum menghapus register ini.")
      setRegisterToDelete(reg)
      setIsDeleteModalOpen(true)
      return
    }

    if (registers.length <= 1) {
      setDeleteWarning("Apotek memerlukan minimal satu meja kasir utama untuk melayani transaksi. Anda tidak dapat menghapus kasir terakhir.")
      setRegisterToDelete(reg)
      setIsDeleteModalOpen(true)
      return
    }

    setDeleteWarning(null)
    setRegisterToDelete(reg)
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = () => {
    if (!registerToDelete || deleteWarning) {
      setIsDeleteModalOpen(false)
      setRegisterToDelete(null)
      setDeleteWarning(null)
      return
    }

    onDeleteRegister?.(registerToDelete.id)
    setIsDeleteModalOpen(false)
    setRegisterToDelete(null)
    setDeleteWarning(null)
  }

  const filteredRegisters = registers.filter((reg) => {
    const matchesSearch =
      reg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reg.responsibleName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus =
      filterStatus === "all" || reg.status === filterStatus

    return matchesSearch && matchesStatus
  })

  const countOpened = registers.filter((r) => r.status === "opened").length
  const countClosed = registers.filter((r) => r.status === "closed").length

  return (
    <div className="space-y-6">
      {/* Top Header & Toolbar: Title & Add Cashier Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Point of Sale
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="h-9 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5"
          >
            <Plus className="size-4" />
            <span>Tambah Kasir</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg border border-border bg-card self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterStatus("all")}
            className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
              filterStatus === "all"
                ? "bg-foreground text-background font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <span>Semua</span>
            <span className="ml-1.5 text-[10px] opacity-80">({registers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("opened")}
            className={`px-3 py-1 text-xs rounded-md font-medium transition-colors flex items-center gap-1.5 ${
              filterStatus === "opened"
                ? "bg-foreground text-background font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <CheckCircle2 className="size-3 text-emerald-500" />
            <span>Sesi Aktif</span>
            <span className="text-[10px] opacity-80">({countOpened})</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus("closed")}
            className={`px-3 py-1 text-xs rounded-md font-medium transition-colors flex items-center gap-1.5 ${
              filterStatus === "closed"
                ? "bg-foreground text-background font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <Clock className="size-3 text-slate-400" />
            <span>Ditutup</span>
            <span className="text-[10px] opacity-80">({countClosed})</span>
          </button>
        </div>

        {/* Search Register Input */}
        <div className="w-full sm:w-72">
          <SearchInput
            placeholder="Cari kasir atau nama staf..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery("")}
            className="h-9 text-xs bg-card"
          />
        </div>
      </div>

      {/* Kanban Grid Cards */}
      {filteredRegisters.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-border bg-card">
          <div className="size-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-3">
            <Store className="size-6" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">
            Tidak ada kasir yang cocok
          </h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            {searchQuery
              ? `Tidak ditemukan register yang sesuai dengan kata kunci "${searchQuery}".`
              : "Belum ada register kasir yang dibuat."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery("")
              setFilterStatus("all")
            }}
            className="mt-4 text-xs"
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          {filteredRegisters.map((reg) => (
            <PosRegisterCard
              key={reg.id}
              register={reg}
              onOpenSession={(r) => setSessionToOpen(r)}
              onContinueSelling={onContinueSelling}
              onCloseSession={(r) => setSessionToClose(r)}
              onDeleteRegister={handleRequestDelete}
            />
          ))}
        </div>
      )}

      {/* Modal Tambah Kasir Baru */}
      <NewRegisterModal
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        onAddRegister={onAddRegister}
      />

      {/* Modal Buka Sesi */}
      <OpenSessionModal
        open={Boolean(sessionToOpen)}
        onOpenChange={(open) => !open && setSessionToOpen(null)}
        register={sessionToOpen}
        onConfirmOpen={(registerId, openingBalance, responsibleName) => {
          onOpenSession(registerId, openingBalance, responsibleName)
          setSessionToOpen(null)
        }}
      />

      {/* Modal Tutup Sesi */}
      <CloseSessionModal
        open={Boolean(sessionToClose)}
        onOpenChange={(open) => !open && setSessionToClose(null)}
        register={sessionToClose}
        onConfirmClose={(registerId, closingBalance, notes, shouldLogout) => {
          onCloseSession(registerId, closingBalance, notes, shouldLogout)
          setSessionToClose(null)
        }}
      />

      {/* Modal Konfirmasi Hapus Kasir */}
      <ActionModal
        open={isDeleteModalOpen}
        onOpenChange={(open) => {
          setIsDeleteModalOpen(open)
          if (!open) {
            setRegisterToDelete(null)
            setDeleteWarning(null)
          }
        }}
        title="Hapus Meja Kasir"
        confirmLabel={deleteWarning ? "Mengerti" : "Hapus Kasir"}
        confirmVariant={deleteWarning ? "secondary" : "destructive"}
        onConfirm={handleConfirmDelete}
      >
        <div className="space-y-3">
          {deleteWarning ? (
            <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="size-4 shrink-0 text-amber-600 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold block">Tidak Dapat Menghapus Kasir</span>
                <p className="leading-relaxed">{deleteWarning}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-xs">
              <p className="text-muted-foreground leading-relaxed">
                Apakah Anda yakin ingin menghapus meja kasir{" "}
                <strong className="text-foreground font-semibold">
                  {registerToDelete?.name}
                </strong>
                ?
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Terminal kasir ini akan dihapus dari daftar POS dan tidak lagi dapat digunakan untuk membuka sesi penjualan baru. Riwayat transaksi sebelumnya tetap tersimpan di modul Laporan & Order.
              </p>
            </div>
          )}
        </div>
      </ActionModal>
    </div>
  )
}

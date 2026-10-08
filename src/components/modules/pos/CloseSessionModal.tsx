import * as React from "react"
import { LogOut, CheckCircle2, AlertCircle, Lock, ShieldAlert } from "lucide-react"
import { ActionModal } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { posService } from "@/services/posService"
import { useSettings } from "@/hooks/useSettings"
import { employeesService } from "@/services/employeesService"
import type { PosRegister, PosSession } from "./types"

interface CloseSessionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  register: PosRegister | null
  onConfirmClose: (
    registerId: string,
    closingBalance: number,
    notes?: string,
    shouldLogout?: boolean
  ) => void
}

interface CloseSessionFormProps {
  register: PosRegister
  onConfirmClose: (
    registerId: string,
    closingBalance: number,
    notes?: string,
    shouldLogout?: boolean
  ) => void
  onClose: () => void
}

function CloseSessionForm({
  register,
  onConfirmClose,
  onClose,
}: CloseSessionFormProps) {
  const [activeSession, setActiveSession] = React.useState<PosSession | null>(null)
  const [closingBalance, setClosingBalance] = React.useState<number>(0)
  const [notes, setNotes] = React.useState("")

  React.useEffect(() => {
    async function loadSession() {
      const sessions = await posService.getSessions()
      const current = sessions.find(
        (s) => s.registerId === register.id && s.status === "opened"
      )
      if (current) {
        setActiveSession(current)
        const expected = current.openingBalance + current.cashSales
        setClosingBalance(expected)
      } else {
        const fallbackOpening = register.currentOpeningBalance || 200000
        const fallbackSales = register.todaySales || 0
        setClosingBalance(fallbackOpening + fallbackSales)
      }
    }
    loadSession()
  }, [register])

  const settings = useSettings()
  const maxDiff = settings.pos?.cashClosingMaxDifference ?? 10000
  const closingAction = settings.pos?.cashClosingAction ?? "warning_only"

  const openingBalance =
    activeSession?.openingBalance || register.currentOpeningBalance || 200000
  const cashSales = activeSession?.cashSales || 0
  const nonCashSales = activeSession?.nonCashSales || 0
  const totalSales = activeSession?.totalSales || cashSales + nonCashSales
  const expectedCash = openingBalance + cashSales
  const difference = closingBalance - expectedCash
  const absDiff = Math.abs(difference)
  const isDiffExceeded = absDiff > maxDiff

  // Otorisasi PIN jika tindakan manager_pin
  const [managerPin, setManagerPin] = React.useState("")
  const [pinError, setPinError] = React.useState("")
  const [isPinAuthorized, setIsPinAuthorized] = React.useState(false)

  const handleVerifyPin = async () => {
    const ok = await employeesService.verifyManagerPin(managerPin)
    if (!ok) {
      setPinError("PIN Apoteker / Supervisor tidak valid.")
      return
    }
    setIsPinAuthorized(true)
    setPinError("")
  }

  const isBlocked = isDiffExceeded && closingAction === "block_close"
  const requiresPin = isDiffExceeded && closingAction === "manager_pin" && !isPinAuthorized
  const canSubmit = !isBlocked && !requiresPin

  const handleClose = (shouldLogout: boolean) => {
    if (!canSubmit) return
    onConfirmClose(register.id, closingBalance, notes, shouldLogout)
    onClose()
  }

  return (
    <div className="space-y-4 pt-1">
      {/* 1. Ringkasan Shift Kasir */}
      <div className="p-3.5 rounded-xl border border-border bg-card space-y-2 text-xs font-mono">
        <div className="flex justify-between items-center text-muted-foreground pb-2 border-b border-border">
          <span className="font-sans font-semibold text-foreground">
            {register.name}
          </span>
          <span className="text-[11px] text-muted-foreground">
            Kasir: <strong className="text-foreground font-sans">{register.responsibleName}</strong>
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-muted-foreground font-sans">Saldo Awal (Modal Kas):</span>
          <span className="font-semibold text-foreground">
            Rp {openingBalance.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground font-sans">Penjualan Tunai Laci:</span>
          <span className="font-semibold text-foreground">
            Rp {cashSales.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground font-sans">Penjualan Non-Tunai (QRIS/Bank):</span>
          <span className="font-medium text-muted-foreground">
            Rp {nonCashSales.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="flex justify-between items-center pt-1.5 border-t border-border/60">
          <span className="text-muted-foreground font-sans">Total Omzet Shift:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            Rp {totalSales.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="flex justify-between items-center pt-1.5 border-t border-border">
          <span className="font-sans font-bold text-foreground">
            Kas Teoretis di Laci:
          </span>
          <span className="font-bold text-foreground text-sm">
            Rp {expectedCash.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* 2. Form Input Uang Fisik Kas Penutupan */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-foreground">
            Hitung Uang Fisik di Laci Kasir (Rp)
          </label>
          <button
            type="button"
            onClick={() => setClosingBalance(expectedCash)}
            className="text-[11px] font-medium text-emerald-600 hover:text-emerald-700 cursor-pointer underline"
          >
            Uang Pas Sesuai Teoretis
          </button>
        </div>

        <div className="relative flex items-center">
          <span className="absolute left-3.5 text-lg font-mono font-bold text-muted-foreground select-none">
            Rp
          </span>
          <Input
            type="number"
            min={0}
            value={closingBalance === 0 ? "" : closingBalance}
            onChange={(e) => setClosingBalance(Number(e.target.value) || 0)}
            placeholder="0"
            className="h-13 pl-14 pr-3.5 text-xl sm:text-2xl font-mono font-bold border-border bg-card [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            autoFocus
          />
        </div>
      </div>

      {/* 3. Indikator Selisih Kas (Difference) */}
      <div
        className={`p-3 rounded-xl border flex items-center justify-between text-xs font-mono ${
          difference === 0
            ? "border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
            : difference < 0
            ? "border-destructive/40 bg-destructive/10 text-destructive"
            : "border-blue-500/30 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300"
        }`}
      >
        <div className="flex items-center gap-2">
          {difference === 0 ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span className="font-sans font-semibold">
            {difference === 0
              ? "Kas Sesuai Sempurna (Pas)"
              : difference < 0
              ? "Selisih Kurang Kas Laci"
              : "Selisih Lebih Kas Laci"}
          </span>
        </div>
        <div className="font-bold text-sm">
          {difference === 0
            ? "Rp 0"
            : difference < 0
            ? `-Rp ${Math.abs(difference).toLocaleString("id-ID")}`
            : `+Rp ${difference.toLocaleString("id-ID")}`}
        </div>
      </div>

      {/* Notifikasi Penegakan Kebijakan Toleransi Selisih Kas Odoo */}
      {isDiffExceeded && (
        <>
          {closingAction === "block_close" && (
            <div className="p-3 rounded-lg border border-destructive/40 bg-destructive/10 text-destructive text-xs flex items-start gap-2">
              <Lock className="size-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Penutupan Sesi Diblokir (Batas Selisih Terlampaui)</span>
                <span>
                  Selisih kas laci sebesar Rp {absDiff.toLocaleString("id-ID")} melebihi batas toleransi yang diizinkan (Rp {maxDiff.toLocaleString("id-ID")}). Sesi tidak dapat ditutup. Harap lakukan hitung ulang kas fisik atau hubungi Apoteker Pengelola Apotek (APA).
                </span>
              </div>
            </div>
          )}

          {closingAction === "manager_pin" && (
            <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-xs space-y-2">
              <div className="flex items-start gap-2 text-amber-900 dark:text-amber-200">
                <ShieldAlert className="size-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <span className="font-bold block">Wajib Otorisasi PIN Apoteker</span>
                  <span>
                    Selisih kas laci (Rp {absDiff.toLocaleString("id-ID")}) melebihi toleransi maksimal (Rp {maxDiff.toLocaleString("id-ID")}). Masukkan PIN Apoteker/Supervisor untuk mengesahkan penutupan sesi ini.
                  </span>
                </div>
              </div>
              {!isPinAuthorized ? (
                <div className="flex items-center gap-2 pt-1">
                  <Input
                    type="password"
                    maxLength={4}
                    value={managerPin}
                    onChange={(e) => {
                      setManagerPin(e.target.value.replace(/\D/g, ""))
                      setPinError("")
                    }}
                    placeholder="PIN 4 Digit"
                    className="h-8 w-28 font-mono text-center tracking-widest bg-card"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleVerifyPin}
                    className="h-8 text-xs bg-slate-900 text-white hover:bg-slate-800"
                  >
                    Otorisasi PIN
                  </Button>
                  {pinError && (
                    <span className="text-[11px] text-destructive font-medium">{pinError}</span>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-semibold pt-1">
                  <CheckCircle2 className="size-3.5" />
                  <span>Otorisasi Supervisor Berhasil Disahkan</span>
                </div>
              )}
            </div>
          )}

          {closingAction === "warning_only" && (
            <div className="p-2.5 rounded-lg border border-amber-300 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0 text-amber-600" />
              <span>
                Peringatan: Selisih kas fisik (Rp {absDiff.toLocaleString("id-ID")}) melebihi batas toleransi sistem (Rp {maxDiff.toLocaleString("id-ID")}). Selisih akan dicatat dalam riwayat rekonsiliasi kasir.
              </span>
            </div>
          )}
        </>
      )}

      {/* 4. Catatan Serah Terima Shift */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-foreground">
          Catatan Shift / Serah Terima (Opsional)
        </label>
        <Input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tulis keterangan rekonsiliasi atau pesan untuk kasir shift berikutnya..."
          className="h-9.5 text-xs border-border bg-card"
        />
      </div>

      {/* 5. Tombol Aksi Skenario A Shift */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-border">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="h-10 text-xs font-semibold rounded-lg border-border hover:bg-muted text-foreground cursor-pointer"
        >
          Batal
        </Button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!canSubmit}
            onClick={() => handleClose(false)}
            className="h-10 text-xs font-semibold rounded-lg border border-border bg-card hover:bg-muted text-foreground cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Tutup Sesi (Tetap Login)</span>
          </Button>

          <Button
            type="button"
            disabled={!canSubmit}
            onClick={() => handleClose(true)}
            className="h-10 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LogOut className="size-4" />
            <span>Tutup Sesi & Ganti Kasir (Logout)</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

export function CloseSessionModal({
  open,
  onOpenChange,
  register,
  onConfirmClose,
}: CloseSessionModalProps) {
  if (!register) return null

  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={`Tutup Sesi Shift - ${register.name}`}
      footer={null}
    >
      <CloseSessionForm
        key={register.id}
        register={register}
        onConfirmClose={onConfirmClose}
        onClose={() => onOpenChange(false)}
      />
    </ActionModal>
  )
}

import {
  MoreVertical,
  Play,
  ArrowRight,
  LogOut,
  Settings,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PosSalesSparkline } from "./PosSalesSparkline"
import type { PosRegister } from "./types"

interface PosRegisterCardProps {
  register: PosRegister
  onOpenSession: (register: PosRegister) => void
  onContinueSelling: (register: PosRegister) => void
  onCloseSession: (register: PosRegister) => void
  onEditRegister?: (register: PosRegister) => void
  onDeleteRegister?: (register: PosRegister) => void
}

export function PosRegisterCard({
  register,
  onOpenSession,
  onContinueSelling,
  onCloseSession,
  onEditRegister,
  onDeleteRegister,
}: PosRegisterCardProps) {
  const isOpened = register.status === "opened"

  const initial = register.responsibleName.trim().charAt(0).toUpperCase() || "K"

  // Format tanggal sesuai tampilan Odoo POS: misal "03 Okt" / "Hari Ini"
  const displayDate = isOpened
    ? register.currentSessionStartedAt
      ? register.currentSessionStartedAt.replace(" WIB", "")
      : "03 Okt"
    : register.lastClosingDate || "01 Okt"

  const openingAmount = isOpened
    ? register.currentOpeningBalance ?? 0
    : register.lastClosingBalance

  const totalSales = register.todaySales ?? 0
  const ordersCount = register.todayOrdersCount ?? 0

  return (
    <Card className="border-border bg-card shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between overflow-hidden">
      {/* 1. Header Kartu: Nama Register & Menu Opsi */}
      <div className="p-5 pb-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-foreground tracking-tight">
            {register.name}
          </h3>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  aria-label="Menu Opsi Kasir"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {isOpened ? (
                <>
                  <DropdownMenuItem
                    onClick={() => onContinueSelling(register)}
                    className="cursor-pointer"
                  >
                    <ArrowRight className="size-3.5 mr-2 text-emerald-600" />
                    <span>Lanjutkan Penjualan</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onCloseSession(register)}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="size-3.5 mr-2" />
                    <span>Tutup Sesi</span>
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem
                  onClick={() => onOpenSession(register)}
                  className="cursor-pointer"
                >
                  <Play className="size-3.5 mr-2 text-emerald-600" />
                  <span>Buka Sesi Baru</span>
                </DropdownMenuItem>
              )}
              {onEditRegister && (
                <DropdownMenuItem
                  onClick={() => onEditRegister(register)}
                  className="cursor-pointer"
                >
                  <Settings className="size-3.5 mr-2" />
                  <span>Pengaturan Kasir</span>
                </DropdownMenuItem>
              )}
              {onDeleteRegister && (
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onDeleteRegister(register)}
                  className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                  <span>Hapus Kasir</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* 2. Body Kartu (Layout Persis Odoo POS): Sisi Kiri Tombol & Avatar, Sisi Kanan Detail Nilai */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start mt-4">
          {/* Sisi Kiri: Tombol Aksi Kasir & Avatar Huruf Kasir */}
          <div className="flex flex-col gap-3">
            {isOpened ? (
              <Button
                type="button"
                onClick={() => onContinueSelling(register)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs h-9 px-4 shadow-xs self-start cursor-pointer"
              >
                <span>Lanjutkan Penjualan</span>
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => onOpenSession(register)}
                className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-white font-medium text-xs h-9 px-4 shadow-xs self-start cursor-pointer"
              >
                <Play className="size-3.5 mr-1 text-emerald-500 fill-emerald-500" />
                <span>Buka Sesi</span>
              </Button>
            )}

            {/* Kotak Inisial Avatar Kasir Sesuai Tangkapan Layar Odoo */}
            <div className="flex items-center gap-2 pt-0.5">
              <div
                className={`size-7 rounded flex items-center justify-center text-xs font-bold shadow-2xs shrink-0 select-none ${
                  isOpened
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-700 text-slate-100 dark:bg-slate-800 dark:text-slate-300"
                }`}
                title={register.responsibleName}
              >
                {initial}
              </div>
              <div className="text-xs leading-tight min-w-0">
                <div
                  className="font-medium text-foreground truncate"
                  title={register.responsibleName}
                >
                  {register.responsibleName}
                </div>
                <div className="text-[10px] text-muted-foreground">
                  {isOpened ? "Sesi Sedang Terbuka" : "Kasir Penanggung Jawab"}
                </div>
              </div>
            </div>
          </div>

          {/* Sisi Kanan: Baris Sejajar Tanggal, Opening, Terjual */}
          <div className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-xs self-start">
            <span className="text-muted-foreground">Tanggal</span>
            <span className="font-medium text-foreground truncate">
              {displayDate}
            </span>

            <span className="text-muted-foreground">Opening</span>
            <span className="font-mono text-foreground">
              Rp {openingAmount.toLocaleString("id-ID")}
            </span>

            <span className="text-muted-foreground">Terjual</span>
            <span className="font-mono font-medium text-foreground">
              Rp {totalSales.toLocaleString("id-ID")}{" "}
              <span className="text-muted-foreground font-normal">
                ({ordersCount} order)
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* 3. Bagian Bawah: Chart Penjualan (PosSalesSparkline) Menempel di Dasar Kartu */}
      <div className="w-full h-16 mt-4">
        <PosSalesSparkline
          data={register.salesHistory}
          status={register.status}
          height={64}
          className="w-full h-full"
        />
      </div>
    </Card>
  )
}

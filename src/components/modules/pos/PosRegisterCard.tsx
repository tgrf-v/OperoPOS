import {
  MoreVertical,
  Play,
  ArrowRight,
  LogOut,
  Settings,
  Circle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { PosRegister } from "./types"

interface PosRegisterCardProps {
  register: PosRegister
  onOpenSession: (register: PosRegister) => void
  onContinueSelling: (register: PosRegister) => void
  onCloseSession: (register: PosRegister) => void
  onEditRegister?: (register: PosRegister) => void
}

export function PosRegisterCard({
  register,
  onOpenSession,
  onContinueSelling,
  onCloseSession,
  onEditRegister,
}: PosRegisterCardProps) {
  const isOpened = register.status === "opened"

  const initials = register.responsibleName
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <Card className="border-border bg-card shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
      <CardContent className="p-5 flex flex-col justify-between h-full space-y-5">
        {/* Card Header: Register Name & Dropdown Actions */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-foreground tracking-tight">
              {register.name}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Circle
                className={`size-2 fill-current ${
                  isOpened
                    ? "text-emerald-500 fill-emerald-500"
                    : "text-slate-400 fill-slate-400"
                }`}
              />
              <span>{isOpened ? "Sesi Sedang Terbuka" : "Sesi Ditutup"}</span>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label="Menu Opsi Kasir"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {isOpened ? (
                <>
                  <DropdownMenuItem onClick={() => onContinueSelling(register)}>
                    <ArrowRight className="size-3.5 mr-2 text-emerald-600" />
                    <span>Lanjutkan Menjual</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onCloseSession(register)}>
                    <LogOut className="size-3.5 mr-2 text-destructive" />
                    <span>Tutup Sesi</span>
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onClick={() => onOpenSession(register)}>
                  <Play className="size-3.5 mr-2 text-emerald-600" />
                  <span>Buka Sesi Baru</span>
                </DropdownMenuItem>
              )}
              {onEditRegister && (
                <DropdownMenuItem onClick={() => onEditRegister(register)}>
                  <Settings className="size-3.5 mr-2" />
                  <span>Pengaturan Kasir</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Card Body: Action Button on Left, Closing/Opening Details on Right */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
          {/* Left Column: CTA Button & Cashier Identity */}
          <div className="flex flex-col gap-3">
            {isOpened ? (
              <Button
                type="button"
                onClick={() => onContinueSelling(register)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wider uppercase h-10 px-4 shadow-xs flex items-center justify-center gap-2"
              >
                <span>Lanjutkan Menjual</span>
                <ArrowRight className="size-3.5" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenSession(register)}
                className="border-border text-foreground hover:bg-muted font-semibold text-xs tracking-wider uppercase h-10 px-4 shadow-xs flex items-center justify-center gap-2"
              >
                <Play className="size-3.5 text-emerald-600 fill-emerald-600" />
                <span>Buka Sesi</span>
              </Button>
            )}

            {/* Cashier In-Charge Avatar */}
            <div className="flex items-center gap-2 pt-1">
              <div
                className={`size-7 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                  isOpened
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
                    : "bg-muted text-muted-foreground border-border"
                }`}
              >
                {initials}
              </div>
              <div className="text-xs leading-tight min-w-0">
                <div className="font-medium text-foreground truncate">
                  {register.responsibleName}
                </div>
                <div className="text-[10px] text-muted-foreground">Kasir Penanggung Jawab</div>
              </div>
            </div>
          </div>

          {/* Right Column: Odoo-style Closing / Session Stats */}
          <div className="space-y-2 border-t sm:border-t-0 sm:border-l border-border/70 sm:pl-4 pt-3 sm:pt-0 text-xs">
            {isOpened && register.currentOpeningBalance !== undefined ? (
              <>
                <div>
                  <div className="text-muted-foreground text-[11px]">
                    Saldo Kas Pembukaan
                  </div>
                  <div className="font-mono font-semibold text-foreground text-sm mt-0.5">
                    Rp {register.currentOpeningBalance.toLocaleString("id-ID")}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-[11px]">
                    Sesi Dimulai
                  </div>
                  <div className="font-mono text-muted-foreground text-xs mt-0.5">
                    {register.currentSessionStartedAt || "Hari Ini"}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="text-muted-foreground text-[11px]">
                    Tanggal Penutupan Terakhir
                  </div>
                  <div className="font-mono text-foreground text-xs font-medium mt-0.5">
                    {register.lastClosingDate}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-[11px]">
                    Saldo Kas Penutupan Terakhir
                  </div>
                  <div className="font-mono font-semibold text-foreground text-sm mt-0.5">
                    Rp {register.lastClosingBalance.toLocaleString("id-ID")}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

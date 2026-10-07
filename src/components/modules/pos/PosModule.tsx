import * as React from "react"
import { LayoutDashboard, Receipt, Clock, CreditCard } from "lucide-react"
import { PosDashboard } from "./PosDashboard"
import { PosTerminal } from "./PosTerminal"
import { PosOrdersListTab } from "./PosOrdersListTab"
import { PosSessionsListTab } from "./PosSessionsListTab"
import { PosPaymentsListTab } from "./PosPaymentsListTab"
import type { PosRegister } from "./types"
import { posService } from "@/services/posService"
import { useAuth } from "@/contexts/AuthContext"

export type PosBackendTab = "dashboard" | "orders" | "sessions" | "payments"

export function PosModule() {
  const { logout } = useAuth()
  const [activeView, setActiveView] = React.useState<"dashboard" | "terminal">("dashboard")
  const [backendTab, setBackendTab] = React.useState<PosBackendTab>("dashboard")
  const [registers, setRegisters] = React.useState<PosRegister[]>([])
  const [activeRegisterId, setActiveRegisterId] = React.useState<string>("")

  // Muat data register riil dari Supabase (dengan in-memory caching)
  React.useEffect(() => {
    async function fetchRegisters() {
      try {
        const data = await posService.getRegisters()
        if (data && data.length > 0) {
          setRegisters(
            data.map((d) => ({
              ...d,
              todaySales: d.todaySales || 0,
              todayOrdersCount: d.todayOrdersCount || 0,
              salesHistory: d.salesHistory || [],
            }))
          )
          setActiveRegisterId((prev) => prev || data[0].id)
        }
      } catch (err) {
        console.error("Gagal memuat register dari Supabase:", err)
      }
    }
    fetchRegisters()
  }, [])

  const activeRegister =
    registers.find((r) => r.id === activeRegisterId) || registers[0]

  // Add new cashier / register
  const handleAddRegister = (newRegister: PosRegister) => {
    setRegisters((prev) => [newRegister, ...prev])
  }

  // Open session
  const handleOpenSession = (
    registerId: string,
    openingBalance: number,
    responsibleName: string
  ) => {
    const now = new Date()
    const timeStr = `Hari Ini, ${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")} WIB`

    // Sinkronkan ke Supabase
    posService.openSession(registerId, openingBalance, responsibleName).catch((e) => {
      console.error("Error opening session in Supabase:", e)
    })

    setRegisters((prev) =>
      prev.map((reg) => {
        if (reg.id === registerId) {
          return {
            ...reg,
            status: "opened",
            currentOpeningBalance: openingBalance,
            responsibleName,
            currentSessionStartedAt: timeStr,
            currentSessionId: `sess-${Date.now()}`,
          }
        }
        return reg
      })
    )
    setActiveRegisterId(registerId)
    setActiveView("terminal")
  }

  // Continue selling on an already opened register
  const handleContinueSelling = (register: PosRegister) => {
    setActiveRegisterId(register.id)
    setActiveView("terminal")
  }

  // Close session (Skenario A Shift)
  const handleCloseSession = (
    registerId: string,
    closingBalance: number,
    notes?: string,
    shouldLogout?: boolean
  ) => {
    const today = new Date()
    const dateFormatted = `${String(today.getDate()).padStart(2, "0")}/${String(
      today.getMonth() + 1
    ).padStart(2, "0")}/${today.getFullYear()}`

    // Sinkronkan ke Supabase & Service
    posService.closeSession(registerId, closingBalance, notes).catch((e) => {
      console.error("Error closing session in Supabase:", e)
    })

    setRegisters((prev) =>
      prev.map((reg) => {
        if (reg.id === registerId) {
          return {
            ...reg,
            status: "closed",
            lastClosingDate: dateFormatted,
            lastClosingBalance: closingBalance,
            currentOpeningBalance: undefined,
            currentSessionId: undefined,
            currentSessionStartedAt: undefined,
          }
        }
        return reg
      })
    )

    if (shouldLogout) {
      logout()
    } else {
      setActiveView("dashboard")
    }
  }

  if (activeView === "terminal" && activeRegister) {
    return (
      <PosTerminal
        register={activeRegister}
        onBackToDashboard={() => setActiveView("dashboard")}
        onCloseSession={(reg) =>
          handleCloseSession(reg.id, reg.lastClosingBalance || 200000)
        }
      />
    )
  }

  return (
    <div className="w-full space-y-5">
      {/* Odoo POS Sub-Navbar (Dashboard, Order, Sesi, Pembayaran) */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl border border-border bg-card w-fit">
        <button
          type="button"
          onClick={() => setBackendTab("dashboard")}
          className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            backendTab === "dashboard"
              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <LayoutDashboard className="size-4" />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => setBackendTab("orders")}
          className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            backendTab === "orders"
              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <Receipt className="size-4" />
          <span>Order</span>
        </button>

        <button
          type="button"
          onClick={() => setBackendTab("sessions")}
          className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            backendTab === "sessions"
              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <Clock className="size-4" />
          <span>Sesi</span>
        </button>

        <button
          type="button"
          onClick={() => setBackendTab("payments")}
          className={`h-9 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            backendTab === "payments"
              ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <CreditCard className="size-4" />
          <span>Pembayaran</span>
        </button>
      </div>

      {/* Konten Berdasarkan Tab Aktif */}
      {backendTab === "dashboard" && (
        <PosDashboard
          registers={registers}
          onAddRegister={handleAddRegister}
          onOpenSession={handleOpenSession}
          onContinueSelling={handleContinueSelling}
          onCloseSession={handleCloseSession}
        />
      )}

      {backendTab === "orders" && <PosOrdersListTab />}

      {backendTab === "sessions" && <PosSessionsListTab />}

      {backendTab === "payments" && <PosPaymentsListTab />}
    </div>
  )
}

export default PosModule

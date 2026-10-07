import * as React from "react"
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
      {/* POS Navigation Tabs (Clean Underline Style persis Dashboard) */}
      <div className="flex items-center gap-6 shrink-0 overflow-x-auto no-scrollbar border-b border-border">
        {(
          [
            { id: "dashboard", label: "Dashboard" },
            { id: "orders", label: "Order" },
            { id: "sessions", label: "Sesi" },
            { id: "payments", label: "Pembayaran" },
          ] as const
        ).map((tab) => {
          const isActive = backendTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBackendTab(tab.id)}
              className={`pb-2.5 text-xs transition-colors shrink-0 select-none cursor-pointer border-b-2 ${
                isActive
                  ? "border-emerald-600 text-foreground font-semibold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Konten Berdasarkan Tab Aktif */}
      <div key={backendTab} className="animate-in fade-in-0 duration-200">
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

        {backendTab === "sessions" && (
          <PosSessionsListTab
            onContinueSelling={(regId) => {
              const reg = registers.find((r) => r.id === regId)
              if (reg) handleContinueSelling(reg)
            }}
            onCloseSession={(regId) => {
              const reg = registers.find((r) => r.id === regId)
              if (reg) {
                handleCloseSession(reg.id, reg.lastClosingBalance || 200000)
              }
            }}
          />
        )}

        {backendTab === "payments" && <PosPaymentsListTab />}
      </div>
    </div>
  )
}

export default PosModule

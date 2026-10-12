import * as React from "react"
import { PosDashboard } from "./PosDashboard"
import { PosTerminal } from "./PosTerminal"
import { PosOrdersListTab } from "./PosOrdersListTab"
import { PosSessionsListTab } from "./PosSessionsListTab"
import { PosPaymentsListTab } from "./PosPaymentsListTab"
import type { PosRegister } from "./types"
import { posService, generateRegisterSalesHistory } from "@/services/posService"
import { useAuth } from "@/contexts/AuthContext"
import { ResponsiveTabs } from "@/components/common"

export type PosBackendTab = "dashboard" | "orders" | "sessions" | "payments"

export function PosModule() {
  const { logout } = useAuth()
  const [activeView, setActiveView] = React.useState<"dashboard" | "terminal">(() => {
    return (sessionStorage.getItem("operopos_pos_active_view") as "dashboard" | "terminal") || "dashboard"
  })
  const [backendTab, setBackendTab] = React.useState<PosBackendTab>(() => {
    return (sessionStorage.getItem("operopos_pos_backend_tab") as PosBackendTab) || "dashboard"
  })
  const [registers, setRegisters] = React.useState<PosRegister[]>([])
  const [activeRegisterId, setActiveRegisterId] = React.useState<string>(() => {
    return sessionStorage.getItem("operopos_pos_active_register_id") || ""
  })

  const enterTerminal = (registerId: string) => {
    setActiveRegisterId(registerId)
    setActiveView("terminal")
    sessionStorage.setItem("operopos_pos_active_view", "terminal")
    sessionStorage.setItem("operopos_pos_active_register_id", registerId)
  }

  const exitTerminal = () => {
    setActiveView("dashboard")
    sessionStorage.removeItem("operopos_pos_active_view")
    sessionStorage.removeItem("operopos_pos_active_register_id")
  }

  const handleTabChange = (tab: PosBackendTab) => {
    setBackendTab(tab)
    sessionStorage.setItem("operopos_pos_backend_tab", tab)
  }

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
              salesHistory:
                d.salesHistory && d.salesHistory.length > 0
                  ? d.salesHistory
                  : generateRegisterSalesHistory(d.id, d.todaySales, d.todayOrdersCount),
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
    posService.createRegister(newRegister).catch((e) => {
      console.error("Error creating register:", e)
    })
    setRegisters((prev) => [newRegister, ...prev.filter((r) => r.id !== newRegister.id)])
  }

  // Delete cashier / register
  const handleDeleteRegister = (registerId: string) => {
    posService.deleteRegister(registerId).catch((e) => {
      console.error("Error deleting register:", e)
    })
    setRegisters((prev) => prev.filter((r) => r.id !== registerId))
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
    enterTerminal(registerId)
  }

  // Continue selling on an already opened register
  const handleContinueSelling = (register: PosRegister) => {
    enterTerminal(register.id)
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
      exitTerminal()
      logout()
    } else {
      exitTerminal()
    }
  }

  if (activeView === "terminal" && activeRegister) {
    return (
      <PosTerminal
        register={activeRegister}
        onBackToDashboard={exitTerminal}
        onCloseSession={(reg) =>
          handleCloseSession(reg.id, reg.lastClosingBalance || 200000)
        }
      />
    )
  }

  return (
    <div className="w-full space-y-5">
      {/* POS Navigation Tabs (Responsive: Dropdown di Mobile, Clean Underline di Desktop) */}
      <ResponsiveTabs
        tabs={[
          { id: "dashboard", label: "Dashboard" },
          { id: "orders", label: "Order" },
          { id: "sessions", label: "Sesi" },
          { id: "payments", label: "Pembayaran" },
        ]}
        activeTab={backendTab}
        onTabChange={(tab) => handleTabChange(tab as PosBackendTab)}
      />

      {/* Konten Berdasarkan Tab Aktif */}
      <div key={backendTab} className="animate-in fade-in-0 duration-200">
        {backendTab === "dashboard" && (
          <PosDashboard
            registers={registers}
            onAddRegister={handleAddRegister}
            onOpenSession={handleOpenSession}
            onContinueSelling={handleContinueSelling}
            onCloseSession={handleCloseSession}
            onDeleteRegister={handleDeleteRegister}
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

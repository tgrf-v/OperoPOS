import * as React from "react"
import { PosDashboard } from "./PosDashboard"
import { PosTerminal } from "./PosTerminal"
import type { PosRegister } from "./types"
import { posService } from "@/services/posService"

export function PosModule() {
  const [activeView, setActiveView] = React.useState<"dashboard" | "terminal">("dashboard")
  const [registers, setRegisters] = React.useState<PosRegister[]>([])
  const [activeRegisterId, setActiveRegisterId] = React.useState<string>("")

  // Muat data register riil dari Supabase (dengan in-memory caching)
  React.useEffect(() => {
    async function fetchRegisters() {
      try {
        const data = await posService.getRegisters()
        if (data && data.length > 0) {
          setRegisters(data.map((d) => ({
            ...d,
            todaySales: d.todaySales || 0,
            todayOrdersCount: d.todayOrdersCount || 0,
            salesHistory: d.salesHistory || [],
          })))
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

  // Close session
  const handleCloseSession = (registerId: string, closingBalance: number) => {
    const today = new Date()
    const dateFormatted = `${String(today.getDate()).padStart(2, "0")}/${String(
      today.getMonth() + 1
    ).padStart(2, "0")}/${today.getFullYear()}`

    // Sinkronkan ke Supabase
    posService.closeSession(registerId, closingBalance).catch((e) => {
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
    setActiveView("dashboard")
  }

  return (
    <div className="w-full">
      {activeView === "dashboard" ? (
        <PosDashboard
          registers={registers}
          onAddRegister={handleAddRegister}
          onOpenSession={handleOpenSession}
          onContinueSelling={handleContinueSelling}
          onCloseSession={handleCloseSession}
        />
      ) : (
        <PosTerminal
          register={activeRegister}
          onBackToDashboard={() => setActiveView("dashboard")}
          onCloseSession={(reg) => handleCloseSession(reg.id, reg.lastClosingBalance || 200000)}
        />
      )}
    </div>
  )
}
export default PosModule

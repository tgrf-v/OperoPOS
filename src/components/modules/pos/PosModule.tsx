import * as React from "react"
import { PosDashboard } from "./PosDashboard"
import { PosTerminal } from "./PosTerminal"
import type { PosRegister } from "./types"
import { posService } from "@/services/posService"

const initialRegisters: PosRegister[] = [
  {
    id: "pos-shop-main",
    name: "Shop (Kasir Utama)",
    status: "opened",
    responsibleId: "emp-3",
    responsibleName: "Dewi Lestari, A.Md.Farm",
    lastClosingDate: "02/10/2026",
    lastClosingBalance: 298000,
    currentSessionId: "pos-sess-001",
    currentOpeningBalance: 298000,
    currentSessionStartedAt: "Hari Ini, 08:00 WIB",
    todaySales: 1845000,
    todayOrdersCount: 14,
    salesHistory: [
      { date: "27 Sep", amount: 980000 },
      { date: "28 Sep", amount: 1150000 },
      { date: "29 Sep", amount: 890000 },
      { date: "30 Sep", amount: 1420000 },
      { date: "01 Okt", amount: 1250000 },
      { date: "02 Okt", amount: 1560000 },
      { date: "03 Okt", amount: 1845000 },
    ],
  },
  {
    id: "pos-shop-resep",
    name: "Kasir Resep & Racikan",
    status: "closed",
    responsibleId: "emp-2",
    responsibleName: "apt. Budi Santoso, S.Farm",
    lastClosingDate: "01/10/2026",
    lastClosingBalance: 250000,
    todaySales: 0,
    todayOrdersCount: 0,
    salesHistory: [
      { date: "27 Sep", amount: 620000 },
      { date: "28 Sep", amount: 850000 },
      { date: "29 Sep", amount: 940000 },
      { date: "30 Sep", amount: 780000 },
      { date: "01 Okt", amount: 1050000 },
      { date: "02 Okt", amount: 0 },
      { date: "03 Okt", amount: 0 },
    ],
  },
]

export function PosModule() {
  const [activeView, setActiveView] = React.useState<"dashboard" | "terminal">("dashboard")
  const [registers, setRegisters] = React.useState<PosRegister[]>(initialRegisters)
  const [activeRegisterId, setActiveRegisterId] = React.useState<string>("pos-shop-main")

  // Muat data register riil dari Supabase
  React.useEffect(() => {
    async function fetchRegisters() {
      try {
        const data = await posService.getRegisters()
        if (data && data.length > 0) {
          setRegisters((prev) => {
            // Gabungkan data dari Supabase dengan riwayat grafik default jika belum ada
            return data.map((d, idx) => ({
              ...d,
              todaySales: prev[idx]?.todaySales || 0,
              todayOrdersCount: prev[idx]?.todayOrdersCount || 0,
              salesHistory: prev[idx]?.salesHistory || [],
            }))
          })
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

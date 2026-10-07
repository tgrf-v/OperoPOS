import * as React from "react"
import type { PageId } from "@/components/layout/AppSidebar"
import { DashboardPosReport } from "./DashboardPosReport"
import { DashboardFinanceReport } from "./DashboardFinanceReport"
import { DashboardPurchaseReport } from "./DashboardPurchaseReport"
import { DashboardVendorsReport } from "./DashboardVendorsReport"
import { DashboardInventoryReport } from "./DashboardInventoryReport"
import { DashboardPosFilterBar } from "./DashboardPosFilterBar"

interface DashboardModuleProps {
  onNavigate: (page: PageId) => void
}

type DashboardTab = "pos" | "invoicing" | "purchase" | "vendors" | "inventory"

export function DashboardModule({ onNavigate }: DashboardModuleProps) {
  const [activeTab, setActiveTab] = React.useState<DashboardTab>("pos")
  const [timeRange] = React.useState<"today" | "week" | "month">("today")

  // POS Filter States
  const [periodFilter, setPeriodFilter] = React.useState<string>("90d")
  const [sessionFilter, setSessionFilter] = React.useState<string>("all")
  const [posTerminalFilter, setPosTerminalFilter] = React.useState<string>("all")
  const [responsibleFilter, setResponsibleFilter] = React.useState<string>("all")
  const [productFilter, setProductFilter] = React.useState<string>("all")

  const handleResetFilters = () => {
    setPeriodFilter("90d")
    setSessionFilter("all")
    setPosTerminalFilter("all")
    setResponsibleFilter("all")
    setProductFilter("all")
  }

  const tabs: { id: DashboardTab; label: string }[] = [
    {
      id: "pos",
      label: "Point of Sale",
    },
    {
      id: "invoicing",
      label: "Penagihan",
    },
    {
      id: "purchase",
      label: "Pembelian",
    },
    {
      id: "vendors",
      label: "Pemasok",
    },
    {
      id: "inventory",
      label: "Persediaan di Tangan",
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Dashboard Navigation Tabs Bar with Integrated Filter Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Navigation Tabs (Underline Style Tanpa Pembatas Tebal) */}
        <div className="flex items-center gap-5 shrink-0 overflow-x-auto no-scrollbar pt-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-1.5 text-xs font-medium transition-colors shrink-0 select-none cursor-pointer border-b-2 ${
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

        {/* Right Section: Filter Controls when POS tab is active */}
        {activeTab === "pos" && (
          <DashboardPosFilterBar
            periodFilter={periodFilter}
            setPeriodFilter={setPeriodFilter}
            sessionFilter={sessionFilter}
            setSessionFilter={setSessionFilter}
            posTerminalFilter={posTerminalFilter}
            setPosTerminalFilter={setPosTerminalFilter}
            responsibleFilter={responsibleFilter}
            setResponsibleFilter={setResponsibleFilter}
            productFilter={productFilter}
            setProductFilter={setProductFilter}
            onResetFilters={handleResetFilters}
          />
        )}
      </div>

      {/* Render Active Dashboard Sub-View */}
      <div key={activeTab} className="animate-in fade-in-0 duration-200 ease-out">
        {activeTab === "pos" && (
          <DashboardPosReport
            periodFilter={periodFilter}
            sessionFilter={sessionFilter}
            posTerminalFilter={posTerminalFilter}
            responsibleFilter={responsibleFilter}
            productFilter={productFilter}
            onNavigate={onNavigate}
          />
        )}

        {activeTab === "invoicing" && (
          <DashboardFinanceReport timeRange={timeRange} onNavigate={onNavigate} />
        )}

        {activeTab === "purchase" && (
          <DashboardPurchaseReport timeRange={timeRange} onNavigate={onNavigate} />
        )}

        {activeTab === "vendors" && (
          <DashboardVendorsReport timeRange={timeRange} onNavigate={onNavigate} />
        )}

        {activeTab === "inventory" && (
          <DashboardInventoryReport timeRange={timeRange} onNavigate={onNavigate} />
        )}
      </div>
    </div>
  )
}

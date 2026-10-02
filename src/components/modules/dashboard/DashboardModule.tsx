import * as React from "react"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PageId } from "@/components/layout/AppSidebar"
import { DashboardPosReport } from "./DashboardPosReport"
import { DashboardFinanceReport } from "./DashboardFinanceReport"
import { DashboardPurchaseReport } from "./DashboardPurchaseReport"
import { DashboardVendorsReport } from "./DashboardVendorsReport"
import { DashboardInventoryReport } from "./DashboardInventoryReport"

interface DashboardModuleProps {
  onNavigate: (page: PageId) => void
}

type DashboardTab = "pos" | "invoicing" | "purchase" | "vendors" | "inventory"

export function DashboardModule({ onNavigate }: DashboardModuleProps) {
  const [activeTab, setActiveTab] = React.useState<DashboardTab>("pos")
  const [timeRange, setTimeRange] = React.useState<"today" | "week" | "month">("today")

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
      {/* Top Banner & Global Time Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Papan Dashboard & Analitik Terpadu
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Monitoring menyeluruh operasional kasir, penagihan, pengadaan pembelian, mitra pemasok, dan persediaan stok.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Period Filter Buttons */}
          <div className="flex items-center rounded-lg border border-border p-1 bg-muted/30">
            <button
              onClick={() => setTimeRange("today")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                timeRange === "today"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Hari Ini
            </button>
            <button
              onClick={() => setTimeRange("week")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                timeRange === "week"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              7 Hari
            </button>
            <button
              onClick={() => setTimeRange("month")}
              className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                timeRange === "month"
                  ? "bg-foreground text-background shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Bulan Ini
            </button>
          </div>

          <Button
            size="sm"
            onClick={() => onNavigate("pos")}
            className="h-8 text-xs bg-emerald-600 text-white font-medium hover:bg-emerald-700 shadow-xs"
          >
            <ShoppingCart className="size-3.5 mr-1.5" />
            Buka Kasir
          </Button>
        </div>
      </div>

      {/* Internal Dashboard Navigation Tabs Bar (Clean text buttons without icons) */}
      <div className="flex items-center gap-1.5 border-b border-border pb-2 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs rounded-md font-medium transition-colors shrink-0 select-none ${
                isActive
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Render Active Dashboard Sub-View */}
      {activeTab === "pos" && (
        <DashboardPosReport timeRange={timeRange} onNavigate={onNavigate} />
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
  )
}

import * as React from "react"
import {
  LayoutDashboard,
  ShoppingCart,
  TrendingUp,
  PackageCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PageId } from "@/components/layout/AppSidebar"
import { DashboardOverview } from "./DashboardOverview"
import { DashboardPosReport } from "./DashboardPosReport"
import { DashboardFinanceReport } from "./DashboardFinanceReport"
import { DashboardInventoryReport } from "./DashboardInventoryReport"

interface DashboardModuleProps {
  onNavigate: (page: PageId) => void
}

type DashboardTab = "overview" | "pos" | "finance" | "inventory"

export function DashboardModule({ onNavigate }: DashboardModuleProps) {
  const [activeTab, setActiveTab] = React.useState<DashboardTab>("overview")
  const [timeRange, setTimeRange] = React.useState<"today" | "week" | "month">("today")

  const tabs = [
    {
      id: "overview" as DashboardTab,
      label: "Ringkasan Utama",
      icon: LayoutDashboard,
    },
    {
      id: "pos" as DashboardTab,
      label: "Laporan POS",
      icon: ShoppingCart,
    },
    {
      id: "finance" as DashboardTab,
      label: "Analitik Penjualan & Tagihan",
      icon: TrendingUp,
    },
    {
      id: "inventory" as DashboardTab,
      label: "Analisis Pengadaan & Stok",
      icon: PackageCheck,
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
            Monitoring menyeluruh transaksi kasir, kinerja omzet, tagihan rekanan, dan perputaran stok apotek.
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

      {/* Internal Dashboard Navigation Tabs Bar */}
      <div className="flex items-center gap-1.5 border-b border-border pb-2 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs rounded-md font-medium transition-colors flex items-center gap-2 shrink-0 select-none ${
                isActive
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <Icon className="size-3.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Render Active Dashboard Sub-View */}
      {activeTab === "overview" && (
        <DashboardOverview timeRange={timeRange} onNavigate={onNavigate} />
      )}

      {activeTab === "pos" && (
        <DashboardPosReport timeRange={timeRange} onNavigate={onNavigate} />
      )}

      {activeTab === "finance" && (
        <DashboardFinanceReport timeRange={timeRange} onNavigate={onNavigate} />
      )}

      {activeTab === "inventory" && (
        <DashboardInventoryReport timeRange={timeRange} onNavigate={onNavigate} />
      )}
    </div>
  )
}

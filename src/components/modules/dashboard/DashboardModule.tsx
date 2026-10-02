import * as React from "react"
import {
  LayoutDashboard,
  Store,
  TrendingUp,
  PackageCheck,
} from "lucide-react"
import { DashboardOverview } from "./DashboardOverview"
import { DashboardPosReport } from "./DashboardPosReport"
import { DashboardFinanceReport } from "./DashboardFinanceReport"
import { DashboardInventoryReport } from "./DashboardInventoryReport"
import type { PageId } from "@/components/layout/AppSidebar"

interface DashboardModuleProps {
  activePage?: PageId
  onNavigate: (page: PageId) => void
}

export function DashboardModule({ activePage = "dashboard-overview", onNavigate }: DashboardModuleProps) {
  const currentView = React.useMemo(() => {
    if (activePage === "dashboard-pos") return "dashboard-pos"
    if (activePage === "dashboard-finance") return "dashboard-finance"
    if (activePage === "dashboard-inventory") return "dashboard-inventory"
    return "dashboard-overview"
  }, [activePage])

  const subNavItems = [
    {
      id: "dashboard-overview" as PageId,
      title: "Ringkasan Utama",
      icon: LayoutDashboard,
    },
    {
      id: "dashboard-pos" as PageId,
      title: "Laporan POS",
      icon: Store,
    },
    {
      id: "dashboard-finance" as PageId,
      title: "Analitik Penjualan & Tagihan",
      icon: TrendingUp,
    },
    {
      id: "dashboard-inventory" as PageId,
      title: "Analisis Pengadaan & Stok",
      icon: PackageCheck,
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Sub-Dashboard Horizontal Tab Bar */}
      <div className="flex items-center gap-1.5 border-b border-border pb-2 overflow-x-auto no-scrollbar">
        {subNavItems.map((item) => {
          const Icon = item.icon
          const isActive = currentView === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                isActive
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className={`size-3.5 ${isActive ? "text-emerald-400" : "text-muted-foreground"}`} />
              <span>{item.title}</span>
            </button>
          )
        })}
      </div>

      {/* Sub-Dashboard Content View */}
      {currentView === "dashboard-overview" && (
        <DashboardOverview onNavigate={onNavigate} />
      )}
      {currentView === "dashboard-pos" && (
        <DashboardPosReport onNavigate={onNavigate} />
      )}
      {currentView === "dashboard-finance" && (
        <DashboardFinanceReport onNavigate={onNavigate} />
      )}
      {currentView === "dashboard-inventory" && (
        <DashboardInventoryReport onNavigate={onNavigate} />
      )}
    </div>
  )
}

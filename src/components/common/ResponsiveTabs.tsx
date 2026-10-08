import * as React from "react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface TabItem<T extends string = string> {
  id: T
  label: string
  icon?: React.ComponentType<{ className?: string }>
}

export interface ResponsiveTabsProps<T extends string = string> {
  tabs: TabItem<T>[]
  activeTab: T
  onTabChange: (id: T) => void
  variant?: "underline" | "pill"
  className?: string
}

/**
 * Komponen Navigasi Tab Responsif (Responsive Tab-to-Select Pattern).
 * - Di Desktop (>= sm): Tab horizontal bersih bergaris bawah emerald solid.
 * - Di Mobile (< sm): Otomatis berupa Select Dropdown kompak yang hemat ruang dan ramah jempol.
 */
export function ResponsiveTabs<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  variant = "underline",
  className,
}: ResponsiveTabsProps<T>) {
  const currentTab = tabs.find((t) => t.id === activeTab)

  return (
    <div className={cn("w-full", className)}>
      {/* Mobile View (< sm): Compact Select Dropdown */}
      <div className="sm:hidden w-full">
        <Select
          value={activeTab}
          onValueChange={(val) => {
            if (val) onTabChange(val as T)
          }}
        >
          <SelectTrigger className="w-full h-9 bg-card border-border text-xs font-medium justify-between shadow-2xs">
            <div className="flex items-center gap-2 truncate">
              {currentTab?.icon && (
                <currentTab.icon className="size-3.5 text-emerald-600 shrink-0" />
              )}
              <span className="truncate">{currentTab?.label || "Pilih Tampilan..."}</span>
            </div>
          </SelectTrigger>
          <SelectContent className="max-h-60">
            <SelectGroup>
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <SelectItem key={tab.id} value={tab.id} className="text-xs">
                    <div className="flex items-center gap-2">
                      {Icon && (
                        <Icon
                          className={cn(
                            "size-3.5 shrink-0",
                            activeTab === tab.id
                              ? "text-emerald-600"
                              : "text-muted-foreground"
                          )}
                        />
                      )}
                      <span>{tab.label}</span>
                    </div>
                  </SelectItem>
                )
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {/* Desktop View (>= sm): Horizontal Clean Tabs */}
      <div
        className={cn(
          "hidden sm:flex items-center gap-6 shrink-0 overflow-x-auto no-scrollbar",
          variant === "underline" && "border-b border-border"
        )}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex items-center gap-2 text-xs transition-colors shrink-0 select-none cursor-pointer",
                variant === "underline"
                  ? [
                      "pb-2.5 border-b-2",
                      isActive
                        ? "border-emerald-600 text-foreground font-semibold"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    ]
                  : [
                      "px-3 py-1.5 rounded-md",
                      isActive
                        ? "bg-foreground text-background font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                    ]
              )}
            >
              {Icon && (
                <Icon
                  className={cn(
                    "size-3.5",
                    isActive ? "text-emerald-600" : "text-muted-foreground"
                  )}
                />
              )}
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

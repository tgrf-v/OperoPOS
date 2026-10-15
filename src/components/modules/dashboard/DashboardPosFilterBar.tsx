import * as React from "react"
import { RotateCcw, CalendarDays, SlidersHorizontal, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export interface DashboardPosFilterBarProps {
  periodFilter: string
  setPeriodFilter: (val: string) => void
  sessionFilter: string
  setSessionFilter: (val: string) => void
  posTerminalFilter: string
  setPosTerminalFilter: (val: string) => void
  responsibleFilter: string
  setResponsibleFilter: (val: string) => void
  productFilter: string
  setProductFilter: (val: string) => void
  onResetFilters: () => void
  showSecondaryFilters?: boolean
}

const periodLabelMap: Record<string, string> = {
  today: "Hari Ini",
  "7d": "7 Hari",
  "14d": "14 Hari",
  "30d": "30 Hari",
  "90d": "90 Hari",
  "180d": "6 Bulan",
  year: "Tahun Ini",
}

const posLabelMap: Record<string, string> = {
  all: "Semua POS",
  shop_main: "Shop Utama",
  shop_resep: "Shop Resep",
}

const responsibleLabelMap: Record<string, string> = {
  all: "Semua Kasir",
  admin: "Administrator",
}

const productLabelMap: Record<string, string> = {
  all: "Semua Produk",
  paracetamol: "Paracetamol",
  amoxicillin: "Amoxicillin",
  antasida: "Antasida",
  cetirizine: "Cetirizine",
}

export function DashboardPosFilterBar({
  periodFilter,
  setPeriodFilter,
  sessionFilter,
  setSessionFilter,
  posTerminalFilter,
  setPosTerminalFilter,
  responsibleFilter,
  setResponsibleFilter,
  productFilter,
  setProductFilter,
  onResetFilters,
  showSecondaryFilters = true,
}: DashboardPosFilterBarProps) {
  const [isPopoverOpen, setIsPopoverOpen] = React.useState(false)

  // Hitung jumlah filter sekunder yang sedang aktif (bukan "all")
  const activeFilters = React.useMemo(() => {
    const list: { key: string; label: string; valueLabel: string; onClear: () => void }[] = []
    if (sessionFilter !== "all") {
      list.push({
        key: "session",
        label: "Sesi",
        valueLabel: sessionFilter,
        onClear: () => setSessionFilter("all"),
      })
    }
    if (posTerminalFilter !== "all") {
      list.push({
        key: "pos",
        label: "POS",
        valueLabel: posLabelMap[posTerminalFilter] || posTerminalFilter,
        onClear: () => setPosTerminalFilter("all"),
      })
    }
    if (responsibleFilter !== "all") {
      list.push({
        key: "responsible",
        label: "Kasir",
        valueLabel: responsibleLabelMap[responsibleFilter] || responsibleFilter,
        onClear: () => setResponsibleFilter("all"),
      })
    }
    if (productFilter !== "all") {
      list.push({
        key: "product",
        label: "Produk",
        valueLabel: productLabelMap[productFilter] || productFilter,
        onClear: () => setProductFilter("all"),
      })
    }
    return list
  }, [sessionFilter, posTerminalFilter, responsibleFilter, productFilter, setSessionFilter, setPosTerminalFilter, setResponsibleFilter, setProductFilter])

  const activeCount = activeFilters.length
  const hasAnyFilterActive =
    (showSecondaryFilters && activeCount > 0) || periodFilter !== "90d"

  const handleClearSecondaryFilters = () => {
    setSessionFilter("all")
    setPosTerminalFilter("all")
    setResponsibleFilter("all")
    setProductFilter("all")
  }

  return (
    <div className="flex flex-col items-start sm:items-end gap-2">
      {/* Baris Filter Utama: Periode + Tombol Filter Ringkas */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Dropdown Periode Waktu */}
        <Select value={periodFilter} onValueChange={(val) => setPeriodFilter(val ?? "90d")}>
          <SelectTrigger className="h-8 text-xs bg-white dark:bg-card w-auto min-w-[125px]">
            <CalendarDays className="size-3.5 text-muted-foreground mr-1" />
            <span className="text-muted-foreground mr-1">Periode:</span>
            <span className="font-medium text-foreground">
              {periodLabelMap[periodFilter] || "90 Hari"}
            </span>
          </SelectTrigger>
          <SelectContent className="z-[70]">
            <SelectItem value="today" className="text-xs">Hari Ini</SelectItem>
            <SelectItem value="7d" className="text-xs">7 Hari (1 Minggu)</SelectItem>
            <SelectItem value="14d" className="text-xs">14 Hari (2 Minggu)</SelectItem>
            <SelectItem value="30d" className="text-xs">30 Hari (1 Bulan)</SelectItem>
            <SelectItem value="90d" className="text-xs">90 Hari (3 Bulan)</SelectItem>
            <SelectItem value="180d" className="text-xs">6 Bulan Terakhir</SelectItem>
            <SelectItem value="year" className="text-xs">Tahun Ini (2026)</SelectItem>
          </SelectContent>
        </Select>

        {/* Tombol Popover Filter Terpadu (Hanya untuk POS) */}
        {showSecondaryFilters && (
          <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger
              render={(props) => (
                <Button
                  {...props}
                  variant="outline"
                  size="sm"
                  className={`h-8 text-xs font-medium bg-white dark:bg-card border-border hover:bg-muted/40 gap-1.5 px-3 transition-colors ${
                    activeCount > 0
                      ? "border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/20 font-semibold"
                      : "text-foreground"
                  }`}
                >
                  <SlidersHorizontal
                    className={`size-3.5 ${
                      activeCount > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                    }`}
                  />
                  <span>{activeCount > 0 ? `Filter (${activeCount})` : "Filter"}</span>
                </Button>
              )}
            />

            <PopoverContent
              align="end"
              sideOffset={6}
              className="w-80 p-4 bg-white dark:bg-card border border-border shadow-xl rounded-xl space-y-3.5 z-60"
            >
              <div className="flex items-center justify-between pb-2 border-b border-border/70">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <SlidersHorizontal className="size-3.5 text-emerald-600" />
                  Filter Laporan POS
                </span>
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearSecondaryFilters}
                    className="text-[11px] text-muted-foreground hover:text-destructive font-medium cursor-pointer transition-colors"
                  >
                    Reset Filter
                  </button>
                )}
              </div>

              {/* Filter Sesi Kasir */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">Sesi Kasir</label>
                <Select value={sessionFilter} onValueChange={(val) => setSessionFilter(val ?? "all")}>
                  <SelectTrigger className="w-full h-8 text-xs bg-white dark:bg-card">
                    <span className="font-medium text-foreground">
                      {sessionFilter === "all" ? "Semua Sesi" : sessionFilter}
                    </span>
                  </SelectTrigger>
                  <SelectContent className="z-[80]">
                    <SelectItem value="all" className="text-xs">Semua Sesi</SelectItem>
                    <SelectItem value="POS/00375" className="text-xs">POS/00375</SelectItem>
                    <SelectItem value="POS/00341" className="text-xs">POS/00341</SelectItem>
                    <SelectItem value="POS/00444" className="text-xs">POS/00444</SelectItem>
                    <SelectItem value="POS/00474" className="text-xs">POS/00474</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Terminal POS */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">Terminal POS</label>
                <Select value={posTerminalFilter} onValueChange={(val) => setPosTerminalFilter(val ?? "all")}>
                  <SelectTrigger className="w-full h-8 text-xs bg-white dark:bg-card">
                    <span className="font-medium text-foreground">
                      {posLabelMap[posTerminalFilter] || "Semua POS"}
                    </span>
                  </SelectTrigger>
                  <SelectContent className="z-[80]">
                    <SelectItem value="all" className="text-xs">Semua POS</SelectItem>
                    <SelectItem value="shop_main" className="text-xs">Shop (Kasir Utama)</SelectItem>
                    <SelectItem value="shop_resep" className="text-xs">Shop (Kasir Resep)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Kasir / Penanggung Jawab */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">Penanggung Jawab / Kasir</label>
                <Select value={responsibleFilter} onValueChange={(val) => setResponsibleFilter(val ?? "all")}>
                  <SelectTrigger className="w-full h-8 text-xs bg-white dark:bg-card">
                    <span className="font-medium text-foreground">
                      {responsibleLabelMap[responsibleFilter] || "Semua Kasir"}
                    </span>
                  </SelectTrigger>
                  <SelectContent className="z-[80]">
                    <SelectItem value="all" className="text-xs">Semua Kasir</SelectItem>
                    <SelectItem value="admin" className="text-xs">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Produk */}
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">Produk Obat</label>
                <Select value={productFilter} onValueChange={(val) => setProductFilter(val ?? "all")}>
                  <SelectTrigger className="w-full h-8 text-xs bg-white dark:bg-card">
                    <span className="font-medium text-foreground">
                      {productLabelMap[productFilter] || "Semua Produk"}
                    </span>
                  </SelectTrigger>
                  <SelectContent className="z-[80]">
                    <SelectItem value="all" className="text-xs">Semua Produk</SelectItem>
                    <SelectItem value="paracetamol" className="text-xs">Paracetamol 500mg</SelectItem>
                    <SelectItem value="amoxicillin" className="text-xs">Amoxicillin 500mg</SelectItem>
                    <SelectItem value="antasida" className="text-xs">Antasida Doen</SelectItem>
                    <SelectItem value="cetirizine" className="text-xs">Cetirizine 10mg</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-1">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setIsPopoverOpen(false)}
                  className="w-full h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                >
                  Terapkan Filter
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        )}

        {/* Tombol Reset Global */}
        {hasAnyFilterActive && (
          <Button
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground shrink-0 bg-white dark:bg-card"
            title="Reset Seluruh Filter"
            aria-label="Reset filter"
          >
            <RotateCcw className="size-3.5" />
          </Button>
        )}
      </div>

      {/* Baris Chip Filter Aktif (Hanya muncul jika ada filter yang sedang dipakai dan showSecondaryFilters aktif) */}
      {showSecondaryFilters && activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 justify-start sm:justify-end pt-0.5">
          {activeFilters.map((f) => (
            <span
              key={f.key}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-card border border-border text-foreground shadow-2xs select-none"
            >
              <span className="text-muted-foreground">{f.label}:</span>
              <span className="font-semibold text-foreground">{f.valueLabel}</span>
              <button
                type="button"
                onClick={f.onClear}
                className="hover:text-destructive hover:bg-destructive/10 p-0.5 rounded transition-colors ml-0.5 cursor-pointer text-muted-foreground"
                title={`Hapus filter ${f.label}`}
                aria-label={`Hapus filter ${f.label}`}
              >
                <X className="size-3" />
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={handleClearSecondaryFilters}
            className="text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-2 ml-1 cursor-pointer transition-colors"
          >
            Hapus Semua
          </button>
        </div>
      )}
    </div>
  )
}

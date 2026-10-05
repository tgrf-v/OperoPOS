import { RotateCcw, CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"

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
  all: "Semua",
  shop_main: "Shop Utama",
  shop_resep: "Shop Resep",
}

const responsibleLabelMap: Record<string, string> = {
  all: "Semua",
  budi: "Budi S.",
  siti: "Siti R.",
  ahmad: "Ahmad F.",
}

const productLabelMap: Record<string, string> = {
  all: "Semua",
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
}: DashboardPosFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 justify-end">
      {/* Interactive Time Period Filter Dropdown */}
      <Select value={periodFilter} onValueChange={(val) => setPeriodFilter(val ?? "90d")}>
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[115px]">
          <CalendarDays className="size-3.5 text-muted-foreground mr-1" />
          <span className="text-muted-foreground mr-1">Periode:</span>
          <span className="font-medium text-foreground">
            {periodLabelMap[periodFilter] || "90 Hari"}
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="today" className="text-xs">Hari Ini</SelectItem>
          <SelectItem value="7d" className="text-xs">7 Hari (1 Minggu)</SelectItem>
          <SelectItem value="14d" className="text-xs">14 Hari (2 Minggu)</SelectItem>
          <SelectItem value="30d" className="text-xs">30 Hari (1 Bulan)</SelectItem>
          <SelectItem value="90d" className="text-xs">90 Hari (3 Bulan)</SelectItem>
          <SelectItem value="180d" className="text-xs">6 Bulan Terakhir</SelectItem>
          <SelectItem value="year" className="text-xs">Tahun Ini (2026)</SelectItem>
        </SelectContent>
      </Select>

      {/* Reset Filter Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={onResetFilters}
        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground shrink-0 bg-background"
        title="Reset Semua Filter"
      >
        <RotateCcw className="size-3.5" />
      </Button>

      {/* Filter Sesi */}
      <Select value={sessionFilter} onValueChange={(val) => setSessionFilter(val ?? "all")}>
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[85px]">
          <span className="text-muted-foreground mr-1">Sesi:</span>
          <span className="font-medium text-foreground">
            {sessionFilter === "all" ? "Semua" : sessionFilter}
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all" className="text-xs">Semua Sesi</SelectItem>
          <SelectItem value="POS/00375" className="text-xs">POS/00375</SelectItem>
          <SelectItem value="POS/00341" className="text-xs">POS/00341</SelectItem>
          <SelectItem value="POS/00444" className="text-xs">POS/00444</SelectItem>
          <SelectItem value="POS/00474" className="text-xs">POS/00474</SelectItem>
        </SelectContent>
      </Select>

      {/* Filter POS */}
      <Select value={posTerminalFilter} onValueChange={(val) => setPosTerminalFilter(val ?? "all")}>
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[80px]">
          <span className="text-muted-foreground mr-1">POS:</span>
          <span className="font-medium text-foreground">
            {posLabelMap[posTerminalFilter] || "Semua"}
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all" className="text-xs">Semua POS</SelectItem>
          <SelectItem value="shop_main" className="text-xs">Shop (Kasir Utama)</SelectItem>
          <SelectItem value="shop_resep" className="text-xs">Shop (Kasir Resep)</SelectItem>
        </SelectContent>
      </Select>

      {/* Filter Penanggung Jawab */}
      <Select value={responsibleFilter} onValueChange={(val) => setResponsibleFilter(val ?? "all")}>
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[85px]">
          <span className="text-muted-foreground mr-1">Kasir:</span>
          <span className="font-medium text-foreground">
            {responsibleLabelMap[responsibleFilter] || "Semua"}
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all" className="text-xs">Semua Penanggung Jawab</SelectItem>
          <SelectItem value="budi" className="text-xs">Budi Santoso</SelectItem>
          <SelectItem value="siti" className="text-xs">Siti Rahayu</SelectItem>
          <SelectItem value="ahmad" className="text-xs">Ahmad Fauzi</SelectItem>
        </SelectContent>
      </Select>

      {/* Filter Produk */}
      <Select value={productFilter} onValueChange={(val) => setProductFilter(val ?? "all")}>
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[90px]">
          <span className="text-muted-foreground mr-1">Produk:</span>
          <span className="font-medium text-foreground">
            {productLabelMap[productFilter] || "Semua"}
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all" className="text-xs">Semua Produk</SelectItem>
          <SelectItem value="paracetamol" className="text-xs">Paracetamol 500mg</SelectItem>
          <SelectItem value="amoxicillin" className="text-xs">Amoxicillin 500mg</SelectItem>
          <SelectItem value="antasida" className="text-xs">Antasida Doen</SelectItem>
          <SelectItem value="cetirizine" className="text-xs">Cetirizine 10mg</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

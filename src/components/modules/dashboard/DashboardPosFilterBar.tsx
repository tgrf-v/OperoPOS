import { RotateCcw } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"

export interface DashboardPosFilterBarProps {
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
    <div className="flex flex-wrap items-center gap-2">
      {/* Date Filter Indicator with Reset Button */}
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-muted/30 text-xs font-medium text-foreground shrink-0 h-8">
        <span>90 Hari Terakhir</span>
        <button
          onClick={onResetFilters}
          className="text-muted-foreground hover:text-foreground ml-1 p-0.5 hover:bg-muted/60 rounded transition-colors"
          title="Reset Semua Filter"
        >
          <RotateCcw className="size-3" />
        </button>
      </div>

      {/* Filter Sesi */}
      <Select value={sessionFilter} onValueChange={(val) => setSessionFilter(val ?? "all")}>
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[105px]">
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
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[105px]">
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
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[115px]">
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
        <SelectTrigger className="h-8 text-xs bg-background w-auto min-w-[120px]">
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

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, Download, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, StatusBadge, ImportModal } from "@/components/common"
import { posService } from "@/services/posService"
import type { PosSession } from "./types"
import { PosSessionFormView } from "./PosSessionFormView"
import { useSettings } from "@/hooks/useSettings"
import { exportToXlsx, downloadTemplateXlsx, getRowValue } from "@/lib/spreadsheet"

interface PosSessionsListTabProps {
  onContinueSelling?: (registerId: string) => void
  onCloseSession?: (registerId: string) => void
}

export function PosSessionsListTab({
  onContinueSelling,
  onCloseSession,
}: PosSessionsListTabProps = {}) {
  const [sessions, setSessions] = React.useState<PosSession[]>([])
  const [selectedSession, setSelectedSession] = React.useState<PosSession | null>(null)
  const [viewMode, setViewMode] = React.useState<"list" | "form">("list")
  const [isImportOpen, setIsImportOpen] = React.useState(false)

  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true

  React.useEffect(() => {
    async function loadSessions() {
      const data = await posService.getSessions()
      setSessions(data)
    }
    loadSessions()
  }, [])

  const handleOpenDetail = (sess: PosSession) => {
    setSelectedSession(sess)
    setViewMode("form")
  }

  const SESSION_EXPORT_COLUMNS = React.useMemo(
    () => [
      { key: "sessionNumber", label: "Referensi Sesi" },
      { key: "registerName", label: "POS / Register" },
      { key: "responsibleName", label: "Kasir Penanggung Jawab" },
      { key: "openingDate", label: "Waktu Pembukaan" },
      { key: "closingDate", label: "Waktu Penutupan", format: (v: any) => v || "-" },
      {
        key: "openingBalance",
        label: "Saldo Awal (Rp)",
        format: (v: any) => Number(v || 0),
      },
      {
        key: "totalSales",
        label: "Total Penjualan (Rp)",
        format: (v: any) => Number(v || 0),
      },
      {
        key: "cashSales",
        label: "Penjualan Tunai (Rp)",
        format: (v: any) => Number(v || 0),
      },
      {
        key: "nonCashSales",
        label: "Penjualan Non-Tunai (Rp)",
        format: (v: any) => Number(v || 0),
      },
      {
        key: "closingBalance",
        label: "Saldo Akhir (Rp)",
        format: (v: any) => (v !== undefined && v !== null ? Number(v) : "-"),
      },
      {
        key: "difference",
        label: "Selisih Kas (Rp)",
        format: (v: any) => (v !== undefined && v !== null ? Number(v) : "-"),
      },
      {
        key: "ordersCount",
        label: "Jumlah Transaksi",
        format: (v: any) => Number(v || 0),
      },
      {
        key: "status",
        label: "Status",
        format: (v: any) => (v === "opened" ? "Aktif Berjalan" : "Selesai Ditutup"),
      },
    ],
    []
  )

  const handleBulkExport = (selected: PosSession[]) => {
    const today = new Date().toISOString().slice(0, 10)
    exportToXlsx(
      `Rekap_Sesi_POS_Terpilih_${today}.xlsx`,
      SESSION_EXPORT_COLUMNS,
      selected,
      "Sesi Kasir"
    )
  }

  const handleExportAllSessions = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToXlsx(
      `Rekap_Sesi_POS_Semua_${today}.xlsx`,
      SESSION_EXPORT_COLUMNS,
      sessions,
      "Sesi Kasir"
    )
  }

  // Unduh Template Format Excel (.xlsx) untuk Impor Riwayat Sesi Kasir
  const handleDownloadTemplate = () => {
    downloadTemplateXlsx(
      "template_riwayat_sesi_pos.xlsx",
      [
        { key: "sessionNumber", label: "Referensi Sesi", sample: "POS/SESI/001", required: true },
        { key: "registerName", label: "POS / Register", sample: "Shop Utama (Kasir 1)" },
        { key: "responsibleName", label: "Kasir Penanggung Jawab", sample: "Budi Santoso, S.Farm", required: true },
        { key: "openingDate", label: "Waktu Pembukaan", sample: "23/10/2026 08:00", required: true },
        { key: "closingDate", label: "Waktu Penutupan", sample: "23/10/2026 21:00" },
        { key: "openingBalance", label: "Saldo Awal (Rp)", sample: 200000 },
        { key: "totalSales", label: "Total Penjualan (Rp)", sample: 1500000 },
        { key: "closingBalance", label: "Saldo Akhir (Rp)", sample: 1700000 },
        { key: "difference", label: "Selisih Kas (Rp)", sample: 0 },
        { key: "status", label: "Status Sesi", sample: "closed", description: "opened / closed" },
      ],
      "Template Sesi POS"
    )
  }

  // Impor Riwayat Sesi Kasir dari Berkas Excel / CSV / Odoo pos.session
  const handleImportSessions = async (rows: Record<string, string>[]) => {
    const newItems: Array<{
      sessionNumber?: string
      registerName?: string
      responsibleName: string
      openingDate?: string
      closingDate?: string
      openingBalance?: number
      closingBalance?: number
      totalSales?: number
      cashSales?: number
      nonCashSales?: number
      difference?: number
      ordersCount?: number
      status?: "opened" | "closed"
    }> = []

    for (const row of rows) {
      const sessionNumber = (
        getRowValue(row, "Referensi Sesi", "sessionNumber", "name", "Reference", "Session") ||
        `POS/SESI/${String(Date.now()).slice(-5)}`
      ).trim()
      const registerName = (
        getRowValue(row, "POS / Register", "registerName", "config_id", "Register", "POS") ||
        "Shop Utama (Kasir 1)"
      ).trim()
      const responsibleName = (
        getRowValue(row, "Kasir Penanggung Jawab", "Kasir", "responsibleName", "user_id", "Cashier") ||
        "Kasir Apotek"
      ).trim()
      const openingDate = (
        getRowValue(row, "Waktu Pembukaan", "openingDate", "start_at", "Opening Date") ||
        new Date().toLocaleString("id-ID")
      ).trim()
      const closingDate = (
        getRowValue(row, "Waktu Penutupan", "closingDate", "stop_at", "Closing Date") || ""
      ).trim()
      const openingBalance = Number(
        getRowValue(row, "Saldo Awal (Rp)", "openingBalance", "cash_register_balance_start") || 0
      )
      const totalSales = Number(
        getRowValue(row, "Total Penjualan (Rp)", "totalSales", "total_payments_amount") || 0
      )
      const closingBalance = Number(
        getRowValue(row, "Saldo Akhir (Rp)", "closingBalance", "cash_register_balance_end_real") || (openingBalance + totalSales)
      )
      const difference = Number(
        getRowValue(row, "Selisih Kas (Rp)", "difference", "cash_register_difference") || 0
      )
      const rawStatus = (
        getRowValue(row, "Status Sesi", "status", "state") || "closed"
      ).toLowerCase()
      const status: "opened" | "closed" = rawStatus.includes("open") || rawStatus.includes("aktif") ? "opened" : "closed"

      newItems.push({
        sessionNumber,
        registerName,
        responsibleName,
        openingDate,
        closingDate: closingDate || undefined,
        openingBalance,
        closingBalance,
        totalSales,
        cashSales: totalSales,
        nonCashSales: 0,
        difference,
        ordersCount: 0,
        status,
      })
    }

    if (newItems.length > 0) {
      await posService.importSessionsBulk(newItems)
      const data = await posService.getSessions()
      setSessions(data)
    }
  }

  const columns = React.useMemo<ColumnDef<PosSession>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Pilih semua baris"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Pilih baris"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40,
      },
      {
        accessorKey: "sessionNumber",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 text-xs font-semibold text-foreground hover:bg-transparent cursor-pointer"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Referensi Sesi
            <ArrowUpDown className="ml-1.5 size-3 text-muted-foreground" />
          </Button>
        ),
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => handleOpenDetail(row.original)}
            className="font-mono text-xs font-semibold text-foreground hover:text-emerald-600 hover:underline cursor-pointer text-left transition-colors"
            aria-label={`Detail sesi ${row.original.sessionNumber}`}
          >
            {row.original.sessionNumber}
          </button>
        ),
        size: 160,
        minSize: 140,
      },
      {
        accessorKey: "registerName",
        header: "POS / Register",
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground">
            {row.original.registerName}
          </span>
        ),
        size: 180,
        minSize: 150,
      },
      {
        accessorKey: "responsibleName",
        header: "Kasir Penanggung Jawab",
        cell: ({ row }) => (
          <span className="text-xs text-foreground">
            {row.original.responsibleName}
          </span>
        ),
        size: 190,
        minSize: 160,
      },
      {
        accessorKey: "openingDate",
        header: "Waktu Pembukaan",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.openingDate}
          </span>
        ),
        size: 150,
        minSize: 130,
      },
      {
        accessorKey: "closingDate",
        header: "Waktu Penutupan",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.closingDate || "-"}
          </span>
        ),
        size: 150,
        minSize: 130,
      },
      {
        accessorKey: "status",
        header: () => <div className="text-center">Status Sesi</div>,
        cell: ({ row }) => (
          <div className="text-center">
            {row.original.status === "opened" ? (
              <StatusBadge variant="success">Aktif Berjalan</StatusBadge>
            ) : (
              <StatusBadge variant="neutral">Selesai Ditutup</StatusBadge>
            )}
          </div>
        ),
        size: 130,
        minSize: 110,
      },
    ],
    []
  )

  const countOpened = React.useMemo(
    () => sessions.filter((s) => s.status === "opened").length,
    [sessions]
  )

  // Tampilan Form View Odoo saat sesi dipilih
  if (viewMode === "form" && selectedSession) {
    return (
      <PosSessionFormView
        session={selectedSession}
        onBack={() => setViewMode("list")}
        onContinueSelling={onContinueSelling}
        onCloseSession={onCloseSession}
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Sesi
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              Total: <strong className="text-foreground font-semibold">{sessions.length}</strong>
            </span>
            <span>•</span>
            <span>
              Aktif: <strong className="text-foreground font-semibold">{countOpened}</strong>
            </span>
          </div>

          {allowImportExport && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImportOpen(true)}
                className="h-8 w-8 p-0 bg-card text-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer shadow-2xs shrink-0"
                title="Impor"
                aria-label="Impor rekap sesi"
              >
                <Upload className="size-3.5" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportAllSessions}
                className="h-8 w-8 p-0 bg-card text-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer shadow-2xs shrink-0"
                title="Ekspor"
                aria-label="Ekspor rekap sesi"
              >
                <Download className="size-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Reusable DataTable dengan Resizable Column */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={sessions}
          searchKey="sessionNumber"
          searchPlaceholder="Cari nomor sesi, kasir, atau register..."
          defaultPageSize={20}
          renderBulkActions={(selectedRows) =>
            allowImportExport ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkExport(selectedRows)}
                className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
              >
                <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                Ekspor Terpilih
              </Button>
            ) : null
          }
        />
      </div>

      {/* Modal Impor Sesi Kasir */}
      <ImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        title="Impor Sesi"
        description="Unggah berkas Excel (.xlsx) atau CSV (.csv)."
        templateFilename="template_riwayat_sesi_pos.xlsx"
        onDownloadTemplate={handleDownloadTemplate}
        onImportData={handleImportSessions}
        requiredHeaders={["Referensi Sesi"]}
      />
    </div>
  )
}

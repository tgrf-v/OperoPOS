import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { FileText, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, StatusBadge, ActionModal, KeyValueRow } from "@/components/common"
import { posService } from "@/services/posService"
import type { PosSession } from "./types"

export function PosSessionsListTab() {
  const [sessions, setSessions] = React.useState<PosSession[]>([])
  const [selectedSession, setSelectedSession] = React.useState<PosSession | null>(null)
  const [isDetailOpen, setIsDetailOpen] = React.useState(false)

  React.useEffect(() => {
    async function loadSessions() {
      const data = await posService.getSessions()
      setSessions(data)
    }
    loadSessions()
  }, [])

  const handleOpenDetail = (sess: PosSession) => {
    setSelectedSession(sess)
    setIsDetailOpen(true)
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
          >
            {row.original.sessionNumber}
          </button>
        ),
        size: 140,
      },
      {
        accessorKey: "registerName",
        header: "POS / Register",
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground">
            {row.original.registerName}
          </span>
        ),
        size: 160,
      },
      {
        accessorKey: "responsibleName",
        header: "Kasir Penanggung Jawab",
        cell: ({ row }) => (
          <span className="text-xs text-foreground">
            {row.original.responsibleName}
          </span>
        ),
        size: 170,
      },
      {
        accessorKey: "openingDate",
        header: "Waktu Pembukaan",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.openingDate}
          </span>
        ),
        size: 130,
      },
      {
        accessorKey: "closingDate",
        header: "Waktu Penutupan",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.closingDate || "-"}
          </span>
        ),
        size: 130,
      },
      {
        accessorKey: "openingBalance",
        header: () => <div className="text-right">Modal Kas</div>,
        cell: ({ row }) => (
          <div className="text-right font-mono text-muted-foreground text-xs pr-1">
            Rp {row.original.openingBalance.toLocaleString("id-ID")}
          </div>
        ),
        size: 120,
      },
      {
        accessorKey: "totalSales",
        header: ({ column }) => (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              className="-mr-3 h-8 text-xs font-semibold text-foreground hover:bg-transparent cursor-pointer"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Total Omzet
              <ArrowUpDown className="ml-1.5 size-3 text-muted-foreground" />
            </Button>
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-right font-mono font-semibold text-xs text-foreground pr-1">
            Rp {row.original.totalSales.toLocaleString("id-ID")}
          </div>
        ),
        size: 130,
      },
      {
        accessorKey: "difference",
        header: () => <div className="text-right">Selisih Kas</div>,
        cell: ({ row }) => {
          const diff = row.original.difference
          if (row.original.status === "opened") {
            return <div className="text-right font-mono text-xs text-muted-foreground">-</div>
          }
          if (diff === 0 || diff === undefined) {
            return (
              <div className="text-right font-mono text-xs text-muted-foreground pr-1">
                Pas (Rp 0)
              </div>
            )
          }
          if (diff < 0) {
            return (
              <div className="text-right font-mono text-xs font-medium text-destructive pr-1">
                -Rp {Math.abs(diff).toLocaleString("id-ID")}
              </div>
            )
          }
          return (
            <div className="text-right font-mono text-xs font-medium text-foreground pr-1">
              +Rp {diff.toLocaleString("id-ID")}
            </div>
          )
        },
        size: 120,
      },
      {
        accessorKey: "status",
        header: () => <div className="text-center">Status</div>,
        cell: ({ row }) => (
          <div className="text-center">
            {row.original.status === "opened" ? (
              <StatusBadge variant="success">Aktif Berjalan</StatusBadge>
            ) : (
              <StatusBadge variant="neutral">Selesai Ditutup</StatusBadge>
            )}
          </div>
        ),
        size: 110,
      },
      {
        id: "actions",
        header: () => <div className="text-center">Aksi</div>,
        cell: ({ row }) => (
          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleOpenDetail(row.original)}
              className="h-7 w-7 p-0 cursor-pointer"
              title="Lihat Detail Rekonsiliasi Sesi"
            >
              <FileText className="size-3.5 text-foreground" />
            </Button>
          </div>
        ),
        size: 60,
      },
    ],
    []
  )

  const countOpened = React.useMemo(
    () => sessions.filter((s) => s.status === "opened").length,
    [sessions]
  )

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Riwayat Sesi Kasir & Shift (POS Sessions)
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>
            Total Sesi: <strong className="text-foreground font-semibold">{sessions.length}</strong>
          </span>
          <span>•</span>
          <span>
            Aktif Berjalan: <strong className="text-foreground font-semibold">{countOpened}</strong>
          </span>
        </div>
      </div>

      {/* Main Reusable DataTable dengan Resizable Column */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={sessions}
          searchKey="sessionNumber"
          searchPlaceholder="Cari nomor sesi atau kasir..."
          defaultPageSize={20}
        />
      </div>

      {/* Modal Detail Rekap Sesi / Z-Report */}
      {selectedSession && (
        <ActionModal
          open={isDetailOpen}
          onOpenChange={setIsDetailOpen}
          title={`Detail Sesi: ${selectedSession.sessionNumber}`}
          description={`Kasir: ${selectedSession.responsibleName} • ${selectedSession.registerName}`}
          confirmLabel="Cetak Laporan Sesi (Z-Report)"
          onConfirm={() => window.print()}
        >
          <div className="space-y-4 text-xs font-mono">
            <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-2">
              <KeyValueRow
                label="Status Sesi"
                value={
                  selectedSession.status === "opened"
                    ? "SEDANG BERJALAN"
                    : "DITUTUP & DIBUKUKAN"
                }
              />
              <KeyValueRow label="Waktu Pembukaan" value={selectedSession.openingDate} />
              <KeyValueRow
                label="Waktu Penutupan"
                value={selectedSession.closingDate || "Masih Aktif"}
              />
              <KeyValueRow
                label="Kasir Penanggung Jawab"
                value={selectedSession.responsibleName}
              />
            </div>

            <div className="p-3 rounded-lg border border-border bg-card space-y-2">
              <div className="text-[11px] font-bold text-foreground border-b border-border pb-1">
                Rekapitulasi Penjualan & Kas Shift
              </div>
              <KeyValueRow
                label="Saldo Modal Awal (Cash Float)"
                value={`Rp ${selectedSession.openingBalance.toLocaleString("id-ID")}`}
                isMono
              />
              <KeyValueRow
                label="Total Penjualan Tunai"
                value={`Rp ${selectedSession.cashSales.toLocaleString("id-ID")}`}
                isMono
              />
              <KeyValueRow
                label="Total Penjualan Non-Tunai (QRIS/Transfer/Platform)"
                value={`Rp ${selectedSession.nonCashSales.toLocaleString("id-ID")}`}
                isMono
              />
              <KeyValueRow
                label="TOTAL OMZET SESI"
                value={`Rp ${selectedSession.totalSales.toLocaleString("id-ID")}`}
                isTotal
                isMono
              />
            </div>

            {selectedSession.status === "closed" && (
              <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-2">
                <div className="text-[11px] font-bold text-foreground border-b border-border pb-1">
                  Kontrol Kas Akhir (Cash Difference)
                </div>
                <KeyValueRow
                  label="Kas Teoretis Sistem (Modal + Tunai)"
                  value={`Rp ${(
                    selectedSession.openingBalance + selectedSession.cashSales
                  ).toLocaleString("id-ID")}`}
                  isMono
                />
                <KeyValueRow
                  label="Uang Kas Fisik Penutupan"
                  value={
                    selectedSession.closingBalance !== undefined
                      ? `Rp ${selectedSession.closingBalance.toLocaleString("id-ID")}`
                      : "-"
                  }
                  isMono
                />
                <KeyValueRow
                  label="Selisih Uang Kas"
                  value={
                    selectedSession.difference === 0
                      ? "Pas (Rp 0)"
                      : selectedSession.difference && selectedSession.difference > 0
                      ? `Lebih: +Rp ${selectedSession.difference.toLocaleString("id-ID")}`
                      : `Kurang: -Rp ${Math.abs(
                          selectedSession.difference || 0
                        ).toLocaleString("id-ID")}`
                  }
                  isTotal
                  isMono
                />
              </div>
            )}

            {selectedSession.notes && (
              <div className="p-2.5 rounded-lg border border-border bg-background text-[11px] font-sans text-muted-foreground">
                <strong className="text-foreground block mb-0.5">Catatan Shift:</strong>
                {selectedSession.notes}
              </div>
            )}
          </div>
        </ActionModal>
      )}
    </div>
  )
}

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { FileText, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, StatusBadge } from "@/components/common"
import { posService } from "@/services/posService"
import type { PosSession } from "./types"
import { PosSessionFormView } from "./PosSessionFormView"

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
        minSize: 40,
        maxSize: 40,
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
              title="Buka Lembar Sesi & Rekonsiliasi"
            >
              <FileText className="size-3.5 text-foreground" />
            </Button>
          </div>
        ),
        size: 60,
        minSize: 60,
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
          searchPlaceholder="Cari nomor sesi, kasir, atau register..."
          defaultPageSize={20}
        />
      </div>
    </div>
  )
}

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, StatusBadge, FormSelect } from "@/components/common"
import { posService } from "@/services/posService"
import type { PosPaymentRecord, PaymentMethodType } from "./types"
import { useSettings } from "@/hooks/useSettings"
import { exportToXlsx } from "@/lib/spreadsheet"

export function PosPaymentsListTab() {
  const [payments, setPayments] = React.useState<PosPaymentRecord[]>([])
  const [methodFilter, setMethodFilter] = React.useState<string>("all")

  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true

  React.useEffect(() => {
    async function loadPayments() {
      const data = await posService.getPayments()
      setPayments(data)
    }
    loadPayments()
  }, [])

  const filteredPayments = React.useMemo(() => {
    return payments.filter((pay) => {
      const matchesMethod = methodFilter === "all" || pay.method === methodFilter
      return matchesMethod
    })
  }, [payments, methodFilter])

  const PAYMENT_EXPORT_COLUMNS = React.useMemo(
    () => [
      { key: "paymentDate", label: "Waktu Transaksi" },
      { key: "orderNumber", label: "Nomor Order" },
      { key: "receiptNumber", label: "Nomor Struk" },
      { key: "cashierName", label: "Kasir" },
      { key: "methodLabel", label: "Metode Kasir" },
      {
        key: "amount",
        label: "Jumlah Masuk (Rp)",
        format: (v: any) => Number(v || 0),
      },
      {
        key: "status",
        label: "Status",
        format: (v: any) => (v === "completed" ? "Lunas" : "Dibatalkan"),
      },
    ],
    []
  )

  const handleBulkExport = (selected: PosPaymentRecord[]) => {
    const today = new Date().toISOString().slice(0, 10)
    exportToXlsx(
      `Rekap_Pembayaran_POS_Terpilih_${today}.xlsx`,
      PAYMENT_EXPORT_COLUMNS,
      selected,
      "Pembayaran Kasir"
    )
  }

  const handleExportAllPayments = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToXlsx(
      `Rekap_Pembayaran_POS_Semua_${today}.xlsx`,
      PAYMENT_EXPORT_COLUMNS,
      filteredPayments,
      "Pembayaran Kasir"
    )
  }

  // Hitung total per channel pembayaran
  const getMethodBadge = (_method: PaymentMethodType, label: string) => {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border border-border bg-muted/60 text-foreground">
        {label}
      </span>
    )
  }

  const columns = React.useMemo<ColumnDef<PosPaymentRecord>[]>(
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
        accessorKey: "paymentDate",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 text-xs font-semibold text-foreground hover:bg-transparent cursor-pointer"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Waktu Transaksi
            <ArrowUpDown className="ml-1.5 size-3 text-muted-foreground" />
          </Button>
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.paymentDate}
          </span>
        ),
        size: 140,
      },
      {
        accessorKey: "orderNumber",
        header: "Nomor Order",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-foreground">
            {row.original.orderNumber}
          </span>
        ),
        size: 130,
      },
      {
        accessorKey: "receiptNumber",
        header: "Nomor Struk",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.receiptNumber}
          </span>
        ),
        size: 160,
      },
      {
        accessorKey: "cashierName",
        header: "Kasir",
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground">
            {row.original.cashierName}
          </span>
        ),
        size: 170,
      },
      {
        accessorKey: "method",
        header: "Metode Kasir",
        cell: ({ row }) => (
          <div>{getMethodBadge(row.original.method, row.original.methodLabel)}</div>
        ),
        size: 160,
      },
      {
        accessorKey: "amount",
        header: ({ column }) => (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              className="-mr-3 h-8 text-xs font-semibold text-foreground hover:bg-transparent cursor-pointer"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Jumlah Masuk
              <ArrowUpDown className="ml-1.5 size-3 text-muted-foreground" />
            </Button>
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-right font-mono font-semibold text-xs text-foreground pr-1">
            Rp {row.original.amount.toLocaleString("id-ID")}
          </div>
        ),
        size: 140,
      },
      {
        accessorKey: "status",
        header: () => <div className="text-center">Status</div>,
        cell: () => (
          <div className="text-center">
            <StatusBadge variant="success">Lunas</StatusBadge>
          </div>
        ),
        size: 100,
      },
    ],
    []
  )

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Pembayaran
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Integrated Channel Filter Dropdown */}
          <div className="w-full sm:w-56">
            <FormSelect
              value={methodFilter}
              onValueChange={(val) => setMethodFilter(val)}
              options={[
                { value: "all", label: "Channel: Semua Channel" },
                { value: "cash", label: "Channel: Tunai" },
                { value: "qris", label: "Channel: QRIS" },
                { value: "transfer", label: "Channel: Transfer BCA" },
                { value: "halodoc", label: "Channel: Halodoc" },
                { value: "bu_doctor", label: "Channel: Bu Doctor" },
                { value: "bu_apotek", label: "Channel: Bu Apotek" },
              ]}
              className="h-8.5 text-xs bg-card"
            />
          </div>

          {allowImportExport && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportAllPayments}
              className="h-8.5 w-8.5 p-0 bg-card text-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer shadow-2xs shrink-0"
              title="Ekspor"
              aria-label="Ekspor rekap pembayaran"
            >
              <Download className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Main Reusable DataTable dengan Resizable Column */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={filteredPayments}
          searchKey="orderNumber"
          searchPlaceholder="Cari nomor order atau kasir..."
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
    </div>
  )
}

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, StatusBadge } from "@/components/common"
import { posService } from "@/services/posService"
import type { PosPaymentRecord, PaymentMethodType } from "./types"

export function PosPaymentsListTab() {
  const [payments, setPayments] = React.useState<PosPaymentRecord[]>([])
  const [methodFilter, setMethodFilter] = React.useState<string>("all")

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

  // Hitung total per channel pembayaran
  const totalCash = React.useMemo(
    () => payments.filter((p) => p.method === "cash").reduce((s, p) => s + p.amount, 0),
    [payments]
  )
  const totalQris = React.useMemo(
    () => payments.filter((p) => p.method === "qris").reduce((s, p) => s + p.amount, 0),
    [payments]
  )
  const totalTransfer = React.useMemo(
    () => payments.filter((p) => p.method === "transfer").reduce((s, p) => s + p.amount, 0),
    [payments]
  )
  const totalPlatforms = React.useMemo(
    () =>
      payments
        .filter((p) => ["halodoc", "bu_doctor", "bu_apotek"].includes(p.method))
        .reduce((s, p) => s + p.amount, 0),
    [payments]
  )
  const grandTotalPayments = React.useMemo(
    () => filteredPayments.reduce((s, p) => s + p.amount, 0),
    [filteredPayments]
  )

  const getMethodBadge = (method: PaymentMethodType, label: string) => {
    if (method === "cash") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border border-border bg-muted/60 text-foreground">
          {label}
        </span>
      )
    }
    if (method === "qris") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
          {label}
        </span>
      )
    }
    if (method === "transfer") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border border-blue-500/30 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
          {label}
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border border-purple-500/30 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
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
          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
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
          <div className="text-right font-mono font-bold text-foreground">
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
            Buku Pembayaran POS (POS Payments)
          </h2>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-muted-foreground uppercase font-semibold block">
            Total Pembayaran Terfilter ({filteredPayments.length} Transaksi)
          </span>
          <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
            Rp {grandTotalPayments.toLocaleString("id-ID")}
          </span>
        </div>
      </div>

      {/* KPI 4 Kotak Ringkasan Metode Bayar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3 rounded-lg border border-border bg-card">
          <div className="text-[10px] text-muted-foreground font-semibold uppercase">
            Tunai (Laci Kas)
          </div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">
            Rp {totalCash.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="p-3 rounded-lg border border-border bg-card">
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase">
            QRIS Apotek
          </div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">
            Rp {totalQris.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="p-3 rounded-lg border border-border bg-card">
          <div className="text-[10px] text-muted-foreground font-semibold uppercase">
            Transfer Bank
          </div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">
            Rp {totalTransfer.toLocaleString("id-ID")}
          </div>
        </div>
        <div className="p-3 rounded-lg border border-border bg-card">
          <div className="text-[10px] text-muted-foreground font-semibold uppercase">
            Platform Online (Halodoc/Bu Doctor)
          </div>
          <div className="text-base font-bold font-mono text-foreground mt-0.5">
            Rp {totalPlatforms.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* Filter Channel Pembayaran */}
      <div className="flex items-center gap-1.5 p-1 rounded-lg border border-border bg-card w-fit text-xs">
        {[
          { id: "all", label: "Semua Channel" },
          { id: "cash", label: "Tunai" },
          { id: "qris", label: "QRIS" },
          { id: "transfer", label: "Transfer BCA" },
          { id: "halodoc", label: "Halodoc" },
          { id: "bu_doctor", label: "Bu Doctor" },
          { id: "bu_apotek", label: "Bu Apotek" },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMethodFilter(m.id)}
            className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              methodFilter === m.id
                ? "bg-foreground text-background font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Main Reusable DataTable dengan Resizable Column */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={filteredPayments}
          searchKey="orderNumber"
          searchPlaceholder="Cari nomor order atau kasir..."
          defaultPageSize={20}
        />
      </div>
    </div>
  )
}

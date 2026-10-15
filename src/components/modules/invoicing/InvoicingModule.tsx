import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Receipt,
  ArrowUpDown,
  CreditCard,
  Plus,
  Download,
  Upload,
  Check,
  MoreVertical,
  Eye,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  DataTable,
  StatusBadge,
  ActionModal,
  KeyValueRow,
  FormSelect,
  ResponsiveTabs,
  ImportModal,
} from "@/components/common"
import { exportToCsv, downloadTemplate } from "@/lib/spreadsheet"
import { type Invoice, type Contact, type Product } from "@/data/mockData"
import { invoicingService } from "@/services/invoicingService"
import { contactsService } from "@/services/contactsService"
import { productsService } from "@/services/productsService"
import { InvoiceFormView } from "./InvoiceFormView"
import { useSettings } from "@/hooks/useSettings"

export function InvoicingModule() {
  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true

  const [invoices, setInvoices] = React.useState<Invoice[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [invoiceType, setInvoiceType] = React.useState<"all" | "customer" | "vendor">("all")
  const [viewMode, setViewMode] = React.useState<"list" | "form">("list")
  const [editingInvoice, setEditingInvoice] = React.useState<Invoice | null>(null)
  const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | null>(null)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = React.useState(false)
  const [isImportOpen, setIsImportOpen] = React.useState(false)
  const [paymentAmount, setPaymentAmount] = React.useState<number>(0)
  const [paymentMethod, setPaymentMethod] = React.useState("BCA - 2063001122")
  const [contacts, setContacts] = React.useState<Contact[]>([])
  const [products, setProducts] = React.useState<Product[]>([])

  // Ambil faktur, kontak, dan produk dari Supabase
  React.useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        const [invData, contactData, prodData] = await Promise.all([
          invoicingService.getInvoices(),
          contactsService.getContacts(),
          productsService.getProducts(),
        ])
        if (invData && invData.length > 0) {
          setInvoices(invData)
        } else {
          setInvoices([
            {
              id: "inv-demo-1",
              invoiceNumber: "BILL/2026/001",
              type: "vendor_bill",
              partnerName: "PT Kimia Farma Trading & Distribution",
              invoiceDate: "02/10/2026",
              dueDate: "02/11/2026",
              totalAmount: 1850000,
              paidAmount: 0,
              status: "posted",
            },
            {
              id: "inv-demo-2",
              invoiceNumber: "INV/2026/001",
              type: "customer_invoice",
              partnerName: "dr. Hendra Kusuma, Sp.A (Klinik)",
              invoiceDate: "03/10/2026",
              dueDate: "17/10/2026",
              totalAmount: 945000,
              paidAmount: 945000,
              status: "paid",
            },
          ])
        }
        if (contactData && contactData.length > 0) setContacts(contactData)
        if (prodData && prodData.length > 0) setProducts(prodData)
      } catch (err) {
        console.error("Gagal memuat data faktur:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  const filteredInvoices = invoices.filter((inv) => {
    if (invoiceType === "customer") return inv.type === "customer_invoice"
    if (invoiceType === "vendor") return inv.type === "vendor_bill"
    return true
  })

  // Ekspor Rekap Dokumen Faktur / Tagihan ke Spreadsheet CSV / Excel
  const handleExportInvoices = () => {
    const today = new Date().toISOString().slice(0, 10)
    const title =
      invoiceType === "customer"
        ? "rekap_faktur_pelanggan"
        : invoiceType === "vendor"
        ? "rekap_tagihan_vendor_pbf"
        : "rekap_semua_faktur_tagihan"

    exportToCsv(
      `${title}_${today}`,
      [
        { key: "invoiceNumber", label: "Nomor Dokumen" },
        {
          key: "type",
          label: "Tipe Dokumen",
          format: (v) => (v === "customer_invoice" ? "Faktur Pelanggan" : "Tagihan Vendor"),
        },
        { key: "partnerName", label: "Rekanan / Mitra" },
        { key: "invoiceDate", label: "Tanggal Faktur" },
        { key: "dueDate", label: "Jatuh Tempo" },
        { key: "totalAmount", label: "Nilai Total", format: (v) => v || 0 },
        { key: "paidAmount", label: "Jumlah Terbayar", format: (v) => v || 0 },
        {
          key: "residual",
          label: "Sisa Belum Lunas",
          format: (_, r) => (r.totalAmount || 0) - (r.paidAmount || 0),
        },
        {
          key: "status",
          label: "Status Tagihan",
          format: (v) =>
            v === "paid"
              ? "Lunas"
              : v === "partial"
              ? "Belum Lunas"
              : v === "posted"
              ? "Tervalidasi"
              : "Draf",
        },
        { key: "paymentMethod", label: "Metode Pembayaran", format: (v) => v || "-" },
        {
          key: "threeWayMatched",
          label: "3-Way Matched",
          format: (v) => (v ? "Ya" : "Tidak"),
        },
      ],
      filteredInvoices
    )
  }

  // Unduh Format Template CSV untuk Impor Faktur & Tagihan
  const handleDownloadInvoiceTemplate = () => {
    downloadTemplate(
      "template_impor_faktur_tagihan",
      [
        { key: "invoiceNumber", label: "Nomor Dokumen", sample: "BILL/2026/001", required: true },
        { key: "type", label: "Tipe Dokumen", sample: "Tagihan Vendor", required: true },
        { key: "partnerName", label: "Rekanan / Mitra", sample: "PT Kimia Farma Trading & Distribution", required: true },
        { key: "invoiceDate", label: "Tanggal Faktur", sample: "02/10/2026", required: true },
        { key: "dueDate", label: "Jatuh Tempo", sample: "02/11/2026", required: true },
        { key: "totalAmount", label: "Nilai Total", sample: 1850000, required: true },
        { key: "paidAmount", label: "Jumlah Terbayar", sample: 0 },
        { key: "status", label: "Status Tagihan", sample: "Belum Lunas" },
        { key: "paymentMethod", label: "Metode Pembayaran", sample: "Transfer BCA" },
      ]
    )
  }

  // Impor Data Faktur Pelanggan & Tagihan Vendor dari Spreadsheet CSV / Odoo
  const handleImportInvoices = async (rows: Record<string, string>[]) => {
    const newInvoices: Invoice[] = []

    for (const row of rows) {
      const invoiceNumber = (
        row["Nomor Dokumen"] ||
        row["invoiceNumber"] ||
        row["name"] ||
        row["Number"] ||
        `DOC/${Date.now().toString().slice(-4)}`
      ).trim()

      const rawType = (
        row["Tipe Dokumen"] ||
        row["type"] ||
        row["move_type"] ||
        ""
      ).toLowerCase()

      let type: Invoice["type"] = "vendor_bill"
      if (
        rawType.includes("customer") ||
        rawType.includes("pelanggan") ||
        rawType.includes("out_invoice")
      ) {
        type = "customer_invoice"
      }

      const partnerName = (
        row["Rekanan / Mitra"] ||
        row["partnerName"] ||
        row["partner_id"] ||
        row["Mitra"] ||
        "Rekanan Farmasi"
      ).trim()

      const invoiceDate = (
        row["Tanggal Faktur"] ||
        row["invoiceDate"] ||
        row["invoice_date"] ||
        new Date().toLocaleDateString("id-ID")
      ).trim()

      const dueDate = (
        row["Jatuh Tempo"] ||
        row["dueDate"] ||
        row["invoice_date_due"] ||
        invoiceDate
      ).trim()

      const totalAmount = Number(
        row["Nilai Total"] ||
        row["totalAmount"] ||
        row["amount_total"] ||
        row["Total"] ||
        0
      )

      const paidAmount = Number(
        row["Jumlah Terbayar"] ||
        row["paidAmount"] ||
        row["amount_paid"] ||
        0
      )

      const rawStatus = (
        row["Status Tagihan"] ||
        row["status"] ||
        row["status_in_payment"] ||
        ""
      ).toLowerCase()

      let status: Invoice["status"] = "posted"
      if (
        rawStatus.includes("paid") ||
        rawStatus.includes("lunas") ||
        paidAmount >= totalAmount
      ) {
        status = "paid"
      } else if (
        rawStatus.includes("partial") ||
        rawStatus.includes("sebagian") ||
        paidAmount > 0
      ) {
        status = "partial"
      } else if (
        rawStatus.includes("draft") ||
        rawStatus.includes("draf")
      ) {
        status = "draft"
      }

      const paymentMethod = (
        row["Metode Pembayaran"] ||
        row["paymentMethod"] ||
        ""
      ).trim() || undefined

      const newInv: Invoice = {
        id: `imported-inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        invoiceNumber,
        type,
        partnerName,
        invoiceDate,
        dueDate,
        totalAmount,
        paidAmount,
        status,
        paymentMethod,
        threeWayMatched: false,
      }

      newInvoices.push(newInv)
    }

    if (newInvoices.length > 0) {
      setInvoices((prev) => [...newInvoices, ...prev])
    }
  }

  // Totals
  const totalReceivables = invoices
    .filter((inv) => inv.type === "customer_invoice" && inv.status !== "paid")
    .reduce((sum, inv) => sum + (inv.totalAmount - inv.paidAmount), 0)

  const totalPayables = invoices
    .filter((inv) => inv.type === "vendor_bill" && inv.status !== "paid")
    .reduce((sum, inv) => sum + (inv.totalAmount - inv.paidAmount), 0)

  const handleRegisterPayment = async () => {
    if (!selectedInvoice) return

    const success = await invoicingService.registerPayment(
      selectedInvoice.id,
      paymentAmount,
      paymentMethod
    )

    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === selectedInvoice.id) {
          const newPaid = inv.paidAmount + paymentAmount
          const newStatus = newPaid >= inv.totalAmount ? "paid" : "partial"
          return {
            ...inv,
            paidAmount: newPaid,
            status: newStatus,
            paymentMethod,
          }
        }
        return inv
      })
    )

    if (!success) {
      console.warn("Peringatan: Gagal mencatat pembayaran ke Supabase, status lokal diperbarui.")
    }

    setIsPaymentModalOpen(false)
  }

  const handleSaveInvoice = async (invoiceData: any) => {
    const res = await invoicingService.createInvoice(invoiceData)
    const newInv: Invoice = {
      id: res?.id || editingInvoice?.id || `inv-${Date.now()}`,
      invoiceNumber: invoiceData.invoiceNumber,
      type: invoiceData.type,
      partnerName: invoiceData.partnerName,
      invoiceDate: invoiceData.invoiceDate,
      dueDate: invoiceData.dueDate,
      totalAmount: invoiceData.totalAmount,
      paidAmount: editingInvoice ? editingInvoice.paidAmount : 0,
      status: invoiceData.status || "posted",
      threeWayMatched: invoiceData.threeWayMatched ?? false,
    }
    setInvoices((prev) => {
      const idx = prev.findIndex((i) => i.id === newInv.id || i.invoiceNumber === newInv.invoiceNumber)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = newInv
        return next
      }
      return [newInv, ...prev]
    })
    setViewMode("list")
    setEditingInvoice(null)
  }

  const handleRegisterPaymentForInvoice = async (invoiceId: string, amount: number, method: string) => {
    await invoicingService.registerPayment(invoiceId, amount, method)
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invoiceId) {
          const newPaid = inv.paidAmount + amount
          const newStatus = newPaid >= inv.totalAmount ? "paid" : "partial"
          return {
            ...inv,
            paidAmount: newPaid,
            status: newStatus,
            paymentMethod: method,
          }
        }
        return inv
      })
    )
  }

  const handleBulkExportInvoices = (selected: Invoice[]) => {
    exportToCsv(
      `faktur_terpilih_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: "invoiceNumber", label: "Nomor Faktur" },
        {
          key: "type",
          label: "Tipe",
          format: (v) => (v === "customer_invoice" ? "Faktur Pelanggan" : "Tagihan PBF"),
        },
        { key: "partnerName", label: "Rekanan" },
        { key: "invoiceDate", label: "Tanggal Faktur" },
        { key: "dueDate", label: "Jatuh Tempo" },
        { key: "totalAmount", label: "Total Nominal" },
        { key: "paidAmount", label: "Sudah Dibayar" },
        { key: "status", label: "Status" },
      ],
      selected
    )
  }

  const handleBulkValidateInvoices = async (selected: Invoice[]) => {
    const draftInvoices = selected.filter((i) => i.status === "draft")
    if (draftInvoices.length === 0) return

    for (const inv of draftInvoices) {
      await invoicingService.updateInvoiceStatus(inv.id, "posted")
    }

    setInvoices((prev) =>
      prev.map((i) =>
        draftInvoices.some((d) => d.id === i.id) ? { ...i, status: "posted" } : i
      )
    )
  }

  const columns: ColumnDef<Invoice>[] = [
    {
      id: "select",
      size: 40,
      minSize: 40,
      maxSize: 40,
      header: ({ table }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
            aria-label="Pilih semua baris"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(!!checked)}
            aria-label="Pilih baris"
          />
        </div>
      ),
      enableSorting: false,
      enableResizing: false,
    },
    {
      accessorKey: "invoiceNumber",
      header: "Nomor Faktur",
      size: 150,
      minSize: 120,
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => {
            setEditingInvoice(row.original)
            setViewMode("form")
          }}
          className="font-mono text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer text-left"
          title="Buka lembar form faktur Odoo"
        >
          {row.getValue("invoiceNumber")}
        </button>
      ),
    },
    {
      accessorKey: "type",
      header: "Tipe",
      size: 130,
      minSize: 100,
      cell: ({ row }) => {
        const isCustomer = row.getValue("type") === "customer_invoice"
        return (
          <span className="text-[11px] font-medium text-foreground">
            {isCustomer ? "Faktur Pelanggan" : "Tagihan Vendor"}
          </span>
        )
      },
    },
    {
      accessorKey: "partnerName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-3 h-8 text-xs font-medium text-foreground hover:bg-muted"
        >
          Rekanan / Mitra
          <ArrowUpDown className="ml-1 size-3" />
        </Button>
      ),
      size: 240,
      minSize: 180,
      cell: ({ row }) => (
        <div className="font-medium text-foreground text-xs truncate">
          {row.getValue("partnerName")}
        </div>
      ),
    },
    {
      accessorKey: "invoiceDate",
      header: "Tanggal",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue("invoiceDate")}
        </span>
      ),
    },
    {
      accessorKey: "dueDate",
      header: "Jatuh Tempo",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue("dueDate")}
        </span>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: () => <div className="text-right w-full pr-1 font-medium">Nilai Total</div>,
      size: 130,
      minSize: 100,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("totalAmount"))
        const formatted = new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(amount)
        return <div className="text-right font-mono font-semibold text-xs text-foreground pr-1">{formatted}</div>
      },
    },
    {
      accessorKey: "status",
      header: "Status Tagihan",
      size: 120,
      minSize: 100,
      cell: ({ row }) => {
        const s = row.getValue("status") as string
        if (s === "paid") return <StatusBadge variant="success">Lunas</StatusBadge>
        if (s === "partial") return <StatusBadge variant="warning">Belum Lunas</StatusBadge>
        if (s === "posted") return <StatusBadge variant="neutral">Tervalidasi</StatusBadge>
        return <StatusBadge variant="neutral">Draf</StatusBadge>
      },
    },
    {
      id: "actions",
      header: () => null,
      size: 42,
      minSize: 42,
      maxSize: 42,
      enableSorting: false,
      enableResizing: false,
      cell: ({ row }) => {
        const inv = row.original
        const isPaid = inv.status === "paid"
        return (
          <div className="flex items-center justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    aria-label={`Opsi tindakan tagihan ${inv.invoiceNumber}`}
                  />
                }
              >
                <MoreVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  onClick={() => {
                    setEditingInvoice(inv)
                    setViewMode("form")
                  }}
                  className="cursor-pointer text-xs gap-2"
                >
                  <Eye className="size-3.5" />
                  <span>Lihat Faktur</span>
                </DropdownMenuItem>
                {!isPaid && (
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedInvoice(inv)
                      setPaymentAmount(inv.totalAmount - inv.paidAmount)
                      setIsPaymentModalOpen(true)
                    }}
                    className="cursor-pointer text-xs gap-2 text-emerald-600 focus:text-emerald-600"
                  >
                    <CreditCard className="size-3.5" />
                    <span>Catat Pembayaran</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]

  if (viewMode === "form") {
    return (
      <InvoiceFormView
        invoice={editingInvoice}
        contacts={contacts}
        products={products}
        onBack={() => {
          setViewMode("list")
          setEditingInvoice(null)
        }}
        onSave={handleSaveInvoice}
        onRegisterPayment={handleRegisterPaymentForInvoice}
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Penagihan
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {allowImportExport && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImportOpen(true)}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                title="Impor faktur dan tagihan dari spreadsheet CSV/Excel Odoo"
                aria-label="Impor faktur dan tagihan dari CSV"
              >
                <Upload className="size-3.5" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportInvoices}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
                title="Ekspor daftar faktur dan tagihan ke spreadsheet CSV/Excel"
                aria-label="Ekspor daftar faktur dan tagihan ke CSV"
              >
                <Download className="size-3.5" />
              </Button>
            </>
          )}

          <Button
            size="sm"
            onClick={() => {
              setEditingInvoice(null)
              setViewMode("form")
            }}
            className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-xs cursor-pointer"
          >
            <Plus className="size-3.5 mr-1.5" />
            Buat Faktur / Tagihan
          </Button>
        </div>
      </div>

      {/* KPI Cards: Receivables & Payables */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-lg border border-border bg-card flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground font-medium">Total Piutang Belum Terbayar (Receivables)</div>
            <div className="text-xl font-bold font-mono text-foreground mt-1">
              Rp {totalReceivables.toLocaleString("id-ID")}
            </div>
          </div>
          <Receipt className="size-5 text-emerald-600 shrink-0" />
        </div>

        <div className="p-3.5 rounded-lg border border-border bg-card flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground font-medium">Total Hutang Pemasok (Payables)</div>
            <div className="text-xl font-bold font-mono text-foreground mt-1">
              Rp {totalPayables.toLocaleString("id-ID")}
            </div>
          </div>
          <CreditCard className="size-5 text-muted-foreground shrink-0" />
        </div>
      </div>

      {/* Filter Tabs (Responsive: Dropdown di Mobile, Clean Underline di Desktop) */}
      <ResponsiveTabs
        tabs={[
          { id: "all", label: `Semua Dokumen (${invoices.length})` },
          { id: "customer", label: `Faktur Pelanggan (${invoices.filter((i) => i.type === "customer_invoice").length})` },
          { id: "vendor", label: `Tagihan Pemasok PBF (${invoices.filter((i) => i.type === "vendor_bill").length})` },
        ]}
        activeTab={invoiceType}
        onTabChange={(tab) => setInvoiceType(tab as "all" | "customer" | "vendor")}
      />

      {/* Main Data Table */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={filteredInvoices}
          searchKey="partnerName"
          searchPlaceholder="Cari berdasarkan nama rekanan atau nomor faktur..."
          isLoading={isLoading}
          renderBulkActions={(selectedRows, clearSelection) => (
            <>
              {allowImportExport && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkExportInvoices(selectedRows)}
                  className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
                >
                  <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                  Ekspor Terpilih
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await handleBulkValidateInvoices(selectedRows)
                  clearSelection()
                }}
                className="h-7 text-xs bg-white dark:bg-card border-border text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 cursor-pointer"
              >
                <Check className="size-3.5 mr-1.5" />
                Validasi ({selectedRows.length})
              </Button>
            </>
          )}
        />
      </div>

      {/* Register Payment Modal */}
      {selectedInvoice && (
        <ActionModal
          open={isPaymentModalOpen}
          onOpenChange={setIsPaymentModalOpen}
          title="Registrasi Pembayaran Tagihan"
          description={`Dokumen: ${selectedInvoice.invoiceNumber} | Rekanan: ${selectedInvoice.partnerName}`}
          confirmLabel="Konfirmasi Pembayaran"
          onConfirm={handleRegisterPayment}
        >
          <div className="space-y-4">
            <div className="p-3 rounded-md border border-border bg-card text-xs space-y-1.5">
              <KeyValueRow
                label="Total Tagihan"
                value={`Rp ${selectedInvoice.totalAmount.toLocaleString("id-ID")}`}
                isMono
              />
              <KeyValueRow
                label="Sudah Dibayar"
                value={`Rp ${selectedInvoice.paidAmount.toLocaleString("id-ID")}`}
                isMono
              />
              <KeyValueRow
                label="Sisa Tagihan (Amount Due)"
                value={`Rp ${(selectedInvoice.totalAmount - selectedInvoice.paidAmount).toLocaleString("id-ID")}`}
                isTotal
                isMono
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">Nominal Pembayaran (Rp) *</label>
              <Input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                className="h-9.5 font-mono text-xs bg-card [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-foreground">Akun Kas / Rekening Bank *</label>
              <FormSelect
                value={paymentMethod}
                onValueChange={(val) => setPaymentMethod(val)}
                className="h-9.5"
                options={[
                  { value: "BCA - 2063001122", label: "BCA Operasional (206-300-1122)" },
                  { value: "Mandiri - 1230098765431", label: "Mandiri Farmasi (123-00-9876543-1)" },
                  { value: "Kas Kasir Tunai", label: "Kas Laci Kasir Tunai (Cash IDR)" },
                ]}
              />
            </div>
          </div>
        </ActionModal>
      )}

      {/* Invoice Import Modal */}
      <ImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        title="Impor Faktur Pelanggan & Tagihan PBF"
        description="Unggah berkas CSV atau spreadsheet dari Odoo untuk memasukkan data tagihan dan faktur ke dalam OperoPOS."
        templateFilename="template_impor_faktur_tagihan.csv"
        onDownloadTemplate={handleDownloadInvoiceTemplate}
        onImportData={handleImportInvoices}
        requiredHeaders={["Nomor Dokumen", "Rekanan / Mitra", "Nilai Total"]}
      />
    </div>
  )
}

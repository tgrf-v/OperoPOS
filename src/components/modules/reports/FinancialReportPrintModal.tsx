import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"

interface FinancialReportPrintModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  periodLabel: string
  pnlData: {
    revenue: number
    nonResepRevenue: number
    resepRevenue: number
    cogs: number
    grossProfit: number
    marginPercent: number
    operatingExpenses: number
    netOperatingProfit: number
    netMarginPercent: number
    trxCount: number
  }
  balanceSheetData: {
    posCashDrawer: number
    bankBalance: number
    totalCash: number
    totalStockValuation: number
    totalStockUnits: number
    productCount: number
    accountsReceivable: number
    totalAssets: number
    totalLiabilities: number
    notDuePayables: number
    overduePayables: number
    netEquity: number
  }
  cashBalances: {
    drawer: number
    bank: number
    qris: number
    total: number
  }
}

type ReportViewType = "all" | "pnl" | "balance_sheet"

export function FinancialReportPrintModal({
  open,
  onOpenChange,
  periodLabel,
  pnlData,
  balanceSheetData,
  cashBalances,
}: FinancialReportPrintModalProps) {
  const { user } = useAuth()
  const [reportView, setReportView] = React.useState<ReportViewType>("all")
  const dialogScrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        if (dialogScrollRef.current) {
          dialogScrollRef.current.scrollTop = 0
        }
      }, 60)
      return () => clearTimeout(timer)
    }
  }, [open])

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)

  const formatRupiahAccounting = (val: number, isDeduction: boolean = false) => {
    if (val === 0) return "Rp 0"
    const formatted = formatRupiah(Math.abs(val))
    return isDeduction || val < 0 ? `(${formatted})` : formatted
  }

  const printDateStr = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
  }).format(new Date())

  const handlePrint = () => {
    window.print()
  }

  // Kalkulasi ekuitas berimbang
  const initialEquity = Math.max(0, balanceSheetData.netEquity - pnlData.netOperatingProfit)
  const currentPeriodProfit = pnlData.netOperatingProfit
  const totalEquity = initialEquity + currentPeriodProfit
  const totalLiabilitiesAndEquity = balanceSheetData.totalLiabilities + totalEquity

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={dialogScrollRef}
        className="sm:max-w-4xl max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-card p-4 sm:p-6 print:p-0 print:border-none print:shadow-none print:max-w-none print:max-h-none print:m-0"
      >
        <DialogHeader className="print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <DialogTitle>Cetak Laporan</DialogTitle>
            <div className="flex items-center gap-1 bg-muted p-1 rounded-md text-xs">
              <button
                type="button"
                onClick={() => setReportView("all")}
                className={`px-3 py-1 rounded font-medium transition-colors cursor-pointer ${
                  reportView === "all"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Lengkap
              </button>
              <button
                type="button"
                onClick={() => setReportView("pnl")}
                className={`px-3 py-1 rounded font-medium transition-colors cursor-pointer ${
                  reportView === "pnl"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Laba Rugi
              </button>
              <button
                type="button"
                onClick={() => setReportView("balance_sheet")}
                className={`px-3 py-1 rounded font-medium transition-colors cursor-pointer ${
                  reportView === "balance_sheet"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Neraca
              </button>
            </div>
          </div>
        </DialogHeader>

        {/* Paper Container - Pure Minimalist Financial Statement Design */}
        <div className="bg-white text-slate-900 p-6 sm:p-10 rounded border border-border shadow-xs print:border-none print:shadow-none print:p-0 space-y-10 text-xs font-sans">
          
          {/* ========================================================================= */}
          {/* 1. LAPORAN LABA RUGI (Referensi Gambar 1) */}
          {/* ========================================================================= */}
          {(reportView === "all" || reportView === "pnl") && (
            <section className={reportView === "all" ? "break-after-page print:break-after-page" : ""}>
              {/* Header Dokumen Laba Rugi */}
              <div className="text-center space-y-1 mb-6">
                <h1 className="text-base font-bold tracking-wider text-slate-900 uppercase">
                  Apotek Opero Farma
                </h1>
                <h2 className="text-sm font-bold tracking-wide text-slate-800 uppercase">
                  Laporan Laba Rugi Komprehensif
                </h2>
                <p className="text-[11px] text-slate-600 font-medium">
                  Untuk Periode: {periodLabel}
                </p>
              </div>

              {/* Tabel Laba Rugi Bersih */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-y border-slate-300 text-[11px]">
                      <th className="py-2 px-3 font-bold text-slate-800 uppercase tracking-wider">
                        Komponen Akun
                      </th>
                      <th className="py-2 px-3 font-bold text-slate-800 text-right uppercase tracking-wider">
                        Jumlah (Rp)
                      </th>
                      <th className="py-2 px-3 font-bold text-slate-800 text-right uppercase tracking-wider">
                        % Penjualan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {/* Pendapatan Penjualan */}
                    <tr>
                      <td colSpan={3} className="py-2 px-3 font-bold text-slate-900">
                        Pendapatan Penjualan
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-3 pl-8 text-slate-700">
                        Penjualan Resep Dokter
                      </td>
                      <td className="py-1.5 px-3 font-mono text-right text-slate-800">
                        {formatRupiah(pnlData.resepRevenue)}
                      </td>
                      <td className="py-1.5 px-3 text-right text-slate-600">
                        {pnlData.revenue > 0 ? ((pnlData.resepRevenue / pnlData.revenue) * 100).toFixed(1) : "0.0"}%
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-3 pl-8 text-slate-700">
                        Penjualan Obat Bebas (Non-Resep)
                      </td>
                      <td className="py-1.5 px-3 font-mono text-right text-slate-800">
                        {formatRupiah(pnlData.nonResepRevenue)}
                      </td>
                      <td className="py-1.5 px-3 text-right text-slate-600">
                        {pnlData.revenue > 0 ? ((pnlData.nonResepRevenue / pnlData.revenue) * 100).toFixed(1) : "0.0"}%
                      </td>
                    </tr>
                    <tr className="border-t border-slate-300 font-semibold">
                      <td className="py-2 px-3 pl-4 text-slate-900">
                        Total Pendapatan Bersih
                      </td>
                      <td className="py-2 px-3 font-mono text-right text-slate-900">
                        {formatRupiah(pnlData.revenue)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700">
                        100.0%
                      </td>
                    </tr>

                    {/* Beban Pokok Penjualan (HPP) */}
                    <tr>
                      <td colSpan={3} className="pt-3 pb-1 px-3 font-bold text-slate-900">
                        Beban Pokok Penjualan (HPP)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-3 pl-8 text-slate-700">
                        Harga Pokok Penjualan Obat Terjual (Termasuk PPN 11%)
                      </td>
                      <td className="py-1.5 px-3 font-mono text-right text-slate-800">
                        {formatRupiahAccounting(pnlData.cogs, true)}
                      </td>
                      <td className="py-1.5 px-3 text-right text-slate-600">
                        {pnlData.revenue > 0 ? ((pnlData.cogs / pnlData.revenue) * 100).toFixed(1) : "0.0"}%
                      </td>
                    </tr>

                    {/* Laba Kotor */}
                    <tr className="bg-slate-100/70 border-y border-slate-300 font-bold">
                      <td className="py-2.5 px-3 text-slate-900">
                        Laba Kotor (Gross Profit)
                      </td>
                      <td className="py-2.5 px-3 font-mono text-right text-slate-900">
                        {formatRupiah(pnlData.grossProfit)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-800 font-mono">
                        {pnlData.marginPercent.toFixed(1)}%
                      </td>
                    </tr>

                    {/* Beban Operasional */}
                    <tr>
                      <td colSpan={3} className="pt-3 pb-1 px-3 font-bold text-slate-900">
                        Beban Operasional
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 px-3 pl-8 text-slate-700">
                        Beban Kas Kecil & Operasional Kasir
                      </td>
                      <td className="py-1.5 px-3 font-mono text-right text-slate-800">
                        {formatRupiahAccounting(pnlData.operatingExpenses, true)}
                      </td>
                      <td className="py-1.5 px-3 text-right text-slate-600">
                        {pnlData.revenue > 0 ? ((pnlData.operatingExpenses / pnlData.revenue) * 100).toFixed(1) : "0.0"}%
                      </td>
                    </tr>
                    <tr className="border-t border-slate-200 font-semibold">
                      <td className="py-2 px-3 pl-4 text-slate-900">
                        Total Beban Operasional
                      </td>
                      <td className="py-2 px-3 font-mono text-right text-slate-900">
                        {formatRupiahAccounting(pnlData.operatingExpenses, true)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700">
                        {pnlData.revenue > 0 ? ((pnlData.operatingExpenses / pnlData.revenue) * 100).toFixed(1) : "0.0"}%
                      </td>
                    </tr>

                    {/* Laba Bersih Operasional - Double underline accounting finish */}
                    <tr className="bg-slate-100 font-bold border-t border-slate-300 border-b-4 border-double border-slate-900">
                      <td className="py-3 px-3 text-slate-900 text-sm">
                        Laba Bersih Periode Berjalan
                      </td>
                      <td className="py-3 px-3 font-mono text-right text-slate-900 text-sm">
                        {formatRupiah(pnlData.netOperatingProfit)}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-800 font-mono text-sm">
                        {pnlData.netMarginPercent.toFixed(1)}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================================= */}
          {/* 2. NERACA KEUANGAN (Referensi Gambar 2 - Format Skontro T-Account) */}
          {/* ========================================================================= */}
          {(reportView === "all" || reportView === "balance_sheet") && (
            <section>
              {/* Header Dokumen Neraca */}
              <div className="text-center space-y-1 mb-6">
                <h1 className="text-base font-bold tracking-wider text-slate-900 uppercase">
                  Apotek Opero Farma
                </h1>
                <h2 className="text-sm font-bold tracking-wide text-slate-800 uppercase">
                  Neraca Posisi Keuangan
                </h2>
                <p className="text-[11px] text-slate-600 font-medium">
                  Per {periodLabel} (Tanggal Cetak: {printDateStr})
                </p>
              </div>

              {/* Tabel Neraca Skontro 2 Sisi Seimbang */}
              <div className="border border-slate-300">
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-300">
                  
                  {/* SISI KIRI: AKTIVA (ASET) */}
                  <div className="flex flex-col justify-between">
                    <div>
                      {/* Subheader Aktiva */}
                      <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 flex justify-between items-center text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                        <span>Aktiva (Aset)</span>
                        <span>Jumlah (Rp)</span>
                      </div>

                      <div className="p-4 space-y-3">
                        {/* Kategori: Aktiva Lancar */}
                        <div className="space-y-1.5">
                          <div className="font-bold text-slate-900">Aktiva Lancar</div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Kas Laci POS</span>
                            <span className="font-mono">{formatRupiah(cashBalances.drawer)}</span>
                          </div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Kas Bank Operasional</span>
                            <span className="font-mono">{formatRupiah(cashBalances.bank)}</span>
                          </div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Saldo QRIS / Non-Tunai</span>
                            <span className="font-mono">{formatRupiah(cashBalances.qris)}</span>
                          </div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Persediaan Obat (Valuasi Fisik PPN 11%)</span>
                            <span className="font-mono">{formatRupiah(balanceSheetData.totalStockValuation)}</span>
                          </div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Piutang Usaha Pelanggan</span>
                            <span className="font-mono">{formatRupiah(balanceSheetData.accountsReceivable)}</span>
                          </div>
                          <div className="flex justify-between font-semibold pt-1 border-t border-slate-200 text-slate-900">
                            <span>Jumlah Aktiva Lancar</span>
                            <span className="font-mono">{formatRupiah(balanceSheetData.totalAssets)}</span>
                          </div>
                        </div>

                        {/* Kategori: Aktiva Tetap (Placeholder Standar Akuntansi) */}
                        <div className="space-y-1 pt-2">
                          <div className="font-bold text-slate-900">Aktiva Tetap</div>
                          <div className="flex justify-between pl-4 text-slate-500">
                            <span>Peralatan & Perlengkapan Apotek</span>
                            <span className="font-mono">Rp 0</span>
                          </div>
                          <div className="flex justify-between font-semibold pt-1 border-t border-slate-200 text-slate-900">
                            <span>Jumlah Aktiva Tetap</span>
                            <span className="font-mono">Rp 0</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Total Aktiva (Bawah) */}
                    <div className="bg-slate-100 px-4 py-2.5 border-t border-slate-300 border-b-4 border-double border-slate-900 flex justify-between items-center font-bold text-slate-900">
                      <span className="uppercase tracking-wider">Total Aktiva</span>
                      <span className="font-mono text-sm">{formatRupiah(balanceSheetData.totalAssets)}</span>
                    </div>
                  </div>

                  {/* SISI KANAN: KEWAJIBAN & EKUITAS */}
                  <div className="flex flex-col justify-between">
                    <div>
                      {/* Subheader Kewajiban & Ekuitas */}
                      <div className="bg-slate-100 px-4 py-2 border-b border-slate-300 flex justify-between items-center text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                        <span>Kewajiban & Ekuitas</span>
                        <span>Jumlah (Rp)</span>
                      </div>

                      <div className="p-4 space-y-3">
                        {/* Kategori: Kewajiban Jangka Pendek */}
                        <div className="space-y-1.5">
                          <div className="font-bold text-slate-900">Kewajiban Jangka Pendek</div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Utang Usaha Distributor PBF (Lancar)</span>
                            <span className="font-mono">{formatRupiah(balanceSheetData.notDuePayables)}</span>
                          </div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Utang Usaha Lewat Jatuh Tempo</span>
                            <span className="font-mono">{formatRupiah(balanceSheetData.overduePayables)}</span>
                          </div>
                          <div className="flex justify-between font-semibold pt-1 border-t border-slate-200 text-slate-900">
                            <span>Jumlah Kewajiban</span>
                            <span className="font-mono">{formatRupiah(balanceSheetData.totalLiabilities)}</span>
                          </div>
                        </div>

                        {/* Kategori: Ekuitas */}
                        <div className="space-y-1.5 pt-2">
                          <div className="font-bold text-slate-900">Ekuitas</div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Modal Disetor Apotek</span>
                            <span className="font-mono">{formatRupiah(initialEquity)}</span>
                          </div>
                          <div className="flex justify-between pl-4 text-slate-700">
                            <span>Laba Bersih Periode Berjalan</span>
                            <span className="font-mono">{formatRupiah(currentPeriodProfit)}</span>
                          </div>
                          <div className="flex justify-between font-semibold pt-1 border-t border-slate-200 text-slate-900">
                            <span>Jumlah Ekuitas</span>
                            <span className="font-mono">{formatRupiah(totalEquity)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Total Kewajiban & Ekuitas (Bawah - Seimbang dengan Sisi Kiri) */}
                    <div className="bg-slate-100 px-4 py-2.5 border-t border-slate-300 border-b-4 border-double border-slate-900 flex justify-between items-center font-bold text-slate-900">
                      <span className="uppercase tracking-wider">Total Kewajiban & Ekuitas</span>
                      <span className="font-mono text-sm">{formatRupiah(totalLiabilitiesAndEquity)}</span>
                    </div>
                  </div>

                </div>
              </div>
            </section>
          )}

          {/* ========================================================================= */}
          {/* 3. LEMBAR PENGESAHAN DOKUMEN RESMI */}
          {/* ========================================================================= */}
          <div className="pt-6 border-t border-slate-300 grid grid-cols-2 text-center text-xs text-slate-800">
            <div className="space-y-14">
              <p className="font-medium text-slate-600">Disusun oleh,</p>
              <div>
                <p className="font-bold text-slate-900 underline underline-offset-4">
                  {user?.name || "Bagian Keuangan"}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Staf Administrasi & Keuangan</p>
              </div>
            </div>
            <div className="space-y-14">
              <p className="font-medium text-slate-600">Disetujui oleh,</p>
              <div>
                <p className="font-bold text-slate-900 underline underline-offset-4">
                  apt. Dewi Sartika, S.Farm
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Apoteker Pengelola Apotek (APA)</p>
              </div>
            </div>
          </div>

        </div>

        {/* Footer Modal Aksi */}
        <DialogFooter className="gap-2 sm:gap-0 pt-3 print:hidden">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="cursor-pointer text-xs"
          >
            Tutup
          </Button>
          <Button
            type="button"
            onClick={handlePrint}
            className="bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer text-xs"
          >
            Cetak
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

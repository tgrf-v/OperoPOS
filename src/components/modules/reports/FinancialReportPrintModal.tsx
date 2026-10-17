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

export function FinancialReportPrintModal({
  open,
  onOpenChange,
  periodLabel,
  pnlData,
  balanceSheetData,
  cashBalances,
}: FinancialReportPrintModalProps) {
  const { user } = useAuth()
  const printRef = React.useRef<HTMLDivElement>(null)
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

  const printDateStr = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date())

  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={dialogScrollRef}
        className="sm:max-w-4xl max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-card p-4 sm:p-6 print:p-0 print:border-none print:shadow-none print:max-w-none print:max-h-none print:m-0"
      >
        <DialogHeader className="print:hidden">
          <DialogTitle>Cetak Laporan</DialogTitle>
        </DialogHeader>

        {/* Print Content Preview Paper */}
        <div
          ref={printRef}
          className="bg-white text-slate-900 p-6 sm:p-8 rounded-lg border border-border shadow-xs print:border-none print:shadow-none print:p-0 space-y-6 text-sm"
        >
          {/* 1. KOP APOTEK RESMI */}
          <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
            <h1 className="text-xl sm:text-2xl font-black tracking-wide text-slate-900 uppercase">
              Apotek Opero Farma
            </h1>
            <p className="text-xs text-slate-600 font-medium">
              SIA: 503/042/SIA/DPMPTSP/2024 • SIPA: 19920815/SIPA_32.73/2022/2041
            </p>
            <p className="text-xs text-slate-600">
              Jl. Raya Farmasi No. 88, Bandung 40115 • Telp: (022) 7234567 • Email: operofarma@apotek.co.id
            </p>
            <div className="w-full border-t border-slate-300 mt-2 pt-0.5" />
          </div>

          {/* 2. META DOKUMEN */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs border-b border-slate-200 pb-3">
            <div>
              <span className="text-slate-500 block">Jenis Dokumen:</span>
              <strong className="text-sm font-bold text-slate-900">
                Laporan Keuangan & Posisi Neraca Apotek
              </strong>
            </div>
            <div className="text-left sm:text-right space-y-0.5">
              <div>
                <span className="text-slate-500">Periode: </span>
                <span className="font-semibold text-slate-800">{periodLabel}</span>
              </div>
              <div>
                <span className="text-slate-500">Waktu Cetak: </span>
                <span className="text-slate-700">{printDateStr}</span>
              </div>
              <div>
                <span className="text-slate-500">Pencetak: </span>
                <span className="text-slate-700">{user?.name || "Kasir Apotek"}</span>
              </div>
            </div>
          </div>

          {/* 3. RINGKASAN LABA RUGI */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-l-3 border-emerald-600 pl-2">
              1. Ikhtisar Laba Rugi Operasional (P&L)
            </h2>
            <div className="border border-slate-200 rounded-md overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 font-semibold text-slate-700">Komponen Finansial</th>
                    <th className="py-2 px-3 font-semibold text-slate-700 text-right">Nilai (Rp)</th>
                    <th className="py-2 px-3 font-semibold text-slate-700 text-right">Rasio / Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-800">Penjualan Bersih Kasir</td>
                    <td className="py-2 px-3 font-mono text-right font-semibold text-slate-900">
                      {formatRupiah(pnlData.revenue)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-600">
                      {pnlData.trxCount} Transaksi Selesai
                    </td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="py-1.5 px-3 pl-6 text-slate-600">• Penjualan Resep Dokter</td>
                    <td className="py-1.5 px-3 font-mono text-right text-slate-700">
                      {formatRupiah(pnlData.resepRevenue)}
                    </td>
                    <td className="py-1.5 px-3 text-right text-slate-500 text-[11px]">
                      {pnlData.revenue > 0 ? ((pnlData.resepRevenue / pnlData.revenue) * 100).toFixed(1) : 0}% Total
                    </td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="py-1.5 px-3 pl-6 text-slate-600">• Penjualan Obat Bebas (OTC)</td>
                    <td className="py-1.5 px-3 font-mono text-right text-slate-700">
                      {formatRupiah(pnlData.nonResepRevenue)}
                    </td>
                    <td className="py-1.5 px-3 text-right text-slate-500 text-[11px]">
                      {pnlData.revenue > 0 ? ((pnlData.nonResepRevenue / pnlData.revenue) * 100).toFixed(1) : 0}% Total
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-medium text-slate-800">Beban Pokok Penjualan (HPP Fisik)</td>
                    <td className="py-2 px-3 font-mono text-right text-slate-700">
                      {formatRupiah(pnlData.cogs)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-600">
                      Termasuk PPN Masukan 11%
                    </td>
                  </tr>
                  <tr className="bg-emerald-50/60 font-semibold">
                    <td className="py-2 px-3 text-emerald-950">Laba Kotor (Gross Profit)</td>
                    <td className="py-2 px-3 font-mono text-right text-emerald-700">
                      {formatRupiah(pnlData.grossProfit)}
                    </td>
                    <td className="py-2 px-3 text-right text-emerald-800 font-mono">
                      Margin: {pnlData.marginPercent.toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-slate-700">Beban Operasional & Kas Kecil Toko</td>
                    <td className="py-2 px-3 font-mono text-right text-slate-700">
                      {formatRupiah(pnlData.operatingExpenses)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-600">
                      Listrik, Air, ATK, Kebersihan
                    </td>
                  </tr>
                  <tr className="bg-slate-900 text-white font-bold">
                    <td className="py-2.5 px-3">Laba Bersih Operasional Apotek</td>
                    <td className="py-2.5 px-3 font-mono text-right text-emerald-400">
                      {formatRupiah(pnlData.netOperatingProfit)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-200 font-mono">
                      Margin Bersih: {pnlData.netMarginPercent.toFixed(1)}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. RINGKASAN NERACA */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-l-3 border-emerald-600 pl-2">
              2. Neraca Posisi Keuangan (Balance Sheet)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Kolom Aset */}
              <div className="border border-slate-200 rounded-md overflow-hidden">
                <div className="bg-slate-100 px-3 py-2 font-bold text-slate-800 border-b border-slate-200">
                  Aset Lancar & Persediaan
                </div>
                <div className="p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Kas Laci POS</span>
                    <span className="font-mono font-medium">{formatRupiah(cashBalances.drawer)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Bank Operasional & QRIS</span>
                    <span className="font-mono font-medium">{formatRupiah(cashBalances.bank + cashBalances.qris)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Valuasi Persediaan Obat</span>
                    <span className="font-mono font-medium">{formatRupiah(balanceSheetData.totalStockValuation)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Piutang Usaha Pelanggan</span>
                    <span className="font-mono font-medium">{formatRupiah(balanceSheetData.accountsReceivable)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900">
                    <span>Total Aset Apotek</span>
                    <span className="font-mono text-emerald-700">{formatRupiah(balanceSheetData.totalAssets)}</span>
                  </div>
                </div>
              </div>

              {/* Kolom Kewajiban & Ekuitas */}
              <div className="border border-slate-200 rounded-md overflow-hidden">
                <div className="bg-slate-100 px-3 py-2 font-bold text-slate-800 border-b border-slate-200">
                  Kewajiban & Ekuitas Bersih
                </div>
                <div className="p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Hutang Distributor PBF (Lancar)</span>
                    <span className="font-mono font-medium">{formatRupiah(balanceSheetData.notDuePayables)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Hutang Lewat Jatuh Tempo</span>
                    <span className="font-mono font-medium text-amber-700">{formatRupiah(balanceSheetData.overduePayables)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Kewajiban Hutang Usaha</span>
                    <span className="font-mono font-medium">{formatRupiah(balanceSheetData.totalLiabilities)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900">
                    <span>Ekuitas Bersih (Net Equity)</span>
                    <span className="font-mono text-emerald-700">{formatRupiah(balanceSheetData.netEquity)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. LEMBAR PENGESAHAN */}
          <div className="pt-6 border-t border-slate-200 flex justify-between items-end text-xs text-slate-700">
            <div className="text-center w-56 space-y-12">
              <p className="font-medium text-slate-600">Kepala Bagian Keuangan,</p>
              <div className="border-t border-slate-400 pt-1 font-semibold text-slate-900">
                ( {user?.name || "Kasir Apotek"} )
              </div>
            </div>
            <div className="text-center w-56 space-y-12">
              <p className="font-medium text-slate-600">Apoteker Pengelola Apotek (APA),</p>
              <div className="border-t border-slate-400 pt-1 font-semibold text-slate-900">
                ( apt. Dewi Sartika, S.Farm )
                <span className="text-[10px] block text-slate-500 font-normal">SIPA: 19920815/SIPA/2022</span>
              </div>
            </div>
          </div>
        </div>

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

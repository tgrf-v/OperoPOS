import * as React from "react"
import type { PosSession, PosPaymentRecord } from "./types"
import type { OrderRowData } from "./PosOrdersListTab"

export interface PosZReportThermalReceiptProps {
  session: PosSession
  orders: OrderRowData[]
  payments: PosPaymentRecord[]
  pharmacyName?: string
  pharmacyAddress?: string
  pharmacyPhone?: string
}

export function PosZReportThermalReceipt({
  session,
  orders,
  payments,
  pharmacyName = "OperoPOS Farma",
  pharmacyAddress = "Jalan Wonorejo Selatan I Kav 102",
  pharmacyPhone = "081245712002",
}: PosZReportThermalReceiptProps) {
  const now = new Date()
  const printTimestamp = `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`

  // 1. Total Penjualan & Transaksi
  const totalSales = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
  const totalOrdersCount = orders.length

  // 2. Rincian per Metode Pembayaran
  const paymentBreakdown = React.useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {}
    for (const p of payments) {
      const method = p.methodLabel || "Lainnya"
      if (!map[method]) {
        map[method] = { count: 0, total: 0 }
      }
      map[method].count += 1
      map[method].total += p.amount
    }
    // Jika tidak ada record payment eksplisit, kelompokkan dari orders
    if (Object.keys(map).length === 0) {
      for (const o of orders) {
        const method = o.paymentMethod || "Tunai"
        if (!map[method]) {
          map[method] = { count: 0, total: 0 }
        }
        map[method].count += 1
        map[method].total += o.totalAmount
      }
    }
    return map
  }, [payments, orders])

  // 3. Kas Laci (Cash Reconciliation)
  const openingCash = session.openingBalance ?? 0
  const cashSales = paymentBreakdown["Tunai"]?.total || paymentBreakdown["Cash"]?.total || 0
  const expectedCash = openingCash + cashSales
  const countedCash = session.closingBalance ?? expectedCash
  const difference = session.difference ?? (countedCash - expectedCash)

  return (
    <div
      id="thermal-receipt-print-area"
      className="bg-white text-black font-mono text-xs leading-relaxed max-w-[340px] w-full mx-auto p-4 select-text"
    >
      {/* 1. Header Apotek */}
      <div className="text-center pb-2.5 border-b border-dashed border-black/60">
        <h1 className="text-sm font-bold tracking-tight uppercase">{pharmacyName}</h1>
        <p className="text-[11px] text-neutral-700 leading-tight pt-0.5">{pharmacyAddress}</p>
        <p className="text-[11px] text-neutral-700">Telp: {pharmacyPhone}</p>
        <div className="pt-2">
          <span className="font-bold text-[11px] border border-black px-2 py-0.5 uppercase tracking-wide inline-block">
            LAPORAN PENUTUPAN KASIR (Z-REPORT)
          </span>
        </div>
      </div>

      {/* 2. Informasi Sesi */}
      <div className="py-2.5 border-b border-dashed border-black/60 text-[11px] space-y-1">
        <div className="flex justify-between">
          <span>No. Sesi:</span>
          <span className="font-bold">{session.sessionNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>Register / POS:</span>
          <span>{session.registerName || "Register Utama"}</span>
        </div>
        <div className="flex justify-between">
          <span>Kasir Bertugas:</span>
          <span className="font-semibold">{session.responsibleName}</span>
        </div>
        <div className="flex justify-between">
          <span>Waktu Buka:</span>
          <span>{session.openingDate}</span>
        </div>
        <div className="flex justify-between">
          <span>Waktu Tutup:</span>
          <span>{session.closingDate || printTimestamp}</span>
        </div>
        <div className="flex justify-between">
          <span>Status Sesi:</span>
          <span className="font-bold uppercase">
            {session.status === "closed" ? "Tutup (Closed)" : "Sesi Aktif"}
          </span>
        </div>
      </div>

      {/* 3. Ringkasan Penjualan */}
      <div className="py-2.5 border-b border-dashed border-black/60 text-[11px] space-y-1">
        <div className="font-bold uppercase tracking-wider text-[10px] pb-0.5">
          Ringkasan Transaksi
        </div>
        <div className="flex justify-between">
          <span>Total Nota / Struk:</span>
          <span className="font-bold">{totalOrdersCount} transaksi</span>
        </div>
        <div className="flex justify-between font-bold text-xs pt-1">
          <span>TOTAL OMZET:</span>
          <span>Rp {totalSales.toLocaleString("id-ID")}</span>
        </div>
      </div>

      {/* 4. Rincian Penerimaan per Metode */}
      <div className="py-2.5 border-b border-dashed border-black/60 text-[11px] space-y-1">
        <div className="font-bold uppercase tracking-wider text-[10px] pb-0.5">
          Penerimaan per Metode
        </div>
        {Object.entries(paymentBreakdown).map(([method, data]) => (
          <div key={method} className="flex justify-between">
            <span>
              {method} ({data.count}x):
            </span>
            <span>Rp {data.total.toLocaleString("id-ID")}</span>
          </div>
        ))}
      </div>

      {/* 5. Rekonsiliasi Kas Laci Fisik */}
      <div className="py-2.5 border-b border-dashed border-black/60 text-[11px] space-y-1">
        <div className="font-bold uppercase tracking-wider text-[10px] pb-0.5">
          Rekonsiliasi Kas Laci
        </div>
        <div className="flex justify-between">
          <span>Modal Kas Awal:</span>
          <span>Rp {openingCash.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between">
          <span>Penerimaan Tunai:</span>
          <span>+ Rp {cashSales.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between font-medium">
          <span>Ekspektasi Kas Laci:</span>
          <span>Rp {expectedCash.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>Kas Fisik Dihitung:</span>
          <span>Rp {countedCash.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between font-bold pt-1 border-t border-dotted border-black/40">
          <span>Selisih Kas:</span>
          <span className={difference < 0 ? "text-neutral-900" : ""}>
            {difference === 0
              ? "Rp 0 (PAS)"
              : difference > 0
              ? `+ Rp ${difference.toLocaleString("id-ID")} (LEBIH)`
              : `- Rp ${Math.abs(difference).toLocaleString("id-ID")} (KURANG)`}
          </span>
        </div>
      </div>

      {/* 6. Kotak Tanda Tangan */}
      <div className="py-3 border-b border-dashed border-black/60 text-[10px]">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <p>Kasir Pelaksana,</p>
            <div className="h-10" />
            <p className="font-semibold underline">({session.responsibleName})</p>
          </div>
          <div>
            <p>Apoteker / Supervisor,</p>
            <div className="h-10" />
            <p className="font-semibold underline">( ........................ )</p>
          </div>
        </div>
      </div>

      {/* 7. Footer Struk */}
      <div className="pt-2 text-center text-[10px] text-neutral-600 space-y-0.5">
        <p>Dicetak: {printTimestamp}</p>
        <p className="font-semibold uppercase tracking-wider">OperoPOS Farmasi</p>
      </div>
    </div>
  )
}

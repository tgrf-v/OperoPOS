import { settingsService } from "@/services/settingsService"
import type { PurchaseOrder, Contact } from "@/data/mockData"
import type { PurchaseLineItem } from "./PurchaseOrderLinesTable"

interface PurchaseOrderPrintDocumentProps {
  order: PurchaseOrder | null
  orderNumber: string
  orderDate: string
  expectedArrival: string
  vendor: Contact | undefined
  vendorRef: string
  lines: PurchaseLineItem[]
  subtotalBeforeTax: number
  taxAmount: number
  grandTotal: number
  taxRate: number
}

/**
 * Konversi angka ke kalimat terbilang bahasa Indonesia.
 */
function numberToWords(num: number): string {
  if (num === 0) return "Nol Rupiah"

  const units = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"]

  function terbilang(n: number): string {
    if (n < 12) return units[n]
    if (n < 20) return terbilang(n - 10) + " Belas"
    if (n < 100) return terbilang(Math.floor(n / 10)) + " Puluh " + terbilang(n % 10)
    if (n < 200) return "Seratus " + terbilang(n - 100)
    if (n < 1000) return terbilang(Math.floor(n / 100)) + " Ratus " + terbilang(n % 100)
    if (n < 2000) return "Seribu " + terbilang(n - 1000)
    if (n < 1000000) return terbilang(Math.floor(n / 1000)) + " Ribu " + terbilang(n % 1000)
    if (n < 1000000000) return terbilang(Math.floor(n / 1000000)) + " Juta " + terbilang(n % 1000000)
    if (n < 1000000000000) return terbilang(Math.floor(n / 1000000000)) + " Milyar " + terbilang(n % 1000000000)
    return ""
  }

  const result = terbilang(Math.abs(Math.round(num))).replace(/\s+/g, " ").trim()
  return `${result} Rupiah`
}

/**
 * Format tanggal Indonesia formal: misal "07 Oktober 2026"
 */
function formatFormalDate(dateStr: string): string {
  if (!dateStr) return "-"
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr

  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ]
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
}

/**
 * Template Cetak Resmi Surat Pesanan (PO) Farmasi Standar A4 Odoo ERP.
 * HANYA tampil saat @media print (hidden print:block).
 */
export function PurchaseOrderPrintDocument({
  order,
  orderNumber,
  orderDate,
  expectedArrival,
  vendor,
  vendorRef,
  lines,
  subtotalBeforeTax,
  taxAmount,
  grandTotal,
  taxRate,
}: PurchaseOrderPrintDocumentProps) {
  const settings = settingsService.getSettings()
  const company = settings.company
  const receipt = settings.receipt

  const pharmacyName = company?.name || "APOTEK SEHAT SENTOSA"
  const pharmacyAddress = company?.address || "Jl. Kesehatan Raya No. 45, Kebayoran Baru, Jakarta Selatan"
  const pharmacyPhone = company?.phone || "021-7258901 / 0812-9988-7766"
  const pharmacyEmail = company?.email || "pengadaan@operopos.apotek.id"
  const pharmacySia = company?.licenseNumberSIA || "SIA: 503/442.1/SIA-0812/DPMPTSP/2024"
  const pharmacySipa = company?.pharmacistSIPA || "SIPA: 19880412/SIPA-31.74/2023/2004"
  const apjName = company?.pharmacistName || "apt. H. Syarif Hidayatullah, S.Farm."

  const logoUrl = receipt?.logoUrl || company?.logoUrl

  return (
    <div
      id="purchase-order-printable"
      className="hidden print:block w-full max-w-[210mm] mx-auto bg-white text-black p-8 font-sans leading-relaxed text-[11px]"
      style={{ minHeight: "297mm" }}
    >
      {/* KOP SURAT APOTEK RESMI */}
      <div className="flex items-center justify-between pb-4 border-b-2 border-black">
        <div className="flex items-center gap-4">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logo Apotek"
              className="w-16 h-16 object-contain border border-black/20 p-1"
            />
          ) : (
            <div className="w-16 h-16 border-2 border-black flex items-center justify-center font-bold text-lg">
              OP
            </div>
          )}
          <div>
            <h1 className="text-base font-extrabold tracking-wide uppercase font-serif text-black">
              {pharmacyName}
            </h1>
            <p className="text-[10px] text-black/80">{pharmacyAddress}</p>
            <p className="text-[10px] text-black/80">
              Telp: {pharmacyPhone} | Email: {pharmacyEmail}
            </p>
            <div className="flex gap-4 pt-0.5 text-[9px] font-mono text-black font-semibold">
              <span>{pharmacySia}</span>
              <span>•</span>
              <span>{pharmacySipa}</span>
            </div>
          </div>
        </div>

        <div className="text-right border-l border-black/40 pl-4">
          <span className="text-[9px] uppercase font-bold tracking-wider text-black/60 block">
            Dokumen Resmi Farmasi
          </span>
          <span className="text-xs font-bold font-mono text-black">
            SURAT PESANAN (PO)
          </span>
          <span className="text-[10px] text-black font-mono block">
            {orderNumber}
          </span>
        </div>
      </div>

      {/* JUDUL DOKUMEN */}
      <div className="text-center my-4">
        <h2 className="text-sm font-bold uppercase tracking-wider underline font-serif">
          SURAT PESANAN OBAT & BARANG FARMASI
        </h2>
        <p className="text-[10px] text-black/70 font-mono mt-0.5">
          PURCHASE ORDER: {orderNumber}
        </p>
      </div>

      {/* INFORMASI PEMASOK & DETAIL PESANAN (SPLIT 2 KOLOM) */}
      <div className="grid grid-cols-2 gap-6 my-4 border border-black p-3 bg-neutral-50/50">
        {/* Kolom Kiri: Pemasok / PBF */}
        <div className="space-y-1">
          <div className="text-[9px] font-bold uppercase tracking-wider text-black/60">
            Kepada Yth. PBF / Distributor:
          </div>
          <div className="text-xs font-bold text-black">
            {vendor?.name || order?.vendorName || "Distributor Farmasi"}
          </div>
          <div className="text-[10px] text-black/80">
            {vendor?.address || "Alamat Distributor Resmi PBF"}
          </div>
          <div className="text-[10px] text-black/80">
            Kontak / Telp: {vendor?.phone || "-"}
          </div>
          {vendorRef && (
            <div className="text-[10px] text-black/80 font-mono">
              Ref. Pemasok: {vendorRef}
            </div>
          )}
        </div>

        {/* Kolom Kanan: Rincian Pemesanan */}
        <div className="space-y-1 pl-4 border-l border-black/20 text-right">
          <div className="text-[10px]">
            <span className="text-black/60">Tanggal Pemesanan: </span>
            <span className="font-semibold">{formatFormalDate(orderDate)}</span>
          </div>
          <div className="text-[10px]">
            <span className="text-black/60">Estimasi Tiba: </span>
            <span className="font-semibold">{formatFormalDate(expectedArrival)}</span>
          </div>
          <div className="text-[10px]">
            <span className="text-black/60">Mata Uang: </span>
            <span className="font-semibold">IDR (Rupiah Indonesia)</span>
          </div>
          <div className="text-[10px]">
            <span className="text-black/60">Syarat Pembayaran: </span>
            <span className="font-semibold">Net 30 Hari (Jatuh Tempo Faktur)</span>
          </div>
        </div>
      </div>

      {/* TABEL DAFTAR BARANG PESANAN */}
      <div className="my-4">
        <table className="w-full border-collapse border border-black text-[10px]">
          <thead>
            <tr className="bg-neutral-100 text-black border-b border-black font-bold">
              <th className="border border-black p-2 text-center w-8">No</th>
              <th className="border border-black p-2 text-left">Nama Obat / Sediaan Farmasi</th>
              <th className="border border-black p-2 text-center w-16">Satuan</th>
              <th className="border border-black p-2 text-right w-16">Jumlah</th>
              <th className="border border-black p-2 text-right w-24">Harga Beli (Rp)</th>
              <th className="border border-black p-2 text-center w-14">PPN</th>
              <th className="border border-black p-2 text-right w-28">Subtotal (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((item, index) => (
              <tr key={item.id || index} className="border-b border-black/40">
                <td className="border border-black p-2 text-center font-mono">
                  {index + 1}
                </td>
                <td className="border border-black p-2 text-left font-medium">
                  {item.productName}
                </td>
                <td className="border border-black p-2 text-center font-mono">
                  {item.uom}
                </td>
                <td className="border border-black p-2 text-right font-mono font-bold">
                  {item.quantity}
                </td>
                <td className="border border-black p-2 text-right font-mono">
                  {item.unitPrice.toLocaleString("id-ID")}
                </td>
                <td className="border border-black p-2 text-center font-mono">
                  {item.taxRate ?? taxRate}%
                </td>
                <td className="border border-black p-2 text-right font-mono font-bold">
                  {item.subtotal.toLocaleString("id-ID")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* TOTAL & TERBILANG */}
      <div className="grid grid-cols-2 gap-6 my-4 pt-2">
        {/* Kolom Kiri: Catatan & Kalimat Terbilang */}
        <div className="space-y-2">
          {settings.purchasing?.displayAmountInWords !== false && (
            <div className="border border-black p-2 bg-neutral-50/50">
              <span className="text-[9px] uppercase font-bold text-black/60 block">
                Terbilang:
              </span>
              <p className="italic font-serif font-semibold text-black mt-0.5">
                # {numberToWords(grandTotal)} #
              </p>
            </div>
          )}

          <div className="text-[9px] text-black/70 space-y-0.5">
            <p className="font-bold uppercase text-black/80">Syarat & Ketentuan Pengiriman:</p>
            <p>1. Masa kedaluwarsa (Expired Date) obat minimal 2 (dua) tahun saat diterima.</p>
            <p>2. Pengiriman wajib menyertakan Faktur Asli & Surat Jalan dari PBF.</p>
            <p>3. Sediaan obat rusak / cacat produksi wajib diretur secara penuh.</p>
          </div>
        </div>

        {/* Kolom Kanan: Rincian Subtotal, PPN, Grand Total */}
        <div className="border border-black p-3 space-y-1.5 font-mono text-[10px]">
          <div className="flex justify-between">
            <span className="text-black/70">Subtotal Sebelum Pajak (DPP):</span>
            <span className="font-semibold">
              Rp {subtotalBeforeTax.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-black/70">Pajak Pertambahan Nilai (PPN {taxRate}%):</span>
            <span className="font-semibold">
              Rp {taxAmount.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="flex justify-between text-xs font-bold pt-2 border-t border-black text-black">
            <span>TOTAL PEMBELIAN:</span>
            <span>Rp {grandTotal.toLocaleString("id-ID")}</span>
          </div>
        </div>
      </div>

      {/* LEMBAR PENGESAHAN & TANDA TANGAN (3 KOLOM RESMI FARMASI) */}
      <div className="grid grid-cols-3 gap-4 text-center mt-8 pt-4 border-t border-black/40">
        {/* Kolom 1: Pemesan */}
        <div className="flex flex-col justify-between h-28">
          <div>
            <p className="text-[10px] text-black/70">Pemesan,</p>
            <p className="text-[10px] font-bold">Bagian Pengadaan Farmasi</p>
          </div>
          <div>
            <p className="border-b border-black inline-block min-w-[120px] pb-0.5 font-bold">
              ( ..................................... )
            </p>
            <p className="text-[9px] text-black/60 mt-0.5">Petugas Pembelian</p>
          </div>
        </div>

        {/* Kolom 2: Distributor / PBF */}
        <div className="flex flex-col justify-between h-28">
          <div>
            <p className="text-[10px] text-black/70">Tanda Terima Pemasok,</p>
            <p className="text-[10px] font-bold">PBF / Distributor</p>
          </div>
          <div>
            <p className="border-b border-black inline-block min-w-[120px] pb-0.5 font-bold">
              ( ..................................... )
            </p>
            <p className="text-[9px] text-black/60 mt-0.5">Cap & Tanda Tangan PBF</p>
          </div>
        </div>

        {/* Kolom 3: Apoteker Penanggung Jawab (APJ) */}
        <div className="flex flex-col justify-between h-28">
          <div>
            <p className="text-[10px] text-black/70">Menyetujui,</p>
            <p className="text-[10px] font-bold">Apoteker Penanggung Jawab (APJ)</p>
          </div>
          <div>
            <p className="border-b border-black inline-block min-w-[140px] pb-0.5 font-bold">
              {apjName}
            </p>
            <p className="text-[9px] text-black/60 mt-0.5 font-mono">{pharmacySipa}</p>
          </div>
        </div>
      </div>

      {/* FOOTER HALAMAN CETAK */}
      <div className="mt-8 pt-2 border-t border-black/20 flex justify-between text-[8px] text-black/50">
        <span>Dicetak secara otomatis melalui Sistem Informasi Apotek OperoPOS</span>
        <span>Halaman 1 dari 1</span>
      </div>
    </div>
  )
}

import type { OrderItem, PaymentMethodType } from "./types"
import { terbilang } from "@/lib/terbilang"

export interface PosThermalReceiptProps {
  receiptNumber: string
  orderNumber: string
  date?: string
  cashierName: string
  customerName?: string
  pricingMode?: "non_resep" | "resep"
  items: OrderItem[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: PaymentMethodType | string
  cashTendered: number
  changeDue: number
  pharmacyName?: string
  pharmacyAddress?: string
  pharmacyPhone?: string
  logoUrl?: string
  showLogo?: boolean
}

export function PosThermalReceipt({
  receiptNumber,
  orderNumber,
  date,
  cashierName,
  pricingMode = "non_resep",
  items,
  subtotal,
  tax,
  total,
  paymentMethod,
  cashTendered,
  changeDue,
  pharmacyName = "[Nama Apotek Belum Diatur]",
  pharmacyAddress = "",
  pharmacyPhone = "",
  logoUrl,
  showLogo = true,
}: PosThermalReceiptProps) {
  // Format tanggal: DD-MM-YY HH:mm
  const now = new Date()
  const displayDate =
    date ||
    `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getFullYear()).slice(-2)} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`

  // Format No Faktur mirip contoh Vmedis (PJ...)
  const formattedFakturNo = receiptNumber
    ? receiptNumber.replace("POS/", "PJ").replace(/-/g, "")
    : `PJ${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${orderNumber}`

  const totalItemsCount = items.reduce((sum, i) => sum + i.qty, 0)

  return (
    <div
      id="thermal-receipt-print-area"
      className="bg-white text-black font-mono text-xs leading-relaxed max-w-[340px] w-full mx-auto p-4 select-text"
      style={{
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      }}
    >
      {/* 0. Logo Apotek Thermal */}
      {showLogo && logoUrl && (
        <div className="flex justify-center pb-2">
          <img
            src={logoUrl}
            alt="Logo Apotek"
            className="h-10 max-w-[130px] object-contain filter grayscale contrast-125"
          />
        </div>
      )}

      {/* 1. Header Toko Apotek */}
      <div className="text-center space-y-0.5 pb-2">
        <div className="font-bold text-sm tracking-wide uppercase">{pharmacyName}</div>
        {pharmacyAddress ? (
          <div className="text-[11px] leading-tight text-neutral-800">{pharmacyAddress}</div>
        ) : null}
        {pharmacyPhone ? (
          <div className="text-[11px] font-bold text-neutral-800">{pharmacyPhone}</div>
        ) : null}
      </div>

      {/* 2. Metadata Transaksi Kasir */}
      <div className="space-y-0.5 py-1 text-[11px]">
        <div className="flex">
          <span className="w-16 shrink-0 font-bold">Tanggal</span>
          <span>: {displayDate}</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0 font-bold">No. Faktur</span>
          <span>: {formattedFakturNo}</span>
        </div>
        <div className="flex">
          <span className="w-16 shrink-0 font-bold">Kasir</span>
          <span className="truncate">: {cashierName} ({pharmacyName})</span>
        </div>
      </div>

      {/* Garis Ganda Pemisah Header */}
      <div className="border-t-2 border-b border-black my-1.5 h-0.5" />

      {/* 3. Rincian Obat / Item Penjualan */}
      <div className="space-y-2 py-1 text-[11px]">
        {items.map((item, idx) => {
          const itemTotal =
            item.unitPrice * (1 - item.discountPercent / 100) * item.qty
          const isResep = pricingMode === "resep"

          // Jika dengan resep: jangan rincikan nama obat asli, tulis Resep 1, Resep 2
          const itemDisplayName = isResep
            ? `RESEP ${idx + 1}`
            : item.product.name.toUpperCase()

          const itemUom = isResep ? "R/" : item.product.uom

          return (
            <div key={idx} className="space-y-0.5">
              {/* Baris Nama Obat & Kemasan */}
              <div className="font-bold flex justify-between">
                <span>{itemDisplayName}</span>
                <span className="text-[10px] font-normal">;{itemUom}</span>
              </div>

              {/* Baris ED obat (hanya jika tanpa resep) */}
              {!isResep && item.product.expiryDate && (
                <div className="text-[10px] text-neutral-700">
                  (ED : {item.product.expiryDate})
                </div>
              )}

              {/* Baris Perhitungan Qty x Harga Satuan & Subtotal Baris */}
              <div className="flex justify-between items-center text-[11px]">
                <span>
                  {item.qty.toFixed(2)} x {item.unitPrice.toLocaleString("id-ID")}
                </span>
                <span className="font-bold font-mono">
                  {itemTotal.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Garis Pemisah Tunggal */}
      <div className="border-t border-black my-1.5" />

      {/* 4. Ringkasan Total */}
      <div className="space-y-0.5 text-[11px]">
        <div className="text-neutral-800 font-semibold">{totalItemsCount} item</div>
        <div className="flex justify-between">
          <span className="font-bold">Subtotal</span>
          <span className="font-mono">{subtotal.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-bold">Pajak</span>
          <span className="font-mono">{tax.toLocaleString("id-ID")}</span>
        </div>
        <div className="flex justify-between font-bold text-xs pt-0.5">
          <span>Total</span>
          <span className="font-mono">{total.toLocaleString("id-ID")}</span>
        </div>
      </div>

      {/* Garis Ganda Pemisah Total & Pembayaran */}
      <div className="border-t-2 border-b border-black my-1.5 h-0.5" />

      {/* 5. Terbilang Bahasa Indonesia */}
      <div className="py-1 text-[10px] leading-tight">
        <div className="flex items-start gap-1">
          <span className="font-bold shrink-0">Terbilang :</span>
          <span className="italic">{terbilang(total)}</span>
        </div>
      </div>

      {/* 6. Rincian Pembayaran */}
      <div className="space-y-0.5 text-[11px] pt-1">
        <div className="flex justify-between">
          <span className="font-bold">Pembayaran</span>
          <span className="font-semibold">
            :{" "}
            {(() => {
              switch (paymentMethod) {
                case "cash":
                  return "Tunai (Cash)"
                case "qris":
                  return "QRIS Apotek"
                case "transfer":
                  return "Transfer BCA"
                case "halodoc":
                  return "Halodoc Merchant"
                case "bu_doctor":
                  return "Bu Doctor"
                case "bu_apotek":
                  return "Bu Apotek"
                default:
                  return paymentMethod
              }
            })()}
          </span>
        </div>
        {paymentMethod === "cash" ? (
          <>
            <div className="flex justify-between">
              <span className="font-bold">Jumlah Tunai</span>
              <span className="font-mono">: {cashTendered.toLocaleString("id-ID")}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">Kembalian</span>
              <span className="font-mono font-bold">: {changeDue.toLocaleString("id-ID")}</span>
            </div>
          </>
        ) : (
          <div className="flex justify-between">
            <span className="font-bold">Jumlah Bayar</span>
            <span className="font-mono">: {total.toLocaleString("id-ID")}</span>
          </div>
        )}
      </div>

      {/* 7. Footer Apotek */}
      <div className="text-center pt-4 pb-2 space-y-0.5 text-[11px]">
        <div className="font-bold">Terima kasih Sudah Berbelanja</div>
        <div className="italic text-neutral-800">Semoga lekas sembuh</div>
      </div>

      {/* Style cetak @media print khusus thermal printer */}
      <style>{`
        @media print {
          @page {
            size: 80mm auto;
            margin: 0;
          }
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
          body * {
            visibility: hidden !important;
          }
          #thermal-receipt-print-area, #thermal-receipt-print-area * {
            visibility: visible !important;
          }
          #thermal-receipt-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 78mm !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 10px 14px !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>
    </div>
  )
}

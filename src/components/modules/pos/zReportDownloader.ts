/**
 * Utility untuk membuat dan mengunduh struk Laporan Z (Z-Report)
 * otomatis dalam format gambar PNG standar Odoo POS
 */

export interface ZReportExportData {
  pharmacyName?: string
  pharmacyEmail?: string
  registerName: string
  cashierName: string
  openingBalance: number
  closingBalance: number
  cashSales: number
  nonCashSales: number
  totalSales: number
  difference: number
  ordersCount?: number
  closingDate?: string
}

export function downloadZReportPng(data: ZReportExportData) {
  if (typeof document === "undefined") return

  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  const width = 400
  const paddingX = 24
  const lineHeight = 22
  let cursorY = 30

  // Estimasi tinggi kanvas
  canvas.width = width
  canvas.height = 700

  // Background putih solid
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(0, 0, width, canvas.height)

  // Pengaturan font monospace thermal receipt
  ctx.fillStyle = "#000000"
  ctx.textBaseline = "top"

  // 1. Header Judul
  ctx.font = "bold 20px monospace"
  ctx.textAlign = "center"
  ctx.fillText("Laporan Z", width / 2, cursorY)
  cursorY += 28

  ctx.font = "bold 15px monospace"
  ctx.fillText("DIJUAL:", width / 2, cursorY)
  cursorY += 26

  // 2. Kategori / Rincian Penjualan
  ctx.font = "13px monospace"
  ctx.textAlign = "left"

  const drawRow = (left: string, right: string, isBold = false) => {
    ctx.font = isBold ? "bold 13px monospace" : "13px monospace"
    ctx.textAlign = "left"
    ctx.fillText(left, paddingX, cursorY)
    ctx.textAlign = "right"
    ctx.fillText(right, width - paddingX, cursorY)
    cursorY += lineHeight
  }

  const drawDashedLine = () => {
    cursorY += 4
    ctx.beginPath()
    ctx.setLineDash([4, 4])
    ctx.moveTo(paddingX, cursorY)
    ctx.lineTo(width - paddingX, cursorY)
    ctx.strokeStyle = "#000000"
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.setLineDash([])
    cursorY += 10
  }

  const formatRupiah = (val: number) => `Rp ${val.toLocaleString("id-ID")}`

  // Rincian Penjualan
  drawRow("1x Penjualan Kasir Shift", formatRupiah(data.totalSales), true)
  drawRow("  • Transaksi Tunai (Laci)", formatRupiah(data.cashSales))
  drawRow("  • Transaksi Non-Tunai", formatRupiah(data.nonCashSales))
  if (data.ordersCount !== undefined && data.ordersCount > 0) {
    drawRow("  • Total Transaksi Selesai", `${data.ordersCount} Nota`)
  }

  drawDashedLine()

  // 3. PEMBAYARAN
  ctx.font = "bold 16px monospace"
  ctx.textAlign = "center"
  ctx.fillText("PEMBAYARAN:", width / 2, cursorY)
  cursorY += 24

  drawRow(`Tunai ${data.registerName}`, formatRupiah(data.cashSales))
  drawRow(`Non-Tunai (QRIS/Bank)`, formatRupiah(data.nonCashSales))

  drawDashedLine()

  // 4. REKONSILIASI KAS LACI
  ctx.font = "bold 16px monospace"
  ctx.textAlign = "center"
  ctx.fillText("REKONSILIASI KAS:", width / 2, cursorY)
  cursorY += 24

  drawRow("Saldo Awal Modal Kas", formatRupiah(data.openingBalance))
  drawRow("Total Kas Teoretis", formatRupiah(data.openingBalance + data.cashSales))
  drawRow("Uang Fisik Dihitung", formatRupiah(data.closingBalance), true)
  drawRow(
    data.difference === 0 ? "Selisih Kas (Pas)" : data.difference < 0 ? "Selisih Kurang" : "Selisih Lebih",
    data.difference === 0 ? "Rp 0" : (data.difference < 0 ? `-${formatRupiah(Math.abs(data.difference))}` : `+${formatRupiah(data.difference)}`),
    true
  )

  drawDashedLine()

  // 5. TOTAL
  ctx.font = "bold 17px monospace"
  ctx.textAlign = "center"
  ctx.fillText("TOTAL:", width / 2, cursorY)
  cursorY += 24

  drawRow("Total Omzet Shift", formatRupiah(data.totalSales), true)

  cursorY += 10
  ctx.font = "12px monospace"
  ctx.textAlign = "left"
  ctx.fillText(data.pharmacyName || "OperoPOS Farma", paddingX, cursorY)
  ctx.textAlign = "right"
  ctx.fillText(data.pharmacyEmail || "apotek@operopos.id", width - paddingX, cursorY)
  cursorY += lineHeight

  const now = new Date()
  const timestampStr = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}, ${String(now.getHours()).padStart(2, "0")}.${String(now.getMinutes()).padStart(2, "0")}.${String(now.getSeconds()).padStart(2, "0")}`
  ctx.textAlign = "left"
  ctx.fillText(`Kasir: ${data.cashierName}`, paddingX, cursorY)
  ctx.textAlign = "right"
  ctx.fillText(timestampStr, width - paddingX, cursorY)
  cursorY += 30

  // Crop canvas height to fit exactly
  const finalCanvas = document.createElement("canvas")
  finalCanvas.width = width
  finalCanvas.height = cursorY
  const finalCtx = finalCanvas.getContext("2d")
  if (!finalCtx) return
  finalCtx.drawImage(canvas, 0, 0)

  // Trigger download file PNG
  finalCanvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    const cleanRegName = (data.registerName || "POS").replace(/[^a-zA-Z0-9]/g, "_")
    const dateFormatted = `${String(now.getDate()).padStart(2, "0")}_${String(now.getMonth() + 1).padStart(2, "0")}_${now.getFullYear()}`
    const timeFormatted = `${String(now.getHours()).padStart(2, "0")}_${String(now.getMinutes()).padStart(2, "0")}_${String(now.getSeconds()).padStart(2, "0")}`
    link.download = `Laporan_Z-${cleanRegName}-${dateFormatted}-${timeFormatted}.png`
    link.href = url
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }, "image/png")
}

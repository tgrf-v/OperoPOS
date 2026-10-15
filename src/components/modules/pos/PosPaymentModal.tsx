import * as React from "react"
import {
  Banknote,
  QrCode,
  Building2,
  Smartphone,
  Stethoscope,
  Pill,
  CheckCircle2,
  Check,
  ChevronLeft,
  Printer,
  Send,
  ArrowRight,
  CreditCard,
  Loader2,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { OrderItem, PaymentMethodType } from "./types"
import { PosThermalReceipt } from "./PosThermalReceipt"
import { PosTransactionMotionGraphic } from "./PosTransactionMotionGraphic"
import { useSettings, usePaymentChannels } from "@/hooks/useSettings"
import type { PaymentChannel } from "@/services"
import { emailService } from "@/services/emailService"

export type PaymentMethod = PaymentMethodType
export type { PaymentMethodType }

function getChannelIcon(channel: PaymentChannel) {
  switch (channel.type) {
    case "cash":
      return <Banknote className="size-5" />
    case "qris":
      return <QrCode className="size-5" />
    case "bank_transfer":
      return <Building2 className="size-5" />
    case "aggregator":
      return channel.name.toLowerCase().includes("doctor") ? (
        <Stethoscope className="size-5" />
      ) : channel.name.toLowerCase().includes("apotik") ? (
        <Pill className="size-5" />
      ) : (
        <Smartphone className="size-5" />
      )
    case "insurance":
      return <CreditCard className="size-5" />
    default:
      return <Banknote className="size-5" />
  }
}

function simplifyPaymentMethodLabel(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes("tunai") || lower.includes("cash")) return "Tunai"
  if (lower.includes("qris")) return "QRIS"
  if (lower.includes("bca") || lower.includes("transfer")) return "Transfer BCA"
  if (lower.includes("halodoc")) return "Halodoc"
  if (lower.includes("doctor")) return "Bu Doctor"
  if (lower.includes("apotek") && lower.includes("bu")) return "Bu Apotek"
  const stripped = name.replace(/\s*\([^)]*\)/g, "").trim()
  const words = stripped.split(" ")
  return words.slice(0, 2).join(" ")
}

interface PosPaymentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  total: number
  customerName: string
  orderNumber: string
  pricingMode?: "non_resep" | "resep"
  paymentMethod: PaymentMethodType
  onPaymentMethodChange: (method: PaymentMethodType) => void
  cashTendered: number
  onCashTenderedChange: (val: number) => void
  onFinishTransaction: (receiptNumber?: string) => void
  items?: OrderItem[]
  subtotal?: number
  tax?: number
  cashierName?: string
  registerName?: string
}

export function PosPaymentModal({
  open,
  onOpenChange,
  total,
  customerName,
  orderNumber,
  pricingMode = "non_resep",
  paymentMethod,
  onPaymentMethodChange,
  cashTendered,
  onCashTenderedChange,
  onFinishTransaction,
  items = [],
  subtotal = 0,
  tax = 0,
  cashierName = "Kasir Apotek",
  registerName,
}: PosPaymentModalProps) {
  // Step: "payment" (input bayar), "animating" (animasi sukses transaksi), atau "success" (jumlah lunas & struk)
  const [step, setStep] = React.useState<"payment" | "animating" | "success">("payment")
  const [receiptNumber, setReceiptNumber] = React.useState("")
  const [customerEmail, setCustomerEmail] = React.useState("")
  const [isEmailFormOpen, setIsEmailFormOpen] = React.useState(false)
  const [emailSent, setEmailSent] = React.useState(false)
  const [isSendingEmail, setIsSendingEmail] = React.useState(false)
  const [emailError, setEmailError] = React.useState("")
  const [printFeedback, setPrintFeedback] = React.useState(false)

  // Reset state saat modal dibuka
  React.useEffect(() => {
    if (open) {
      setStep("payment")
      setIsEmailFormOpen(false)
      setEmailSent(false)
      setIsSendingEmail(false)
      setEmailError("")
      setCustomerEmail("")
      setPrintFeedback(false)
    }
  }, [open])

  const settings = useSettings()
  const channels = usePaymentChannels()
  const activeChannels = React.useMemo(() => {
    const filtered = channels.filter((c) => c.isActive)
    return filtered.length > 0 ? filtered : channels
  }, [channels])

  // Perhitungan tunai & pembulatan kas (Cash Rounding)
  const isCash = paymentMethod === "cash"
  const { cashRounding, cashRoundingUnit, cashRoundingMethod, fastPaymentButtons } = settings.pos || {}

  const roundedTotal = React.useMemo(() => {
    if (!isCash || !cashRounding) return total
    const unit = cashRoundingUnit || 100
    if (cashRoundingMethod === "up") {
      return Math.ceil(total / unit) * unit
    } else if (cashRoundingMethod === "down") {
      return Math.floor(total / unit) * unit
    } else {
      return Math.round(total / unit) * unit
    }
  }, [isCash, cashRounding, cashRoundingUnit, cashRoundingMethod, total])

  const effectiveTotal = isCash && cashRounding ? roundedTotal : total
  const roundingDiff = effectiveTotal - total
  const isUnderpaid = isCash && cashTendered < effectiveTotal
  const changeDue = Math.max(0, cashTendered - effectiveTotal)
  const underpaidAmount = Math.max(0, effectiveTotal - cashTendered)

  // Aksi: Kasir menyelesaikan pembayaran -> transisi ke animasi sukses motion graphic lalu ke layar Jumlah Lunas
  const handleProceedPaymentSuccess = () => {
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "")
    const timeStr = `${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`
    const generatedNo = `POS/${dateStr}-${timeStr}-${orderNumber}`
    setReceiptNumber(generatedNo)
    setStep("animating")
    setTimeout(() => {
      setStep("success")
    }, 2200)
  }

  // Aksi: Cetak struk kasir
  const handlePrintReceipt = () => {
    setPrintFeedback(true)
    setTimeout(() => {
      window.print()
      setTimeout(() => setPrintFeedback(false), 2000)
    }, 150)
  }

  // Aksi: Kirim struk via email
  const handleSendEmail = async () => {
    if (!customerEmail.trim()) return
    setIsSendingEmail(true)
    setEmailError("")
    try {
      const emailItems = items.map((i) => ({
        name: i.product.name,
        qty: i.qty,
        unitPrice: i.unitPrice,
        subtotal: i.qty * i.unitPrice * (1 - (i.discountPercent || 0) / 100),
      }))

      const res = await emailService.sendReceiptEmail({
        to: customerEmail.trim(),
        orderNumber,
        receiptNumber: receiptNumber || `POS-${orderNumber}`,
        cashierName,
        customerName: customerName || undefined,
        total: effectiveTotal,
        paymentMethod: paymentMethod === "cash" ? "Tunai" : "Non-Tunai",
        items: emailItems,
      })

      if (res.success) {
        setEmailSent(true)
      } else {
        setEmailError(res.error || "Gagal mengirimkan email struk.")
      }
    } catch (err: any) {
      setEmailError(err?.message || "Terjadi kendala saat mengirim email.")
    } finally {
      setIsSendingEmail(false)
    }
  }

  // Aksi: Lanjutkan ke transaksi berikutnya
  const handleFinish = () => {
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "")
    const timeStr = `${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`
    onFinishTransaction(receiptNumber || `POS/${dateStr}-${timeStr}-${orderNumber}`)
  }

  // Handle open change modal
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      if (step === "success") {
        handleFinish()
      } else {
        onOpenChange(false)
      }
    } else {
      onOpenChange(true)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-full sm:max-w-4xl lg:max-w-5xl p-6 sm:p-7 gap-5 border-border bg-card">
        {step === "animating" ? (
          /* =======================================================
             STEP ANIMASI: MOTION GRAPHIC SUKSES TRANSAKSI KASIR
             ======================================================= */
          <>
            <DialogHeader className="sr-only">
              <DialogTitle>Memproses Pembayaran</DialogTitle>
            </DialogHeader>
            <PosTransactionMotionGraphic
              total={total}
              orderNumber={orderNumber}
              customerName={customerName}
              paymentMethod={paymentMethod}
              changeDue={changeDue}
            />
          </>
        ) : step === "payment" ? (
          /* =======================================================
             STEP 1: MODAL PEMBAYARAN (TUNAI / KARTU)
             ======================================================= */
          <>
            {/* Header Modal Tanpa Subtitle / Deskripsi dengan pr-12 agar tombol X tidak tabrakan */}
            <DialogHeader className="flex flex-row items-center justify-between pb-3 border-b border-border pr-12">
              <DialogTitle className="text-xl font-bold text-foreground tracking-tight">
                Pembayaran Transaksi
              </DialogTitle>
              <div className="text-xs text-muted-foreground font-mono truncate max-w-[220px] sm:max-w-none">
                Pesanan #{orderNumber} • {customerName}
              </div>
            </DialogHeader>

            {/* Ringkasan Total Tagihan */}
            <div className="p-4 sm:p-4.5 rounded-xl border border-border bg-card shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  {isCash && cashRounding && roundingDiff !== 0
                    ? "Total Tagihan Tunai (Dibulatkan)"
                    : "Total Tagihan"}
                </span>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  Rp {effectiveTotal.toLocaleString("id-ID")}
                </div>
                {isCash && cashRounding && roundingDiff !== 0 && (
                  <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                    Tagihan asli Rp {total.toLocaleString("id-ID")}{" "}
                    <span className="font-semibold text-foreground">
                      ({roundingDiff > 0 ? `+Rp ${roundingDiff.toLocaleString("id-ID")}` : `-Rp ${Math.abs(roundingDiff).toLocaleString("id-ID")}`})
                    </span>
                  </div>
                )}
              </div>
              <div className="text-xs text-muted-foreground space-y-1 sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-border/60">
                <div>
                  Jenis:{" "}
                  <span className="font-semibold text-foreground">
                    {pricingMode === "resep" ? "Dengan Resep Dokter" : "Non-Resep (Reguler)"}
                  </span>
                </div>
                <div>
                  Pelanggan:{" "}
                  <span className="font-semibold text-foreground">{customerName}</span>
                </div>
              </div>
            </div>

            {/* Pilihan Metode Pembayaran Apotek Terpadu (Dinamis dari Pengaturan - Rata Tengah & Muat 1 Baris) */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                Pilih Metode Pembayaran
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                {activeChannels.map((channel) => {
                  const channelCode = channel.code.toLowerCase()
                  const isSelected =
                    paymentMethod === channelCode ||
                    (paymentMethod === "cash" && channel.type === "cash") ||
                    (paymentMethod === "qris" && channel.type === "qris") ||
                    (paymentMethod === "transfer" && channel.type === "bank_transfer")

                  const handleSelect = () => {
                    const methodVal =
                      channel.type === "cash"
                        ? "cash"
                        : channel.type === "qris"
                        ? "qris"
                        : channel.type === "bank_transfer"
                        ? "transfer"
                        : (channelCode as PaymentMethodType)
                    onPaymentMethodChange(methodVal)
                  }

                  return (
                    <button
                      type="button"
                      key={channel.id}
                      onClick={handleSelect}
                      className={`flex-1 min-w-[105px] max-w-[160px] h-14 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer p-1.5 text-center ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-600 text-white font-bold shadow-xs"
                          : "border-border bg-card hover:bg-muted text-foreground font-medium"
                      }`}
                    >
                      {getChannelIcon(channel)}
                      <span className="text-xs font-bold truncate max-w-full px-1">
                        {simplifyPaymentMethodLabel(channel.name)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Panel Konten Sesuai Metode Pembayaran Terpilih */}
            {paymentMethod === "cash" && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Input Uang Diterima Kasir */}
                  <div className="p-4 rounded-xl border border-border bg-card space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                      Uang Diterima
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-2xl font-mono font-bold text-muted-foreground select-none">
                        Rp
                      </span>
                      <Input
                        type="number"
                        min={0}
                        value={cashTendered === 0 ? "" : cashTendered}
                        onChange={(e) => onCashTenderedChange(Number(e.target.value) || 0)}
                        placeholder="0"
                        className="h-16 pl-16 pr-4 text-3xl sm:text-4xl md:text-4xl font-mono font-bold text-right border-border [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        autoFocus
                      />
                    </div>
                  </div>

                  {/* Angka Kembalian / Kurang Bayar */}
                  <div
                    className={`p-4 rounded-xl border flex flex-col justify-center space-y-1.5 ${
                      isUnderpaid
                        ? "border-destructive/40 bg-destructive/10 text-destructive"
                        : "border-border bg-card shadow-xs text-foreground"
                    }`}
                  >
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      {isUnderpaid ? "Uang Diterima Kurang" : "Kembalian"}
                    </span>
                    <div className="text-3xl sm:text-4xl md:text-4xl font-mono font-bold">
                      Rp{" "}
                      {isUnderpaid
                        ? underpaidAmount.toLocaleString("id-ID")
                        : changeDue.toLocaleString("id-ID")}
                    </div>
                  </div>
                </div>

                {/* Tombol Pecahan Cepat Ramah Kasir */}
                {fastPaymentButtons !== false && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[11px] font-semibold text-muted-foreground mr-1">
                      Pilihan Cepat:
                    </span>
                    <button
                      type="button"
                      onClick={() => onCashTenderedChange(effectiveTotal)}
                      className="h-7 px-2.5 rounded-md text-xs font-medium border border-border bg-card hover:bg-muted/10 text-foreground cursor-pointer transition-colors shadow-2xs"
                    >
                      Uang Pas (Rp {effectiveTotal.toLocaleString("id-ID")})
                    </button>
                    {[50000, 100000, 200000].map((amt) => {
                      if (amt >= effectiveTotal) {
                        return (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => onCashTenderedChange(amt)}
                            className="h-7 px-2.5 rounded-md text-xs font-medium border border-border bg-card hover:bg-muted text-foreground cursor-pointer transition-colors"
                          >
                            Rp {amt.toLocaleString("id-ID")}
                          </button>
                        )
                      }
                      return null
                    })}
                  </div>
                )}
              </div>
            )}

            {paymentMethod === "qris" && (
              <div className="p-5 rounded-xl border border-border bg-card flex flex-col items-center justify-center text-center space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Validasi Pembayaran QRIS Apotek
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                  Rp {total.toLocaleString("id-ID")}
                </div>
                <p className="text-xs text-muted-foreground max-w-md pt-0.5 leading-relaxed">
                  Pelanggan memindai stiker QRIS Apotek statis di meja kasir. Setelah pelanggan memperlihatkan bukti transaksi atau notifikasi kasir berbunyi, klik tombol Selesaikan Transaksi untuk membukukan pembayaran.
                </p>
              </div>
            )}

            {paymentMethod === "transfer" && (
              <div className="p-5 rounded-xl border border-border bg-card flex flex-col items-center justify-center text-center space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Transfer Bank BCA (Manual)
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                  Rp {total.toLocaleString("id-ID")}
                </div>
                <div className="text-xs font-semibold text-foreground bg-card px-3 py-1.5 rounded-lg border border-border shadow-xs">
                  BCA 829-019-2819 a.n Apotek Opero Farma
                </div>
                <p className="text-xs text-muted-foreground max-w-md pt-0.5 leading-relaxed">
                  Pastikan bukti transfer telah diperiksa pada m-banking kasir, lalu klik tombol Selesaikan Transaksi untuk membukukan pembayaran.
                </p>
              </div>
            )}

            {paymentMethod === "halodoc" && (
              <div className="p-5 rounded-xl border border-border bg-card flex flex-col items-center justify-center text-center space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Konfirmasi Pembayaran Halodoc Merchant
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                  Rp {total.toLocaleString("id-ID")}
                </div>
                <p className="text-xs text-muted-foreground max-w-md pt-0.5 leading-relaxed">
                  Transaksi dipotong dari saldo aplikasi mitra Halodoc Merchant. Pastikan pesanan resep/obat sudah terkonfirmasi di portal Halodoc, lalu klik Selesaikan Transaksi.
                </p>
              </div>
            )}

            {paymentMethod === "bu_doctor" && (
              <div className="p-5 rounded-xl border border-border bg-card flex flex-col items-center justify-center text-center space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Konfirmasi Pembayaran Bu Doctor
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                  Rp {total.toLocaleString("id-ID")}
                </div>
                <p className="text-xs text-muted-foreground max-w-md pt-0.5 leading-relaxed">
                  Transaksi konsultasi & resep online Bu Doctor Telemedicine. Pastikan verifikasi token resep valid, lalu klik Selesaikan Transaksi.
                </p>
              </div>
            )}

            {paymentMethod === "bu_apotek" && (
              <div className="p-5 rounded-xl border border-border bg-card flex flex-col items-center justify-center text-center space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Konfirmasi Pembayaran Bu Apotek
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                  Rp {total.toLocaleString("id-ID")}
                </div>
                <p className="text-xs text-muted-foreground max-w-md pt-0.5 leading-relaxed">
                  Transaksi pemesanan obat melalui aplikasi mitra Bu Apotek. Pastikan status order tervalidasi pada sistem apotek, lalu klik Selesaikan Transaksi.
                </p>
              </div>
            )}

            {/* Footer Tombol Aksi */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="h-11 px-5 text-sm font-semibold rounded-xl border-border hover:bg-muted cursor-pointer"
              >
                Batal
              </Button>
              <Button
                type="button"
                disabled={isUnderpaid}
                onClick={handleProceedPaymentSuccess}
                className="h-11 px-7 text-sm sm:text-base font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl shadow-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <CheckCircle2 className="size-4.5" />
                <span>Selesaikan Transaksi</span>
              </Button>
            </div>
          </>
        ) : (
          /* =======================================================
             STEP 2: MODAL SUKSES "JUMLAH LUNAS" & PREVIEW STRUK THERMAL
             ======================================================= */
          <div className="py-1 space-y-3.5">
            {/* Header Ringkas Transaksi Lunas dengan pr-12 agar tombol X tidak tabrakan */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-border pr-12">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="size-5 stroke-[3]" />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-foreground leading-tight">
                    Transaksi Lunas
                  </h3>
                  <div className="text-xs text-muted-foreground font-mono">
                    {receiptNumber} • {customerName}
                  </div>
                </div>
              </div>
              <div className="sm:text-right">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Total Lunas ({paymentMethod === "cash" ? "Tunai" : "Kartu"})
                </span>
                <span className="text-xl sm:text-2xl font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  Rp {total.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            {/* Preview Struk Thermal Kasir Apotek (Sesuai Standar Gambar 2) */}
            <div className="max-h-[360px] overflow-y-auto rounded-xl border border-border bg-neutral-100 dark:bg-neutral-900/40 p-2.5 sm:p-4 flex justify-center shadow-inner">
              <div className="bg-white text-black shadow-md rounded border border-neutral-300 w-full max-w-[340px]">
                {(() => {
                  const s = settings
                  return (
                    <PosThermalReceipt
                      receiptNumber={receiptNumber}
                      orderNumber={orderNumber}
                      cashierName={cashierName}
                      customerName={customerName}
                      pricingMode={pricingMode}
                      items={items}
                      subtotal={subtotal}
                      tax={tax}
                      total={effectiveTotal}
                      paymentMethod={paymentMethod}
                      cashTendered={cashTendered}
                      changeDue={changeDue}
                      pharmacyName={s.receipt.headerLine?.trim() || s.company.name?.trim() || (registerName ? `${registerName} Farma` : "[Nama Apotek Belum Diatur]")}
                      pharmacyAddress={s.company.address || undefined}
                      pharmacyPhone={s.company.phone || undefined}
                      logoUrl={s.receipt.logoUrl || s.company.logoUrl}
                      showLogo={s.receipt.showLogo}
                    />
                  )
                })()}
              </div>
            </div>

            {/* 3. Input Email Pelanggan (Jika Tombol Kirim Struk Ditekan) */}
            {isEmailFormOpen && (
              <div className="max-w-md mx-auto w-full p-3.5 rounded-xl border border-border bg-card space-y-2 animate-in fade-in-0 duration-150">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="customer-email" className="font-semibold text-foreground">
                    Email Pelanggan
                  </label>
                  {emailSent && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="size-3.5" />
                      Struk Berhasil Dikirim
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    id="customer-email"
                    type="email"
                    placeholder="email.pelanggan@example.com"
                    value={customerEmail}
                    onChange={(e) => {
                      setCustomerEmail(e.target.value)
                      setEmailSent(false)
                      setEmailError("")
                    }}
                    className="h-9.5 text-xs font-mono bg-card border-border"
                    autoFocus
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSendEmail}
                    disabled={!customerEmail.trim() || isSendingEmail || emailSent}
                    className="h-9.5 px-3.5 text-xs font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 shrink-0 cursor-pointer"
                  >
                    {isSendingEmail ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin mr-1.5" />
                        <span>Mengirim...</span>
                      </>
                    ) : (
                      <span>Kirim</span>
                    )}
                  </Button>
                </div>
                {emailError && (
                  <p className="text-[11px] text-destructive font-medium pt-0.5">{emailError}</p>
                )}
              </div>
            )}

            {/* Notifikasi feedback saat Cetak */}
            {printFeedback && (
              <div className="text-center text-xs text-muted-foreground font-medium flex items-center justify-center gap-1.5 animate-in fade-in-0">
                <Printer className="size-3.5 text-emerald-600" />
                <span>Perintah cetak dikirim ke printer kasir...</span>
              </div>
            )}

            {/* 4. Baris Tombol Aksi Bawah: < Kembali, Cetak, Kirim Struk, Lanjutkan */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3.5 border-t border-border mt-3">
              {/* Tombol < Kembali */}
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("payment")}
                className="h-11 text-xs sm:text-sm font-semibold border-border hover:bg-muted cursor-pointer flex items-center justify-center gap-1.5 rounded-xl"
              >
                <ChevronLeft className="size-4" />
                <span>Kembali</span>
              </Button>

              {/* Tombol Cetak */}
              <Button
                type="button"
                variant="outline"
                onClick={handlePrintReceipt}
                className="h-11 text-xs sm:text-sm font-semibold border-border hover:bg-muted cursor-pointer flex items-center justify-center gap-1.5 rounded-xl"
              >
                <Printer className="size-4" />
                <span>Cetak</span>
              </Button>

              {/* Tombol Kirim Struk */}
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEmailFormOpen((prev) => !prev)}
                className={`h-11 text-xs sm:text-sm font-semibold border-border hover:bg-muted cursor-pointer flex items-center justify-center gap-1.5 rounded-xl ${
                  isEmailFormOpen ? "bg-muted font-bold border-foreground/30" : ""
                }`}
              >
                <Send className="size-4" />
                <span>Kirim Struk</span>
              </Button>

              {/* Tombol Utama: Lanjutkan */}
              <Button
                type="button"
                onClick={handleFinish}
                className="h-11 text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs rounded-xl cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Lanjutkan</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

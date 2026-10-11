import { supabase } from "@/lib/supabase"
import { settingsService } from "./settingsService"

export interface ReceiptEmailItem {
  name: string
  qty: number
  unitPrice: number
  subtotal: number
}

export interface SendReceiptEmailParams {
  to: string
  orderNumber: string
  receiptNumber: string
  cashierName: string
  customerName?: string
  total: number
  paymentMethod: string
  date?: string
  pharmacyName?: string
  pharmacyAddress?: string
  pharmacyPhone?: string
  items: ReceiptEmailItem[]
}

export interface SendEmailResult {
  success: boolean
  message: string
  simulated?: boolean
  error?: string
}

/**
 * Layanan Pengiriman Struk Kasir via Gmail SMTP (Google App Password) & Supabase Edge Function
 */
export const emailService = {
  /**
   * Format template HTML email struk resmi apotek
   */
  generateReceiptHtml(params: SendReceiptEmailParams): string {
    const formattedTotal = `Rp ${params.total.toLocaleString("id-ID")}`
    const displayDate = params.date || new Date().toLocaleString("id-ID")

    const itemsRows = params.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 6px 0; border-bottom: 1px dashed #e2e8f0; font-size: 13px; color: #1e293b;">
            <strong>${item.name}</strong><br/>
            <span style="color: #64748b; font-size: 12px;">${item.qty} x Rp ${item.unitPrice.toLocaleString("id-ID")}</span>
          </td>
          <td style="padding: 6px 0; border-bottom: 1px dashed #e2e8f0; text-align: right; font-size: 13px; font-weight: 600; color: #0f172a;">
            Rp ${item.subtotal.toLocaleString("id-ID")}
          </td>
        </tr>
      `
      )
      .join("")

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Struk Pembelian ${params.orderNumber}</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #334155;">
        <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
          <!-- Header Apotek -->
          <div style="text-align: center; border-bottom: 2px dashed #cbd5e1; padding-bottom: 16px; margin-bottom: 16px;">
            <h2 style="margin: 0; font-size: 18px; color: #0f172a; text-transform: uppercase;">${params.pharmacyName || "OperoPOS Farma"}</h2>
            <p style="margin: 4px 0 0; font-size: 12px; color: #64748b;">${params.pharmacyAddress || "Jalan Wonorejo Selatan I Kav 102"}</p>
            <p style="margin: 2px 0 0; font-size: 12px; color: #64748b;">Telp: ${params.pharmacyPhone || "081245712002"}</p>
          </div>

          <!-- Info Transaksi -->
          <div style="font-size: 12px; line-height: 1.6; margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #64748b;">No. Referensi:</span>
              <strong style="color: #0f172a; font-family: monospace;">${params.orderNumber}</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #64748b;">No. Faktur:</span>
              <span style="color: #0f172a; font-family: monospace;">${params.receiptNumber}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #64748b;">Waktu Transaksi:</span>
              <span style="color: #0f172a;">${displayDate}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #64748b;">Kasir:</span>
              <span style="color: #0f172a;">${params.cashierName}</span>
            </div>
            ${params.customerName ? `
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #64748b;">Pelanggan:</span>
              <span style="color: #0f172a;">${params.customerName}</span>
            </div>` : ""}
          </div>

          <!-- Rincian Produk Obat -->
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
            <thead>
              <tr style="border-bottom: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; color: #64748b;">
                <th style="text-align: left; padding-bottom: 6px;">Obat / Item</th>
                <th style="text-align: right; padding-bottom: 6px;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <!-- Total Tagihan -->
          <div style="border-top: 2px solid #0f172a; padding-top: 12px; margin-bottom: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: baseline;">
              <strong style="font-size: 14px; color: #0f172a;">TOTAL PEMBAYARAN:</strong>
              <span style="font-size: 18px; font-weight: 700; color: #059669; font-family: monospace;">${formattedTotal}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: #64748b; margin-top: 4px;">
              <span>Metode Pembayaran:</span>
              <span style="font-weight: 600; text-transform: capitalize;">${params.paymentMethod}</span>
            </div>
          </div>

          <!-- Footer Ucapan -->
          <div style="text-align: center; border-top: 1px dashed #cbd5e1; padding-top: 16px; font-size: 12px; color: #64748b;">
            <p style="margin: 0; font-weight: 500;">Terima kasih atas kunjungan Anda.</p>
            <p style="margin: 4px 0 0; font-size: 11px;">Semoga lekas sembuh dan sehat selalu!</p>
            <p style="margin: 12px 0 0; font-size: 10px; color: #94a3b8; font-family: monospace;">OperoPOS Farmasi System</p>
          </div>
        </div>
      </body>
      </html>
    `
  },

  /**
   * Kirim struk email menggunakan Gmail SMTP via Supabase Edge Function
   */
  async sendReceiptEmail(params: SendReceiptEmailParams): Promise<SendEmailResult> {
    const settings = settingsService.getSettings()
    const emailConfig = settings.email

    if (emailConfig && !emailConfig.enabled) {
      return {
        success: false,
        message: "Pengiriman struk email sedang dinonaktifkan di Pengaturan.",
        error: "Pengiriman struk email dinonaktifkan.",
      }
    }

    const senderEmail = emailConfig?.senderEmail || settings.company?.email || ""
    const senderName = emailConfig?.senderName || settings.receipt?.headerLine || settings.company?.name || "OperoPOS Farma"
    const gmailAppPassword = (emailConfig?.gmailAppPassword || "").replace(/\s+/g, "")

    if (!senderEmail || !gmailAppPassword) {
      console.warn("Kredensial Gmail SMTP belum diisi di Pengaturan, beralih ke simulasi log lokal.")
      this.saveLocalEmailLog(params, "simulated")
      return {
        success: true,
        simulated: true,
        message: `Struk dicatat lokal (Gmail pengirim atau Sandi Aplikasi belum diatur di menu Pengaturan).`,
      }
    }

    const htmlContent = this.generateReceiptHtml({
      ...params,
      pharmacyName: senderName,
      pharmacyAddress: settings.company?.address || params.pharmacyAddress,
      pharmacyPhone: settings.company?.phone || params.pharmacyPhone,
    })

    try {
      // Panggil Supabase Edge Function 'send-receipt-email'
      const { data, error } = await supabase.functions.invoke("send-receipt-email", {
        body: {
          to: params.to,
          subject: `Struk Pembelian Apotek #${params.orderNumber} - ${senderName}`,
          html: htmlContent,
          senderEmail,
          senderName,
          gmailAppPassword,
          orderNumber: params.orderNumber,
          receiptNumber: params.receiptNumber,
          total: params.total,
        },
      })

      if (error || (data && data.error)) {
        const errorMsg = error?.message || data?.error || "Gagal mengirimkan email."
        console.warn("Gagal kirim email via Edge Function:", errorMsg)
        this.saveLocalEmailLog(params, "simulated")
        return {
          success: false,
          error: errorMsg,
          message: `Gagal mengirim email: ${errorMsg}`,
        }
      }

      this.saveLocalEmailLog(params, "sent")
      return {
        success: true,
        message: `Struk berhasil dikirimkan ke ${params.to} melalui Gmail ${senderEmail}.`,
        simulated: false,
      }
    } catch (err: any) {
      console.warn("Koneksi pengiriman email:", err)
      this.saveLocalEmailLog(params, "queued")
      return {
        success: false,
        error: err?.message || "Kendala koneksi pengiriman email.",
        message: `Gagal menghubungkan ke server pengirim email.`,
      }
    }
  },

  /**
   * Mengirim email tes untuk memastikan kredensial Gmail SMTP valid
   */
  async testEmailConnection(toEmail: string): Promise<SendEmailResult> {
    const settings = settingsService.getSettings()
    const emailConfig = settings.email
    const senderEmail = emailConfig?.senderEmail || settings.company?.email || ""
    const senderName = emailConfig?.senderName || settings.company?.name || "OperoPOS Farma"
    const gmailAppPassword = (emailConfig?.gmailAppPassword || "").replace(/\s+/g, "")

    if (!senderEmail || !gmailAppPassword) {
      return {
        success: false,
        error: "Alamat Gmail dan Sandi Aplikasi (16 digit) wajib diisi terlebih dahulu.",
        message: "Alamat Gmail dan Sandi Aplikasi (16 digit) wajib diisi terlebih dahulu.",
      }
    }

    const testHtml = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: sans-serif; background: #f8fafc; padding: 24px; color: #1e293b;">
        <div style="max-width: 460px; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 20px;">
          <h2 style="color: #059669; margin-top: 0;">Uji Coba Koneksi Gmail SMTP Berhasil</h2>
          <p>Halo, ini adalah email uji coba dari sistem <strong>OperoPOS</strong> apotek Anda.</p>
          <div style="background: #f1f5f9; padding: 12px; border-radius: 6px; font-size: 13px; line-height: 1.6;">
            <div><strong>Nama Pengirim:</strong> ${senderName}</div>
            <div><strong>Email Pengirim:</strong> ${senderEmail}</div>
            <div><strong>Waktu Pengujian:</strong> ${new Date().toLocaleString("id-ID")}</div>
          </div>
          <p style="font-size: 13px; color: #64748b; margin-bottom: 0;">Koneksi Gmail SMTP apotek Anda sudah aktif dan siap mengirimkan struk kasir digital ke pelanggan!</p>
        </div>
      </body>
      </html>
    `

    try {
      const { data, error } = await supabase.functions.invoke("send-receipt-email", {
        body: {
          to: toEmail,
          subject: `[Uji Coba Berhasil] Koneksi Gmail SMTP OperoPOS - ${senderName}`,
          html: testHtml,
          senderEmail,
          senderName,
          gmailAppPassword,
        },
      })

      if (error || (data && data.error)) {
        const errorMsg = error?.message || data?.error || "Gagal menghubungkan ke Gmail SMTP."
        return {
          success: false,
          error: errorMsg,
          message: errorMsg,
        }
      }

      return {
        success: true,
        message: `Email uji coba berhasil dikirim ke ${toEmail}! Koneksi Gmail SMTP apotek aktif.`,
      }
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || "Gagal mengirim email uji coba.",
        message: err?.message || "Gagal mengirim email uji coba.",
      }
    }
  },

  /**
   * Catat riwayat pengiriman email ke memori lokal browser
   */
  saveLocalEmailLog(params: SendReceiptEmailParams, status: "sent" | "simulated" | "queued") {
    try {
      const logs = JSON.parse(localStorage.getItem("operopos_email_receipt_logs") || "[]")
      logs.unshift({
        id: `email-${Date.now()}`,
        to: params.to,
        orderNumber: params.orderNumber,
        receiptNumber: params.receiptNumber,
        total: params.total,
        timestamp: new Date().toISOString(),
        status,
      })
      // Simpan maksimal 50 log terakhir
      localStorage.setItem("operopos_email_receipt_logs", JSON.stringify(logs.slice(0, 50)))
    } catch (_) {
      // Ignore storage quota
    }
  },
}

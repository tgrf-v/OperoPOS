import { supabase } from "@/lib/supabase"
import type { PosRegister, PosOrder, PosSession, PosPaymentRecord, PaymentMethodType } from "@/components/modules/pos/types"
import { productsService } from "./productsService"
import { memoryCache } from "./cache"

const INITIAL_SESSIONS: PosSession[] = [
  {
    id: "sess-00375",
    sessionNumber: "POS/2026/10/00375",
    registerId: "1",
    registerName: "Shop Utama (Lantai 1)",
    responsibleName: "Apoteker Budi S.",
    openingDate: "07/10/2026 08:00",
    openingBalance: 200000,
    closingDate: "07/10/2026 15:30",
    closingBalance: 1450000,
    cashSales: 1250000,
    nonCashSales: 1840000,
    totalSales: 3090000,
    difference: 0,
    ordersCount: 24,
    status: "closed",
    notes: "Shift 1 selesai. Uang kas fisik sesuai dengan sistem (Pas Rp 0).",
  },
  {
    id: "sess-00376",
    sessionNumber: "POS/2026/10/00376",
    registerId: "1",
    registerName: "Shop Utama (Lantai 1)",
    responsibleName: "Siti Rahma (Kasir Shift 2)",
    openingDate: "07/10/2026 15:35",
    openingBalance: 200000,
    cashSales: 450000,
    nonCashSales: 780000,
    totalSales: 1230000,
    ordersCount: 11,
    status: "opened",
    notes: "Shift 2 sedang berjalan.",
  },
  {
    id: "sess-00374",
    sessionNumber: "POS/2026/10/00374",
    registerId: "2",
    registerName: "Shop Resep & VIP",
    responsibleName: "apt. Dewi Sartika",
    openingDate: "06/10/2026 09:00",
    openingBalance: 300000,
    closingDate: "06/10/2026 21:00",
    closingBalance: 2750000,
    cashSales: 2450000,
    nonCashSales: 4120000,
    totalSales: 6570000,
    difference: 0,
    ordersCount: 38,
    status: "closed",
    notes: "Shift malam selesai. Setoran kas malam telah dimasukkan ke brankas.",
  },
]

const INITIAL_PAYMENTS: PosPaymentRecord[] = [
  {
    id: "pay-101",
    paymentDate: "07/10/2026 16:42",
    orderNumber: "POS-1002",
    receiptNumber: "POS/20261007-1002",
    method: "qris",
    methodLabel: "QRIS Apotek",
    amount: 145000,
    cashierName: "Siti Rahma (Kasir Shift 2)",
    sessionId: "sess-00376",
    status: "completed",
  },
  {
    id: "pay-102",
    paymentDate: "07/10/2026 16:15",
    orderNumber: "POS-1001",
    receiptNumber: "POS/20261007-1001",
    method: "cash",
    methodLabel: "Tunai (Laci Kas)",
    amount: 85000,
    cashierName: "Siti Rahma (Kasir Shift 2)",
    sessionId: "sess-00376",
    status: "completed",
  },
  {
    id: "pay-103",
    paymentDate: "07/10/2026 15:55",
    orderNumber: "POS-1000",
    receiptNumber: "POS/20261007-1000",
    method: "halodoc",
    methodLabel: "Halodoc Merchant",
    amount: 220000,
    cashierName: "Siti Rahma (Kasir Shift 2)",
    sessionId: "sess-00376",
    status: "completed",
  },
  {
    id: "pay-104",
    paymentDate: "07/10/2026 14:20",
    orderNumber: "POS-0999",
    receiptNumber: "POS/20261007-0999",
    method: "transfer",
    methodLabel: "Transfer Bank (BCA)",
    amount: 450000,
    cashierName: "Apoteker Budi S.",
    sessionId: "sess-00375",
    status: "completed",
  },
  {
    id: "pay-105",
    paymentDate: "07/10/2026 13:10",
    orderNumber: "POS-0998",
    receiptNumber: "POS/20261007-0998",
    method: "bu_doctor",
    methodLabel: "Bu Doctor Telemedicine",
    amount: 180000,
    cashierName: "Apoteker Budi S.",
    sessionId: "sess-00375",
    status: "completed",
  },
  {
    id: "pay-106",
    paymentDate: "07/10/2026 11:35",
    orderNumber: "POS-0997",
    receiptNumber: "POS/20261007-0997",
    method: "bu_apotek",
    methodLabel: "Bu Apotek Order",
    amount: 95000,
    cashierName: "Apoteker Budi S.",
    sessionId: "sess-00375",
    status: "completed",
  },
]

export const posService = {
  // Ambil data register kasir dari Supabase (dengan in-memory caching)
  async getRegisters(): Promise<PosRegister[]> {
    const cached = memoryCache.get<PosRegister[]>("pos_registers")
    if (cached) {
      return cached
    }

    const { data, error } = await supabase
      .from("pengaturan_kasir")
      .select("*")
      .order("id", { ascending: true })

    if (error || !data || data.length === 0) {
      const fallback: PosRegister[] = [
        {
          id: "1",
          name: "Shop Utama (Lantai 1)",
          status: "opened",
          responsibleId: "emp-1",
          responsibleName: "Siti Rahma (Kasir Shift 2)",
          lastClosingDate: "Hari Ini, 15:30",
          lastClosingBalance: 1450000,
          currentOpeningBalance: 200000,
          currentSessionId: "sess-00376",
          currentSessionStartedAt: "Hari Ini, 15:35 WIB",
          todaySales: 1230000,
          todayOrdersCount: 11,
          salesHistory: [
            { date: "01/10", amount: 1250000, ordersCount: 14 },
            { date: "02/10", amount: 1850000, ordersCount: 19 },
            { date: "03/10", amount: 2100000, ordersCount: 22 },
            { date: "04/10", amount: 1650000, ordersCount: 18 },
            { date: "05/10", amount: 2400000, ordersCount: 25 },
            { date: "06/10", amount: 3090000, ordersCount: 29 },
            { date: "07/10", amount: 1230000, ordersCount: 11 },
          ],
        },
        {
          id: "2",
          name: "Shop Resep & VIP",
          status: "closed",
          responsibleId: "emp-2",
          responsibleName: "apt. Dewi Sartika",
          lastClosingDate: "Kemarin, 21:00",
          lastClosingBalance: 2750000,
          currentOpeningBalance: 300000,
          todaySales: 0,
          todayOrdersCount: 0,
          salesHistory: [],
        },
      ]
      memoryCache.set("pos_registers", fallback)
      return fallback
    }

    const result: PosRegister[] = data.map((row) => ({
      id: String(row.id),
      name: row.nama_terminal_kasir,
      status: (row.status_aktif as "opened" | "closed") || "opened",
      responsibleId: "emp-1",
      responsibleName: row.nama_penanggung_jawab || "Kasir Apotek",
      lastClosingDate: row.tanggal_penutupan_terakhir || "Kemarin, 21:00",
      lastClosingBalance: Number(row.saldo_penutupan_terakhir || 200000),
      currentOpeningBalance: Number(row.saldo_awal_default || 200000),
      currentSessionId: "sess-00376",
      todaySales: 1230000,
      todayOrdersCount: 11,
    }))

    memoryCache.set("pos_registers", result)
    return result
  },

  // Buka sesi kasir baru (Skenario A Shift)
  async openSession(
    registerId: string,
    openingBalance: number,
    responsibleName: string
  ): Promise<PosSession> {
    const numericId = Number(registerId)
    const newSessionId = `sess-${Date.now()}`
    const sessionNum = `POS/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, "0")}/${String(Date.now()).slice(-4)}`
    const nowStr = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date())

    const newSession: PosSession = {
      id: newSessionId,
      sessionNumber: sessionNum,
      registerId,
      registerName: registerId === "1" ? "Shop Utama (Lantai 1)" : "Shop Resep & VIP",
      responsibleName,
      openingDate: nowStr,
      openingBalance,
      cashSales: 0,
      nonCashSales: 0,
      totalSales: 0,
      ordersCount: 0,
      status: "opened",
      notes: `Sesi kasir baru dibuka oleh ${responsibleName}.`,
    }

    // Update sessions storage
    const currentSessions = await this.getSessions()
    const updatedSessions = [newSession, ...currentSessions]
    try {
      localStorage.setItem("opero_pos_sessions", JSON.stringify(updatedSessions))
    } catch {}
    memoryCache.set("pos_sessions", updatedSessions)

    if (!isNaN(numericId)) {
      await supabase
        .from("pengaturan_kasir")
        .update({
          status_aktif: "opened",
          nama_penanggung_jawab: responsibleName,
          saldo_awal_default: openingBalance,
        })
        .eq("id", numericId)

      await supabase.from("sesi_kasir").insert({
        pengaturan_kasir_id: numericId,
        nama_kasir: responsibleName,
        status_sesi: "opened",
        kas_modal_awal: openingBalance,
        total_penjualan: 0,
      })
    }

    memoryCache.invalidate("pos_registers")
    return newSession
  },

  // Tutup sesi kasir & rekonsiliasi kas (Skenario A Shift)
  async closeSession(
    registerId: string,
    closingBalance: number,
    notes?: string
  ): Promise<boolean> {
    const numericId = Number(registerId)
    const nowStr = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date())

    // Update active session
    const currentSessions = await this.getSessions()
    const updatedSessions = currentSessions.map((sess) => {
      if (sess.registerId === registerId && sess.status === "opened") {
        const expectedCash = sess.openingBalance + sess.cashSales
        const diff = closingBalance - expectedCash
        return {
          ...sess,
          status: "closed" as const,
          closingDate: nowStr,
          closingBalance,
          difference: diff,
          notes: notes || (diff === 0 ? "Rekonsiliasi kas pas (Rp 0)." : `Selisih kas: Rp ${diff.toLocaleString("id-ID")}`),
        }
      }
      return sess
    })

    try {
      localStorage.setItem("opero_pos_sessions", JSON.stringify(updatedSessions))
    } catch {}
    memoryCache.set("pos_sessions", updatedSessions)

    if (!isNaN(numericId)) {
      await supabase
        .from("pengaturan_kasir")
        .update({
          status_aktif: "closed",
          saldo_penutupan_terakhir: closingBalance,
          tanggal_penutupan_terakhir: nowStr,
        })
        .eq("id", numericId)
    }

    memoryCache.invalidate("pos_registers")
    return true
  },

  // Ambil daftar riwayat sesi kasir (Odoo Session View)
  async getSessions(): Promise<PosSession[]> {
    const cached = memoryCache.get<PosSession[]>("pos_sessions")
    if (cached) return cached

    try {
      const stored = localStorage.getItem("opero_pos_sessions")
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryCache.set("pos_sessions", parsed)
          return parsed
        }
      }
    } catch {}

    memoryCache.set("pos_sessions", INITIAL_SESSIONS)
    return INITIAL_SESSIONS
  },

  // Ambil buku riwayat pembayaran per transaksi kasir (Odoo pos.payment View)
  async getPayments(): Promise<PosPaymentRecord[]> {
    const cached = memoryCache.get<PosPaymentRecord[]>("pos_payments")
    if (cached) return cached

    try {
      const stored = localStorage.getItem("opero_pos_payments")
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryCache.set("pos_payments", parsed)
          return parsed
        }
      }
    } catch {}

    memoryCache.set("pos_payments", INITIAL_PAYMENTS)
    return INITIAL_PAYMENTS
  },

  // Simpan transaksi penjualan kasir lengkap ke Supabase & buku pembayaran
  async saveTransaction(params: {
    order: PosOrder
    receiptNumber: string
    subtotal: number
    tax: number
    total: number
    cashTendered: number
    changeDue: number
    paymentMethod: PaymentMethodType
    cashierName: string
    customerEmail?: string
  }): Promise<boolean> {
    const {
      order,
      receiptNumber,
      subtotal,
      tax,
      total,
      cashTendered,
      changeDue,
      paymentMethod,
      cashierName,
      customerEmail,
    } = params

    const nowStr = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date())

    const methodLabels: Record<PaymentMethodType, string> = {
      cash: "Tunai (Laci Kas)",
      qris: "QRIS Apotek",
      transfer: "Transfer Bank (BCA)",
      halodoc: "Halodoc Merchant",
      bu_doctor: "Bu Doctor Telemedicine",
      bu_apotek: "Bu Apotek Order",
    }

    // Catat ke buku pembayaran (pos.payment)
    const newPayment: PosPaymentRecord = {
      id: `pay-${Date.now()}`,
      paymentDate: nowStr,
      orderNumber: order.orderNumber,
      receiptNumber,
      method: paymentMethod,
      methodLabel: methodLabels[paymentMethod] || paymentMethod,
      amount: total,
      cashierName,
      sessionId: "sess-00376",
      status: "completed",
    }

    const currentPayments = await this.getPayments()
    const updatedPayments = [newPayment, ...currentPayments]
    try {
      localStorage.setItem("opero_pos_payments", JSON.stringify(updatedPayments))
    } catch {}
    memoryCache.set("pos_payments", updatedPayments)

    // Update sesi yang sedang berjalan (omzet dan order count)
    const sessions = await this.getSessions()
    const updatedSessions = sessions.map((s) => {
      if (s.status === "opened") {
        const isCash = paymentMethod === "cash"
        return {
          ...s,
          cashSales: s.cashSales + (isCash ? total : 0),
          nonCashSales: s.nonCashSales + (isCash ? 0 : total),
          totalSales: s.totalSales + total,
          ordersCount: s.ordersCount + 1,
        }
      }
      return s
    })
    try {
      localStorage.setItem("opero_pos_sessions", JSON.stringify(updatedSessions))
    } catch {}
    memoryCache.set("pos_sessions", updatedSessions)

    // Simpan ke Supabase jika terhubung
    try {
      const { data: trx } = await supabase
        .from("transaksi_kasir")
        .insert({
          nomor_struk: receiptNumber,
          nomor_order: order.orderNumber,
          nama_pelanggan: order.customerName,
          nama_kasir: cashierName,
          mode_tarif: order.pricingMode || "non_resep",
          subtotal: subtotal,
          pajak_ppn: tax,
          total_belanja: total,
          total_dibayar: paymentMethod === "cash" ? cashTendered : total,
          uang_kembali: changeDue,
          metode_bayar: paymentMethod,
          email_pelanggan: customerEmail || null,
          catatan_resep: order.note || null,
          status_transaksi: "paid",
        })
        .select("id")
        .single()

      if (trx) {
        for (const item of order.items) {
          const lineSubtotal = item.unitPrice * (1 - item.discountPercent / 100) * item.qty
          const numericProductId = Number(item.product.id)

          await supabase.from("baris_transaksi_kasir").insert({
            transaksi_kasir_id: trx.id,
            produk_id: isNaN(numericProductId) ? null : numericProductId,
            nama_produk: item.product.name,
            jumlah_item: item.qty,
            satuan_uom: item.product.uom,
            harga_satuan: item.unitPrice,
            diskon_persen: item.discountPercent,
            subtotal: lineSubtotal,
          })

          if (!isNaN(numericProductId)) {
            await productsService.decrementStock(numericProductId, item.qty)
          }
        }
      }
    } catch (err) {
      console.warn("Gagal menyimpan ke Supabase (offline/mock mode):", err)
    }

    memoryCache.invalidate("pos_registers")
    memoryCache.invalidate("products")
    memoryCache.invalidate("pos_transactions")
    return true
  },

  // Ambil data transaksi penjualan kasir (riil dari Supabase)
  async getTransactions(): Promise<any[]> {
    const cached = memoryCache.get<any[]>("pos_transactions")
    if (cached) return cached

    const { data, error } = await supabase
      .from("transaksi_kasir")
      .select(`
        *,
        baris_transaksi_kasir (*)
      `)
      .order("created_at", { ascending: false })

    if (error || !data || data.length === 0) {
      return []
    }

    memoryCache.set("pos_transactions", data)
    return data
  },
}

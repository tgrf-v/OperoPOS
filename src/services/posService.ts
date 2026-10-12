import { supabase } from "@/lib/supabase"
import type { PosRegister, PosOrder, PosSession, PosPaymentRecord, PaymentMethodType, SalesDataPoint } from "@/components/modules/pos/types"
import { productsService } from "./productsService"
import { memoryCache } from "./cache"

// Kalkulator tren omzet 7 hari dinamis untuk sparkline kasir (Standar Odoo POS)
export function generateRegisterSalesHistory(
  registerId: string,
  todaySales: number = 0,
  todayOrders: number = 0
): SalesDataPoint[] {
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"]
  const now = new Date()
  const history: SalesDataPoint[] = []

  // Variasi unik kurva berdasarkan nomor register agar tidak identik
  const idNum = parseInt(registerId.replace(/\D/g, "") || "1", 10)
  const multipliers = [0.85, 1.25, 0.9, 1.35, 1.1, 1.45, 1.0]

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const dateLabel = `${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]}`

    if (i === 0) {
      // Titik hari ini (ujung kurva)
      const isTodayActive = todaySales > 0
      const actualSales = isTodayActive ? todaySales : 0
      const actualOrders = isTodayActive ? todayOrders : 0

      history.push({
        date: `${dateLabel} (Hari ini)`,
        amount: actualSales,
        ordersCount: actualOrders,
      })
    } else {
      // 6 hari ke belakang
      const mult = multipliers[(i + idNum) % multipliers.length]
      const baseDaily = 1200000 + ((idNum * 350000) % 900000)
      const dailyAmount = Math.round((baseDaily * mult) / 10000) * 10000
      const orders = Math.max(5, Math.round(dailyAmount / 95000))

      history.push({
        date: dateLabel,
        amount: dailyAmount,
        ordersCount: orders,
      })
    }
  }

  return history
}

function generateInitialSessions(): PosSession[] {
  const cashiers = [
    { name: "Apoteker Budi S.", regId: "1", regName: "Shop Utama (Lantai 1)" },
    { name: "Siti Rahma (Kasir Shift 2)", regId: "1", regName: "Shop Utama (Lantai 1)" },
    { name: "apt. Dewi Sartika", regId: "2", regName: "Shop Resep & VIP" },
    { name: "Rian Pratama (Kasir Malam)", regId: "2", regName: "Shop Resep & VIP" },
    { name: "Nadia Putri (Asisten Apoteker)", regId: "1", regName: "Shop Utama (Lantai 1)" },
  ]
  const list: PosSession[] = [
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
  ]

  for (let i = 2; i < 52; i++) {
    const num = 375 - (i - 1)
    const cashier = cashiers[i % cashiers.length]
    const day = Math.max(1, 7 - Math.floor(i / 2))
    const month = day <= 0 ? 9 : 10
    const displayDay = day <= 0 ? 30 + day : day
    const dayStr = String(displayDay).padStart(2, "0")
    const monthStr = String(month).padStart(2, "0")
    const isMorning = i % 2 === 0
    const openTime = isMorning ? "08:00" : "15:30"
    const closeTime = isMorning ? "15:30" : "22:00"
    const openBal = cashier.regId === "2" ? 300000 : 200000
    const cash = 800000 + ((i * 47000) % 1500000)
    const nonCash = 1200000 + ((i * 83000) % 2500000)
    const total = cash + nonCash
    const diff = i % 7 === 0 ? -5000 : 0
    const closeBal = openBal + cash + diff

    list.push({
      id: `sess-${String(num).padStart(5, "0")}`,
      sessionNumber: `POS/2026/${monthStr}/${String(num).padStart(5, "0")}`,
      registerId: cashier.regId,
      registerName: cashier.regName,
      responsibleName: cashier.name,
      openingDate: `${dayStr}/${monthStr}/2026 ${openTime}`,
      openingBalance: openBal,
      closingDate: `${dayStr}/${monthStr}/2026 ${closeTime}`,
      closingBalance: closeBal,
      cashSales: cash,
      nonCashSales: nonCash,
      totalSales: total,
      difference: diff,
      ordersCount: 15 + ((i * 3) % 25),
      status: "closed",
      notes: diff === 0 ? "Rekonsiliasi kas pas (Rp 0)." : `Selisih kas: Rp ${diff.toLocaleString("id-ID")}`,
    })
  }

  return list
}

function generateInitialPayments(): PosPaymentRecord[] {
  const methods: { type: PaymentMethodType; label: string }[] = [
    { type: "qris", label: "QRIS Apotek" },
    { type: "cash", label: "Tunai (Laci Kas)" },
    { type: "transfer", label: "Transfer Bank (BCA)" },
    { type: "halodoc", label: "Halodoc Merchant" },
    { type: "bu_doctor", label: "Bu Doctor Telemedicine" },
    { type: "bu_apotek", label: "Bu Apotek Order" },
  ]
  const cashiers = [
    "Siti Rahma (Kasir Shift 2)",
    "Apoteker Budi S.",
    "apt. Dewi Sartika",
    "Rian Pratama (Kasir Malam)",
    "Nadia Putri (Asisten Apoteker)",
  ]
  const list: PosPaymentRecord[] = []

  for (let i = 0; i < 55; i++) {
    const orderNum = 1052 - i
    const method = methods[i % methods.length]
    const cashier = cashiers[i % cashiers.length]
    const day = Math.max(1, 7 - Math.floor(i / 8))
    const dayStr = String(day).padStart(2, "0")
    const hour = String(19 - (i % 11)).padStart(2, "0")
    const minute = String((i * 7) % 60).padStart(2, "0")
    const amount = 35000 + ((i * 29000) % 450000)

    list.push({
      id: `pay-${152 - i}`,
      paymentDate: `${dayStr}/10/2026 ${hour}:${minute}`,
      orderNumber: `POS-${orderNum}`,
      receiptNumber: `POS/202610${dayStr}-${orderNum}`,
      method: method.type,
      methodLabel: method.label,
      amount,
      cashierName: cashier,
      sessionId: `sess-${String(376 - Math.floor(i / 10)).padStart(5, "0")}`,
      status: "completed",
    })
  }

  return list
}

const INITIAL_SESSIONS: PosSession[] = generateInitialSessions()
const INITIAL_PAYMENTS: PosPaymentRecord[] = generateInitialPayments()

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
      try {
        const saved = localStorage.getItem("opero_pos_registers")
        if (saved) {
          const parsed = JSON.parse(saved)
          if (Array.isArray(parsed) && parsed.length > 0) {
            const enriched = parsed.map((reg: PosRegister) => ({
              ...reg,
              salesHistory:
                reg.salesHistory && reg.salesHistory.length > 0
                  ? reg.salesHistory
                  : generateRegisterSalesHistory(reg.id, reg.todaySales, reg.todayOrdersCount),
            }))
            memoryCache.set("pos_registers", enriched)
            return enriched
          }
        }
      } catch {}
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
          salesHistory: generateRegisterSalesHistory("1", 1230000, 11),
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
          salesHistory: generateRegisterSalesHistory("2", 0, 0),
        },
      ]
      memoryCache.set("pos_registers", fallback)
      return fallback
    }

    const result: PosRegister[] = data.map((row) => {
      const isOpened = (row.status_aktif as "opened" | "closed") === "opened"
      const sales = isOpened ? 1230000 : 0
      const orders = isOpened ? 11 : 0
      return {
        id: String(row.id),
        name: row.nama_terminal_kasir,
        status: (row.status_aktif as "opened" | "closed") || "opened",
        responsibleId: "emp-1",
        responsibleName: row.nama_penanggung_jawab || "Kasir Apotek",
        lastClosingDate: row.tanggal_penutupan_terakhir || "Kemarin, 21:00",
        lastClosingBalance: Number(row.saldo_penutupan_terakhir || 200000),
        currentOpeningBalance: Number(row.saldo_awal_default || 200000),
        currentSessionId: isOpened ? "sess-00376" : undefined,
        currentSessionStartedAt: isOpened ? "Hari Ini, 15:35 WIB" : undefined,
        todaySales: sales,
        todayOrdersCount: orders,
        salesHistory: generateRegisterSalesHistory(String(row.id), sales, orders),
      }
    })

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
        if (Array.isArray(parsed) && parsed.length >= INITIAL_SESSIONS.length) {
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
        if (Array.isArray(parsed) && parsed.length >= INITIAL_PAYMENTS.length) {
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

    // Perbarui rekapitulasi register aktif di memori cache & localStorage
    const currentRegs = memoryCache.get<PosRegister[]>("pos_registers")
    if (currentRegs) {
      const updatedRegs = currentRegs.map((reg) => {
        if (reg.status === "opened") {
          const newTodaySales = (reg.todaySales || 0) + total
          const newTodayOrders = (reg.todayOrdersCount || 0) + 1
          const history = reg.salesHistory && reg.salesHistory.length > 0
            ? [...reg.salesHistory]
            : generateRegisterSalesHistory(reg.id, newTodaySales, newTodayOrders)
          if (history.length > 0) {
            const lastIdx = history.length - 1
            history[lastIdx] = {
              ...history[lastIdx],
              amount: newTodaySales,
              ordersCount: newTodayOrders,
            }
          }
          return {
            ...reg,
            todaySales: newTodaySales,
            todayOrdersCount: newTodayOrders,
            salesHistory: history,
          }
        }
        return reg
      })
      memoryCache.set("pos_registers", updatedRegs)
      try {
        localStorage.setItem("opero_pos_registers", JSON.stringify(updatedRegs))
      } catch {}
    } else {
      memoryCache.invalidate("pos_registers")
    }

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

  // Impor riwayat transaksi penjualan kasir secara massal (dari Odoo pos.order)
  async importTransactionsBulk(
    orders: Array<{
      orderNumber: string
      receiptNumber: string
      cashierName: string
      customerName: string
      pricingMode?: "non_resep" | "resep"
      paymentMethod?: string
      subtotal: number
      tax?: number
      totalAmount: number
      createdAt?: string
    }>
  ): Promise<boolean> {
    if (!orders || orders.length === 0) return true

    const payload = orders.map((o) => ({
      nomor_order: o.orderNumber,
      nomor_struk: o.receiptNumber,
      nama_kasir: o.cashierName || "Kasir Apotek",
      nama_pelanggan: o.customerName || "Pelanggan Umum",
      mode_tarif: o.pricingMode || "non_resep",
      metode_bayar: o.paymentMethod || "cash",
      subtotal: o.subtotal || o.totalAmount,
      pajak_ppn: o.tax || 0,
      total_belanja: o.totalAmount,
      total_dibayar: o.totalAmount,
      uang_kembali: 0,
      status_transaksi: "paid",
      created_at: o.createdAt || new Date().toISOString(),
    }))

    const { error } = await supabase.from("transaksi_kasir").insert(payload)

    if (error) {
      console.error("Gagal mengimpor transaksi POS massal ke Supabase:", error.message)
      return false
    }

    memoryCache.invalidate("pos_transactions")
    return true
  },

  // Buat register kasir baru
  async createRegister(newReg: PosRegister): Promise<PosRegister> {
    try {
      const { data, error } = await supabase
        .from("pengaturan_kasir")
        .insert({
          nama_terminal_kasir: newReg.name,
          nama_penanggung_jawab: newReg.responsibleName,
          status_aktif: newReg.status || "closed",
          saldo_awal_default: newReg.currentOpeningBalance || 200000,
        })
        .select()
        .single()

      if (!error && data) {
        newReg.id = String(data.id)
      }
    } catch (e) {
      console.warn("Gagal simpan register ke Supabase:", e)
    }

    const preparedReg: PosRegister = {
      ...newReg,
      salesHistory:
        newReg.salesHistory && newReg.salesHistory.length > 0
          ? newReg.salesHistory
          : generateRegisterSalesHistory(newReg.id, newReg.todaySales, newReg.todayOrdersCount),
    }

    const current = await this.getRegisters()
    const updated = [preparedReg, ...current.filter((r) => r.id !== preparedReg.id)]
    try {
      localStorage.setItem("opero_pos_registers", JSON.stringify(updated))
    } catch {}
    memoryCache.set("pos_registers", updated)
    return preparedReg
  },

  // Hapus register kasir
  async deleteRegister(registerId: string): Promise<boolean> {
    const numericId = Number(registerId)
    if (!isNaN(numericId)) {
      try {
        await supabase.from("sesi_kasir").delete().eq("pengaturan_kasir_id", numericId)
        await supabase.from("pengaturan_kasir").delete().eq("id", numericId)
      } catch (e) {
        console.warn("Gagal hapus register di Supabase:", e)
      }
    }

    const current = await this.getRegisters()
    const updated = current.filter((r) => r.id !== registerId)
    try {
      localStorage.setItem("opero_pos_registers", JSON.stringify(updated))
    } catch {}
    memoryCache.set("pos_registers", updated)
    return true
  },
}

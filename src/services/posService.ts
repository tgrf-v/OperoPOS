import { supabase } from "@/lib/supabase"
import type { PosRegister, PosOrder } from "@/components/modules/pos/types"
import { productsService } from "./productsService"
import { memoryCache } from "./cache"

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

    if (error) {
      console.error("Gagal mengambil data kasir dari Supabase:", error.message)
      return []
    }

    const result: PosRegister[] = (data || []).map((row) => ({
      id: String(row.id),
      name: row.nama_terminal_kasir,
      status: (row.status_aktif as "opened" | "closed") || "opened",
      responsibleId: "emp-1",
      responsibleName: row.nama_penanggung_jawab || "Kasir Apotek",
      lastClosingDate: row.tanggal_penutupan_terakhir || "Kemarin, 21:00",
      lastClosingBalance: Number(row.saldo_penutupan_terakhir || 200000),
      currentOpeningBalance: Number(row.saldo_awal_default || 200000),
    }))

    memoryCache.set("pos_registers", result)
    return result
  },

  // Buka sesi kasir baru
  async openSession(
    registerId: string,
    openingBalance: number,
    responsibleName: string
  ): Promise<boolean> {
    const numericId = Number(registerId)
    if (isNaN(numericId)) return false

    // Update pengaturan kasir
    await supabase
      .from("pengaturan_kasir")
      .update({
        status_aktif: "opened",
        nama_penanggung_jawab: responsibleName,
        saldo_awal_default: openingBalance,
      })
      .eq("id", numericId)

    // Catat ke tabel sesi_kasir
    const { error: sessionErr } = await supabase.from("sesi_kasir").insert({
      pengaturan_kasir_id: numericId,
      nama_kasir: responsibleName,
      status_sesi: "opened",
      kas_modal_awal: openingBalance,
      total_penjualan: 0,
    })

    memoryCache.invalidate("pos_registers")
    return !sessionErr
  },

  // Tutup sesi kasir & rekonsiliasi
  async closeSession(
    registerId: string,
    closingBalance: number
  ): Promise<boolean> {
    const numericId = Number(registerId)
    if (isNaN(numericId)) return false

    const nowStr = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date())

    const { error } = await supabase
      .from("pengaturan_kasir")
      .update({
        status_aktif: "closed",
        saldo_penutupan_terakhir: closingBalance,
        tanggal_penutupan_terakhir: nowStr,
      })
      .eq("id", numericId)

    memoryCache.invalidate("pos_registers")
    return !error
  },

  // Simpan transaksi penjualan kasir lengkap ke Supabase
  async saveTransaction(params: {
    order: PosOrder
    receiptNumber: string
    subtotal: number
    tax: number
    total: number
    cashTendered: number
    changeDue: number
    paymentMethod: "cash" | "card"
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

    // 1. Simpan header transaksi kasir
    const { data: trx, error: trxErr } = await supabase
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

    if (trxErr || !trx) {
      console.error("Gagal menyimpan transaksi kasir:", trxErr?.message)
      return false
    }

    // 2. Simpan setiap baris obat & kurangi stok riil di database
    for (const item of order.items) {
      const lineSubtotal =
        item.unitPrice * (1 - item.discountPercent / 100) * item.qty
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

      // Potong stok produk
      if (!isNaN(numericProductId)) {
        await productsService.decrementStock(numericProductId, item.qty)
      }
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
      .order("dibuat_pada", { ascending: false })

    if (error) {
      console.warn("Gagal mengambil data transaksi kasir dari Supabase:", error.message)
      return []
    }

    const result = data || []
    memoryCache.set("pos_transactions", result)
    return result
  },
}

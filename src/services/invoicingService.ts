import { supabase } from "@/lib/supabase"
import type { Invoice } from "@/data/mockData"
import { memoryCache } from "./cache"

export const invoicingService = {
  // Ambil semua faktur & tagihan (dengan in-memory caching)
  async getInvoices(): Promise<Invoice[]> {
    const cached = memoryCache.get<Invoice[]>("invoices")
    if (cached) return cached

    const { data, error } = await supabase
      .from("faktur_tagihan")
      .select("*")
      .order("id", { ascending: false })

    if (error) {
      console.error("Gagal mengambil faktur dari Supabase:", error.message)
      return []
    }

    const result = (data || []).map((row) => ({
      id: String(row.id),
      invoiceNumber: row.nomor_faktur,
      type: (row.tipe_faktur as Invoice["type"]) || "customer_invoice",
      partnerName: row.nama_mitra,
      invoiceDate: row.tanggal_faktur || "",
      dueDate: row.tanggal_jatuh_tempo || "",
      totalAmount: Number(row.total_tagihan),
      paidAmount: Number(row.dibayar || 0),
      status: (row.status_faktur as Invoice["status"]) || "draft",
      paymentMethod: row.metode_pembayaran || undefined,
      threeWayMatched: Boolean(row.three_way_matched),
    }))

    memoryCache.set("invoices", result)
    return result
  },

  // Daftarkan pembayaran faktur
  async registerPayment(
    invoiceId: string,
    amount: number,
    method: string
  ): Promise<boolean> {
    const numericId = Number(invoiceId)
    if (isNaN(numericId)) return false

    // Ambil faktur saat ini
    const { data: inv, error: getErr } = await supabase
      .from("faktur_tagihan")
      .select("total_tagihan, dibayar")
      .eq("id", numericId)
      .single()

    if (getErr || !inv) return false

    const newPaid = Number(inv.dibayar || 0) + amount
    const total = Number(inv.total_tagihan)
    const newStatus = newPaid >= total ? "paid" : "partial"

    const { error: updErr } = await supabase
      .from("faktur_tagihan")
      .update({
        dibayar: newPaid,
        status_faktur: newStatus,
        metode_pembayaran: method,
      })
      .eq("id", numericId)

    if (updErr) return false

    // Catat ke tabel pembayaran
    const proofNo = `PAY/${Date.now().toString().slice(-6)}`
    await supabase.from("pembayaran").insert({
      faktur_id: numericId,
      nomor_bukti_bayar: proofNo,
      jumlah_bayar: amount,
      metode_pembayaran: method,
    })

    memoryCache.invalidate("invoices")
    return true
  },

  // Buat faktur pelanggan atau tagihan vendor baru
  async createInvoice(invoice: {
    invoiceNumber: string
    type: Invoice["type"]
    partnerId?: number
    partnerName: string
    invoiceDate: string
    dueDate: string
    totalAmount: number
    status?: Invoice["status"]
    purchaseOrderId?: number
    threeWayMatched?: boolean
    items?: Array<{
      productId?: number
      productName: string
      quantity: number
      unitPrice: number
      subtotal: number
    }>
  }): Promise<{ id: string } | null> {
    const { data, error } = await supabase
      .from("faktur_tagihan")
      .insert({
        nomor_faktur: invoice.invoiceNumber,
        tipe_faktur: invoice.type,
        pihak_rekanan_id: invoice.partnerId || null,
        pesanan_pembelian_id: invoice.purchaseOrderId || null,
        nama_mitra: invoice.partnerName,
        tanggal_faktur: invoice.invoiceDate,
        tanggal_jatuh_tempo: invoice.dueDate,
        total_tagihan: invoice.totalAmount,
        dibayar: 0,
        status_faktur: invoice.status || "draft",
        three_way_matched: invoice.threeWayMatched ?? false,
      })
      .select("id")
      .single()

    if (error || !data) {
      console.error("Gagal membuat faktur di Supabase:", error?.message)
      return null
    }

    const invoiceId = data.id

    // Jika ada baris faktur, simpan ke baris_faktur
    if (invoice.items && invoice.items.length > 0) {
      const lineRows = invoice.items.map((item) => ({
        faktur_id: invoiceId,
        produk_id: item.productId || null,
        nama_produk: item.productName,
        jumlah_barang: item.quantity,
        harga_satuan: item.unitPrice,
        subtotal: item.subtotal,
      }))

      const { error: lineErr } = await supabase.from("baris_faktur").insert(lineRows)
      if (lineErr) {
        console.warn("Gagal menyimpan baris faktur:", lineErr.message)
      }
    }

    memoryCache.invalidate("invoices")
    return { id: String(invoiceId) }
  },

  // Perbarui status faktur (draf -> posted/cancelled)
  async updateInvoiceStatus(
    invoiceId: string | number,
    status: Invoice["status"]
  ): Promise<boolean> {
    const numericId = Number(invoiceId)
    if (isNaN(numericId)) return false

    const { error } = await supabase
      .from("faktur_tagihan")
      .update({ status_faktur: status })
      .eq("id", numericId)

    if (error) {
      console.error("Gagal memperbarui status faktur:", error.message)
      return false
    }

    memoryCache.invalidate("invoices")
    return true
  },
}

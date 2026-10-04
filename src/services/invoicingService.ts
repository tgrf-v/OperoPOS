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
}

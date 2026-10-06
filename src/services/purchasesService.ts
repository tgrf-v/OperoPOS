import { supabase } from "@/lib/supabase"
import type { PurchaseOrder } from "@/data/mockData"
import { memoryCache } from "./cache"

export const purchasesService = {
  // Ambil semua purchase orders (dengan in-memory caching)
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    const cached = memoryCache.get<PurchaseOrder[]>("purchase_orders")
    if (cached) return cached

    const { data, error } = await supabase
      .from("pesanan_pembelian")
      .select(`
        *,
        kontak_rekanan ( nama_lengkap ),
        baris_pesanan_pembelian ( * )
      `)
      .order("id", { ascending: false })

    if (error) {
      console.error("Gagal mengambil PO dari Supabase:", error.message)
      return []
    }

    const result = (data || []).map((row: any) => ({
      id: String(row.id),
      orderNumber: row.nomor_pesanan,
      vendorId: String(row.pemasok_id),
      vendorName: row.kontak_rekanan?.nama_lengkap || "Pemasok PBF",
      orderDate: row.tanggal_pesanan || "",
      expectedArrival: row.perkiraan_tiba || "",
      totalAmount: Number(row.total_nominal || 0),
      status: (row.status_persetujuan as PurchaseOrder["status"]) || "draft",
      receiptStatus: (row.status_penerimaan as PurchaseOrder["receiptStatus"]) || "pending",
      billingStatus: (row.status_penagihan as PurchaseOrder["billingStatus"]) || "no_bill",
      items: (row.baris_pesanan_pembelian || []).map((item: any) => ({
        id: String(item.id),
        productId: String(item.produk_id),
        productName: item.nama_produk,
        orderedQty: Number(item.jumlah_dipesan),
        receivedQty: Number(item.jumlah_diterima || 0),
        billedQty: Number(item.jumlah_ditagih || 0),
        uom: item.satuan_uom || "Strip",
        unitPrice: Number(item.harga_satuan),
        subtotal: Number(item.subtotal),
      })),
    }))

    memoryCache.set("purchase_orders", result)
    return result
  },

  // Buat Purchase Order baru
  async createPurchaseOrder(po: {
    vendorId: number
    orderNumber: string
    expectedArrival: string
    totalAmount: number
    items: {
      productId: number
      productName: string
      orderedQty: number
      uom: string
      unitPrice: number
      subtotal: number
    }[]
  }): Promise<boolean> {
    const { data: created, error: poErr } = await supabase
      .from("pesanan_pembelian")
      .insert({
        pemasok_id: po.vendorId,
        nomor_pesanan: po.orderNumber,
        perkiraan_tiba: po.expectedArrival,
        status_persetujuan: "po_confirmed",
        status_penerimaan: "pending",
        status_penagihan: "no_bill",
        total_nominal: po.totalAmount,
      })
      .select("id")
      .single()

    if (poErr || !created) return false

    // Masukkan baris item PO
    for (const it of po.items) {
      await supabase.from("baris_pesanan_pembelian").insert({
        pesanan_id: created.id,
        produk_id: it.productId,
        nama_produk: it.productName,
        jumlah_dipesan: it.orderedQty,
        jumlah_diterima: 0,
        jumlah_ditagih: 0,
        satuan_uom: it.uom,
        harga_satuan: it.unitPrice,
        subtotal: it.subtotal,
      })
    }

    // Otomatis terbitkan surat jalan penerimaan barang di Gudang (Segitiga Emas Odoo)
    const sjNo = `WH/IN/${Date.now().toString().slice(-5)}`
    const { data: sjData } = await (supabase.from("surat_jalan_stok") as any)
      .insert({
        nomor_surat_jalan: sjNo,
        pesanan_pembelian_id: created.id,
        rekanan_id: po.vendorId,
        tipe_operasi: "incoming",
        status_pengiriman: "ready",
        tanggal_surat_jalan: new Date().toISOString().slice(0, 10),
      })
      .select("id")
      .single()

    if (sjData) {
      const sjRows = po.items.map((it) => ({
        surat_jalan_id: sjData.id,
        produk_id: it.productId,
        nama_produk: it.productName,
        jumlah_permintaan: it.orderedQty,
        jumlah_selesai: 0,
        satuan_uom: it.uom || "Strip",
      }))
      await (supabase.from("mutasi_barang") as any).insert(sjRows)
      memoryCache.invalidate("stock_receipts")
    }

    memoryCache.invalidate("purchase_orders")
    return true
  },

  // Perbarui status penagihan PO saat tagihan dibuat / dibayar
  async updateBillingStatus(poId: string | number, status: string): Promise<boolean> {
    const numId = Number(poId)
    if (isNaN(numId)) return false

    const { error } = await supabase
      .from("pesanan_pembelian")
      .update({ status_penagihan: status })
      .eq("id", numId)

    if (error) return false
    memoryCache.invalidate("purchase_orders")
    return true
  },

  // Perbarui dokumen PO di Supabase
  async updatePurchaseOrder(
    id: string | number,
    updates: {
      expectedArrival?: string
      totalAmount?: number
      status?: string
    }
  ): Promise<boolean> {
    const numId = Number(id)
    if (isNaN(numId)) return false

    const payload: Record<string, any> = {}
    if (updates.expectedArrival !== undefined) payload.perkiraan_tiba = updates.expectedArrival
    if (updates.totalAmount !== undefined) payload.total_nominal = updates.totalAmount
    if (updates.status !== undefined) payload.status_persetujuan = updates.status

    const { error } = await supabase
      .from("pesanan_pembelian")
      .update(payload as any)
      .eq("id", numId)

    if (error) {
      console.error("Gagal memperbarui PO di Supabase:", error.message)
      return false
    }

    memoryCache.invalidate("purchase_orders")
    return true
  },
}

import { supabase } from "@/lib/supabase"
import type { StockReceipt, StockAdjustmentItem } from "@/data/mockData"
import { memoryCache } from "./cache"

export const inventoryService = {
  // Ambil data penerimaan barang masuk (incoming shipments) (dengan in-memory caching)
  async getStockReceipts(): Promise<StockReceipt[]> {
    const cached = memoryCache.get<StockReceipt[]>("stock_receipts")
    if (cached) return cached

    const { data, error } = await supabase
      .from("surat_jalan_stok")
      .select(`
        *,
        kontak_rekanan ( nama_lengkap ),
        pesanan_pembelian ( nomor_pesanan ),
        mutasi_barang ( * )
      `)
      .order("id", { ascending: false })

    if (error) {
      console.error("Gagal mengambil surat jalan stok dari Supabase:", error.message)
      return []
    }

    const result = (data || []).map((row: any) => ({
      id: String(row.id),
      receiptNumber: row.nomor_surat_jalan,
      poNumber: row.pesanan_pembelian?.nomor_pesanan || "-",
      vendorName: row.kontak_rekanan?.nama_lengkap || "Pemasok PBF",
      date: row.tanggal_surat_jalan || "",
      status: (row.status_pengiriman as StockReceipt["status"]) || "ready",
      items: (row.mutasi_barang || []).map((m: any) => ({
        productId: String(m.produk_id),
        productName: m.nama_produk,
        demandQty: Number(m.jumlah_permintaan),
        doneQty: Number(m.jumlah_selesai || 0),
        uom: m.satuan_uom || "Strip",
      })),
    }))

    memoryCache.set("stock_receipts", result)
    return result
  },

  // Validasi penerimaan barang masuk dari PBF
  async validateReceipt(
    receiptId: string,
    items: {
      productId: string
      doneQty: number
      batchNumber?: string
      expiryDate?: string
    }[]
  ): Promise<boolean> {
    const numId = Number(receiptId)
    if (isNaN(numId)) return false

    // Update status surat jalan
    const { error: sjErr } = await supabase
      .from("surat_jalan_stok")
      .update({ status_pengiriman: "done" })
      .eq("id", numId)

    if (sjErr) return false

    // Update setiap mutasi dan tambah stok produk
    for (const item of items) {
      const prodNumId = Number(item.productId)

      if (!isNaN(prodNumId)) {
        // Update mutasi_barang dengan batch & ED
        const updatePayload: Record<string, any> = { jumlah_selesai: item.doneQty }
        if (item.batchNumber) updatePayload.nomor_batch = item.batchNumber
        if (item.expiryDate) updatePayload.tanggal_kedaluwarsa = item.expiryDate

        await (supabase.from("mutasi_barang") as any)
          .update(updatePayload)
          .match({ surat_jalan_id: numId, produk_id: prodNumId })

        // Tambah stok fisik di database produk
        const { data: currentProd } = await supabase
          .from("produk")
          .select("stok")
          .eq("id", prodNumId)
          .single()

        if (currentProd) {
          const updatedStock = Number(currentProd.stok || 0) + item.doneQty
          await supabase
            .from("produk")
            .update({ stok: updatedStock })
            .eq("id", prodNumId)
        }
      }
    }

    memoryCache.invalidate("stock_receipts")
    memoryCache.invalidate("products")
    return true
  },

  // Buat surat jalan penerimaan barang dari PO (Odoo automated receipt flow)
  async createStockReceiptFromPo(po: {
    poId?: number
    poNumber: string
    vendorId?: number
    vendorName: string
    items: Array<{
      productId: string | number
      productName: string
      demandQty: number
      uom: string
    }>
  }): Promise<string | null> {
    const sjNo = `WH/IN/${Date.now().toString().slice(-5)}`
    const { data, error } = await (supabase.from("surat_jalan_stok") as any)
      .insert({
        nomor_surat_jalan: sjNo,
        pesanan_pembelian_id: po.poId || null,
        rekanan_id: po.vendorId || null,
        tipe_operasi: "incoming",
        status_pengiriman: "ready",
        tanggal_surat_jalan: new Date().toISOString().slice(0, 10),
      })
      .select("id")
      .single()

    if (error || !data) {
      console.error("Gagal membuat surat jalan di Supabase:", error?.message)
      return null
    }

    const receiptId = data.id

    // Masukkan baris mutasi_barang
    const mutasiRows = po.items.map((it) => ({
      surat_jalan_id: receiptId,
      produk_id: Number(it.productId) || null,
      nama_produk: it.productName,
      jumlah_permintaan: it.demandQty,
      jumlah_selesai: 0,
      satuan_uom: it.uom || "Strip",
    }))

    await supabase.from("mutasi_barang").insert(mutasiRows)
    memoryCache.invalidate("stock_receipts")
    return String(receiptId)
  },

  // Simpan stock opname & rekonsiliasi selisih
  async saveStockAdjustment(items: StockAdjustmentItem[], notes?: string): Promise<boolean> {
    const opnameNo = `OPN/${Date.now().toString().slice(-6)}`

    const { data: opname, error: opnameErr } = await supabase
      .from("penyesuaian_stok")
      .insert({
        nomor_opname: opnameNo,
        status_opname: "done",
        catatan: notes || "Stock opname fisik apotek berkala",
      })
      .select("id")
      .single()

    if (opnameErr || !opname) return false

    for (const item of items) {
      const numProdId = Number(item.productId)

      await supabase.from("baris_penyesuaian_stok").insert({
        penyesuaian_id: opname.id,
        produk_id: isNaN(numProdId) ? null : numProdId,
        nama_produk: item.productName,
        lokasi_rak: item.location,
        stok_sistem: item.onHandQty,
        stok_fisik: item.countedQty,
        selisih: item.difference,
        satuan_uom: item.uom,
      })

      // Update stok riil produk jika ada selisih
      if (!isNaN(numProdId) && item.difference !== 0) {
        await supabase
          .from("produk")
          .update({
            stok: item.countedQty,
          })
          .eq("id", numProdId)
      }
    }

    memoryCache.invalidate("stock_receipts")
    memoryCache.invalidate("products")
    return true
  },
}

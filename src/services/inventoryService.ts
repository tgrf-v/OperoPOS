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
    items: { productId: string; doneQty: number }[]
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
        // Update mutasi_barang
        await supabase
          .from("mutasi_barang")
          .update({ jumlah_selesai: item.doneQty })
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

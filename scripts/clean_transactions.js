import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://slunntfmmqhnninpavgm.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsdW5udGZtbXFobm5pbnBhdmdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEwNTU4ODIsImV4cCI6MjEwNjYzMTg4Mn0.HGAkqa4y7tcjn4MXzaXJ7bwRE5Fb2Xr1lKJELRNBGXU"

const supabase = createClient(supabaseUrl, supabaseKey)

async function cleanData() {
  console.log("Memulai pembersihan data transaksi demo...")

  const tables = [
    "baris_transaksi_kasir",
    "transaksi_kasir",
    "pembayaran",
    "baris_faktur",
    "faktur_tagihan",
    "baris_pesanan_pembelian",
    "pesanan_pembelian",
    "surat_jalan_stok",
    "mutasi_barang",
    "baris_penyesuaian_stok",
    "penyesuaian_stok",
    "sesi_kasir"
  ]

  for (const table of tables) {
    const { error, count } = await supabase
      .from(table)
      .delete()
      .gte("id", 0)
    
    if (error) {
      console.error(`Gagal menghapus ${table}:`, error.message)
    } else {
      console.log(`Berhasil mengosongkan tabel: ${table}`)
    }
  }

  // Reset status register kasir ke closed dan saldo penutupan 0
  const { error: regErr } = await supabase
    .from("pengaturan_kasir")
    .update({
      status_aktif: "closed",
      saldo_penutupan_terakhir: 0,
      tanggal_penutupan_terakhir: null
    })
    .gte("id", 0)

  if (regErr) {
    console.error("Gagal reset pengaturan_kasir:", regErr.message)
  } else {
    console.log("Berhasil mereset pengaturan_kasir ke status closed")
  }

  console.log("Selesai!")
}

cleanData()

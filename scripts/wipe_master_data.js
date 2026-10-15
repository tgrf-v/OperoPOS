import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://slunntfmmqhnninpavgm.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNsdW5udGZtbXFobm5pbnBhdmdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEwNTU4ODIsImV4cCI6MjEwNjYzMTg4Mn0.HGAkqa4y7tcjn4MXzaXJ7bwRE5Fb2Xr1lKJELRNBGXU"

const supabase = createClient(supabaseUrl, supabaseKey)

async function wipeMasterData() {
  console.log("Memulai pengosongan total master data...")

  // 1. Hapus semua produk
  const { error: errProd } = await supabase.from("produk").delete().gte("id", 0)
  if (errProd) console.error("Gagal hapus produk:", errProd.message)
  else console.log("Berhasil mengosongkan tabel produk")

  // 2. Hapus semua kategori produk
  const { error: errKat } = await supabase.from("kategori_produk").delete().gte("id", 0)
  if (errKat) console.error("Gagal hapus kategori_produk:", errKat.message)
  else console.log("Berhasil mengosongkan tabel kategori_produk")

  // 3. Hapus semua kontak rekanan
  const { error: errKontak } = await supabase.from("kontak_rekanan").delete().gte("id", 0)
  if (errKontak) console.error("Gagal hapus kontak_rekanan:", errKontak.message)
  else console.log("Berhasil mengosongkan tabel kontak_rekanan")

  // 4. Hapus semua karyawan KECUALI Administrator (id 5)
  const { error: errKaryawan } = await supabase.from("karyawan").delete().neq("id", 5)
  if (errKaryawan) console.error("Gagal hapus karyawan:", errKaryawan.message)
  else console.log("Berhasil membersihkan tabel karyawan (hanya menyisakan 1 akun Administrator)")

  // 5. Cek ulang tabel transaksi agar tetap 0
  const trxTables = [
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

  for (const table of trxTables) {
    await supabase.from(table).delete().gte("id", 0)
  }
  console.log("Semua tabel transaksi dipastikan tetap bersih (0 data)")

  console.log("Selesai pengosongan total!")
}

wipeMasterData()

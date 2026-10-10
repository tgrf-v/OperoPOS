# Status Fitur & Roadmap Lanjutan OperoPOS

Dokumen ini mendokumentasikan status implementasi fitur dan rencana pengembangan lanjutan OperoPOS.

---

## 1. Fitur yang Telah Berhasil Diselesaikan (Selesai Penuh)

### 1.1 Sinkronisasi Logika Pengaturan Sistem
- **Toggle Impor & Ekspor Excel:** Tersinkronisasi reaktif ke modul Produk, Pembelian, Penagihan, dan Persediaan.
- **Lokasi Rak Persediaan:** Sinkron otomatis dengan daftar rak dinamis di Pengaturan Persediaan.
- **Kanal Pembayaran Dinamis:** Sinkron dengan metode bayar yang aktif di sistem.
- **Pembulatan Kas Tunai (Cash Rounding):** Otomatis dihitung dan dicatat pada nota untuk unit 100/500/1000.
- **Kunci Perubahan Harga Manual:** Keypad harga di kasir terkunci jika opsi pembatasan harga aktif.
- **Proteksi Void dengan PIN Apoteker:** Pembatalan nota dan void item mewajibkan otorisasi supervisor.
- **Toleransi Selisih Kas Tutup Sesi:** Peringatan, verifikasi PIN, atau blokir tutup sesi jika selisih melampaui batas toleransi.
- **Katalog POS:** Opsi tampilkan/sembunyikan foto produk dan blokir penjualan otomatis untuk obat kedaluwarsa.

### 1.2 Filter Header Terintegrasi di Seluruh Tab Dashboard
- Filter Periode Waktu (`Hari Ini`, `7 Hari`, `14 Hari`, `30 Hari`, `90 Hari`, `6 Bulan`, `Tahun Ini`) kini tampil konsisten di seluruh 5 tab dashboard:
  - `Point of Sale` (lengkap dengan filter Sesi, POS Terminal, Kasir, dan Produk)
  - `Penagihan` (menyaring total difakturkan, rata-rata faktur, dan daftar faktur terbaru)
  - `Pembelian` (menyaring total pengeluaran PO, rata-rata PO, dan daftar PO terbaru)
  - `Pemasok` (menyaring total tagihan vendor, kepatuhan, dan peringkat distributor)
  - `Persediaan di Tangan` (menyaring pergerakan persediaan dan pengiriman barang)

### 1.3 Pusat Notifikasi Lonceng Header
- Ikon lonceng di header aplikasi (`AppHeader.tsx`) kini aktif interaktif via komponen `NotificationCenter.tsx`.
- Memindai otomatis data riil apotek:
  - Stok obat kritis / habis (`stock <= minStock`).
  - Obat mendekati masa kedaluwarsa atau telah kedaluwarsa.
  - Pesanan pembelian (PO) draf dan PO yang melewati estimasi tanggal tiba.
  - Tagihan faktur PBF yang mendekati atau telah melewati tanggal jatuh tempo.
- Mendukung filter tab kategori (Semua, Stok & ED, Pengadaan, Tagihan) dan navigasi cepat sekali klik ke modul terkait.

### 1.4 Form Edit & Hapus Kontak Rekanan
- Tombol aksi Edit dan Hapus pada setiap baris tabel direktori kontak (`ContactsModule.tsx`).
- Klik pada nama rekanan langsung membuka modal dalam mode edit dengan data terisi.
- Sinkronisasi pembaruan data dan penghapusan ke database Supabase via `contactsService.updateContact()` dan `deleteContact()`.

### 1.5 Bilah Aksi Massal (Floating Bottom Bulk Actions Dock)
- Komponen `DataTable` kini mendukung `renderBulkActions` mengambang (*dock capsule*) di bagian bawah tengah layar (`fixed bottom-6`):
  - **Modul Kontak Rekanan:** Ekspor data terpilih ke CSV/Excel, aktivasi massal, penonaktifan massal, dan hapus massal dengan dialog konfirmasi.
  - **Modul Manajemen Karyawan:** Ekspor staf terpilih ke CSV/Excel, ubah status kerja aktif massal, dan ubah status cuti massal.
  - **Modul Riwayat Order POS:** Ekspor baris pesanan terpilih ke CSV/Excel dan kelengkapan data pratinjau struk thermal.

### 1.6 Penyederhanaan Peran Pengguna (Apoteker & Karyawan)
- Menyederhanakan peran sistem menjadi 2 peran utama:
  - **Apoteker (APJ / APA):** Bertanggung jawab atas pengelolaan kefarmasian, pembelian obat, penagihan, stok gudang, dan manajerial.
  - **Karyawan (Kasir & Staf Operasional):** Staf pelaksana kegiatan pelayanan apotek harian.
- Hak akses seluruh modul dibuka penuh tanpa batasan agar staf operasional apotek dapat bekerja tanpa kendala hak akses yang rumit.

### 1.7 Alur Tagihan Vendor Draf dari Surat Jalan (Persediaan) & Pembelian (PO)
- **Status Draf Standar Odoo:** Pembuatan tagihan vendor dari PO di modul Pembelian kini berstatus `"draft"` di modul Penagihan (bukan langsung terposting/lunas).
- **Aksi Buat Tagihan di Surat Jalan:** Surat Jalan penerimaan barang yang telah divalidasi fisik (`status: done`) kini memiliki opsi **"Buat Tagihan Vendor"** (baik via tombol titik tiga baris tabel maupun di modal rincian barang), otomatis menghitung kuantiti obat dan harga modal beli ke modul Penagihan.

### 1.8 Fitur Kalkulasi Laba Rugi & Margin Otomatis
- Menambahkan perhitungan otomatis di Dashboard Keuangan:
  - **Omzet Penjualan (Revenue):** Total transaksi kasir POS dan faktur penjualan pada periode aktif.
  - **Harga Pokok Penjualan (HPP):** Beban modal beli obat terjual dihitung dari kuantiti dikalikan harga beli PBF.
  - **Laba Kotor (Gross Profit):** Selisih keuntungan bersih (Revenue - HPP) disorot warna emerald solid.
  - **Margin Keuntungan (%):** Rasio margin keuntungan terhadap omzet penjualan secara real-time.
- Ditampilkan dalam format scorecard mandiri berlatar putih solid bersih (`bg-card`).

### 1.9 Dinamisasi Riwayat Nota Kasir POS dari Database Riil Supabase
- Menggantikan data statis/dummy pada tabel Riwayat Order POS (`PosOrdersListTab.tsx`) dengan koneksi data riil ke tabel Supabase `transaksi_kasir` dan `baris_transaksi_kasir`.
- Modal pratinjau dan cetak struk kasir thermal kini membaca daftar obat asli yang dibeli dalam transaksi tersebut.

### 1.10 Dinamisasi Metrik Ringkasan & Top 5 Produk di Dashboard Overview
- Menggantikan angka statis/hardcoded di Dashboard Utama dengan perhitungan dinamis:
  - Omzet penjualan kasir dihitung berdasarkan periode waktu (Hari Ini, Pekan Ini, Bulan Ini).
  - Nilai aset stok farmasi dihitung dari total stok fisik dikalikan harga beli master produk.
  - Hutang vendor dihitung dari total tagihan belum lunas di modul Penagihan.
  - Peringatan stok kritis dihitung dari produk dengan stok di bawah stok minimum.
  - Top 5 produk terlaris diagregasikan dari baris transaksi kasir riil.

---

## 2. Fitur yang Ditangguhkan Sementara (Sesuai Permintaan Pengguna)

### 2.1 Peralihan Kasir Cepat per Sesi (Multi-Cashier Fast Switch)
- **Status:** Ditangguhkan sementara.
- **Catatan:** Penggunaan PIN 4 digit untuk beralih kasir di tengah sesi saat ini ditangguhkan agar alur operasional kasir tetap sederhana dan tidak membingungkan staf.

---

## 3. Rencana Pengembangan Masa Depan (Backlog Lanjutan)

### 3.1 Kebijakan 3-Way Matching Otomatis Tagihan Pemasok
- Memvalidasi kesesuaian kuantitas antara Pesanan Pembelian (PO), Surat Jalan Penerimaan Gudang (GRN), dan Faktur Tagihan Supplier (Vendor Bill).
- Menampilkan indikator kecocokan otomatis pada form penagihan sebelum pembayaran disetujui.

### 3.2 Batas Otorisasi Nominal Pesanan Pembelian (PO Approval Limit)
- Menerapkan batas nominal pembelian (misalnya > Rp 10.000.000) yang mewajibkan otorisasi PIN Apoteker Penanggung Jawab (APJ) atau akun Admin sebelum PO dapat dikonfirmasi.

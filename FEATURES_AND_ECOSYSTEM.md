# OperoPOS - Dokumentasi Lengkap Fitur, Pengaturan & Arsitektur Ekosistem

Dokumen ini adalah ringkasan teknis dan fungsional komprehensif (*Single Source of Truth*) mengenai seluruh modul, fitur, pengaturan, basis data, serta keterhubungan (*inter-relationships*) dalam aplikasi **OperoPOS** (Sistem POS & Manajemen Operasional Apotek Terpadu).

---

## 1. Identitas & Fondasi Arsitektur Sistem

- **Nama Aplikasi:** OperoPOS (Sistem POS & Manajemen Operasional Apotek Terpadu)
- **Tech Stack Utama:**
  - **Framework & Runtime:** React 19, TypeScript, Vite.
  - **Styling:** Tailwind CSS v4.
  - **Komponen Interaktif:** Base UI (`@base-ui/react`) dipadukan dengan standar shadcn/ui.
  - **Iconography:** Lucide React (resmi, tanpa emoji di seluruh sistem).
  - **Database & Types:** PostgreSQL via Supabase Schema (`src/types/database.types.ts`).
- **Prinsip & Batasan Desain (Design Guardrails):**
  - **Monochromatic Basis:** Putih, Slate 50-950, dan Hitam sebagai warna latar, kartu, border, dan tipografi dasar.
  - **OperoPOS Emerald Green (`#059669` / `emerald-600`):** Digunakan khusus untuk aksi utama transaksi, tombol Pembayaran, indikator sukses/aktif, dan chart performa.
  - **Warna Solid Murni:** Tanpa warna gradasi (*no gradients*) pada background, border, maupun teks.
  - **Tanpa Emoji:** Dilarang keras menggunakan emoji di seluruh antarmuka, label, dan konten. Selalu gunakan icon resmi Lucide.
  - **Standar Judul Bersih:** Tanpa subtitle/keterangan di bawah judul kartu/halaman, dan tanpa badge di atas judul section.
   - **Komponen Interaktif Standar:** Tanpa elemen HTML native interaktif (seperti select default browser atau input date picker bawaan browser).
   - **Transisi Antarmuka Halus (Odoo Owl-Fade):** Seluruh navigasi modul utama dan perpindahan antar-tab dilengkapi animasi entrance halus 200ms (`animate-in fade-in-0 duration-200 ease-out`) yang menjaga ritme transisi tetap cepat tanpa kesan kaku.
   - **Sidebar Footer Profile:** Dropdown profil dan tombol keluar (Logout) diposisikan rapi di footer sidebar dengan palet gelap menyatu dan penanganan warna aksi yang aman.
   - **Tab Navigasi Seragam:** Seluruh navigasi tab di semua modul menggunakan model *underline* minimalis tanpa pembungkus garis tebal.
   - **Konektivitas Jaringan & Cloudflare Tunnel:** Mendukung integrasi terowongan aman *Cloudflare Tunnel* (`cloudflared`) untuk membuka akses publik HTTPS ke server lokal tanpa memerlukan konfigurasi port-forwarding router atau IP publik statis.

---

## 2. Modul-Modul Aplikasi & Rincian Fitur

### A. Modul Dashboard & Intelijen Bisnis (`src/components/modules/dashboard/`)
Pusat analitik operasional dan performa bisnis apotek.

1. **Navigasi Tab Operasional Header:**
   - Menggunakan gaya tab *underline* seragam, terintegrasi langsung dengan 5 sub-modul laporan Odoo:
     - `Point of Sale` (aktif default)
     - `Penagihan`
     - `Pembelian`
     - `Pemasok`
     - `Persediaan di Tangan`
2. **Baris Filter Header Terpadu (`DashboardPosFilterBar.tsx`):**
   - **Filter Periode di Luar:** Dropdown cepat berlabel jelas (`Periode: 90 Hari`, `30 Hari`, `14 Hari`, `7 Hari`, `Hari Ini`, `6 Bulan`, `Tahun Ini`).
   - **Popover Filter Terpadu:** Tombol `Filter` dengan icon Lucide `<SlidersHorizontal />` yang mengelompokkan filter sekunder:
     - Sesi Kasir (`Semua Sesi`, `POS/00375`, dll.)
     - Terminal POS (`Semua POS`, `Shop Kasir Utama`, `Shop Kasir Resep`)
     - Kasir / Penanggung Jawab (`Semua Kasir`, `Budi Santoso`, `Siti Rahayu`, `Ahmad Fauzi`)
     - Produk Obat (`Semua Produk`, `Paracetamol`, `Amoxicillin`, dll.)
   - **Indikator Filter Aktif:** Tombol Filter otomatis menampilkan counter jika aktif (misal: `Filter (2)`) dengan highlight aksen emerald solid.
   - **Chip Filter Aktif (Dismissible):** Menampilkan chip filter kecil yang aktif di bawahnya (misal: `Kasir: Budi Santoso [X]`) lengkap dengan tombol `Hapus Semua`. Jika semua bernilai default ("Semua"), chip tidak tampil agar ruang tetap hemat dan rapi.
   - **Tombol Reset Global:** Tombol icon `<RotateCcw />` untuk mengembalikan seluruh filter ke kondisi semula.
3. **Kartu Metrik KPI Utama:**
   - Total Omzet Penjualan (Rp)
   - Rata-rata Nilai Transaksi / AOV (Rp)
   - Jumlah Transaksi Berhasil
   - Total Margin Laba Kotor Penjualan (%)
4. **Grafik Laporan Seimbang (Split 50/50 Grid):**
   - **Sisi Kiri (50%):** Grafik Batang Vertikal (*Vertical Bar Chart*) riwayat omzet 6 bulan. Bulan berjalan diberi penanda visual garis putus-putus (*dashed border*), warna emerald solid, dan label teks `(Bulan Berjalan)` tepat di atas nilainya.
   - **Sisi Kanan (50%):** Donut Chart metode pembayaran yang proporsional dan terpusat di tengah, menampilkan total omzet di bagian lubang tengah tanpa tumpukan kotak list yang memakan ruang. Metode pembayaran menampilkan komposisi riil: **Tunai** vs **Bank / Non-Tunai (EDC)** (label QRIS ditiadakan karena metode QRIS belum diaktifkan).
5. **Tabel Ringkasan Sesi & Transaksi Terkini:**
   - Menggunakan komponen reusable `DataTable` dengan pembatasan default 10 baris, pagination rapi, dan dropdown pemilih ukuran baris (mencegah tabel memanjang tanpa batas).
   - Menampilkan status sesi kasir terakhir (nomor sesi, kasir, waktu buka, total penjualan, status buka/tutup).
   - Tabel transaksi kasir real-time dengan status pembayaran dan metode bayar, serta status penagihan yang diselaraskan (*Belum Lunas* dan *Tervalidasi*).
6. **Aksi Cepat (Quick Shortcuts):**
   - Buka Kasir POS, Buat Pesanan Pembelian, Terima Barang Masuk, Catat Faktur Baru.

---

### B. Modul Point of Sale (POS) / Kasir Apotek (`src/components/modules/pos/`)
Antarmuka kasir cepat berstandar farmasi yang ramah sentuh (*touchscreen-friendly*).

1. **Dashboard Terminal Kasir (`PosDashboard.tsx`):**
   - Daftar terminal kasir aktif (Shop Utama, Shop Resep).
   - Status sesi: `Buka` (aktif berjalan) atau `Tutup`.
   - Informasi kas modal awal, total omzet sesi berjalan, dan kasir bertugas.
   - Sparkline tren ritme penjualan per jam (`PosSalesSparkline.tsx`).
   - Modal Buka Sesi (`OpenSessionModal.tsx`): input kas modal pembukaan kasir.
   - Modal Tutup Sesi (`CloseSessionModal.tsx`): input kas fisik aktual di laci kasir, penghitungan selisih kas otomatis, dan rekonsiliasi kas.
   - Modal Tambah Register Baru (`NewRegisterModal.tsx`).
2. **Top Bar POS (`PosTopBar.tsx`):**
   - Navigasi Tab Kiri: `Daftar` (katalog obat) & `Order` (daftar antrean transaksi dengan counter).
   - Antrean Multi-Pesanan: Kasir dapat membuka beberapa nomor transaksi sekaligus (`#1`, `#2`, `#3`) menggunakan tombol `+` antrean baru tanpa membatalkan transaksi yang sedang berjalan.
   - Navigasi Kanan: Input pencarian obat cepat (`Cari produk...`), icon barcode scanner, avatar kasir bertugas, dan menu sesi untuk tutup kasir atau kembali ke dashboard.
3. **Panel Keranjang & Keypad Kasir (`PosOrderPane.tsx`):**
   - **Selector Jenis Pembelian Obat:**
     - Toggle switch: `Tanpa Resep (Reguler)` vs `Dengan Resep`.
     - Saat mode `Dengan Resep` aktif, sistem otomatis menerapkan markup margin resep farmasi (+25%) ke harga jual obat.
   - **Daftar Baris Keranjang:**
     - Menampilkan nama obat, kuantitas, satuan UoM, harga satuan aktif, badge resep jika berlaku, subtotal, dan tombol hapus baris.
   - **Ringkasan Nilai Tagihan:**
     - Menampilkan Subtotal, Pajak PPN (11%), dan **Total Tagihan Raksasa** dengan font monospaced tebal warna hijau emerald (`text-3xl font-mono font-bold text-emerald-600`).
   - **Aksi Cepat Keranjang:**
     - Tombol `Pilih Pelanggan` (`CustomerSelectModal.tsx`): menghubungkan transaksi dengan data pasien/member.
     - Tombol `Catatan Pesanan` (`OrderNoteModal.tsx`): mencatat nomor resep, instruksi dokter, atau aturan minum obat khusus.
   - **Keypad Angka Kasir (Numpad) 4x4:**
     - Tombol angka 1-9, 0, koma (`,`), `+/-`, dan `Backspace` berukuran tinggi `h-12` (48px) ramah sentuh.
     - Tombol mode: `Jml` (kuantitas), `%` (diskon persen baris), `Harga` (ubah unit price).
   - **Tombol Utama Pembayaran:**
     - Tombol hijau emerald solid berukuran besar di bawah numpad (`h-12 font-bold text-base`).
4. **Katalog Produk Obat Kasir (`PosProductCatalog.tsx`):**
   - Baris tab kategori obat di atas (Semua, Obat Bebas, Obat Keras, Obat Bebas Terbatas, Alat Kesehatan, Suplemen, Sirup & Suspensi).
   - Grid kartu obat tanpa gambar (estetika medis profesional berbasis nama generik/paten dan barcode).
   - Tiap kartu obat menampilkan: Nama obat kapital, SKU, badge stok fisik real-time dengan satuan UoM, harga jual aktif (dinamis berganti otomatis saat mode resep diaktifkan), serta tombol tambah ke keranjang.
5. **Modal Pembayaran Transaksi (`PosPaymentModal.tsx`):**
   - **Tahap 1: Input Pembayaran:**
     - Pilihan metode bayar: **Tunai** dan **Kartu (Debit / EDC)**.
     - Tombol cepat pecahan uang tunai (Uang Pas, Rp 50.000, Rp 100.000, Rp 200.000, dll.).
     - Input nominal uang diterima berukuran jumbo (`h-16`, font mono besar).
     - Kotak display kembalian / kurang bayar berukuran besar.
     - Tombol validasi transaksi.
   - **Tahap 2: Transaksi Lunas & Struk Kasir:**
     - Konfirmasi transaksi berhasil lunas.
     - Pratinjau langsung struk thermal kasir asli (`PosThermalReceipt.tsx`).
     - Form input kirim struk via email pelanggan.
     - Tombol cetak struk (memicu `@media print`), kirim struk, dan tombol lanjut untuk transaksi berikutnya.
6. **Struk Thermal Apotek Standar Vmedis (`PosThermalReceipt.tsx`):**
   - Format standar kertas roll printer kasir 80mm dan 58mm.
   - Header apotek resmi: Nama Apotek, Alamat, No Telepon, No. SIA & No. SIPA Apoteker Penanggung Jawab.
   - Informasi transaksi: No Faktur (`PJ...`), Tanggal & Jam, Kasir bertugas, Nama Pelanggan.
   - **Aturan Rincian Obat Khusus Apotek:**
     - Transaksi **Tanpa Resep (Reguler):** Menampilkan rincian obat lengkap (nama obat, satuan UoM, info expired date `ED`, kuantitas x harga).
     - Transaksi **Dengan Resep:** Nama obat disamarkan sesuai privasi medis menjadi `RESEP 1 ;R/`, `RESEP 2 ;R/`, dst.
   - Subtotal, Pajak PPN (11%), Total Tagihan.
   - **Ejaan Terbilang Otomatis Bahasa Indonesia** (contoh: *"Seratus Enam Puluh Ribu Rupiah"* via utility `terbilang.ts`).
   - Rincian metode pembayaran, uang diterima, dan nominal kembalian.
   - Footer apotek: *"Terima kasih Sudah Berbelanja"* dan *"Semoga lekas sembuh"*.
7. **Riwayat Order Penjualan Kasir (`PosOrdersListTab.tsx`):**
   - Tabel riwayat transaksi penjualan kasir terintegrasi real-time dengan Supabase `transaksi_kasir`.
   - **Ekspor Riwayat Order:** Mengunduh seluruh riwayat nota penjualan kasir (*Riwayat_Order_POS_Semua_YYYY-MM-DD.csv*) atau transaksi terseleksi ke format CSV Excel.
   - **Impor Riwayat Order Odoo (`pos.order`):** Membaca berkas riwayat order masa lalu hasil ekspor Odoo via dialog *ImportModal* dengan unduhan template resmi (`template_riwayat_order_pos.csv`) dan langsung menyimpannya ke basis data apotek.

---

### C. Modul Produk & Katalog Farmasi (`src/components/modules/products/`)
Manajemen master data obat, suplemen, dan perbekalan kesehatan apotek.

1. **Daftar Katalog Obat:**
   - Kolom data: SKU, Barcode BPOM, Nama Obat, Kategori Medis, Satuan Sediaan (UoM), Lokasi Rak Gudang, Jumlah Stok Fisik, Harga Beli Dasar, Harga Jual Reguler, Harga Jual Resep, dan Persentase Margin Laba.
   - Filter cepat: Berdasarkan Kategori Obat dan Status Ketersediaan Stok (Semua, Stok Rendah, Stok Habis).
   - Pencarian instan berdasarkan nama obat, SKU, barcode, atau zat aktif.
2. **Side Drawer Detail Produk (`SideDrawer.tsx`):**
   - Drawer samping untuk inspeksi dan edit data obat tanpa meninggalkan halaman.
   - Informasi medis: Nomor Izin Edar (NIE BPOM), Produsen Farmasi, Komposisi Zat Aktif, Golongan Obat (Bebas, Keras, Narkotika, Psikotropika), dan Aturan Penyimpanan Suhu.
   - Riwayat Mutasi Stok (pergerakan masuk/keluar barang).
   - Pengaturan batas reorder point (stok minimum peringatan pesan ulang).
3. **Ekspor & Impor Excel:**
   - Dukungan unduh template master data obat dan impor data massal via Excel.

---

### D. Modul Pengadaan & Pembelian PBF (`src/components/modules/purchasing/`)
Manajemen pengadaan obat dari Pedagang Besar Farmasi (PBF).

1. **Daftar Pesanan Pembelian (Purchase Orders):**
   - Nomor PO (`PO/2024/...`), PBF Pemasok, Tanggal Pemesanan, Tanggal Estimasi Datang, Total Nilai Pembelian.
   - Alur Status Dokumen PO: `Draft` (RFQ) -> `Sent` (Terkirim ke PBF) -> `PO Confirmed` (Pesanan Dikonfirmasi) -> `Done` (Selesai).
   - **Kunci PO Terkonfirmasi (Read-Only):** Sesuai standar Odoo ERP, PO yang telah dikonfirmasi terkunci secara otomatis sebagai dokumen read-only guna menjamin integritas audit dan mencegah manipulasi data.
2. **Sistem 3-Way Matching Standar Enterprise / Odoo:**
   - Memastikan sinkronisasi 3 dokumen pengadaan:
     - Dokumen Pesanan Pembelian (Purchase Order)
     - Dokumen Penerimaan Barang (Goods Receipt / Surat Jalan)
     - Dokumen Faktur Tagihan PBF (Vendor Bill)
   - Status Penerimaan Barang (*Receipt Status*): `Menunggu` (Belum Diterima), `Sebagian` (Diterima Sebagian), `Lengkap` (Diterima Penuh).
   - Status Penagihan (*Billing Status*): `Belum Ada Tagihan` (No Bill), `Belum Lunas` (Ditagih Sebagian), `Tervalidasi` (Sudah Ditagih Lengkap).
3. **Form Detail PO (`PurchaseOrderFormView.tsx`):**
   - Baris Produk: Nama Obat, Kuantitas Dipesan, Kuantitas Diterima, Kuantitas Ditagih, Satuan UoM, Harga Beli Satuan, Pajak PPN (11%), dan Subtotal.
   - Tombol Aksi Cepat:
     - `Terima Produk`: Membuat dokumen penerimaan surat jalan barang masuk di modul Persediaan.
     - `Buat Tagihan`: Membuat dokumen Vendor Bill di modul Penagihan.
4. **Document Chatter (`DocumentChatter.tsx`):**
   - Catatan internal, riwayat perubahan status dokumen, dan log korespondensi dengan PBF.

---

### E. Modul Persediaan Gudang & Mutasi Stok (`src/components/modules/inventory/`)
Manajemen tata letak gudang, penerimaan kiriman obat dari PBF, kartu stok mutasi, dan audit fisik rak obat.

1. **Tab 1: Stok di Tangan (On Hand Stock):**
   - Monitoring stok fisik obat di seluruh lokasi penyimpanan apotek (Etalase Depan, Rak Obat Keras, Chiller Dingin, Lemari Narkotika).
   - Kolom: SKU, Nama Produk, Kategori, Lokasi Rak, Stok Sistem, Satuan UoM, Nilai Persediaan Rupiah.
   - Filter stok kritis dan obat yang mendekati masa kedaluwarsa (ED).
2. **Tab 2: Penerimaan Barang Masuk (Goods Receipt / Surat Jalan):**
   - Verifikasi fisik kiriman obat yang datang dari kurir PBF berdasarkan nomor PO.
   - Pencocokan jumlah permintaan (`demandQty`) dengan jumlah fisik yang diterima (`doneQty`).
   - Input nomor Batch/Lot dan Tanggal Kedaluwarsa (Expired Date) obat masuk.
   - Validasi penerimaan otomatis menambah saldo stok fisik produk dan memperbarui status 3-Way Matching pada PO.
   - Opsi langsung **"Buat Tagihan Vendor"** pada surat jalan yang berstatus selesai.
3. **Tab 3: Stock Opname (Penyesuaian Fisik / Audit Stok):**
   - Sensus fisik obat berkala di rak apotek.
   - Tabel perbandingan: Stok Sistem vs Stok Fisik Riil.
   - Kalkulasi otomatis selisih jumlah dan nilai rupiah selisih.
   - Validasi penyesuaian untuk langsung merekonsiliasi kartu stok sistem.
   - Impor dan ekspor lembar hitung fisik via spreadsheet CSV/Excel.
4. **Tab 4: Kartu Stok (Buku Mutasi Barang / Stock Ledger):**
   - Rekam jejak kronologis seluruh mutasi obat: Penerimaan PO dari PBF, Penjualan Kasir POS, Saldo Awal, dan Penyesuaian Opname.
   - Menampilkan tanggal, SKU, nama produk obat, nomor referensi dokumen, mutasi masuk (+), mutasi keluar (-), saldo akhir berjalan (*running balance*), lokasi rak, dan petugas.
   - Filter pencarian cepat per produk obat tertentu dan filter jenis mutasi via komponen `Select`.
   - Ekspor buku mutasi kartu stok ke format CSV/Excel untuk audit farmasi Dinkes/BPOM.
5. **Tab 5: Monitoring Kedaluwarsa Obat (FEFO - First Expired, First Out):**
   - Pemantauan otomatis masa kedaluwarsa obat dengan hitungan mundur sisa hari (*days remaining countdown*).
   - Klasifikasi status FEFO: Kedaluwarsa (<0 hari), Kritis (<30 hari), Perhatian (30-90 hari), dan Aman (>90 hari).
   - 4 Scorecard KPI ringkasan lot batch dipantau.
   - Aksi 3-dots dropdown menu untuk **Karantina Obat** (mengeluarkan dari rak penjualan agar tidak terjual di POS) dan **Ajukan Retur PBF** via `ActionModal`.
   - Ekspor monitoring kedaluwarsa FEFO ke format CSV/Excel.

---

### F. Modul Penagihan & Keuangan (`src/components/modules/invoicing/`)
Manajemen piutang penjualan dan utang pembelian apotek.

1. **Dua Arah Dokumen Faktur:**
   - **Faktur Tagihan Pelanggan (Customer Invoices):** Tagihan untuk klinik rekanan atau transaksi non-tunai.
   - **Tagihan Pemasok PBF (Vendor Bills):** Tagihan tempo dari supplier PBF atas pesanan pembelian.
2. **Siklus Status Faktur:**
   - `Draft` -> `Tervalidasi` (Faktur Terbit / Posted) -> `Lunas` (Paid) / `Belum Lunas` (Dibayar Sebagian) / `Dibatalkan`.
3. **Form Faktur Odoo-Style (`InvoiceFormModal.tsx` & `OdooLinesTable.tsx`):**
   - Tambah baris produk obat, kuantitas, harga, tarif pajak PPN (11%), diskon, dan kalkulasi subtotal.
   - Katalog produk terpadu (`ProductCatalogView.tsx`).
4. **Registrasi Pembayaran:**
   - Catat pelunasan via Kas Tunai atau Bank Transfer.
   - Pelacakan sisa utang vendor dan piutang pelanggan secara otomatis.

---

### G. Modul Kontak Mitra Bisnis (`src/components/modules/contacts/`)
Buku direktori rekanan apotek terintegrasi.

1. **Kategori Kontak:**
   - **Pemasok / PBF (Pedagang Besar Farmasi):** Data supplier obat, nomor izin CDOB, NPWP, syarat pembayaran tempo (TOP 30 hari).
   - **Pelanggan / Pasien:** Data identitas pasien, riwayat alergi obat, nomor telepon/WhatsApp, alamat.
   - **Dokter Perujuk:** Nama dokter spesialis/umum, nomor SIP Dokter, klinik/RS tempat praktik.
   - **Klinik Rekanan:** Instansi atau faskes mitra yang bekerja sama dengan apotek.
2. **Fitur:** Pencarian mitra, filter kategori mitra, profil kontak, dan riwayat transaksi terkait.
3. **Ekspor & Impor Rekanan (Odoo `res.partner`):**
   - **Ekspor Kontak:** Mengunduh seluruh kontak rekanan aktif ke berkas CSV (*Kontak_Rekanan_Semua_YYYY-MM-DD.csv*) atau baris terpilih melalui Floating Bulk Actions Dock.
   - **Impor Kontak Massal:** Dialog `ImportModal` dengan unduhan template resmi (`template_kontak_rekanan.csv`) yang memetakan kolom standar Odoo `res.partner` (nama mitra, tipe rekanan, status perusahaan/perorangan, telepon, email, alamat, kota, NPWP, dan nomor rekening) dan menyimpannya langsung ke tabel Supabase `kontak_rekanan`.

---

### H. Modul Karyawan & Keamanan SDM (`src/components/modules/employees/`)
Manajemen staf apotek dan otorisasi keamanan POS.

1. **Daftar & Profil Karyawan:**
   - Daftar staf apotek: Apoteker Penanggung Jawab (APA), Tenaga Teknis Kefarmasian (TTK / Asisten Apoteker), Kasir, Bagian Gudang.
   - Data profil: Nama, Kode Karyawan, Departemen, Jabatan, Atasan Langsung, Email, Nomor Telepon, Status Kerja.
   - **Sinkronisasi Supabase Live:** Form update profil karyawan dan manajemen PIN kasir tersimpan dan tersinkronisasi langsung ke database Supabase.
2. **Otorisasi & Keamanan POS:**
   - **PIN Kasir (6 digit):** Digunakan untuk membuka sesi dan transaksi kasir POS.
   - **PIN Manajer / Apoteker:** Digunakan untuk otorisasi pembatalan (*void*) transaksi kasir dan otorisasi selisih kas penutupan yang melebihi batas toleransi.
3. **Ekspor & Impor Staf Apotek (Odoo `hr.employee`):**
   - **Ekspor Data Staf:** Mengunduh daftar seluruh staf apotek ke berkas CSV (*Karyawan_OperoPOS_Semua_YYYY-MM-DD.csv*) atau karyawan terpilih.
   - **Impor Staf Massal:** Dialog `ImportModal` dengan template resmi (`template_karyawan.csv`) yang memetakan kolom Odoo `hr.employee` (nomor identitas/NIP, nama lengkap, jabatan, departemen, email kerja, nomor telepon, PIN kasir, dan peran sistem) ke tabel Supabase `karyawan`.

---

### I. Modul Laporan Manajerial & Eksekutif (`src/components/modules/reports/`)
Pusat analitik eksekutif terpadu untuk pengawasan profitabilitas, umur hutang supplier PBF, analisis pengadaan, dan audit shift kasir.

1. **Tab 1: Laba Rugi Eksekutif (P&L - Profit & Loss):**
   - 4 Scorecard KPI Real-Time: Omzet Penjualan (Revenue), Modal Pokok Beli (HPP / COGS), Laba Kotor Usaha, dan Margin Keuntungan (%).
   - Filter Periode: Hari Ini, 30 Hari, 90 Hari, dan Tahun Ini.
   - Tabel Breakdown Kategori Obat: Rincian laba kotor per kategori (Obat Bebas, Obat Keras, Suplemen, Sirup, Alkes) dengan jumlah SKU, omzet penjualan, HPP modal, laba kotor, dan margin %.
   - Ekspor Laporan Laba Rugi ke format CSV/Excel.
2. **Tab 2: Umur Hutang Pemasok (Aged Payables / Hutang PBF):**
   - 4 Scorecard KPI: Total Saldo Hutang PBF, Belum Jatuh Tempo, Jatuh Tempo Pekan Ini, dan Terlewat Jatuh Tempo (Overdue).
   - Rekapitulasi Aging Buckets per Distributor PBF sesuai standar Odoo ERP: Belum Tempo, Lewat 1-15 Hari, Lewat 16-30 Hari, Lewat >30 Hari, dan Total Sisa Hutang.
   - Tombol pintasan langsung ke Modul Penagihan dan ekspor CSV/Excel umur hutang PBF.
3. **Tab 3: Rekap Belanja PBF (Purchase Analysis):**
   - 4 Scorecard KPI: Total Belanja Pengadaan, Jumlah Dokumen PO, Mitra PBF Aktif, dan Rata-rata Nilai per PO.
   - Tabel Riwayat Pesanan Pembelian Pengadaan: Nomor PO, Pemasok PBF, Tanggal Pesan, Nilai Belanja, Status Penerimaan Barang, dan Status Penagihan.
   - Tombol pintasan langsung membuka dokumen PO di modul Pembelian dan ekspor CSV/Excel rekap belanja PBF.
4. **Tab 4: Rekap Shift Kasir & Audit (Z-Report):**
   - 4 Scorecard KPI: Total Omzet Kasir Shift, Omzet Kas Tunai, Omzet Non-Tunai (QRIS / EDC), dan Total Sesi Kasir Terjadwal.
   - Buku Catatan Sesi Kasir (Z-Report Audit): Nomor Sesi, Kasir Bertugas, Meja Kasir, Waktu Buka, Penjualan Tunai, Penjualan Non-Tunai, Total Omzet, Selisih Kas Fisik, dan Status Sesi.
   - Tombol pintasan langsung membuka Terminal POS dan ekspor CSV/Excel rekap shift kasir.

---

### J. Modul Pengaturan Terpadu (`src/components/modules/settings/`)
Pusat kendali konfigurasi operasional, kebijakan farmasi, dan aturan sistem.

Tersedia dalam 9 tab pengaturan utama:

#### 1. Profil & Legalitas Apotek (`CompanyTab.tsx`)
- **Nama Apotek:** Nama dagang apotek (contoh: *Apotek Opero Sehat*).
- **Nama Badan Hukum:** Nama PT / badan hukum resmi (contoh: *PT Opero Medika Nusantara*).
- **Nomor Izin Apotek (SIA):** Nomor SIA resmi dari DPMPTSP.
- **Nomor SIPA Apoteker:** Nomor Surat Izin Praktik Apoteker Penanggung Jawab.
- **Nama Apoteker Penanggung Jawab:** Nama lengkap beserta gelar (contoh: *apt. Nurul Aini, S.Farm*).
- **Alamat, Kota, Kode Pos, Nomor Telepon, Email, dan NPWP Perusahaan.**
- **Izin Ekspor & Impor Excel:** Toggle izin akses fitur ekspor-impor data ke format Excel.

#### 2. Kasir & POS (`PosTab.tsx`)
- **Multi-Kasir per Sesi:** Mengizinkan beberapa kasir bergantian menggunakan satu terminal POS.
- **Wajib PIN Manajer untuk Void / Pembatalan:** Kasir wajib meminta input PIN Manajer/Apoteker saat ingin membatalkan transaksi atau item keranjang.
- **Pembulatan Uang Kembalian Kasir:**
  - Unit Pembulatan: Rp 100, Rp 500, atau Rp 1.000.
  - Metode Pembulatan: Ke Atas, Ke Bawah, atau Nilai Terdekat (*Half-Up*).
- **Batas Maksimal Toleransi Selisih Kas Penutupan:** Batas nominal toleransi ketidakcocokan kas fisik vs sistem (default: Rp 10.000).
- **Tindakan Jika Selisih Melebihi Toleransi:**
  - Wajib PIN Manajer untuk melanjutkan penutupan sesi.
  - Hanya Peringatan.
  - Blokir Penutupan Kasir.
- **Batasi Perubahan Harga di Kasir:** Melarang kasir merubah harga jual obat di kasir tanpa izin.
- **Tombol Pembayaran Cepat (Quick Cash):** Menampilkan tombol pecahan uang pas (Rp 50.000, Rp 100.000, dll.) pada modal pembayaran.
- **Sertakan Gambar di Kasir:** Toggle opsi menampilkan foto obat pada katalog kasir (default: nonaktif untuk menjaga kecepatan dan estetika ringkas).
- **Jejak Audit Kasir Ketat (Audit Trail):** Merekam riwayat seluruh aksi kasir secara mendalam untuk keamanan keuangan.
- **Akun Jurnal Kas & Bank:** Pemetaan akun jurnal akuntansi untuk laci kas tunai dan EDC bank BCA.

#### 3. Metode Pembayaran (`PaymentMethodsTab.tsx`)
- Konfigurasi kanal pembayaran kasir: Kas Tunai, Bank Transfer, QRIS Statis/Dinamis, dan Mesin EDC Kartu Debit/Kredit.
- Pemetaan akun jurnal akuntansi per metode pembayaran dan pengaturan status aktif/nonaktif di terminal POS kasir.

#### 4. Struk Kasir Thermal (`ReceiptTab.tsx`)
- **Header Baris Utama & Teks Header Lengkap:** Format teks nama apotek, alamat, telepon, serta nomor SIA & SIPA di bagian atas struk.
- **Teks Footer Struk:** Kebijakan retur obat dan pesan kesembuhan (*"Semoga lekas sembuh"*).
- **Ukuran Lebar Kertas Struk:** Pilihan standar printer thermal `80mm` (standar apotek) atau `58mm` (mini printer mobile).
- **Tampilkan Logo Apotek:** Opsi menampilkan logo monokrom apotek pada struk.
- **Cetak Otomatis:** Opsi memicu dialog cetak printer secara otomatis begitu transaksi lunas diselesaikan.

#### 5. Email Notifikasi - Gmail SMTP (`EmailTab.tsx`)
- **Konfigurasi Akun Pengirim:** Alamat email Gmail (`user@gmail.com`), Nama Pengirim (Sender Name), dan Sandi Aplikasi Google 16 karakter (*App Password*).
- **Opsi Port & Keamanan:** Port SSL (465) atau Port TLS (587).
- **Tes Pengiriman Email Langsung:** Tombol uji coba pengiriman email tes verifikasi langsung dari formulir web.
- **Pemberitahuan Otomatis:** Pengiriman otomatis tembusan PO ke distributor PBF dan notifikasi faktur tagihan.

#### 6. Persediaan & Gudang Farmasi (`InventoryTab.tsx`)
- **Lacak Nomor Batch / Lot:** Wajib pencatatan nomor batch obat dari pabrik.
- **Strategi Pengeluaran Obat:**
  - **FEFO (First Expired, First Out):** Mengeluarkan obat dengan masa kedaluwarsa terdekat lebih dulu (standar wajib BPOM).
  - **FIFO (First In, First Out):** Mengeluarkan obat yang pertama kali masuk gudang lebih dulu.
- **Lacak Tanggal Kedaluwarsa (Expired Date):** Monitoring aktif masa berlaku obat.
- **Periode Peringatan Kedaluwarsa:** Jumlah hari sebelum ED untuk memunculkan peringatan (default: 90 hari).
- **Batas Waktu Karantina / Penarikan Obat:** Jumlah hari sebelum ED di mana obat wajib ditarik dari rak penjualan ke area karantina (default: 30 hari).
- **Blokir Penjualan Obat Kedaluwarsa:** Sistem otomatis memblokir obat yang sudah lewat tanggal kedaluwarsa agar tidak bisa di-scan atau dijual di kasir POS.
- **Cetak No. Batch di Surat Jalan:** Menampilkan nomor batch pada slip serah terima obat.
- **Format Tanggal Kedaluwarsa:** Pilihan tampilan format `DD/MM/YYYY` atau `MM/YYYY`.
- **Aktifkan Multi-Satuan (Multi-UoM):** Mendukung konversi satuan bertingkat (contoh: 1 Box = 10 Strip = 100 Tablet).
- **Manajemen Lokasi Rak & Suhu Penyimpanan:**
  - Etalase Depan (Suhu Ruang <25°C, OTC & Vitamin Bebas)
  - Rak Obat Keras A-Z (Suhu Ruang <25°C, Resep Farmasi)
  - Kulkas Chiller Medis (Suhu Dingin 2°C - 8°C, Vaksin, Serum & Insulin)
  - Lemari Narkotika & Psikotropika (Kunci Ganda Khusus, Suhu Terkendali)

#### 7. Pembelian & Perpajakan (`PurchasingTab.tsx`)
- **Sistem 3-Way Matching:** Mengaktifkan validasi pencocokan PO vs Penerimaan Barang vs Tagihan PBF.
- **Kebijakan Kontrol Tagihan Pemasok:**
  - Berdasarkan Jumlah Diterima (*Received Quantities*): Tagihan hanya bisa diterbitkan untuk barang yang sudah lolos penerimaan fisik gudang.
  - Berdasarkan Jumlah Dipesan (*Ordered Quantities*): Tagihan dapat diterbitkan langsung sesuai jumlah pesanan PO.
- **Kunci PO yang Sudah Dikonfirmasi:** Mencegah perubahan data pada pesanan pembelian yang telah disetujui.
- **Wajib Persetujuan Manajer untuk PO Bernilai Besar:** Mewajibkan persetujuan pimpinan untuk pengadaan bernilai tinggi.
- **Batas Nominal Persetujuan PO:** Ambang batas nominal rupiah yang mewajibkan approval (default: Rp 5.000.000).
- **Tarif PPN Penjualan Default:** 11%.
- **Tarif PPN Pembelian Default:** 11%.
- **Harga Jual Sudah Termasuk Pajak:** Toggle apakah harga katalog sudah *tax-inclusive* atau *tax-exclusive*.
- **Tampilkan Ejaan Terbilang:** Mencantumkan kalimat ejaan rupiah otomatis pada dokumen transaksi.
- **Pembayaran Pemasok Massal (Batch Payments):** Mengizinkan pembayaran beberapa tagihan PBF sekaligus dalam satu transaksi transfer.

#### 8. Hak Akses & Peran Karyawan (`RolesTab.tsx`)
- **Struktur Peran Pengguna Sederhana:**
  - **Apoteker (APJ / APA):** Bertanggung jawab atas pengelolaan kefarmasian, pembelian obat, penagihan, stok gudang, dan manajerial.
  - **Karyawan (Kasir & Staf Operasional):** Staf pelaksana kegiatan pelayanan apotek harian.
- **Kebijakan Akses Penuh:** Hak akses kedua peran ini dibuka penuh ke seluruh modul sistem untuk kemudahan operasional apotek ritel tanpa hambatan perizinan yang membingungkan staf.

#### 9. Cadangkan & Pulihkan Sistem Menyeluruh (`BackupTab.tsx`)
- **Pencadangan Total (Full JSON Archive):** Mengunduh berkas arsip lengkap `operopos-backup-YYYY-MM-DD.json` yang merangkum seluruh 19 tabel basis data Supabase (Master Obat, Stok, Transaksi POS, PO, Tagihan, Kontak, Karyawan) dan preferensi lokal sistem.
- **Pemulihan Data Terverifikasi (Restore):** Membaca berkas `.json`, memeriksa struktur data dan hitungan entitas, menyediakan opsi pemulihan parsial/penuh (Database, Preferensi, atau Keduanya), dan mengeksekusi upsert secara aman.
- **Log Riwayat Pemulihan:** Merekam tanggal, waktu, ukuran berkas, dan status hasil pemulihan secara lokal.

---

### K. Modul Sistem Desain (`src/components/modules/design-system/`)
Halaman panduan dan katalog visual komponen UI untuk memastikan kepatuhan desain seluruh sistem terhadap prinsip *Clean Monochromatic*, tombol emerald solid, font monospaced angka, dan Base UI.

---

## 3. Komponen Reusable Global (`src/components/common/`)

Sistem menerapkan arsitektur komponen modular yang dapat digunakan lintas halaman:
1. `ActionModal.tsx`: Dialog konfirmasi aksi penting dengan tombol primer emerald/destructive dan sekunder.
2. `AlertBanner.tsx`: Banner pemberitahuan solid (bukan gradasi) dengan icon status.
3. `CreatableTaxSelect.tsx`: Dropdown pemilihan tarif pajak dengan dukungan input tarif baru dinamis.
4. `DataTable.tsx`: Tabel data enterprise dengan kontrol jumlah baris per halaman (10, 20, 50, 100), pencarian instan, sorting kolom, dan indikator loading spinner animasi `Loader2` saat fetching data dari database Supabase.
5. `DatePicker.tsx`: Komponen pemilih tanggal Base UI (pengganti input date native browser).
6. `DocumentChatter.tsx`: Kolom log percakapan, catatan internal dokumen, dan tracking aktivitas Odoo-style.
7. `FeatureCard.tsx`: Kartu ringkasan metrik statistik dengan indikator tren.
8. `FormSelect.tsx`: Dropdown select seragam Base UI berlatar putih bersih (pengganti tag `<select>` native).
9. `ImportModal.tsx`: Dialog universal impor berkas CSV kompatibel Odoo dilengkapi tombol unduh format template CSV resmi, pratinjau data parsed, dan pelacakan progress impor real-time.
10. `KeyValueRow.tsx`: Baris informasi pasangan label dan nilai (clean read-only text, tanpa border input abu-abu).
11. `MarkdownRenderer.tsx`: Renderer teks markdown yang aman dan konsisten.
12. `NotificationCenter.tsx`: Panel notifikasi mengambang (popover) untuk merekam aktivitas dan peringatan sistem.
13. `OperoLogo.tsx` & `OperoIcon`: Logo resmi OperoPOS vektor dengan warna slate dan emerald.
14. `OrderItemRow.tsx`: Baris item transaksi kasir dan pesanan.
15. `ResponsiveTabs.tsx`: Komponen navigasi tab responsif (desktop: deretan tab bergaris bawah; mobile: dropdown kompak otomatis).
16. `SearchInput.tsx`: Input pencarian seragam dengan icon kaca pembesar dan tombol reset.
17. `SideDrawer.tsx`: Panel geser samping untuk melihat atau mengedit detail record tanpa berpindah halaman.
18. `StatusBadge.tsx`: Badge status berwarna solid (emerald untuk lunas/aktif, amber untuk pending, slate untuk draft, rose untuk dibatalkan).

---

## 4. Ekosistem & Alur Keterhubungan Antar Modul (Inter-Relationships)

OperoPOS dirancang sebagai satu kesatuan ekosistem bisnis farmasi tertutup (*closed-loop ERP & POS*), di mana setiap modul saling memberi makan (*feeding data*) dan memengaruhi modul lainnya:

```
+-----------------------------------------------------------------------------------+
|                            PENGATURAN SISTEM (SETTINGS)                           |
|  - Profil Apotek & SIA/SIPA    - Pembulatan Kas & Toleransi Sesi POS              |
|  - Kebijakan FEFO & ED Alert   - Aturan 3-Way Matching & Pajak PPN 11%            |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+------------------------+      +------------------------+      +-------------------+
|   KONTAK (CONTACTS)    | ---> |    PRODUK (PRODUCTS)   | <--- |  KARYAWAN (HR)    |
| - PBF Pemasok Farmasi  |      | - Master Data Obat     |      | - Apoteker (APA)  |
| - Pasien / Pelanggan   |      | - Satuan UoM & Rak     |      | - Kasir (PIN POS) |
| - Dokter Perujuk       |      | - Harga Beli / Reguler |      | - Bagian Gudang   |
+------------------------+      | - Margin Resep (+25%)  |      +-------------------+
            |                   +------------------------+                |
            |                               |                             |
            v                               v                             v
+------------------------+      +------------------------+      +-------------------+
| PEMBELIAN (PURCHASING) |      |   PERSEDIAAN GUDANG    |      |  KASIR & TERMINAL |
| - PO Pengadaan Obat    | ---> | - Penerimaan Barang    |      |       (POS)       |
| - 3-Way Matching       |      | - Kartu Stok Fisik     |      | - Buka/Tutup Sesi |
|                        |      | - Audit Stock Opname   |      | - Keranjang & Resep|
+------------------------+      +------------------------+      | - Struk Kasir     |
            |                               ^                   +-------------------+
            |                               |                             |
            v                               v                             v
+--------------------------------------------------------+      +-------------------+
|                  PENAGIHAN (INVOICING)                 |      |   DASHBOARD POS   |
| - Tagihan PBF (Vendor Bills)                           | ---> |   & LAPORAN       |
| - Faktur Pelanggan (Customer Invoices)                 |      | - Omzet 6 Bulan   |
| - Pelunasan Pembayaran Bank / Kas Tunai                |      | - Donut Chart Met.|
+--------------------------------------------------------+      | - Sesi & Transaksi|
                                                                +-------------------+
```

### Rincian Keterhubungan Kunci:

1. **Pengaturan (Settings) sebagai Sumber Kebenaran Operasional:**
   - **Legalitas & Struk Kasir:** Header struk thermal di kasir POS secara otomatis mengambil nama apotek, alamat, telepon, serta nomor izin SIA & SIPA dari Tab Profil Pengaturan.
   - **Perpajakan Transaksi:** Tarif PPN (11%) pada kasir POS, pesanan pembelian (PO), dan faktur penagihan terhubung langsung ke Tab Pengaturan Pembelian & Pajak.
   - **Keamanan Kasir:** Batas toleransi selisih penutupan kas laci dan kewajiban otorisasi PIN Manajer saat void transaksi diatur melalui Tab Pengaturan POS.
   - **Pengendalian Obat Kedaluwarsa:** Peringatan kedaluwarsa 90 hari dan karantina 30 hari di gudang mengacu pada konfigurasi Tab Pengaturan Persediaan.

2. **Segitiga Pengadaan & Pembelian (Purchasing -> Inventory -> Invoicing):**
   - **Tahap 1 (PO):** Apotek menerbitkan Pesanan Pembelian (PO) ke PBF Pemasok yang dipilih dari modul Kontak.
   - **Tahap 2 (Barang Masuk):** Saat barang tiba, modul Inventory memverifikasi surat jalan fisik. Kuantitas yang diterima (`doneQty`), nomor Batch, dan Expired Date diinput. Status penerimaan pada PO otomatis berubah menjadi `Received`, dan stok fisik produk di master produk bertambah.
   - **Tahap 3 (Vendor Bill):** Bagian keuangan mencatat tagihan PBF di modul Penagihan. Mekanisme **3-Way Matching** memastikan nilai tagihan cocok dengan jumlah yang benar-benar diterima gudang. Pembayaran dicatat lunas via kas/bank.

3. **Siklus Kasir POS ke Gudang & Keuangan (POS -> Inventory -> Dashboard):**
   - **Sesi Kasir & Keamanan:** Kasir membuka sesi dengan input modal awal. Otentikasi dan izin pembatalan dilindungi oleh PIN Karyawan.
   - **Transaksi Reguler vs Resep:** Saat obat dipilih di kasir, sistem membaca stok produk real-time. Jika toggle "Dengan Resep" aktif, formula harga otomatis menambahkan margin resep 25%.
   - **Pengurangan Stok Otomatis:** Saat transaksi diselesaikan dan struk thermal dicetak, stok fisik obat pada modul Produk dan Gudang langsung terpotong secara instan.
   - **Rekonsiliasi Kas:** Pada penutupan sesi kasir, kas aktual dihitung dan dicocokkan dengan catatan sistem.
   - **Agregasi Dashboard:** Semua transaksi POS, perputaran metode pembayaran (Tunai vs Kartu), rata-rata nilai belanja (AOV), dan sesi kasir langsung diagregasikan ke grafik 6 bulan dan kartu KPI pada modul **Dashboard**.

---

## 5. Ringkasan Skema Basis Data Relasional (`database.types.ts`)

Aplikasi terhubung ke basis data PostgreSQL terstruktur dengan tabel-tabel utama:
1. `produk`: Katalog obat, SKU, barcode BPOM, harga beli, harga reguler, harga resep, stok fisik, UoM, kategori ID, lokasi rak.
2. `kategori_produk`: Klasifikasi obat (Obat Bebas, Obat Keras, Bebas Terbatas, Alkes, Suplemen, Herbal).
3. `sesi_kasir`: Sesi buka/tutup kasir, modal awal, kas penutupan aktual, selisih kas, kasir bertugas, status.
4. `transaksi_kasir` & `baris_transaksi_kasir`: Header dan baris transaksi kasir POS, nomor faktur, mode resep, PPN, total, metode bayar.
5. `pesanan_pembelian` & `baris_pesanan_pembelian`: Dokumen PO, supplier ID, tanggal, status PO, status penerimaan, status penagihan.
6. `surat_jalan_stok` & `mutasi_barang`: Dokumen penerimaan barang dari PBF, mutasi pergerakan masuk/keluar stok obat.
7. `penyesuaian_stok` & `baris_penyesuaian_stok`: Dokumen stock opname fisik rak, stok sistem vs fisik, selisih, dan alasan.
8. `faktur_tagihan` & `baris_faktur`: Faktur piutang pelanggan dan tagihan utang pemasok PBF.
9. `pembayaran`: Transaksi pelunasan faktur/bill via kas tunai atau rekening bank.
10. `kontak_rekanan`: Direktori mitra (PBF, Pasien/Pelanggan, Dokter Perujuk, Klinik).
11. `karyawan`, `departemen`, `jabatan_kerja`: Master SDM apotek, penugasan, dan PIN keamanan kasir/manajer.
12. `lokasi_gudang`: Daftar lokasi rak dan zona suhu penyimpanan obat.
13. `pengaturan_kasir`: Konfigurasi terminal dan register POS.

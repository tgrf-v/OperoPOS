# Spesifikasi Kebutuhan Sistem & Dokumen Persyaratan OperoPOS

**Dokumen**: System Requirements Specification (SRS) & Audit Benchmark  
**Versi**: 1.0.0-PROBE  
**Tanggal**: 2026-10-14  
**Penyusun**: Specification Miner (spec_miner_survey_1)  
**Status**: Authoritative Reference Baseline  

---

## 1. Ringkasan Eksekutif & Lingkup Audit

Dokumen ini merupakan hasil ekstraksi spesifikasi komprehensif dari sistem **OperoPOS (Sistem POS & Manajemen Operasional Apotek Terpadu)**. Spesifikasi ini diekstraksi secara independen dari:
1. Permintaan Asli (`ORIGINAL_REQUEST.md`)
2. Pedoman Desain dan Aturan Mutlak (`AGENTS.md` & `RULE[user_global]`)
3. Katalog Komponen Reusable (`COMPONENTS.md`)
4. Implementasi Kode Sumber (`src/App.tsx`, `src/components/modules/*`, `src/services/*`, `src/components/common/*`)
5. Arsitektur Pola Acuan Enterprise ERP & POS Odoo 17/20 (`D:\laragon\www\odoo-20.0`)

Tujuan dokumen ini adalah menetapkan **standar kebenaran tunggal (*single source of truth*)** bagi seluruh agen auditor, penguji LCP, pemeriksa A11y, dan perekayasa screenshot untuk memvalidasi kelengkapan fungsi, logika bisnis, performa rendering, dan kepatuhan desain tanpa memodifikasi kode aplikasi.

---

## 2. Features Discovered (Matriks Fitur Teridentifikasi)

| # | Kategori | Fitur | Deskripsi | Input | Output | Penanganan Kesalahan | Sumber Penemuan |
|---|----------|-------|-----------|-------|--------|----------------------|-----------------|
| 1 | Dashboard | KPI Scorecards | Menampilkan metrik Order, Pendapatan, Order rata-rata, dan Produk Terjual berdasarkan transaksi riil periode terpilih | Filter periode, data transaksi riil | 4 kartu ringkasan metrik (angka, tren %, subteks) | Nilai default 0 jika belum ada transaksi | `DashboardPosReport.tsx:96-151` |
| 2 | Dashboard | Filter Terintegrasi | Filter periode, sesi kasir, terminal kasir, penanggung jawab kasir, dan nama produk secara realtime | Dropdown nilai filter, tombol reset | Filtered array transaksi | Fallback ke 'all' dan '90d' saat reset | `DashboardPosFilterBar.tsx` |
| 3 | Dashboard | Grafik Batang 6 Bulan | Grafik batang vertikal tren penjualan 6 bulan dengan penanda garis putus-putus (*dashed border*) pada bulan berjalan | Data transaksi 6 bulan | Bar chart SVG proporsional + label "(Bulan Berjalan)" | Menampilkan baris minimum 12px jika ada transaksi | `DashboardPosReport.tsx:153-214` |
| 4 | Dashboard | Donut Chart Metode Bayar | Donut chart rasio pembayaran tunai vs non-tunai dengan ringkasan total omzet di bagian tengah | Data transaksi terfilter | Donut chart SVG proporsional + total omzet di tengah | Menampilkan Rp 0 dan segmen kosong jika nihil transaksi | `DashboardPosReport.tsx:216-270` |
| 5 | Dashboard | Navigasi Sub-Tab | Tab navigasi operasional: Point of Sale, Penagihan, Pembelian, Pemasok, Persediaan di Tangan | Klik tab id | Render sub-laporan terkait secara instan (fade-in) | Default aktif ke 'pos' | `DashboardModule.tsx:36-134` |
| 6 | POS | Buka Sesi Kasir | Membuka sesi kasir baru dengan modal uang fisik awal (Opening Balance) dan penanggung jawab | Nama kasir, nominal modal awal kas | Sesi register aktif berstatus 'opened' | Blokir input negatif, sinkron ke database | `PosDashboard.tsx`, `OpenSessionModal.tsx` |
| 7 | POS | Multi-Order Tab | Kasir dapat membuka banyak antrean pesanan secara paralel tanpa menghapus pesanan sebelumnya | Tombol order baru (+), tab order | Daftar tab pesanan aktif berpenomoran otomatis | Otomatis buat order baru jika order terakhir dihapus | `PosTerminal.tsx:54-128`, `PosTopBar.tsx` |
| 8 | POS | Toggle Jenis Tarif Obat | Beralih antara harga Tanpa Resep (Reguler) dan Dengan Resep (margin resep apotek 25%) | Tombol toggle tarif di panel kasir | Pembaruan instan harga unit dan subtotal seluruh baris obat | Menggunakan sellPrice jika prescriptionPrice kosong | `PosTerminal.tsx:131-152`, `PosOrderPane.tsx:131-155` |
| 9 | POS | Katalog Produk Kasir | Grid kartu obat farmasi dengan pencarian instan, filter kategori, badge stok, dan klik tambah ke keranjang | Ketikan teks cari, klik kategori, klik kartu | Penambahan kuantitas produk ke keranjang | Kuantitas dibatasi maksimal stok fisik tersedia | `PosProductCatalog.tsx:1-120` |
| 10 | POS | Numpad Interaktif | Keypad virtual untuk mengedit Kuantitas (Qty), Diskon (Disc %), dan Harga Jual (Price) | Klik tombol angka, backspace, +/- | Update nilai baris obat aktif terpilih di keranjang | Batas diskon 0-100%, kuantitas <= stok | `PosOrderPane.tsx:79-126` |
| 11 | POS | Modal Pelanggan & Catatan | Menetapkan nama pelanggan mitra/umum dan menambahkan catatan resep/instruksi obat | Input teks pelanggan & teks catatan | Update metadata pada objek pesanan kasir | Fallback ke 'Pelanggan Umum' jika kosong | `CustomerSelectModal.tsx`, `OrderNoteModal.tsx` |
| 12 | POS | Modal Pembayaran Multi-Kanal | Dialog pelunasan transaksi dengan pilihan Tunai, QRIS, Transfer BCA, Halodoc, Asuransi TPA | Pemilihan kanal bayar, nominal uang tunai diterima | Perhitungan kembalian / kurang bayar | Blokir tombol 'Bayar' jika uang tunai kurang | `PosPaymentModal.tsx:72-230` |
| 13 | POS | Pembulatan Kas Tunai | Pembulatan nominal uang belanja khusus pembayaran kas fisik (up, down, half_up ke pecahan 100/500/1000) | Pengaturan pembulatan kas, total belanja | Effective total terbulatkan & selisih pembulatan | Pembayaran non-tunai tetap memakai nominal presisi | `PosPaymentModal.tsx:141-160`, `PosTab.tsx:54-110` |
| 14 | POS | Animasi Transaksi & Cetak Struk | Motion graphic sukses transaksi dan layar jumlah lunas beserta pratinjau struk thermal & kirim email | Klik bayar lunas, klik cetak struk / kirim email | Cetak via window.print() atau kirim struk via SMTP | Tangani status feedback cetak & error kirim email | `PosPaymentModal.tsx:162-230`, `PosThermalReceipt.tsx` |
| 15 | POS | Riwayat Order & Detail | Tabel transaksi kasir, filter rentang tanggal, filter metode bayar, bulk export CSV, modal rincian order | Kata kunci pencarian, pilihan baris | Rincian baris item, batch obat, total, kasir | Pesan data kosong jika filter tidak cocok | `PosOrdersListTab.tsx:1-250`, `PosOrderDetailModal.tsx` |
| 16 | POS | Rekonsiliasi Tutup Sesi | Form penutupan shift kasir, input hitung uang fisik laci kasir, perhitungan selisih kas, dan unduh Z-Report | Input nominal fisik kas penutupan, catatan serah terima | Pencatatan selisih kas, penutupan register, unduh PNG | Kunci penutupan jika selisih > batas dan action='block_close' | `CloseSessionModal.tsx:34-236`, `zReportDownloader.ts` |
| 17 | Produk & Stok | Master Data Obat | Tabel master produk farmasi (SKU, Barcode, Nama, Kategori, UoM, Modal Beli, Margin %, Harga Jual, Stok, Rak) | Data produk farmasi | Tabel terurut dengan checkbox seleksi massal | Tampilkan badge status Tersedia / Kritis / Habis | `ProductsModule.tsx:1-185` |
| 18 | Produk & Stok | Side Drawer Tambah/Edit | Formulir panel geser kanan untuk menambah atau menyunting obat dengan kalkulasi reaktif dua arah | Input modal beli, margin %, harga jual, stok | Kalkulasi instan harga jual dan harga resep | Validasi nama wajib, spinner Loader2 saat proses simpan | `ProductsModule.tsx:80-150`, `SideDrawer.tsx` |
| 19 | Produk & Stok | Impor & Ekspor Obat | Ekspor master obat ke spreadsheet CSV dan impor data baru dari file CSV dengan validasi template | Unggah berkas CSV / klik tombol unduh | Berkas spreadsheet terunduh / data obat bertambah | Tolak baris tanpa SKU atau Nama Obat | `ProductsModule.tsx:155-210`, `ImportModal.tsx` |
| 20 | Produk & Stok | Persediaan di Tangan | Tampilan stok fisik seluruh gudang/rak apotek dengan indikator status stok dan lokasi penyimpanan | Pencarian obat, filter lokasi rak | Tabel persediaan kuantitas stok terintegrasi | Indikator visual stok di bawah minimum | `InventoryModule.tsx:80-150` |
| 21 | Produk & Stok | Penerimaan Surat Jalan | Pencatatan penerimaan barang fisik dari distributor PBF berdasarkan dokumen Surat Jalan gudang | Input nomor SJ, distributor, kuantitas diterima | Penerimaan tercatat, stok bertambah otomatis | Blokir kuantitas negatif | `InventoryModule.tsx: receipts tab` |
| 22 | Produk & Stok | Penyesuaian Stok Opname | Stock opname berkala membandingkan stok tercatat sistem vs hitungan fisik nyata di rak apotek | Input stok fisik hasil hitung opname | Selisih stok (+/-) tercatat, stok master terupdate | Notifikasi modal konfirmasi penyesuaian | `InventoryModule.tsx: opname tab` |
| 23 | Produk & Stok | Kartu Stok (Mutasi) | Kartu mutasi riwayat pergerakan stok per produk obat (masuk, keluar kasir, retur, penyesuaian) | Filter produk, filter tipe pergerakan | Log kronologis tanggal, referensi, In, Out, Sisa Saldo | Tampilkan pesan data mutasi belum ada jika nihil | `InventoryModule.tsx: stock-card tab` |
| 24 | Produk & Stok | Pelacakan FEFO & Expiry | Pengawasan masa kadaluwarsa obat (First Expired First Out) berdasarkan nomor batch dan sisa hari | Filter status FEFO (expired, critical, warning, safe) | Status badge FEFO, aksi karantina obat & retur PBF | Notifikasi visual merah untuk obat kadaluwarsa | `InventoryModule.tsx: expiry tab` |
| 25 | Pembelian | Tabel Surat Pesanan PO | Daftar Purchase Order ke distributor PBF dengan status barang (received/partial/pending) & tagihan (billed/partial/pending) | Kata kunci, filter status PO | Tabel riwayat PO lengkap dengan total nilai belanja | Dropdown aksi 3-titik membuka detail dokumen | `PurchasingModule.tsx:60-150` |
| 26 | Pembelian | Form Pembuatan PO | Form pembuatan Surat Pesanan resmi dengan alur status: Draft -> Sent -> PO Confirmed -> Done / Cancelled | Pilihan vendor PBF, tanggal order, tanggal kedatangan | Nomor PO terbit, baris obat terdaftar, Chatter log aktif | Validasi minimal 1 baris item obat | `PurchaseOrderFormView.tsx:60-145` |
| 27 | Pembelian | Katalog Belanja Fullscreen | Halaman katalog produk satu halaman penuh ala Odoo dengan pencarian tengah, sidebar keranjang PO, & stepper kuantitas | Klik kartu (+1), stepper (-/+), input angka kuantitas | Baris pesanan bertambah secara realtime di sidebar | Input angka terisolasi tidak hilang saat backspace kosong | `ProductCatalogPageView.tsx:1-120` |
| 28 | Pembelian | Approval APJ Bertingkat | Otorisasi pesanan bernilai besar jika melebihi batas poApprovalLimit (misal > Rp 10.000.000) oleh APJ/Owner | Konfirmasi PO bernilai besar | Validasi role user login (Admin / Pharmacist / Owner) | Blokir penerbitan jika role user kasir/staf biasa | `PurchaseOrderFormView.tsx:215-228`, `PurchasingTab.tsx:110-140` |
| 29 | Pembelian | Kunci PO Terkonfirmasi | Penguncian otomatis baris barang dan harga setelah PO berstatus po_confirmed | Status PO confirmed | Input harga dan kuantitas dinonaktifkan (read-only) | Banner informasi bahwa dokumen telah disahkan APJ | `PurchaseOrderFormView.tsx:87-92` |
| 30 | Pembelian | Cetak Dokumen PO A4 | Pembuatan dokumen cetak resmi Surat Pesanan Apotek ukuran A4 lengkap dengan kop, nomor SIPA, dan tanda tangan | Klik tombol cetak di form PO | Tampilan dokumen cetak A4 via window.print() | Sembunyikan elemen non-cetak lewat kelas @media print | `PurchaseOrderPrintDocument.tsx` |
| 31 | Penagihan | Tabel Faktur Tagihan | Manajemen faktur tagihan pemasok (Vendor Bill) dan faktur penjualan pelanggan/faskes (Customer Invoice) | Filter tipe faktur (all, vendor, customer) | Tabel faktur, tanggal jatuh tempo, sisa hutang, status | Status badge Draft, Posted, Paid, Cancelled | `InvoicingModule.tsx:35-110` |
| 32 | Penagihan | Evaluasi 3-Way Matching | Pengecekan kesesuaian 3 arah antara Surat Pesanan PO, Surat Jalan Gudang, dan Tagihan Pemasok | Kuantitas ditagihkan vs kuantitas PO/SJ | Status 3-Way: Verified (Cocok) vs Mismatch (Selisih) | Munculkan modal peringatan jika kuantitas tagihan > PO | `InvoiceFormView.tsx:206-250` |
| 33 | Penagihan | Validasi & Posting Faktur | Pengesahan draft faktur menjadi faktur sah tercatat (Draft -> Posted) | Klik tombol 'Validasi' | Status berubah ke posted, mencatat jurnal hutang | Tombol 'Validasi' hanya aktif saat status Draft | `InvoiceFormView.tsx:300-350` |
| 34 | Penagihan | Modal Pelunasan Faktur | Pencatatan pembayaran lunas atau cicilan tagihan faktur melalui kas atau rekening bank | Nominal pembayaran, tanggal bayar, akun bank | Status faktur berubah menjadi Lunas (Paid) | Blokir pembayaran melebihi sisa tagihan | `InvoicingModule.tsx`, `InvoiceFormView.tsx` |
| 35 | Kontak | Direktori Mitra Apotek | Tabel mitra bisnis apotek dengan filter peran (Semua, PBF Pemasok, Pelanggan / Klinik Mitra) | Filter peran, pencarian nama / kota | Tabel kontak dengan indikator tipe badan usaha / individu | Dropdown aksi 3-titik untuk Edit / Hapus | `ContactsModule.tsx:35-100` |
| 36 | Kontak | Form View Kontak & Smart Buttons | Formulir mandiri profil rekanan dengan Odoo Smart Buttons (Peluang, Penjualan, Ditagih, Karyawan) dan Pager Record | Input data perusahaan, kontak, bank, NPWP | Kartu kontak terupdate, chatter log tercatat | Pager prev/next dinonaktifkan di ujung daftar | `ContactFormView.tsx:40-230` |
| 37 | Kontak | Tab Rincian Mitra | Tab navigasi form kontak: Kontak & Alamat, Penjualan & Pembelian, Penagihan & Akuntansi, Catatan Internal | Klik tab formulir | Tampilan kolom spesifik sesuai kategori | Validasi format email dan nomor telepon | `ContactFormView.tsx:240-380` |
| 38 | Karyawan | Manajemen Staf Apotek | Tabel daftar pegawai farmasi dengan NIP/kode, nama lengkap, jabatan, departemen, role akses, status | Pencarian staf, filter jabatan/role | Tabel pegawai dengan avatar inisial dan badge status | Aksi massal aktifkan / cutikan via bottom dock | `EmployeesModule.tsx:35-125` |
| 39 | Karyawan | Autentikasi PIN Kasir | Pengaturan 4-digit PIN rahasia untuk tiap kasir saat membuka laci atau melanjutkan transaksi | Input 4 digit angka PIN | Validasi pencocokan PIN kasir | Tampilkan pesan PIN salah jika tidak cocok | `EmployeeFormPage.tsx`, `EmployeesModule.tsx:139` |
| 40 | Karyawan | Kontrol Otorisasi Role (RBAC) | Hak akses spesifik: Admin, Apoteker (APA/APING), Kasir POS, dan Staf Gudang | Pemilihan role pada formulir karyawan | Hak izin khusus: canVoidTransaction, canGiveDiscount | Restriksi halaman otomatis pada App.tsx | `EmployeesModule.tsx:168-200`, `AuthContext.tsx` |
| 41 | Karyawan | Bagan Organisasi (Org Chart) | Tampilan visual hirarki struktur manajerial apotek (Pemilik -> APJ -> Kasir/Staf) | Toggle tombol 'Bagan' / 'Tabel' | Kartu hierarkis node-tree karyawan apotek | Fallback ke root jika manajer tidak ditemukan | `EmployeesModule.tsx:40, 450-520` |
| 42 | Karyawan | Demo Switch Login | Tombol pintasan di baris karyawan untuk beralih akun pengujian secara cepat tanpa logout manual | Klik aksi 'Uji Akun' | Pergantian user login aktif seketika di AuthContext | Navigasi otomatis ke default page role tersebut | `EmployeesModule.tsx:260-275` |
| 43 | Laporan | Laporan Laba Rugi (P&L) | Menghitung Omzet Penjualan Kasir, Harga Pokok Penjualan (HPP/COGS), Laba Kotor, dan Margin Laba % | Filter periode waktu (today, 30d, 90d, year) | Kartu KPI Finansial & Tabel Laba Kotor per Kategori Obat | Fallback baseline omzet jika transaksi masih kosong | `ReportsModule.tsx:89-174` |
| 44 | Laporan | Laporan Umur Hutang PBF | Rekapitulasi hutang jatuh tempo distributor PBF dalam interval umur: Belum Tempo, 1-15, 16-30, >30 hari | Faktur vendor berstatus posted/unpaid | Tabel ringkasan umur hutang per distributor PBF | Nilai >30 hari diberi aksen merah (destructive) | `ReportsModule.tsx:350-435` |
| 45 | Laporan | Analisis Belanja Pembelian | Analisis pengeluaran belanja apotek: total belanja, jumlah PO, jumlah PBF aktif, rata-rata belanja per PO | Riwayat purchase orders | Kartu metrik belanja & tabel riwayat order pembelian | Filter status penerimaan barang dan penagihan | `ReportsModule.tsx:440-565` |
| 46 | Laporan | Rekapitulasi Shift Kasir (Z-Report) | Rekapitulasi penutupan shift kasir: omzet kasir, total uang tunai, non-tunai, dan selisih fisik kas laci | Riwayat sesi register kasir | Kartu KPI shift & tabel log sesi dengan badge selisih | Selisih kas ditampilkan merah jika minus | `ReportsModule.tsx:568-705` |
| 47 | Pengaturan | Profil & Legalitas Apotek | Konfigurasi identitas resmi apotek: Nama Apotek, Nomor SIA, Nomor SIPA APJ, NPWP, Alamat, Kontak | Input teks dan nomor izin apotek | Penyimpanan ke local storage & database settings | Sinkronisasi nama apotek ke struk thermal | `CompanyTab.tsx`, `SettingsModule.tsx` |
| 48 | Pengaturan | Aturan Kasir & Toleransi Selisih | Pengaturan tombol fast payment, gambar produk, toleransi selisih kas penutupan, dan aksi blokir sesi | Toggle switch, input angka toleransi nominal | Penegakan kebijakan otomatis saat tutup sesi di POS | Blokir tutup sesi jika selisih melebihi batas | `PosTab.tsx:1-190` |
| 49 | Pengaturan | Kanal Pembayaran Kasir | Manajemen daftar metode pembayaran kasir POS (Tunai, QRIS, Bank, Resep Online, Asuransi) | Form tambah/edit metode, switch aktif | Daftar kanal aktif yang muncul di modal bayar kasir | Tidak menggunakan pill filter kategori di atasnya | `PaymentMethodsTab.tsx:1-200` |
| 50 | Pengaturan | Konfigurasi Struk & Live Preview | Pengaturan format struk thermal (58mm/80mm, logo, header, footer) disertai pratinjau langsung 50/50 | Input teks header/footer, upload logo, switch | Pratinjau kertas kasir tersinkronisasi instan | Batas ukuran file logo maksimal 2MB | `ReceiptTab.tsx:1-300` |
| 51 | Pengaturan | Pengaturan Email SMTP | Konfigurasi kredensial Gmail SMTP untuk pengiriman struk belanja digital & Purchase Order ke distributor | Host, Port, User, Password, TLS toggle | Uji coba kirim email verifikasi | Pesan feedback sukses / gagal kirim email | `EmailTab.tsx:1-220` |
| 52 | Pengaturan | Pembelian & Limit Otorisasi PO | Kebijakan 3-way matching, kontrol faktur, dan batas minimal nilai PO dengan input prefix 'Rp' | Switch kebijakan, input nominal limit approval | Validasi nilai PO saat pembuatan pesanan pembelian | Prefix Rp terpasang statis di sisi kiri input | `PurchasingTab.tsx:110-140` |
| 53 | Pengaturan | Cadangkan & Pulihkan (Backup) | Pencadangan seluruh data apotek ke file JSON terstruktur dan pemulihan data dengan validasi skema | Klik unduh backup / unggah file JSON | Unduhan file .json / pemulihan tabel database | Validasi integritas skema sebelum restore dieksekusi | `BackupTab.tsx:1-250` |
| 54 | Pengaturan | Toast Notifikasi & Reset Default | Tombol simpan ringkas dengan floating toast notification dan tombol reset ikon RotateCcw dengan modal | Klik tombol 'Simpan' / 'Reset' | Munculnya floating toast / kembalinya konfigurasi default | Modal konfirmasi sebelum reset konfigurasi dieksekusi | `SettingsModule.tsx:165-265`, `Toast.tsx` |

---

## 3. Rincian Kebutuhan Fungsional & Logika Bisnis per Modul

### 3.1. Modul 1: Dashboard

1. **Alur Navigasi Tab**:
   - Tab navigasi berada di posisi atas langsung mengarah ke sub-modul operasional Odoo tanpa tab perantara:
     1. `Point of Sale` (aktif secara default)
     2. `Penagihan`
     3. `Pembelian`
     4. `Pemasok`
     5. `Persediaan di Tangan`
   - Kontrol filter berada sejajar di sisi kanan baris navigasi tab header atas (*bukan kartu terpisah*).
2. **Filter Bar Terintegrasi**:
   - Filter Periode Waktu: `Hari Ini` (`today`), `7 Hari` (`7d`), `14 Hari` (`14d`), `30 Hari` (`30d`), `90 Hari` (`90d`, default), `6 Bulan` (`180d`), `Tahun Ini` (`year`).
   - Trigger filter menampilkan label kategori secara jelas, misalnya: `Periode: 90 Hari`, `Sesi: Semua`, `POS: Semua`, `Kasir: Semua`, `Produk: Semua`.
   - Dilengkapi tombol reset ikon `<RotateCcw />` untuk mengembalikan seluruh filter ke default.
3. **Standar Grafik Laporan 50/50 Split**:
   - **Sisi Kiri (50%)**: Vertical Bar Chart menampilkan tren penjualan 6 bulan. Bulan berjalan (*current active month*) wajib memiliki penanda visual garis putus-putus (*dashed border*), warna pembeda emerald solid (`#059669`), dan label `(Bulan Berjalan)` tepat di atas nilainya.
   - **Sisi Kanan (50%)**: Donut Chart proporsi metode pembayaran (Tunai vs Non-Tunai) yang lega, proporsional, dan terpusat di tengah dengan metrik total omzet di bagian lubang tengah. Dilarang menaruh kotak list rincian yang tebal di bawahnya.
4. **Metrik KPI Finansial**:
   - Order: Total transaksi dalam periode terpilih.
   - Pendapatan: Total nominal belanja kasir dalam periode terpilih.
   - Order Rata-rata: $\text{Pendapatan} / \text{Order}$.
   - Produk Terjual: Total akumulasi unit obat yang keluar.

---

### 3.2. Modul 2: Point of Sale (POS)

1. **Alur Sesi Kasir (Shift Management)**:
   - Status Register: `closed` (Tutup) atau `opened` (Buka/Aktif).
   - Saat status `closed`: Kasir wajib menekan tombol "Buka Sesi", memasukkan modal awal laci (*opening balance*), memilih penanggung jawab, lalu sistem membuka terminal kasir.
   - Saat status `opened`: Kasir dapat langsung "Lanjutkan Penjualan" (*Continue Selling*).
2. **Terminal Kasir & Panel Multi-Order**:
   - Header Bar Odoo Style: Menampilkan nama sesi/register, status online, pencarian produk, tab multi-order (`0001`, `0002`, `+`), tombol tutup sesi.
   - Mode Tampilan Terminal: Tab `Daftar` (katalog produk & keranjang) vs Tab `Order` (daftar seluruh pesanan yang sedang diproses).
3. **Formula Perhitungan Keranjang Kasir**:
   - Harga per unit obat terdiskon:
     $$\text{DiscountedPrice} = \text{UnitPrice} \times \left(1 - \frac{\text{DiscountPercent}}{100}\right)$$
   - Subtotal baris item:
     $$\text{LineTotal} = \text{DiscountedPrice} \times \text{Qty}$$
   - Subtotal keranjang:
     $$\text{Subtotal} = \sum \text{LineTotal}$$
   - Pajak Pertambahan Nilai (PPN 11% default apotek):
     $$\text{PPN} = \text{round}\left(\text{Subtotal} \times \frac{\text{TaxRate}}{100}\right)$$
   - Total Belanja:
     $$\text{Total} = \text{Subtotal} + \text{PPN}$$
4. **Kebijakan Tarif Resep vs Non-Resep**:
   - Tombol toggle di atas keranjang kasir:
     - `Tanpa Resep (Reguler)`: Menggunakan `product.sellPrice`.
     - `Dengan Resep`: Menggunakan `product.prescriptionPrice` (jika tidak diisi, otomatis menggunakan `product.sellPrice * 1.25`).
5. **Numpad Virtual & Keamanan Kasir**:
   - Mode Numpad: `Qty` (Kuantitas), `Disc` (Diskon %), `Price` (Harga Satuan).
   - Pembatasan Harga (`restrictPriceModification`): Jika diaktifkan di Settings, kasir biasa dilarang mengubah harga jual secara sepihak.
   - Batas Kuantitas: Input angka kuantitas divalidasi tidak boleh melebihi stok fisik produk yang tersedia.
6. **Layar Pembayaran (PosPaymentModal)**:
   - Pilihan Kanal Pembayaran: Tunai, QRIS, Transfer BCA, Halodoc, Asuransi TPA.
   - Pembulatan Kas Tunai (*Cash Rounding*):
     - Unit pembulatan: Rp 100, Rp 500, Rp 1.000.
     - Metode pembulatan: `up` (ke atas), `down` (ke bawah), `half_up` (pecahan terdekat).
     - Pembayaran non-tunai (kartu/QRIS/transfer) **tidak mengalami pembulatan** (*selalu presisi*).
   - Perhitungan Kembalian:
     $$\text{ChangeDue} = \max(0, \text{CashTendered} - \text{EffectiveTotal})$$
   - Transisi Sukses: Setelah pembayaran lunas, muncul animasi *motion graphic* sukses, disusul layar "Jumlah Lunas" dengan opsi Cetak Struk Kasir dan Kirim Struk via Email.
7. **Rekonsiliasi Kas Penutupan Sesi (CloseSessionModal)**:
   - Kas Teoretis di Laci:
     $$\text{ExpectedCash} = \text{OpeningBalance} + \text{CashSales}$$
   - Selisih Kas (*Difference*):
     $$\text{Difference} = \text{ClosingBalance} - \text{ExpectedCash}$$
   - Tindakan Selisih Kas Melebihi Toleransi:
     - `warning_only`: Muncul peringatan kuning, selisih tetap dicatat dalam audit trail.
     - `block_close`: Tombol penutupan sesi dinonaktifkan (kunci penutupan sesi), mewajibkan hitung ulang atau otorisasi APA/APJ.
   - Cetak Otomatis Z-Report: Saat sesi ditutup, sistem secara otomatis mengunduh dokumen rekapitulasi shift kasir (*Laporan Z format PNG*) standar POS apotek.

---

### 3.3. Modul 3: Produk & Stok

1. **Master Data Obat Farmasi**:
   - Metadata: Kode SKU, Barcode, Nama Produk Farmasi, Kategori Obat, Satuan UoM, Modal Beli (HPP), PPN Masukan (11%), Margin Non-Resep (%), Harga Jual Non-Resep, Margin Resep (%), Harga Jual Resep, Stok Fisik, Lokasi Rak, Min Stok, Max Stok, Status Stok (`available`, `low_stock`, `empty`).
2. **Formula Perhitungan Harga Jual Dua Arah**:
   - Modal Beli termasuk PPN:
     $$\text{BuyPriceWithPpn} = \text{round}\left(\text{BuyPrice} \times \left(1 + \frac{\text{PurchaseTaxRate}}{100}\right)\right)$$
   - Harga Jual Non-Resep:
     $$\text{SellPrice} = \text{round}\left(\text{BuyPriceWithPpn} \times \left(1 + \frac{\text{MarginPercent}}{100}\right)\right)$$
   - Harga Jual Resep:
     $$\text{PrescriptionPrice} = \text{round}\left(\text{BuyPriceWithPpn} \times \left(1 + \frac{\text{MarginPrescriptionPercent}}{100}\right)\right)$$
   - Rekalkulasi Reaktif: Mengubah harga jual secara manual akan secara otomatis menghitung ulang nilai margin persentase secara proporsional.
3. **Side Drawer Tambah/Edit Obat**:
   - Panel geser samping kanan (*SideDrawer*) dengan area scroll aman tanpa terpotong batas layar.
   - Tombol simpan wajib memiliki indikator loading spinner (`<Loader2 className="animate-spin" />`) saat proses penyimpanan berlangsung.
4. **Sub-Modul Persediaan (InventoryModule)**:
   - **Tab Persediaan di Tangan**: Ikhtisar stok real-time seluruh rak apotek.
   - **Tab Penerimaan Barang**: Pencatatan nomor Surat Jalan gudang saat pesanan dari distributor PBF tiba.
   - **Tab Penyesuaian Stok Fisik (Stock Opname)**: Perbandingan stok sistem vs hitungan fisik nyata, kalkulasi selisih, dan pencatatan penyesuaian.
   - **Tab Kartu Stok (Mutasi Barang)**: Kartu stok kronologis per produk dengan rincian tanggal, tipe mutasi (Masuk / Keluar Kasir / Penyesuaian), Qty Masuk, Qty Keluar, dan Saldo Akhir.
   - **Tab Batch & Kadaluwarsa (FEFO)**: Pelacakan obat berdasarkan tanggal kadaluwarsa terdekat (*First Expired First Out*), nomor batch, sisa hari, dan aksi karantina obat kedaluwarsa.

---

### 3.4. Modul 4: Pembelian (Purchasing)

1. **Alur Status Surat Pesanan (PO/RFQ)**:
   $$\text{Draft} \xrightarrow{\text{Kirim RFQ}} \text{Sent} \xrightarrow{\text{Konfirmasi PO}} \text{PO Confirmed} \xrightarrow{\text{Barang Diterima & Ditagih}} \text{Done}$$
   *(Dapat dibatalkan menjadi `Cancelled` dari status Draft/Sent)*.
2. **Mode Katalog Produk Satu Halaman Penuh ala Odoo**:
   - Membuka halaman katalog visual menyeluruh (`ProductCatalogPageView`).
   - Pencarian berada di tengah atas, filter kategori di bilah samping, keranjang pesanan PO di sisi kanan.
   - Stepper kuantitas interaktif (`- / +`), klik kartu produk otomatis menambah 1 kuantitas.
   - Input kuantitas terisolasi agar angka tidak terhapus seketika saat kasir/apoteker melakukan *backspace* sementara.
3. **Approval Limit APJ Bertingkat**:
   - Jika pengaturan `poApprovalRequired` aktif dan nilai total PO melebihi batas `poApprovalLimit` (contoh: > Rp 10.000.000):
     - Sistem mewajibkan persetujuan Apoteker Penanggung Jawab (APJ/APA) atau Owner apotek.
     - Pengguna dengan role kasir atau staf dilarang mengonfirmasi PO tersebut secara langsung.
4. **Kunci PO Terkonfirmasi (`lockConfirmedPo`)**:
   - Setelah PO berstatus `po_confirmed`, kuantitas dan harga satuan obat terkunci secara otomatis (*read-only*) untuk mencegah manipulasi data belanja apotek.
5. **Cetak Dokumen Resmi PO A4**:
   - Menghasilkan dokumen cetak resmi Surat Pesanan Apotek standar Badan POM / Kemenkes:
     - Kop resmi apotek dan nomor izin apotek (SIA/SIPA).
     - Identitas distributor PBF tujuan.
     - Tabel rincian obat, bentuk sediaan, nomor izin edar, jumlah pesanan, dan satuan.
     - Kolom tanda tangan resmi Apoteker Penanggung Jawab (APJ) dengan stempel apotek.

---

### 3.5. Modul 5: Penagihan (Invoicing)

1. **Klasifikasi Dokumen Tagihan**:
   - `vendor_bill` (Tagihan Pemasok PBF): Apotek berposisi sebagai pihak yang berhutang (*Accounts Payable*).
   - `customer_invoice` (Faktur Pelanggan / Klinik Mitra): Apotek berposisi sebagai pihak yang menagih (*Accounts Receivable*).
2. **Kebijakan 3-Way Matching**:
   - Memvalidasi kesesuaian antara 3 dokumen:
     1. Surat Pesanan Apotek (Purchase Order)
     2. Surat Jalan Penerimaan Gudang (Stock Receipt)
     3. Faktur Tagihan Distributor (Vendor Bill)
   - Kebijakan Kontrol (`vendorBillControlPolicy`):
     - `received_quantities`: Tagihan hanya boleh divalidasi sebesar barang fisik yang sudah tiba di gudang.
     - `ordered_quantities`: Tagihan dicocokkan berdasarkan pesanan PO.
   - Status Evaluasi:
     - `verified`: Kuantitas cocok 100% dengan dokumen PO/SJ.
     - `mismatch`: Tagihan kuantitas melebihi barang diterima atau melebihi PO. Muncul modal peringatan selisih tagihan.
3. **Validasi & Posting Faktur**:
   - Mengubah status draft menjadi `posted`.
   - Mengunci baris item obat dan memicu pencatatan kewajiban pembayaran tempo.
4. **Modal Pelunasan Faktur (Register Payment)**:
   - Pencatatan pembayaran kas atau transfer bank (BCA, Mandiri, Kas Apotek).
   - Mengubah status pembayaran menjadi `paid` (Lunas) atau `partial` (Sebagian).

---

### 3.6. Modul 6: Kontak (Partners)

1. **Direktori Rekanan**:
   - Filter peran rekanan: `Semua`, `PBF Pemasok` (`vendor`), `Pelanggan / Klinik Mitra` (`customer`), atau keduanya (`both`).
   - Pencarian instan berdasarkan nama rekanan, kota, telepon, atau NPWP.
2. **Form View Kontak Mandiri (`ContactFormView`)**:
   - Breadcrumb navigasi Odoo style dengan pager record navigasi (`1 / N`, tombol `<` dan `>`).
   - Smart Buttons Box terpadu di pojok kanan atas:
     - Peluang (*Opportunities*)
     - Penjualan (*Sales*)
     - Ditagih (*Invoiced*)
     - Karyawan (*Employees*)
   - Tab formulir terstruktur:
     - `Kontak & Alamat`: Detail alamat jalan, kota, provinsi, kode pos, email, telepon, website, tags.
     - `Penjualan & Pembelian`: Syarat pembayaran tempo, batas kredit.
     - `Penagihan & Akuntansi`: Nomor rekening bank, nama pemilik rekening, NPWP perusahaan.
     - `Catatan Internal`: Catatan memo internal apotek.
   - Kolom riwayat log aktivitas (*Chatter*) terintegrasi di bagian bawah formulir.

---

### 3.7. Modul 7: Karyawan (HR)

1. **Manajemen Staf & Hak Akses (RBAC)**:
   - Peran Akses: `admin` (Administrator), `pharmacist` (Apoteker APA/APING), `cashier` (Kasir POS), `staff` (Staf Gudang/Umum).
   - Hak Izin Khusus (*Fine-grained Permissions*):
     - `canVoidTransaction`: Hak membatalkan transaksi yang telah diproses (hanya Apoteker & Admin).
     - `canGiveDiscount`: Hak memberikan diskon khusus di luar promo kasir.
     - `canOpenCashDrawer`: Hak membuka laci kas secara manual tanpa transaksi.
2. **Autentikasi PIN Kasir**:
   - Setiap kasir memiliki 4 digit PIN unik untuk membuka register dan otorisasi transaksi cepat.
3. **Tampilan Bagan Organisasi (Org Chart)**:
   - Toggle tombol antara Tampilan Tabel (`list`) dan Tampilan Bagan Hierarki (`org-chart`).
   - Menampilkan bagan struktur organisasi dari Pemilik Sarana Apotek (PSA) -> Apoteker Pengelola Apotek (APA) -> Apoteker Pendamping (APING) -> Asisten Tenaga Teknis Kefarmasian & Kasir.
4. **Demo Switch Role Login**:
   - Fitur pergantian akun aktif secara langsung untuk memverifikasi perbedaan tampilan UI dan hak akses halaman antar role tanpa perlu melakukan logout.

---

### 3.8. Modul 8: Laporan (Reports)

1. **Tab 1: Laporan Laba Rugi (P&L)**:
   - Omzet Penjualan: Total penjualan kasir pada rentang waktu terpilih.
   - Modal Beli / HPP (COGS): Akumulasi harga modal beli obat yang terjual.
   - Laba Kotor: $\text{Omzet} - \text{HPP}$.
   - Margin Laba Kotor (%): $(\text{Laba Kotor} / \text{Omzet}) \times 100$.
   - Breakdown per Kategori Obat: Menampilkan Jumlah SKU, Omzet, Modal Beli, Laba Kotor, dan Margin % per kategori obat.
2. **Tab 2: Laporan Umur Hutang PBF (Aged Payables)**:
   - Mengelompokkan sisa tagihan faktur distributor PBF yang belum lunas ke dalam kolom bucket umur:
     - Belum Jatuh Tempo (*Not Due*)
     - Lewat 1-15 Hari
     - Lewat 16-30 Hari
     - Lewat >30 Hari (*Diberi sorotan merah/destructive*)
     - Total Sisa Hutang
3. **Tab 3: Rekap Belanja PBF (Purchasing Analysis)**:
   - Metrik total pengeluaran belanja apotek, jumlah PO, jumlah distributor aktif, dan rata-rata nominal per PO.
   - Tabel ringkasan PO beserta status penerimaan fisik dan penagihan faktur.
4. **Tab 4: Rekap Shift Kasir (Z-Report Table)**:
   - Menampilkan rekapitulasi sesi kasir: Nomor Sesi, Kasir Bertugas, Meja Kasir, Waktu Buka, Waktu Tutup, Kas Awal, Penjualan Tunai, Penjualan Non-Tunai, Total Omzet, Kas Akhir Fisik, Selisih Kas, dan Status.

---

### 3.9. Modul 9: Pengaturan (Settings)

1. **Profil & Legalitas Apotek (`CompanyTab`)**:
   - Konfigurasi Nama Apotek, Nomor Izin Apotek (SIA), Nomor SIPA Apoteker Penanggung Jawab, NPWP, Alamat, Kontak, dan switch global izin impor/ekspor excel.
2. **Aturan Kasir & Toleransi Selisih (`PosTab`)**:
   - Switch tombol fast payment (pecahan uang pas).
   - Switch thumbnail gambar obat di layar kasir.
   - Pembulatan kas tunai: switch aktif, pecahan terkecil (100, 500, 1000), metode (half_up, down, up).
   - Toleransi selisih kas penutupan shift: input nominal maksimal toleransi (Rp), tindakan jika melampaui (`warning_only` vs `block_close`).
   - Kunci perubahan harga manual kasir (`restrictPriceModification`).
   - Kunci jejak transaksi permanen (`restrictiveAuditTrail`).
3. **Metode Pembayaran (`PaymentMethodsTab`)**:
   - Pengaturan daftar kanal pembayaran kasir: Tunai, QRIS, Bank Transfer BCA/Mandiri, Resep Online Halodoc, Asuransi TPA.
   - Modal tambah/edit kanal pembayaran (nama, kode, nomor rekening, pemilik, instruksi kasir).
   - Switch toggle status aktif kanal pembayaran.
   - **Aturan khusus**: Dilarang menggunakan pill filter kategori di atas tabel/kartu kanal.
4. **Struk Thermal & Live Preview (`ReceiptTab`)**:
   - Tata letak seimbang split 7:5 (7 kolom form input konfigurasi di kiri, 5 kolom pratinjau struk nyata di kanan).
   - Pilihan ukuran kertas thermal: `80mm` (Standar POS) vs `58mm` (Printer mini portabel).
   - Upload berkas logo apotek (PNG/JPG/SVG/WebP maks 2MB) dengan tombol hapus logo.
   - Input teks header, subjudul, dan pesan footer struk.
   - Switch tampilkan nama kasir, nama pelanggan, rincian PPN 11%, barcode struk, auto-print.
   - Live Preview tersinkronisasi instan terhadap setiap ketikan teks atau toggle switch.
5. **Email SMTP (`EmailTab`)**:
   - Konfigurasi Gmail SMTP server: host (`smtp.gmail.com`), port (`587`), user email apotek, application app password, switch SSL/TLS.
   - Tombol uji kirim email verifikasi (*Test Send Email*).
6. **Persediaan & Rak Gudang (`InventoryTab`)**:
   - Batas minimum stok peringatan kritis dan batas maksimum stok.
   - Manajemen lokasi rak penyimpanan apotek (Rak A-01, Kulkas Suhu Dingin 2-8°C, Lemari Narkotika & Psikotropika terkunci).
   - Kebijakan pengeluaran obat: FEFO (*First Expired First Out*).
7. **Pembelian & Pajak (`PurchasingTab`)**:
   - Switch kebijakan 3-Way Matching.
   - Kebijakan kontrol faktur (`received_quantities` vs `ordered_quantities`).
   - Switch cetak kalimat terbilang pada faktur tagihan.
   - Switch pembayaran tagihan massal (*batch vendor payment*).
   - Switch kunci otomatis PO terkonfirmasi (`lockConfirmedPo`).
   - Switch wajibkan persetujuan bertingkat APJ (`poApprovalRequired`).
   - Batas minimal nilai pesanan untuk persetujuan (`poApprovalLimit`) **wajib memiliki prefix teks 'Rp'** di sisi kiri input angka.
   - Pengaturan tarif default PPN Pembelian & Penjualan (%).
8. **Hak Akses & Peran (`RolesTab`)**:
   - Matriks perizinan modul untuk role Administrator, Apoteker, Kasir, dan Staf.
9. **Cadangkan & Pulihkan (`BackupTab`)**:
   - Ringkasan total record database aktif (produk, kontak, karyawan, PO, faktur, transaksi kasir, sesi).
   - Tombol "Unduh Berkas Cadangan" menghasilkan berkas JSON terenkripsi dan terstruktur.
   - Formulir unggah berkas JSON untuk pemulihan data disertai validasi integritas skema dan modal konfirmasi destruktif.
   - Riwayat log pencadangan tersimpan.
10. **Aksi Header Bar Pengaturan**:
    - Tombol simpan ringkas dengan floating toast notification (`Toast.tsx`), bukan pop-up alert yang menghalangi layar.
    - Tombol reset ikon (`RotateCcw`) dengan modal konfirmasi (`ActionModal`) sebelum mengembalikan ke konfigurasi standar awal.

---

## 4. Edge Cases (Kondisi Batas & Pengujian Ekstrem)

| # | Fitur | Input / Kondisi | Perilaku yang Diharapkan Sistem | Catatan Observasi Kode |
|---|-------|-----------------|---------------------------------|------------------------|
| 1 | POS Keranjang | Penambahan obat yang stok fisiknya = 0 (habis) | Sistem memblokir penambahan atau membatasi kuantitas maksimal 0 | `PosTerminal.tsx:167` menggunakan `Math.min(existing.qty + 1, product.stock)` |
| 2 | POS Numpad | Mengetik nilai diskon melebihi 100% (misal 150%) | Sistem otomatis membatasi nilai maksimal pada 100% | `PosOrderPane.tsx:119` menggunakan `Math.min(100, Number(nextVal))` |
| 3 | POS Numpad | Menghapus angka kuantitas hingga 0 via tombol backspace | Sistem otomatis menghapus item obat dari baris keranjang | `PosOrderPane.tsx:88` memicu `requestRemoveItem(selectedItemIndex)` saat nilai mencapai 0 |
| 4 | POS Pembayaran | Pembayaran tunai dengan nominal uang kurang dari total belanja | Tombol 'Bayar' dinonaktifkan atau menampilkan sisa kekurangan bayar berwarna merah | `PosPaymentModal.tsx:157` mengevaluasi `isUnderpaid` |
| 5 | POS Pembulatan | Pembayaran non-tunai (QRIS / Transfer Bank) saat pembulatan kas aktif | Nilai total tidak mengalami pembulatan (tetap nominal presisi) | `PosPaymentModal.tsx:155` mengevaluasi `isCash && cashRounding ? roundedTotal : total` |
| 6 | POS Tutup Sesi | Selisih kas fisik laci melebihi batas toleransi dan action = 'block_close' | Sistem memblokir penutupan sesi (tombol konfirmasi disabled) dan memunculkan peringatan merah | `CloseSessionModal.tsx:76-78` mengevaluasi `canSubmit = !isBlocked` |
| 7 | Produk Master | Input modal beli obat diubah pada Side Drawer | Modal PPN, harga jual non-resep, dan harga resep otomatis terkalkulasi ulang secara realtime | `ProductsModule.tsx:108-120` menjalankan fungsi `handleBuyPriceChange` reaktif |
| 8 | Pembelian PO | Konfirmasi PO dengan total belanja > limit APJ oleh kasir biasa | Sistem menolak konfirmasi langsung dan memunculkan modal persetujuan APJ/APA | `PurchaseOrderFormView.tsx:220` mengevaluasi `isExceedingApprovalLimit && !isAuthorizedApprover` |
| 9 | Pembelian PO | Pengeditan baris item pada PO yang statusnya sudah 'po_confirmed' | Seluruh input kuantitas dan harga terkunci (read-only) | `PurchaseOrderFormView.tsx:87` mengevaluasi `isLocked` |
| 10 | Penagihan Faktur | Tagihan pemasok dengan kuantitas melebihi Surat Pesanan PO | Status 3-way matching menjadi 'mismatch' (selisih kuantitas) dan memicu modal peringatan selisih | `InvoiceFormView.tsx:214-228` mendeteksi `hasOverbilled` |
| 11 | Laporan Laba Rugi | Filter periode menghasilkan 0 transaksi kasir | Sistem menggunakan baseline data faktur lunas atau data aman tanpa crash pembagian dengan 0 | `ReportsModule.tsx:127-133` memiliki fallback baseline perhitungan |
| 12 | Pengaturan Backup | Unggah berkas JSON restore yang korup atau bukan skema OperoPOS | Sistem menolak restore dan menampilkan pesan error validasi berkas | `BackupTab.tsx:56` memvalidasi `fileError` |

---

## 5. Non-Functional Specifications (R2, R3, R4, R5)

### 5.1. R2: Evaluasi Kinerja Core Web Vitals (Largest Contentful Paint - LCP)

1. **Target Metrik Ambang Batas (Web Vitals Standard)**:
   - **Bagus (*Good*)**: $\le 2.5$ detik
   - **Perlu Perbaikan (*Needs Improvement*)**: $2.5 - 4.0$ detik
   - **Buruk (*Poor*)**: $> 4.0$ detik
2. **Daftar Halaman Target Pengujian LCP**:
   - **Halaman 1**: Dashboard Utama (`#dashboard`) — Evaluasi rendering kartu KPI, grafik SVG split 50/50, dan tabel transaksi.
   - **Halaman 2**: Terminal Kasir POS (`#pos` -> View Terminal) — Evaluasi pemuatan grid katalog obat, panel numpad, dan latensi interaksi kasir.
3. **Analisis 4 Sub-Komponen LCP**:
   - **Time to First Byte (TTFB)**: Ideal $\sim 40\%$ dari total LCP. Waktu dari mulai navigasi hingga byte pertama diterima.
   - **Resource Load Delay**: Ideal $< 10\%$ dari total LCP. Jeda waktu browser mulai memuat resource LCP.
   - **Resource Load Duration**: Ideal $\sim 40\%$ dari total LCP. Durasi pengunduhan gambar atau berkas LCP.
   - **Element Render Delay**: Ideal $< 10\%$ dari total LCP. Jeda waktu dari berkas terunduh hingga elemen tampil di viewport.
4. **Parameter Investigasi Layout Shift & Blocking Execution**:
   - Identifikasi apakah ada *Cumulative Layout Shift (CLS)* saat tabel data atau grafik dimuat.
   - Identifikasi apakah ada *long task* pada main thread JavaScript yang memblokir respons klik tombol kasir.
   - Audit elemen LCP: Pastikan gambar obat tidak memiliki atribut `loading="lazy"` jika berada dalam initial viewport.

---

### 5.2. R3: Audit Aksesibilitas Web (Web Accessibility - A11y)

1. **Manajemen Fokus (*Focus Management*)**:
   - **Focus Trap**: Saat modal atau drawer terbuka (seperti `PosPaymentModal`, `CloseSessionModal`, `SideDrawer`), tombol fokus (Tab/Shift+Tab) harus terkunci di dalam modal dan tidak boleh menembus elemen background di belakangnya.
   - **Focus Restore**: Saat modal atau drawer ditutup (klik tombol batal atau tombol Escape), fokus keyboard harus kembali secara presisi ke tombol pemicu (*trigger element*).
   - **Dukungan Tombol Escape**: Menekan tombol `Escape` harus menutup modal atau drawer yang sedang aktif.
2. **Label ARIA pada Tombol Ikon Murni (*Accessible Names for Icon-Only Buttons*)**:
   - Seluruh tombol aksi tabel titik tiga (`MoreVertical`) wajib memiliki `aria-label` yang deskriptif (contoh: `aria-label="Aksi baris data"`).
   - Tombol reset ikon (`RotateCcw`) wajib memiliki `aria-label="Reset Filter"` atau `aria-label="Reset Default"`.
   - Tombol silang (`X`) pada bilah seleksi massal wajib memiliki `aria-label="Batal pilih semua"`.
   - Tombol paginasi navigasi tabel (`ChevronsLeft`, `ChevronLeft`, `ChevronRight`, `ChevronsRight`) wajib memiliki `aria-label="Halaman pertama"`, `aria-label="Halaman sebelumnya"`, dst.
3. **Kontras Warna Teks Monokromatik & Aksen Emerald**:
   - Kepatuhan standar **WCAG 2.1 Level AA**:
     - Teks normal: Rasio kontras minimal **4.5:1** terhadap background.
     - Teks besar (>=18pt atau >=14pt bold): Rasio kontras minimal **3:1**.
     - Komponen UI & border aktif: Rasio kontras minimal **3:1**.
   - Verifikasi kontras teks `slate-900` (`#0f172a`) dan teks redup `slate-500` (`#64748b`) di atas kartu putih (`#ffffff`).
   - Verifikasi kontras warna aksen OperoPOS Emerald Green (`#059669`) saat digunakan sebagai teks status atau tombol aksi berlatar putih.
4. **Navigasi Keyboard Penuh**:
   - Seluruh interaksi form, dropdown `FormSelect`, tabel `DataTable`, dan navigasi tab `ResponsiveTabs` harus dapat dioperasikan penuh menggunakan tombol `Tab`, `Shift+Tab`, `Enter`, `Space`, dan `Arrow Keys`.

---

### 5.3. R4: Persyaratan Dokumentasi Bukti Visual (Screenshot Suite)

1. **Direktori Penyimpanan Wajib**:
   `C:/Users/Tegar Rifa'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac/`
2. **Matriks Tangkapan Layar Minimal (30+ Kasus Uji Visual)**:
   - **Dashboard**:
     - `01_dashboard_tab_pos.png`: Halaman dashboard tab Point of Sale (KPI cards, filter bar, grafik 50/50).
     - `02_dashboard_tab_invoicing.png`: Tab Penagihan dashboard.
     - `03_dashboard_tab_purchase.png`: Tab Pembelian dashboard.
     - `04_dashboard_tab_vendors.png`: Tab Pemasok dashboard.
     - `05_dashboard_tab_inventory.png`: Tab Persediaan di Tangan dashboard.
   - **Point of Sale (POS)**:
     - `06_pos_dashboard_registers.png`: Layar daftar kartu register meja kasir apotek.
     - `07_pos_modal_open_session.png`: Modal buka sesi kasir dengan input modal kas awal.
     - `08_pos_terminal_empty.png`: Tampilan layar kasir awal dengan keranjang kosong dan katalog produk.
     - `09_pos_terminal_with_cart.png`: Layar kasir dengan item obat terisi, kalkulasi PPN 11%, dan diskon.
     - `10_pos_modal_customer_select.png`: Modal pemilihan pelanggan umum / mitra faskes.
     - `11_pos_modal_order_note.png`: Modal catatan resep / instruksi order kasir.
     - `12_pos_modal_payment_cash.png`: Modal pembayaran dengan pilihan pecahan uang tunai & fast payment.
     - `13_pos_payment_motion_animation.png`: Tangkapan layar animasi motion graphic sukses transaksi.
     - `14_pos_payment_success_receipt.png`: Layar jumlah lunas, pratinjau struk thermal, dan tombol selesai.
     - `15_pos_orders_list_tab.png`: Tab riwayat order pesanan kasir dengan filter dan status.
     - `16_pos_sessions_list_tab.png`: Tab daftar sesi shift kasir dengan status dibuka / ditutup.
     - `17_pos_modal_close_session.png`: Modal rekonsiliasi kas penutupan shift dan indikator selisih kas.
   - **Produk & Stok**:
     - `18_products_master_table.png`: Tabel master obat farmasi dengan checkbox seleksi massal.
     - `19_products_drawer_add_edit.png`: Side Drawer formulir obat dengan kalkulasi harga jual reaktif.
     - `20_inventory_stock_on_hand.png`: Tab persediaan obat di tangan.
     - `21_inventory_opname_adjustment.png`: Tab penyesuaian fisik stock opname.
     - `22_inventory_stock_card.png`: Tab kartu stok kronologis mutasi obat.
     - `23_inventory_expiry_fefo.png`: Tab pelacakan masa kadaluwarsa FEFO batch obat.
   - **Pembelian (Purchasing)**:
     - `24_purchasing_orders_list.png`: Tabel Surat Pesanan PO dengan status barang dan tagihan.
     - `25_purchasing_form_view.png`: Formulir PO dengan alur status Draft -> Sent -> Confirmed.
     - `26_purchasing_catalog_page_view.png`: Katalog produk belanja satu halaman penuh ala Odoo.
     - `27_purchasing_print_document_a4.png`: Pratinjau cetak dokumen resmi Surat Pesanan A4.
   - **Penagihan (Invoicing)**:
     - `28_invoicing_bills_list.png`: Tabel faktur tagihan pemasok dan pelanggan.
     - `29_invoicing_form_view_3way.png`: Formulir faktur dengan status verifikasi 3-Way Matching.
     - `30_invoicing_modal_register_payment.png`: Modal pelunasan faktur tagihan kas/bank.
   - **Kontak (Partners)**:
     - `31_contacts_directory.png`: Direktori rekanan dengan filter peran PBF / Pelanggan.
     - `32_contacts_form_smart_buttons.png`: Formulir kontak dengan Smart Buttons Odoo dan tab catatan.
   - **Karyawan (HR)**:
     - `33_employees_table_list.png`: Tabel data karyawan staf apotek.
     - `34_employees_org_chart.png`: Tampilan bagan hierarki organisasi staf apotek.
     - `35_employees_form_page.png`: Formulir data pegawai dengan PIN kasir dan otorisasi role.
   - **Laporan (Reports)**:
     - `36_reports_pnl_category.png`: Laporan Laba Rugi dengan breakdown kategori obat.
     - `37_reports_aged_payables.png`: Laporan umur hutang PBF per interval jatuh tempo.
     - `38_reports_pos_shifts.png`: Laporan rekapitulasi shift penutupan kasir.
   - **Pengaturan (Settings)**:
     - `39_settings_company_tab.png`: Tab profil apotek dan izin impor/ekspor.
     - `40_settings_pos_tab.png`: Tab aturan kasir dan batas toleransi selisih kas.
     - `41_settings_payment_methods.png`: Tab kanal metode pembayaran kasir.
     - `42_settings_receipt_split_preview.png`: Tab konfigurasi struk split 7:5 dengan live preview tersinkronisasi.
     - `43_settings_purchasing_prefix_rp.png`: Tab pembelian dengan input limit approval ber-prefix 'Rp'.
     - `44_settings_backup_restore.png`: Tab cadangkan dan pulihkan database JSON.

---

### 5.4. R5: Format Laporan Audit Komprehensif

Laporan audit akhir yang disusun oleh tim auditor wajib mengikuti skema struktur berikut:
1. **Ringkasan Eksekutif Hasil Audit**:
   - Total komponen interaktif yang diuji.
   - Persentase kelulusan fungsional, A11y, dan kepatuhan desain AGENTS.md.
2. **Tabel Status Fungsionalitas Komponen per Modul**:
   - Kolom: Modul, Nama Komponen/Fitur, Tipe Interaktif (Tombol/Dropdown/Toggle/Modal), Status Fungsi (`Lengkap & Benar` / `Belum Ada Logika` / `Kurang Lengkap`), Bukti Screenshot ID.
3. **Tabel Temuan Bug, Inkonsistensi, & Pelanggaran Aturan**:
   - Kolom: ID Temuan, Modul, Lokasi File & Baris Kode, Deskripsi Masalah, Perilaku Aktual vs Harapan, Tingkat Keparahan (`Kritis` / `Mayor` / `Minor`).
4. **Hasil Pengukuran Kinerja Core Web Vitals (LCP)**:
   - Halaman Dashboard: Waktu LCP, Elemen LCP, Skor Subparts (TTFB, Load Delay, Load Duration, Render Delay), Analisis Layout Shift.
   - Terminal Kasir POS: Waktu LCP, Elemen LCP, Latensi Interaksi Kasir, Analisis Blocking Scripts.
5. **Hasil Audit Aksesibilitas Web (A11y)**:
   - Daftar kegagalan Focus Trap & Focus Restore pada modal/drawer.
   - Daftar tombol ikon yang belum memiliki accessible name / ARIA label.
   - Daftar teks atau komponen dengan rasio kontras warna di bawah standar WCAG AA 4.5:1.
   - Evaluasi kelancaran navigasi keyboard (Tab order flow).
6. **Indeks Tautan Bukti Tangkapan Layar (Screenshot Gallery)**:
   - Pemetaan file screenshot terhadap nomor temuan pada bab laporan.

---

## 6. Matriks Kepatuhan Pedoman Desain & Aturan Mutlak (AGENTS.md & User Global)

| # | Aturan Mutlak | Spesifikasi Standar | Kriteria Kelulusan Audit | Lokasi Verifikasi |
|---|---------------|---------------------|--------------------------|-------------------|
| 1 | **0 Emojis** | Dilarang keras menggunakan emoji di bagian UI, teks, placeholder, tooltip, maupun konten laporan | 100% bebas karakter emoji unicode; selalu gunakan ikon resmi dari Lucide React | Seluruh modul & file teks |
| 2 | **Palet Warna Monokromatik & Emerald** | Basis Clean Monochromatic (Putih, Slate 50-950, Hitam) dengan aksen OperoPOS Emerald Green (`#059669` / `emerald-600` / `#16a34a`) | Tidak ada warna gradasi (*no gradients*) pada background, border, maupun teks; warna solid bersih | Tailwind classes seluruh komponen |
| 3 | **Format Judul & Heading** | Dilarang keras menambahkan subtitle, deskripsi, atau `<CardDescription>` di bawah judul (`<CardTitle>`). Dilarang badge di atas judul | Judul tampil bersih, ringkas, tegas, to-the-point tanpa teks pengiring di bawahnya atau badge di atasnya | CardHeader, DialogHeader, Section headers |
| 4 | **Bukan Elemen HTML Native** | Dilarang memakai elemen native browser seperti `<select>` atau input date picker default | Wajib menggunakan komponen pengganti Base UI / shadcn (`<FormSelect>`, `<Select>`, `<DatePicker>`) | Seluruh input formulir |
| 5 | **Bukan Nested Icon Box** | Ikon dilarang dibungkus kotak background atau border tersendiri jika sudah berada di dalam tombol, kartu, atau baris list | Ikon langsung berdampingan secara alami dengan teks atau angkanya tanpa bingkai tambahan | Seluruh tombol, kartu, & list |
| 6 | **Kolom Aksi Tabel 3-Titik** | Dilarang menaruh tombol aksi terbuka/berjejer langsung di dalam baris/sel tabel (misal tombol Edit & Hapus telanjang) | Wajib menggunakan tombol titik tiga (`MoreVertical`) ringkas yang memicu popup `<DropdownMenu>` | Seluruh kolom actions `DataTable` |
| 7 | **Floating Bottom Bulk Actions Dock** | Dilarang keras menaruh bilah aksi massal secara statis di atas tabel (mencegah *layout shift*) | Wajib menggunakan dock kapsul melayang di tengah bawah layar (`fixed bottom-6 left-1/2 -translate-x-1/2 z-50`) | `DataTable.tsx:112-138` |
| 8 | **Read-Only vs Interactive Styling** | Nilai read-only/informasi statis dilarang dibungkus container box abu-abu yang menyerupai input form | Read-only ditampilkan teks polos bersih; interactive input wajib berlatar putih solid (`bg-card` / `#ffffff`) dengan border tipis | Seluruh formulir |
| 9 | **Microcopy Ringkas (UX Writing)** | Label tombol dan navigasi maksimal 1–2 kata ringkas dan natural ("Masuk", "Daftar", "Simpan", "Batal", "Tambah", "Unduh") | Tidak ada tombol dengan label panjang atau kaku; tombol aksi standar form ("Simpan", "Batal") wajib tanpa ikon | Seluruh tombol & modal |
| 10 | **Penamaan Halaman & Menu** | Judul halaman dan menu navigasi sesingkat mungkin (1–2 kata inti); dilarang menggabungkan kata dengan tanda "&" | Gunakan "Pembelian" bukan "Pengadaan Barang & Pembelian"; gunakan "Laporan" bukan "Laporan Manajerial & Eksekutif" | AppSidebar, AppHeader, Page titles |
| 11 | **Konsistensi Bahasa (Strict Localization)** | Bahasa Indonesia murni dan natural; DILARANG KERAS menyisipkan istilah Bahasa Inggris di dalam kurung setelah judul | Tulis "Kontak" bukan "Direktori Kontak (Partners)"; tulis "Penagihan" bukan "Penagihan (Invoicing)" | Seluruh judul, menu, & tab |

---

## 7. Catatan Awal Diskrepansi & Observasi Lapangan

Berdasarkan penelusuran kode sumber (*source code mining*), berikut beberapa observasi awal yang berpotensi menjadi temuan pelanggaran aturan AGENTS.md untuk diverifikasi lebih lanjut oleh tim auditor:

1. **Istilah Bahasa Inggris di Dalam Kurung (Melanggar Aturan 2.I.3)**:
   - `DashboardPosReport.tsx:257`: Teks segmen donut chart bertuliskan `"Tunai (Cash)"`.
   - `EmployeesModule.tsx:112`: Opsi peran bertuliskan `"Apoteker (Pharmacist)"`.
   - `PurchasingModule.tsx:54`: Opsi satuan bertuliskan `"Fls (Flask)"`.
   - `InvoiceFormView.tsx:178`: Label rekanan bertuliskan `"PBF Pemasok"` vs `"Pelanggan / Faskes"`.
   - `PosOrderPane.tsx:141`: Tombol tarif bertuliskan `"Tanpa Resep (Reguler)"`.
   - `ReportsModule.tsx:713`: Judul halaman bertuliskan `"Laporan Manajerial & Eksekutif"` (mengandung tanda `&` yang dilarang pada aturan 2.I.2).
2. **Panjang Microcopy Tombol (Melanggar Aturan 2.I.1)**:
   - `PaymentMethodsTab.tsx:161`: Tombol aksi bertuliskan `"Tambah Metode Pembayaran"` (3 kata, melebihi batas 1-2 kata).
   - `ContactFormView.tsx:177`: Tombol aksi bertuliskeran `"Simpan Kontak"` (2 kata, masih dalam batas, namun tombol standar disarankan cukup `"Simpan"`).
3. **Ikon pada Tombol Standar Formulir (Melanggar Aturan 2.I.4)**:
   - `SettingsModule.tsx:196`: Tombol `"Simpan"` memiliki ikon `<Save className="size-3.5 mr-1.5" />`. Aturan 2.I.4 menetapkan: *"Tombol aksi standar pada form atau modal ('Simpan', 'Batal', 'Masuk', 'Daftar') wajib menggunakan teks saja tanpa ikon."*
   - `ContactFormView.tsx:176`: Tombol simpan memiliki ikon `<CheckCircle2 />`.
4. **Tampilan Kanal Pembayaran (Melanggar Ekspektasi ORIGINAL_REQUEST.md)**:
   - `PaymentMethodsTab.tsx`: Menampilkan grid kartu 2 kolom (`grid-cols-1 md:grid-cols-2`), padahal permintaan di ORIGINAL_REQUEST.md poin 9 menyebutkan: *"tabel kanal pembayaran (tanpa pill filter kategori)"*.

---

*Dokumen spesifikasi ini telah diverifikasi secara menyeluruh terhadap berkas permintaan asli, pedoman desain, dan implementasi kode sumber OperoPOS.*

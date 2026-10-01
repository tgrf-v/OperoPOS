# Peta Jalan Implementasi Sistem (Engineering Roadmap)

Dokumen ini menguraikan tahapan rekayasa perangkat lunak (*implementation phases*) yang pragmatis, terukur, dan berurutan untuk membangun sistem baru dari nol hingga siap digunakan dalam lingkungan produksi (*production-ready*).

---

## 1. Ikhtisar Tahapan Pengembangan (Phased Overview)

```
[ Fase 1: Fondasi & Master Data ]
  - Auth, Pengguna & RBAC
  - Master Kontak (Partners)
  - Master Katalog Produk & UoM
                |
                v
[ Fase 2: Pengadaan & Logistik Inti ]
  - Purchase Orders & RFQ
  - Double-Entry Stock Ledger
  - Penerimaan Gudang & Backorders
                |
                v
[ Fase 3: Penagihan & Keuangan ]
  - Faktur Penjualan & Tagihan Vendor
  - Verifikasi 3-Way Matching
  - Pencatatan Pembayaran & Rekonsiliasi
                |
                v
[ Fase 4: Point of Sale (POS) ]
  - Terminal Kasir & Antarmuka Cepat
  - Cash Control & Sesi Kasir
  - Sinkronisasi Transaksi Offline
                |
                v
[ Fase 5: Manajemen Karyawan (HR) ]
  - Profil Pegawai & Bagan Organisasi
  - Hak Akses Kasir Berbasis PIN
  - Rencana Onboarding Pegawai
                |
                v
[ Fase 6: Dashboard & Analitik ]
  - Kartu Metrik KPI Ringkas
  - Diagram Penjualan & Perputaran Stok
  - Filter Global Lintas Modul
                |
                v
[ Fase 7: Pengujian & Kesiapan Rilis ]
  - Audit Keamanan & Uji Beban Concurrency
  - Optimasi Kueri Indeks Database
  - Panduan Deployment & Backup
```

---

## 2. Rincian Milestone & Deliverables per Fase

### Fase 1: Fondasi Arsitektur & Master Data Inti
- **Tujuan**: Membangun kerangka infrastruktur backend, database, skema otentikasi, serta master data dasar yang menjadi pondasi seluruh modul lainnya.
- **Tugas Utama**:
  1. Setup repositori, linter, formatting, dan pipeline migrasi database PostgreSQL.
  2. Implementasi modul Otentikasi: Login, Logout, Refresh Token (JWT), Hashing password (Argon2id/PBKDF2).
  3. Implementasi Role-Based Access Control (RBAC) middleware.
  4. Pembuatan domain **Kontak (`partners`)**: CRUD kontak perorangan dan perusahaan, multi-alamat, dan data rekening bank.
  5. Pembuatan domain **Produk (`products`)**: Kategori hierarkis, satuan ukuran (`units_of_measure`), penetapan harga jual/beli, dan kode barcode unik.
- **Kriteria Keberhasilan (Exit Criteria)**:
  - Seluruh endpoint CRUD kontak dan produk lolos uji otomatis (*unit/integration test*).
  - Pengguna dengan role berbeda dapat login dan dibatasi aksesnya sesuai wewenang.

---

### Fase 2: Pengadaan Barang & Pergudangan Inti (Purchasing & Inventory)
- **Tujuan**: Membangun rantai aliran barang masuk (*inbound supply chain*) dari pemesanan ke pemasok hingga barang tersimpan rapi di gudang.
- **Tugas Utama**:
  1. Pembuatan domain **Purchase Orders (`purchase_orders`)**: Pembuatan RFQ, pengiriman email penawaran, dan konfirmasi pesanan resmi.
  2. Pembuatan arsitektur **Stok Buku-Ganda (`stock_locations`, `stock_moves`, `stock_quants`)**: Lokasi gudang, lokasi vendor, dan saldo stok on-hand.
  3. Pembuatan alur **Penerimaan Barang (`stock_pickings`)**: Pemicuan otomatis surat jalan saat PO dikonfirmasi, validasi fisik oleh petugas gudang, dan pemecahan backorder otomatis jika kuantitas kurang.
  4. Fitur **Stock Opname (`inventory adjustments`)** dan **Scrap**: Penyesuaian selisih hitung fisik dan pembuangan barang rusak.
- **Kriteria Keberhasilan (Exit Criteria)**:
  - Konfirmasi PO menghasilkan dokumen penerimaan barang secara atomik.
  - Validasi penerimaan gudang menambah saldo stok produk di lokasi internal secara presisi tanpa anomali.

---

### Fase 3: Penagihan, Faktur & Rekonsiliasi (Invoicing & Billing)
- **Tujuan**: Membangun pencatatan transaksi finansial, kewajiban hutang-piutang dagang, dan pencatatan kas/bank.
- **Tugas Utama**:
  1. Pembuatan domain **Faktur (`invoices`, `invoice_lines`)**: Draf, penomoran urut resmi otomatis saat diposting, dan perhitungan pajak PPN presisi.
  2. Implementasi mesin **3-Way Matching**: Mengaitkan PO, Surat Jalan Penerimaan Gudang, dan Tagihan Vendor untuk membatasi penagihan berlebih.
  3. Pembuatan domain **Pembayaran (`payments`)**: Pendaftaran pembayaran kas/bank, kalkulasi status lunas (`paid`) atau parsial (`partial`).
  4. Fitur **Credit Note / Nota Retur**: Pembatalan dan pemotongan nilai tagihan yang telah diposting.
- **Kriteria Keberhasilan (Exit Criteria)**:
  - Faktur yang diposting tidak dapat diubah nilainya secara sembarangan.
  - Tagihan vendor yang melebihi barang diterima otomatis diblokir sistem.

---

### Fase 4: Point of Sale (POS) & Ketahanan Offline
- **Tujuan**: Menghadirkan antarmuka kasir ritel cepat yang dapat beroperasi tanpa jeda dan toleran terhadap gangguan jaringan.
- **Tugas Utama**:
  1. Pembuatan **Session & Cash Control (`pos_sessions`)**: Modal kas awal, kas masuk/keluar, dan verifikasi selisih kas saat tutup toko.
  2. Antarmuka Kasir Single Page Application (SPA): Navigasi kategori sentuh, pemindaian barcode berkecepatan tinggi, dan kalkulator Numpad.
  3. Fitur Checkout & Pembayaran: Split payment (tunai + kartu/QRIS), kalkulasi kembalian, dan cetak struk thermal via driver ESC/POS.
  4. Mesin **Offline Sync**: Penyimpanan lokal di IndexedDB dan pengiriman antrean transaksi batch dengan kunci idempoten (*Idempotency Key*).
- **Kriteria Keberhasilan (Exit Criteria)**:
  - Antrean kasir dapat memproses transaksi dalam kondisi koneksi internet dicabut 100%.
  - Seluruh transaksi offline terunggah secara utuh tanpa ada order yang terduplikasi saat online kembali.

---

### Fase 5: Manajemen Data Karyawan (Human Resources)
- **Tujuan**: Mengelola informasi staf perusahaan dan menyediakan integrasi otorisasi cepat pada mesin kasir.
- **Tugas Utama**:
  1. Pembuatan domain **Karyawan (`employees`, `departments`)**: Profil pegawai, struktur jabatan, dan penugasan manajer.
  2. Visualisasi **Bagan Struktur Organisasi (Org Chart)** interaktif.
  3. Isolasi Keamanan: Pemisahan data identitas sensitif (KTP, rekening) dari profil publik staf.
  4. Fitur **PIN Kasir**: Autentikasi pergantian kasir instan pada terminal POS menggunakan 4 digit PIN pegawai.
- **Kriteria Keberhasilan (Exit Criteria)**:
  - Staf non-HR tidak dapat mengintip informasi personal privat rekan kerjanya.
  - Kasir dapat berganti shift di POS dalam waktu kurang dari 5 detik menggunakan PIN.

---

### Fase 6: Dashboard Eksekutif & Analitik Bisnis
- **Tujuan**: Menyajikan visibilitas performa bisnis secara menyeluruh bagi manajer dan pemilik usaha.
- **Tugas Utama**:
  1. Pembuatan endpoint agregasi metrik ringkas: Total Omzet, Nilai Stok Gudang, Piutang Jatuh Tempo, dan PO Aktif.
  2. Widget visual interaktif: Diagram tren penjualan bulanan, top 10 produk terlaris, dan rasio metode pembayaran.
  3. Filter Global Sinkron: Filter rentang waktu dan filter cabang toko yang memperbarui seluruh grafik secara bersamaan.
  4. Fitur Ekspor Data: Ekspor tabel transaksi ke format CSV / Excel.
- **Kriteria Keberhasilan (Exit Criteria)**:
  - Pemuatan seluruh kartu metrik dashboard di bawah 1 detik.
  - Perubahan filter langsung memicu pembaruan visual tanpa memuat ulang seluruh halaman.

---

### Fase 7: Pengujian Komprehensif, Keamanan & Rilis Produksi
- **Tujuan**: Menjamin keandalan sistem pada beban transaksi tinggi dan kepatuhan standar keamanan data.
- **Tugas Utama**:
  1. **Uji Konkurensi & Beban (Load & Stress Testing)**: Simulasi 50 kasir memproses pesanan bersamaan pada produk dengan stok terbatas untuk membuktikan tidak ada stok minus (*race condition proof*).
  2. **Audit Keamanan & Penetrasi**: Verifikasi proteksi terhadap SQL Injection, XSS, CSRF, dan kebocoran data token.
  3. Optimasi Kueri SQL: Analisis `EXPLAIN ANALYZE` pada kueri tabel besar dan pembuatan indeks gabungan (*composite index*).
  4. Deployment & Disaster Recovery: Konfigurasi container Docker, automated backup database terjadwal, dan logging terpusat.
- **Kriteria Keberhasilan (Exit Criteria)**:
  - Sistem stabil dengan waktu respons rata-rata API di bawah 100 milidetik pada beban puncak.
  - Prosedur pemulihan data (*restore*) berhasil diuji dalam waktu kurang dari 15 menit.

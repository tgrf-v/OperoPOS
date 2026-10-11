# Dokumentasi Resmi Fitur Impor, Ekspor & Pencadangan Data OperoPOS

Dokumen ini mendokumentasikan pemetaan fitur Impor dan Ekspor data spreadsheet (CSV & Excel-compatible) serta fitur Cadangkan & Pulihkan Sistem menyeluruh pada OperoPOS, selaras dengan standar alur kerja Odoo 20 ERP (`D:\laragon\www\odoo-20.0`).

---

## 1. Ikhtisar Arsitektur Impor & Ekspor

Sistem Impor & Ekspor OperoPOS dibangun dengan mesin RFC 4180 dan UTF-8 Byte Order Mark (`\uFEFF`) bawaan di `src/lib/spreadsheet.ts`. Keunggulan arsitektur ini:
- **Kompatibilitas Penuh Microsoft Excel & LibreOffice:** Berkas CSV langsung terbuka rapi dalam kolom-kolom terpisah di Excel Windows/Mac tanpa masalah encoding karakter atau karakter acak.
- **Toleransi Nama Kolom Odoo:** Parser membaca data secara cerdas dan toleran terhadap penamaan kolom bawaan ekspor Odoo (Inggris teknis) maupun penamaan bahasa Indonesia.
- **Validasi Data & Template Terpadu:** Setiap modul dilengkapi tombol *Unduh Template Resmi* dan modal pratinjau data (*ImportModal*) sebelum disimpan ke basis data Supabase.
- **Zero Third-Party Dependency:** Berjalan langsung di peramban tanpa membebani ukuran bundle aplikasi.

---

## 2. Cakupan Modul dengan Fitur Impor & Ekspor Lengkap (7 Modul)

Saat ini seluruh 7 modul operasional apotek telah memiliki fitur Impor dan Ekspor dua arah:

### A. Katalog Produk & Master Obat (`product.template` / `product.product`)
- **Komponen:** `src/components/modules/products/ProductsModule.tsx`
- **Ekspor Data:** Mengunduh seluruh data master obat (SKU, Barcode, Nama Produk, Kategori, Satuan UoM, Modal Beli, Modal x PPN, Margin %, Harga Jual Non-Resep, Harga Resep, Stok Fisik, Lokasi Rak, Min/Max Stok, dan Status Ketersediaan).
- **Impor Data:** Mengunggah berkas CSV/Excel massal untuk menambahkan atau memperbarui katalog obat, dilengkapi pratinjau data (data preview) dan unduh template resmi (`template_master_obat.csv`).

### B. Stok Persediaan & Operasi Gudang (`stock.quant` / `stock.inventory`)
- **Komponen:** `src/components/modules/inventory/InventoryModule.tsx`
- **Ekspor Data:**
  - Ekspor Saldo Stok Fisik & Batas Minimum.
  - Ekspor Rekap Surat Jalan Penerimaan Barang dari PBF.
  - Ekspor Lembar Hitung (*Count Sheet*) untuk audit opname fisik offline di rak apotek.
  - Ekspor Analisis FEFO / Pemantauan Obat Mendekati Kedaluwarsa.
- **Impor Data:**
  - Impor Hasil Opname Fisik: Menghitung selisih (variance) dan memperbarui saldo gudang otomatis.
  - Impor Saldo Awal Gudang / Multi-Batch.

### C. Pengadaan Barang & Pembelian (`purchase.order`)
- **Komponen:** `src/components/modules/purchasing/PurchasingModule.tsx`
- **Ekspor Data:** Mengunduh rekap surat pesanan pembelian (Nomor PO, Vendor PBF, Tanggal Order, Estimasi Tiba, Total Nilai, Status Pesanan, Status Gudang, dan Status Penagihan).
- **Impor Data:** Mengunggah berkas pengadaan PO massal dengan template resmi (`template_pesanan_pembelian.csv`).

### D. Faktur & Penagihan Finansial (`account.move`)
- **Komponen:** `src/components/modules/invoicing/InvoicingModule.tsx`
- **Ekspor Data:** Mengunduh dokumen faktur pelanggan dan tagihan pemasok PBF (Nomor Faktur, Mitra Rekanan, Tanggal, Jatuh Tempo, Nilai Total, Terbayar, Sisa Belum Lunas, Status Tagihan, dan Metode Pembayaran).
- **Impor Data:** Mengunggah draf tagihan vendor dan faktur penjualan massal (`template_faktur_tagihan.csv`).

### E. Kontak Rekanan: Pemasok PBF & Pasien / Pelanggan (`res.partner`)
- **Komponen:** `src/components/modules/contacts/ContactsModule.tsx` & `src/services/contactsService.ts`
- **Ekspor Data:** Mengunduh seluruh kontak rekanan aktif ke CSV (*Kontak_Rekanan_Semua_YYYY-MM-DD.csv*), serta ekspor baris terpilih via Floating Bulk Actions Dock.
- **Impor Data:**
  - Tombol Impor di header atas memicu `ImportModal`.
  - Template resmi: `template_kontak_rekanan.csv`.
  - Pemetaan Field Odoo: `name` / `partner_name`, `role` (vendor/customer/both), `is_company` (badan usaha/perorangan), `phone` / `mobile`, `email`, `street` / `address`, `city`, `vat` / `taxId`, `bank_account`.
  - Penyimpanan massal ke tabel Supabase `kontak_rekanan`.

### F. Manajemen Karyawan & Staf Apotek (`hr.employee`)
- **Komponen:** `src/components/modules/employees/EmployeesModule.tsx` & `src/services/employeesService.ts`
- **Ekspor Data:** Mengunduh seluruh staf apotek ke CSV (*Karyawan_OperoPOS_Semua_YYYY-MM-DD.csv*), serta ekspor baris terpilih.
- **Impor Data:**
  - Tombol Impor di header atas memicu `ImportModal`.
  - Template resmi: `template_karyawan.csv`.
  - Pemetaan Field Odoo: `identification_id` / `employeeCode`, `name`, `job_id` / `jobTitle`, `department_id` / `department`, `work_email` / `email`, `work_phone` / `phone`, `pin`, `role` (admin, pharmacist, cashier, staff), `status`.
  - Penyimpanan massal ke tabel Supabase `karyawan`.

### G. Riwayat Transaksi Kasir POS (`pos.order`)
- **Komponen:** `src/components/modules/pos/PosOrdersListTab.tsx` & `src/services/posService.ts`
- **Ekspor Data:** Mengunduh seluruh riwayat order kasir (*Riwayat_Order_POS_Semua_YYYY-MM-DD.csv*) atau order terpilih.
- **Impor Data:**
  - Tombol Impor di header tab Order memicu `ImportModal`.
  - Template resmi: `template_riwayat_order_pos.csv`.
  - Pemetaan Field Odoo: `pos_reference` / `orderNumber`, `receiptNumber`, `user_id` / `cashierName`, `partner_id` / `customerName`, `pricingMode`, `paymentMethod`, `amount_total` / `totalAmount`, `date_order` / `date`.
  - Penyimpanan massal ke tabel Supabase `transaksi_kasir`.

---

## 3. Fitur Cadangkan & Pulihkan Sistem Menyeluruh (Full System Backup & Restore)

Selain ekspor/impor per modul via file CSV, OperoPOS menyediakan fitur pencadangan snapshot menyeluruh berbasis berkas JSON di menu **Pengaturan > Cadangkan & Pulihkan**:

- **Komponen:** `src/components/modules/settings/BackupTab.tsx` & `src/services/backupService.ts`.
- **Cakupan Cadangan:**
  - Seluruh 19 tabel basis data Supabase (Master obat, kategori, kontak rekanan, karyawan, PO, baris PO, surat jalan stok, mutasi stok, penyesuaian stok, faktur tagihan, pembayaran, transaksi kasir, baris transaksi, pengaturan kasir, dan sesi kasir).
  - Preferensi lokal aplikasi: profil apotek & legalitas, kanal pembayaran, format struk thermal, peranan & hak akses pengguna, serta akun pengiriman email Gmail SMTP.
- **Pemulihan Data (Restore):**
  - Validasi keaslian berkas cadangan resmi OperoPOS.
  - Pratinjau hitungan entitas sebelum pemulihan dijalankan.
  - Opsi selektif: memulihkan basis data, memulihkan preferensi aplikasi, atau keduanya.
  - Eksekusi *batch upsert* yang mematuhi urutan hierarki relasi tabel induk ke anak.
  - Pencatatan log riwayat aktivitas pencadangan dan pemulihan secara lokal.

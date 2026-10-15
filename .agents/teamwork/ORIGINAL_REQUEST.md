# Original User Request

## 2026-10-14T12:59:06Z

# Teamwork Project Prompt — Final Draft

Audit komprehensif independen (read-only) terhadap seluruh halaman, tab, dan komponen interaktif (tombol, toggle, dropdown, input, modal, drawer) pada sistem OperoPOS Apotek untuk memvalidasi kelengkapan fungsi, logika bisnis, performa LCP, dan aksesibilitas A11y disertai dokumentasi bukti screenshot lengkap.

Working directory: d:/laragon/www/PosApotek
Integrity mode: development

## Requirements

### R1. Audit Fungsional & Logika Bisnis Seluruh Komponen Interaktif (Read-Only)
Uji secara menyeluruh seluruh tombol, switch/toggle, dropdown, input number/teks, modal aksi, drawer, dan tabel di setiap modul aplikasi tanpa memodifikasi kode:
1. **Dashboard**: KPI metrics cards, filter periode, chart 50/50, transaksi terbaru, quick actions.
2. **Point of Sale (POS)**: Buka sesi kasir, terminal kasir, pencarian obat, keranjang, keypad nominal, diskon, resep/non-resep, checkout tunai/non-tunai, cetak struk thermal, riwayat order (filter, bulk export, modal detail), tabel sesi shift, dan proses tutup sesi (rekonsiliasi kas laci + cetak struk penutupan otomatis).
3. **Produk & Stok**: Pencarian obat, filter kategori, tambah/edit obat lewat side drawer (tombol simpan ber-spinner), kartu stok, batch & expired date, penyesuaian stok fisik, serta import/export excel.
4. **Pembelian (Purchasing)**: Tabel PO, form pembuatan PO, katalog produk satu halaman penuh ala Odoo (pencarian tengah, sidebar ringkasan PO & filter kategori, stepper kuantitas -/+, klik kartu +1), approval limit APJ bertingkat, dan cetak dokumen resmi PO A4.
5. **Penagihan (Invoicing)**: Tabel faktur vendor/pelanggan, 3-way matching check dengan surat jalan gudang, validasi, dan modal pelunasan faktur.
6. **Kontak (Partners)**: Direktori rekanan, filter peran (PBF/Pelanggan), form view kontak mandiri dengan smart buttons terpadu ala Odoo, tabs catatan internal & pembelian.
7. **Karyawan (HR)**: Manajemen staf apotek, PIN kasir, otorisasi role, toggle view mode tabel vs bagan organisasi (org chart).
8. **Laporan (Reports)**: Laba Rugi (P&L), Umur Hutang PBF (Aged Payables), Analisis Belanja, Rekap Shift Kasir, ekspor CSV, bar chart bulan berjalan (dashed border), donut chart metode pembayaran.
9. **Pengaturan (Settings)**: Profil apotek, struk thermal & live preview tersinkronisasi, kontrol audit trail kasir, tabel kanal pembayaran (tanpa pill filter kategori), batas PO dengan prefix Rp, backup & restore JSON, toggle global import/export excel, tombol simpan ringkas dengan floating toast notification, dan tombol reset ikon.

### R2. Evaluasi Kinerja Core Web Vitals (Largest Contentful Paint - LCP)
Mengidentifikasi elemen Largest Contentful Paint (LCP) pada halaman dashboard utama dan terminal kasir POS, mencatat metrik render hero/tabel konten utama, serta mengidentifikasi apakah terdapat layout shift atau blocking execution yang memperlambat respons kasir.

### R3. Audit Aksesibilitas Web (A11y Debugging)
Mengaudit kepatuhan aksesibilitas web:
- Focus management pada modal dan drawer (trap focus saat terbuka, restore focus saat ditutup).
- Label ARIA pada tombol ikon murni (seperti tombol titik tiga tabel, tombol reset ikon, tombol tutup silang).
- Kontras warna teks monokromatik dan aksen emerald `#059669` terhadap background kartu putih solid.
- Dukungan navigasi keyboard (Tab, Enter, Escape, Arrow keys).

### R4. Dokumentasi Bukti Visual (Screenshot Suite)
Mengambil tangkapan layar (screenshot) di setiap halaman modul, setiap tab, status terbuka (modal/drawer), dan hasil interaksi sebagai bukti verifikasi objektif yang disimpan ke direktori artifacts.

### R5. Laporan Audit Komprehensif
Menyusun laporan temuan terstruktur yang merinci:
- Status kelengkapan fungsi per komponen (Lengkap & Benar / Belum Ada Logika / Kurang Lengkap).
- Daftar bug atau inkonsistensi yang ditemukan beserta letak file kodenya.
- Hasil pengukuran LCP dan temuan A11y.
- Tautan ke bukti screenshot pendukung untuk setiap temuan.

## Acceptance Criteria

### Verifikasi Fungsionalitas & Logika Komponen
- [ ] Setiap tombol aksi utama, sekunder, dan dropdown di 9 modul memiliki catatan status fungsi yang jelas dan terverifikasi.
- [ ] Seluruh toggle switch teruji apakah mengubah state dan memicu logika yang diharapkan.
- [ ] Seluruh dropdown select (Base UI / FormSelect) teruji responsivitas klik dan pilihan opsinya.
- [ ] Kalkulasi matematika (subtotal, PPN 11%, diskon, grand total, selisih kas laci) diuji akurasinya.

### Kepatuhan Pedoman Desain AGENTS.md
- [ ] 0 emoji di seluruh UI dan teks yang diaudit.
- [ ] Kepatuhan warna solid monokromatik dengan aksen emerald `#059669` tanpa gradasi.
- [ ] Ketiadaan container box abu-abu untuk teks statis read-only.
- [ ] Ketiadaan ikon yang dibungkus kotak tersendiri di dalam kartu (No Nested Icon Box).
- [ ] Kolom aksi tabel konsisten menggunakan dropdown 3-titik (`MoreVertical`).
- [ ] Bilah aksi massal konsisten menggunakan Floating Bottom Dock.
- [ ] Microcopy ringkas (maksimal 1–2 kata per label tombol standar).

### Kinerja, Aksesibilitas, & Bukti
- [ ] Metrik LCP pada halaman utama dan kasir tercatat dan teranalisis.
- [ ] Temuan pelanggaran A11y pada elemen form dan tombol terdokumentasi secara spesifik.
- [ ] File tangkapan layar (screenshot) bukti pengujian di setiap halaman tersimpan dan dapat diakses.

Ingat aturan mutlak:
1. Dilarang keras menggunakan emoji di bagian mana pun.
2. Mode Read-Only: Jangan ubah kode aplikasi.
3. Simpan screenshot ke C:/Users/Tegar Rifa'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac/.
4. Sebagai langkah terakhir, selalu jalankan: powershell -ExecutionPolicy Bypass -File ./focus-antigravity.ps1.


## 2026-10-14T23:29:33Z

# Teamwork Project Prompt — Remediasi Menyeluruh OperoPOS

Perbaikan menyeluruh atas seluruh temuan audit OperoPOS Apotek mencakup eliminasi residu fitur PIN kasir, penyempurnaan logika bisnis dan kalkulasi tabel laporan/kontak, penegakan standar desain AGENTS.md (menu 3-titik, microcopy 1-2 kata, eliminasi & dan istilah Inggris), serta pemenuhan standar aksesibilitas A11y.

Working directory: d:/laragon/www/PosApotek
Integrity mode: development

## Requirements

### R1. Eliminasi Total Residu Fitur PIN Kasir
- Hapus seluruh sisa/residu fitur PIN kasir yang sudah tidak digunakan, termasuk celah kosong baris 508-512 di `EmployeeFormPage.tsx` serta sisa properti `pin` pada impor/ekspor CSV di `EmployeesModule.tsx`.
- Pastikan tidak ada form input, field, atau logika tersisa terkait PIN kasir di modul staf.

### R2. Penyempurnaan Logika Bisnis & Kelengkapan Modul
- **Laporan Umur Hutang PBF (`ReportsModule.tsx`)**: Tampilkan kolom interval `Lewat 16-30 Hari` (`overdue16to30`) pada tabel layar agar selaras dengan data perhitungan dan ekspor CSV.
- **Formulir Kontak Odoo (`ContactFormView.tsx`)**:
  - Hubungkan metrik Smart Buttons (Peluang, Penjualan, Ditagih, Rekanan) secara dinamis ke data riil/agregasi `purchasesService` dan `invoicingService`.
  - Tampilkan tabel riwayat transaksi/PO terkait kontak pada tab catatan pembelian (`sales_purchase`).
- **Visual Grafik Modul Laporan (`ReportsModule.tsx`)**: Integrasikan visual chart split 50/50 (grafik batang bulan berjalan bergaris putus-putus dan donut chart metode pembayaran) pada tab analisis laporan.

### R3. Standardisasi Desain UI & Penamaan Sesuai Pedoman AGENTS.md
- **Kolom Aksi Tabel (Dropdown 3-Titik)**:
  - Pasang kolom aksi menu popup titik tiga (`MoreVertical`) pada tabel PO `PurchasingModule.tsx`.
  - Ganti tombol aksi terbuka ("Bayar") pada sel tabel faktur `InvoicingModule.tsx` menjadi menu popup 3-titik (`MoreVertical`).
- **Pembatasan Ikon Tombol Form**: Hapus ikon `<Save />` pada tombol standar "Simpan" di `SettingsModule.tsx` (wajib teks saja tanpa ikon).
- **Microcopy Ringkas (1–2 Kata)**:
  - Ubah tombol `Tambah Metode Pembayaran` menjadi `Tambah` di `PaymentMethodsTab.tsx`.
  - Ubah tombol `Cetak Struk Thermal` menjadi `Cetak` di `PosOrdersListTab.tsx`.
  - Ubah tombol `Unduh Arsip Cadangan (.json)` menjadi `Unduh` di `BackupTab.tsx`.
- **Penamaan Judul Modul Bersih (Tanpa '&' dan Tanpa Istilah Inggris dalam Kurung)**:
  - `Laporan Manajerial & Eksekutif` → `Laporan` (`ReportsModule.tsx`).
  - `Manajemen Karyawan & Otorisasi Kasir (HR)` → `Karyawan` (`EmployeesModule.tsx`).
  - `Pengadaan Barang & Pembelian (Purchasing)` → `Pembelian` (`PurchasingModule.tsx`).
  - `Faktur & Penagihan Finansial (Invoicing)` → `Penagihan` (`InvoicingModule.tsx`).
  - `Direktori Kontak & Rekanan (Partners)` → `Kontak` (`ContactsModule.tsx`).

### R4. Kepatuhan Aksesibilitas Web (A11y)
- Tambahkan atribut `aria-label` yang jelas dan deskriptif pada 14 tombol ikon toolbar ekspor/impor CSV tabel dan keypad kasir yang belum memiliki teks pembaca layar.
- Pastikan kepatuhan kontras warna teks dan fokus interaktif tetap terjaga 100%.

### R5. Verifikasi Menyeluruh & Git Commit Granular
- Jalankan verifikasi statis kompilasi TypeScript (`npx tsc -b --noEmit`) dan linting (`npm run lint` / `oxlint`) dengan hasil 0 error.
- Jalankan suite pengujian visual otomatis (screenshot) untuk memastikan seluruh halaman yang diperbaiki tampil sempurna.
- Lakukan git commit modular dan granular per modul/fitur perbaikan (dilarang melakukan git push).
- Sebagai langkah paling akhir, selalu jalankan `powershell -ExecutionPolicy Bypass -File ./focus-antigravity.ps1`.

## Acceptance Criteria

### Residu PIN & Logika Bisnis
- [ ] 0 referensi atau celah kosong tersisa untuk PIN kasir pada form dan tabel modul Karyawan.
- [ ] Kolom `Lewat 16-30 Hari` tampil presisi pada tabel Laporan Umur Hutang PBF di layar.
- [ ] Smart Buttons pada form kontak menampilkan kalkulasi riil agregat transaksi vendor/pelanggan.
- [ ] Tab riwayat pada form kontak menampilkan daftar transaksi PO yang sesuai.
- [ ] Modul Laporan menampilkan komponen visual chart 50/50.

### Kepatuhan Pedoman Desain AGENTS.md
- [ ] Tabel PO dan tabel Faktur menggunakan menu dropdown 3-titik (`MoreVertical`) pada kolom aksi.
- [ ] Seluruh tombol standar form (Simpan, Tambah, Unduh, Cetak) menggunakan teks saja tanpa ikon dan maksimal 1-2 kata.
- [ ] Seluruh judul modul bebas dari tanda `&` dan istilah bahasa Inggris dalam tanda kurung.
- [ ] 0 penggunaan emoji pada seluruh antarmuka dan teks.

### Aksesibilitas & Kualitas Kode
- [ ] Seluruh tombol toolbar ikon CSV dan numpad memiliki atribut `aria-label` (100% accessible).
- [ ] `npx tsc -b --noEmit` menghasilkan 0 error kompilasi.
- [ ] `npm run lint` menghasilkan 0 error linting.
- [ ] Seluruh perubahan kode di-commit secara granular dan modular tanpa melakukan git push.

Aturan mutlak proyek (AGENTS.md):
1. Dilarang keras menggunakan emoji di bagian mana pun.
2. Gunakan gaya clean monochromatic (bg-card putih solid) dengan aksen OperoPOS Emerald Green (#059669). Hindari warna gradasi.
3. Dilarang elemen HTML native untuk interaktif.
4. Pecah git commit menjadi commit terpisah yang spesifik dan granular. Dilarang git push!
5. Sebagai langkah terakhir, jalankan: powershell -ExecutionPolicy Bypass -File ./focus-antigravity.ps1.

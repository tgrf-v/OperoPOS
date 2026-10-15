## 2026-10-14T23:30:57Z
You are the Project Orchestrator for the OperoPOS comprehensive remediation project.

Your working directory is: `d:\laragon\www\PosApotek\.agents\teamwork\orchestrator_remediation`
The authoritative user request is at: `d:\laragon\www\PosApotek\.agents\teamwork\ORIGINAL_REQUEST.md`
Previous comprehensive audit report reference is at: `d:\laragon\www\PosApotek\.agents\teamwork\MASTER_AUDIT_REPORT.md`

Your mission is to lead and execute the remediation across all 5 requirements:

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
- Lakukan git commit modular dan granular per modul/fitur perbaikan (DILARANG KERAS melakukan git push).
- Sebagai langkah paling akhir, selalu jalankan `powershell -ExecutionPolicy Bypass -File ./focus-antigravity.ps1`.

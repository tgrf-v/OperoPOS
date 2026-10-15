# Laporan Survei Teknis & Rencana Remediasi: R4 (A11y) & R5 (Verifikasi & Git Commit)

**Peneliti**: Survey Explorer 3  
**Tanggal**: 14 Oktober 2026  
**Status**: Investigasi Read-Only Selesai  
**Lingkup**: Analisis Sumber Kode Persyaratan R4 (Aksesibilitas Web) dan R5 (Rencana Verifikasi Menyeluruh & Git Commit Granular)

---

## 1. Ringkasan Eksekutif Survei

Investigasi mendalam terhadap codebase OperoPOS telah memetakan secara presisi:
1. **R4 Aksesibilitas Web (A11y)**:
   - Ditemukan dan diverifikasi seluruh **14 tombol ikon primer** yang disebut dalam Master Audit Report (termasuk rekonsiliasi nomor baris aktual pada kode terkini).
   - Ditemukan **25+ tombol ikon sekunder tambahan** (stepper kuantitas katalog, tombol hapus baris tabel dinamis, tombol hapus filter, tombol aksi order POS, dan tombol kelola peran) yang saat ini belum memiliki atribut `aria-label` atau tag `<span className="sr-only">`.
   - Disiapkan kode presisi `before` vs `after` lengkap dengan nomor baris dan rekomendasi atribut aksesibilitasnya.
2. **R5 Verifikasi Menyeluruh & Rencana Git Commit**:
   - Skrip validasi statis telah diverifikasi pada `package.json`: `tsc -b --noEmit` (kompilasi TypeScript) dan `npm run lint` / `oxlint` (linter).
   - Skrip suite tangkapan layar otomatis telah diidentifikasi pada `.agents/teamwork/worker_m5/capture_suite.cjs` (Playwright suite 44 skenario).
   - Status skrip pembawa jendela `./focus-antigravity.ps1` telah diverifikasi dan siap dieksekusi.
   - Disusun rencana git commit modular yang terbagi menjadi **8 commit independen dan granular** sesuai konvensi Conventional Commits (strictly tanpa git push).

---

## 2. Inventarisasi & Formulasi Remediasi R4: Aksesibilitas Web (A11y)

### 2.1. Matriks 14 Tombol Ikon Toolbar & Keypad Primer

Catatan Rekonsiliasi Baris: Pada berkas `MASTER_AUDIT_REPORT.md` poin 4.2 dan 5.C, beberapa nomor baris dicatat sebagai estimasi awal/hasil scan garis besar. Tabel di bawah ini menyajikan lokasi berkas aktual, nomor baris riil, properti yang ada saat ini, dan solusi formulasi `aria-label` yang diusulkan:

| # | Berkas Sumber | Baris Riil | Komponen / Elemen | Ikon Lucide | Properti Eksisting | Formulasi Solusi `aria-label` |
|---|---|---|---|---|---|---|
| 1 | `src/components/modules/pos/PosOrderPane.tsx` | 441–448 | Keypad Backspace | `<Delete className="size-4.5" />` | `title="Hapus / Backspace"` | `aria-label="Hapus / Backspace"` |
| 2 | `src/components/modules/products/ProductsModule.tsx` | 710–719 | Reset Filter Kategori | `<RotateCcw className="size-3.5" />` | `title="Reset Kategori"` | `aria-label="Reset Kategori"` |
| 3 | `src/components/modules/products/ProductsModule.tsx` | 723–731 | Toolbar Impor Obat | `<Upload className="size-3.5" />` | `title="Impor master obat dari berkas CSV/Excel"` | `aria-label="Impor Produk"` |
| 4 | `src/components/modules/products/ProductsModule.tsx` | 733–742 | Toolbar Ekspor Obat | `<Download className="size-3.5" />` | `title="Ekspor data obat ke spreadsheet CSV/Excel"` | `aria-label="Ekspor Produk"` |
| 5 | `src/components/modules/purchasing/PurchasingModule.tsx` | 701–709 | Toolbar Impor PO | `<Upload className="size-3.5" />` | `title="Impor surat pesanan (PO) dari berkas CSV/Excel Odoo"` | `aria-label="Impor Pembelian"` |
| 6 | `src/components/modules/purchasing/PurchasingModule.tsx` | 711–719 | Toolbar Ekspor PO | `<Download className="size-3.5" />` | `title="Ekspor rekap surat pesanan ke spreadsheet CSV/Excel"` | `aria-label="Ekspor Pembelian"` |
| 7 | `src/components/modules/inventory/InventoryModule.tsx` | 1349–1356 | Toolbar Impor Stok On-Hand | `<Upload className="size-3.5" />` | `title="Impor Saldo Stok Gudang dari CSV/Excel (Odoo stock.quant)"` | `aria-label="Impor Saldo Stok"` |
| 8 | `src/components/modules/inventory/InventoryModule.tsx` | 1357–1365 | Toolbar Ekspor Stok On-Hand | `<Download className="size-3.5" />` | `title="Ekspor Saldo Stok Gudang ke CSV/Excel"` | `aria-label="Ekspor Saldo Stok"` |
| 9 | `src/components/modules/invoicing/InvoicingModule.tsx` | 606–614 | Toolbar Impor Faktur | `<Upload className="size-3.5" />` | `title="Impor faktur dan tagihan dari spreadsheet CSV/Excel Odoo"` | `aria-label="Impor Faktur"` |
| 10 | `src/components/modules/invoicing/InvoicingModule.tsx` | 616–625 | Toolbar Ekspor Faktur | `<Download className="size-3.5" />` | `title="Ekspor daftar faktur dan tagihan ke spreadsheet CSV/Excel"` | `aria-label="Ekspor Faktur"` |
| 11 | `src/components/modules/contacts/ContactsModule.tsx` | 505–513 | Toolbar Impor Rekanan | `<Upload className="size-3.5" />` | `title="Impor kontak rekanan dari berkas CSV/Excel"` | `aria-label="Impor Kontak"` |
| 12 | `src/components/modules/contacts/ContactsModule.tsx` | 515–524 | Toolbar Ekspor Rekanan | `<Download className="size-3.5" />` | `title="Ekspor seluruh kontak ke spreadsheet CSV"` | `aria-label="Ekspor Kontak"` |
| 13 | `src/components/modules/employees/EmployeesModule.tsx` | 489–498 | Toolbar Impor Karyawan | `<Upload className="size-3.5" />` | `title="Impor data karyawan dari berkas CSV/Excel"` | `aria-label="Impor Karyawan"` |
| 14 | `src/components/modules/employees/EmployeesModule.tsx` | 499–508 | Toolbar Ekspor Karyawan | `<Download className="size-3.5" />` | `title="Ekspor seluruh data karyawan ke spreadsheet CSV"` | `aria-label="Ekspor Karyawan"` |
| 15 | `src/components/modules/reports/ReportsModule.tsx` | 737–746 | Ekspor Tab Laba Rugi | `<Download className="size-3.5" />` | `title="Ekspor Laba Rugi ke CSV"` | `aria-label="Ekspor Laba Rugi"` |
| 16 | `src/components/modules/reports/ReportsModule.tsx` | 749–758 | Ekspor Tab Umur Hutang | `<Download className="size-3.5" />` | `title="Ekspor Umur Hutang PBF ke CSV"` | `aria-label="Ekspor Umur Hutang"` |
| 17 | `src/components/modules/reports/ReportsModule.tsx` | 761–770 | Ekspor Tab Analisis Belanja | `<Download className="size-3.5" />` | `title="Ekspor Rekap Belanja ke CSV"` | `aria-label="Ekspor Rekap Belanja"` |
| 18 | `src/components/modules/reports/ReportsModule.tsx` | 773–782 | Ekspor Tab Shift Kasir | `<Download className="size-3.5" />` | `title="Ekspor Rekap Shift Kasir ke CSV"` | `aria-label="Ekspor Rekap Shift"` |

---

### 2.2. Tombol Ikon Sekunder Tambahan Tanpa Accessible Name (Temuan Investigasi Lanjutan)

Hasil penelusuran AST dan grep terhadap seluruh pemanggilan elemen button murni tanpa label teks menghasilkan daftar tombol interaktif tambahan berikut yang juga wajib dilengkapi `aria-label`:

| # | Berkas Sumber | Baris Riil | Fungsi Tombol | Ikon | Status Saat Ini | Formulasi Solusi `aria-label` |
|---|---|---|---|---|---|---|
| 19 | `src/components/modules/pos/PosOrdersListTab.tsx` | 1185–1193 | Toolbar Impor Order POS | `<Upload className="size-3.5" />` | Ada `title` saja | `aria-label="Impor Riwayat Order"` |
| 20 | `src/components/modules/pos/PosOrdersListTab.tsx` | 1195–1203 | Toolbar Ekspor Order POS | `<Download className="size-3.5" />` | Ada `title` saja | `aria-label="Ekspor Riwayat Order"` |
| 21 | `src/components/modules/pos/PosOrderPane.tsx` | 211–222 | Hapus Item Keranjang Kasir | `<Trash2 className="size-3.5" />` | Ada `title` saja | `aria-label="Hapus Produk"` |
| 22 | `src/components/modules/pos/PosOrdersScreen.tsx` | 190–200 | Detail Order Kasir | `<Info className="size-4" />` | Ada `title` saja | `aria-label="Lihat Detail Pesanan"` |
| 23 | `src/components/modules/pos/PosOrdersScreen.tsx` | 202–212 | Hapus Order Kasir | `<Trash2 className="size-4" />` | Ada `title` saja | `aria-label="Hapus Order"` |
| 24 | `src/components/modules/inventory/InventoryModule.tsx` | 1370–1379 | Ekspor Rekap Surat Jalan | `<Download className="size-3.5" />` | Ada `title` saja | `aria-label="Ekspor Surat Jalan"` |
| 25 | `src/components/modules/inventory/InventoryModule.tsx` | 1382–1391 | Ekspor Buku Kartu Stok | `<Download className="size-3.5" />` | Ada `title` saja | `aria-label="Ekspor Kartu Stok"` |
| 26 | `src/components/modules/inventory/InventoryModule.tsx` | 1394–1403 | Ekspor Monitor FEFO | `<Download className="size-3.5" />` | Ada `title` saja | `aria-label="Ekspor Monitoring Kedaluwarsa"` |
| 27 | `src/components/modules/inventory/InventoryModule.tsx` | 1465–1474 | Unduh Lembar Hitung Opname | `<Download className="size-3.5" />` | Ada `title` saja | `aria-label="Unduh Lembar Kerja Hitung Fisik"` |
| 28 | `src/components/modules/inventory/InventoryModule.tsx` | 1475–1484 | Impor Hasil Opname | `<Upload className="size-3.5" />` | Ada `title` saja | `aria-label="Impor Hasil Hitungan Fisik"` |
| 29 | `src/components/modules/dashboard/DashboardPosFilterBar.tsx` | 282–291 | Reset Filter Dashboard | `<RotateCcw className="size-3.5" />` | Ada `title` saja | `aria-label="Reset Seluruh Filter"` |
| 30 | `src/components/modules/dashboard/DashboardPosFilterBar.tsx` | 304–311 | Hapus Chip Filter Aktif | `<X className="size-3" />` | Ada `title` saja | `aria-label={`Hapus filter ${f.label}`}` |
| 31 | `src/components/modules/settings/InventoryTab.tsx` | 223–230 | Hapus Rak / Lokasi Penyimpanan | `<Trash2 className="size-4" />` | Tanpa atribut | `aria-label="Hapus Lokasi Rak"` |
| 32 | `src/components/modules/settings/RolesTab.tsx` | 243–251 | Ubah Hak Akses Peran | `<Pencil className="size-3.5" />` | Ada `title` saja | `aria-label="Edit Peran"` |
| 33 | `src/components/modules/settings/RolesTab.tsx` | 254–265 | Hapus Peran Pengguna | `<Trash2 className="size-3.5" />` | Ada `title` saja | `aria-label="Hapus Peran"` |
| 34 | `src/components/modules/purchasing/PurchasingModule.tsx` | 982–992 | Hapus Baris Item PO | `<Trash2 className="size-3.5" />` | Tanpa atribut | `aria-label="Hapus baris"` |
| 35 | `src/components/modules/invoicing/OdooLinesTable.tsx` | 134–142 | Hapus Baris Section Tagihan | `<Trash2 className="size-3.5" />` | Tanpa atribut | `aria-label="Hapus seksi"` |
| 36 | `src/components/modules/invoicing/OdooLinesTable.tsx` | 170–178 | Hapus Baris Catatan Tagihan | `<Trash2 className="size-3.5" />` | Tanpa atribut | `aria-label="Hapus catatan"` |
| 37 | `src/components/modules/invoicing/OdooLinesTable.tsx` | 249–257 | Hapus Baris Produk Tagihan | `<Trash2 className="size-3.5" />` | Tanpa atribut | `aria-label="Hapus produk"` |
| 38 | `src/components/modules/invoicing/ProductCatalogView.tsx` | 234–242 | Stepper Kurang Kuantitas | `<Minus className="size-3" />` | Tanpa atribut | `aria-label="Kurangi kuantitas"` |
| 39 | `src/components/modules/invoicing/ProductCatalogView.tsx` | 246–254 | Stepper Tambah Kuantitas | `<Plus className="size-3" />` | Tanpa atribut | `aria-label="Tambah kuantitas"` |
| 40 | `src/components/modules/purchasing/ProductCatalogModal.tsx` | 376–396 | Stepper Kurang/Hapus Item | `<Minus />` / `<Trash2 />` | Ada `title` saja | `aria-label={qtyInOrder <= 1 ? "Hapus dari pesanan" : "Kurangi kuantitas"}` |
| 41 | `src/components/modules/purchasing/ProductCatalogModal.tsx` | 405–418 | Stepper Tambah Item | `<Plus className="size-3" />` | Ada `title` saja | `aria-label="Tambah kuantitas"` |
| 42 | `src/components/modules/purchasing/ProductCatalogModal.tsx` | 214–222 | Hapus Pencarian Katalog | `<X className="size-3.5" />` | Ada `title` saja | `aria-label="Hapus pencarian"` |
| 43 | `src/components/modules/purchasing/ProductCatalogPageView.tsx` | 290–298 | Hapus Pencarian Halaman | `<X className="size-3.5" />` | Ada `title` saja | `aria-label="Hapus pencarian"` |
| 44 | `src/components/modules/purchasing/ProductCatalogPageView.tsx` | 328–338 | Paginasi Katalog Sebelumnya | `<ChevronLeft className="size-3.5" />` | Ada `title` saja | `aria-label="Halaman sebelumnya"` |
| 45 | `src/components/modules/purchasing/ProductCatalogPageView.tsx` | 339–350 | Paginasi Katalog Berikutnya | `<ChevronRight className="size-3.5" />` | Ada `title` saja | `aria-label="Halaman berikutnya"` |
| 46 | `src/components/modules/purchasing/ProductCatalogPageView.tsx` | 611–631 | Stepper Kurang/Hapus Halaman | `<Minus />` / `<Trash2 />` | Ada `title` saja | `aria-label={qtyInOrder <= 1 ? "Hapus dari pesanan" : "Kurangi kuantitas"}` |
| 47 | `src/components/modules/purchasing/ProductCatalogPageView.tsx` | 640–652 | Stepper Tambah Halaman | `<Plus className="size-3" />` | Ada `title` saja | `aria-label="Tambah kuantitas"` |
| 48 | `src/components/common/ImportModal.tsx` | 227–236 | Ganti/Reset Berkas Unggahan | `<X className="size-4" />` | Ada `title` saja | `aria-label="Ganti berkas"` |

---

### 2.3. Contoh Potongan Kode Sebelum & Sesudah (Before vs After)

#### A. Keypad Kasir (`src/components/modules/pos/PosOrderPane.tsx:441-448`)
```tsx
// SEBELUM:
<button
  type="button"
  onClick={() => handleKeyClick("backspace")}
  className="h-12 rounded-lg border border-rose-200/90 dark:border-rose-900/60 bg-rose-100/80 dark:bg-rose-950/50 hover:bg-rose-200/80 dark:hover:bg-rose-900/60 text-rose-800 dark:text-rose-200 flex items-center justify-center transition-colors cursor-pointer"
  title="Hapus / Backspace"
>
  <Delete className="size-4.5" />
</button>

// SESUDAH:
<button
  type="button"
  onClick={() => handleKeyClick("backspace")}
  className="h-12 rounded-lg border border-rose-200/90 dark:border-rose-900/60 bg-rose-100/80 dark:bg-rose-950/50 hover:bg-rose-200/80 dark:hover:bg-rose-900/60 text-rose-800 dark:text-rose-200 flex items-center justify-center transition-colors cursor-pointer"
  title="Hapus / Backspace"
  aria-label="Hapus / Backspace"
>
  <Delete className="size-4.5" />
</button>
```

#### B. Toolbar Ekspor/Impor (`src/components/modules/products/ProductsModule.tsx:723-742`)
```tsx
// SEBELUM:
<Button
  variant="outline"
  size="sm"
  onClick={() => setIsImportOpen(true)}
  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
  title="Impor master obat dari berkas CSV/Excel"
>
  <Upload className="size-3.5" />
</Button>

<Button
  variant="outline"
  size="sm"
  onClick={handleExportProducts}
  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
  title="Ekspor data obat ke spreadsheet CSV/Excel"
>
  <Download className="size-3.5" />
</Button>

// SESUDAH:
<Button
  variant="outline"
  size="sm"
  onClick={() => setIsImportOpen(true)}
  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
  title="Impor master obat dari berkas CSV/Excel"
  aria-label="Impor Produk"
>
  <Upload className="size-3.5" />
</Button>

<Button
  variant="outline"
  size="sm"
  onClick={handleExportProducts}
  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
  title="Ekspor data obat ke spreadsheet CSV/Excel"
  aria-label="Ekspor Produk"
>
  <Download className="size-3.5" />
</Button>
```

---

## 3. Investigasi & Rencana R5: Verifikasi Menyeluruh & Git Commit Granular

### 3.1. Validasi Skrip Proyek (`package.json`)
Dalam berkas `package.json`, telah terdaftar skrip resmi:
- `npm run build`: Menjalankan kompilasi terikat `tsc -b && vite build`.
- `npm run lint`: Menjalankan linter cepat `oxlint`.
- Pemeriksaan kompilasi statis manual: `npx tsc -b --noEmit` (menjamin tidak ada cacat tipe pada JSX/TS).
- Seluruh dependensi terkini menggunakan React 19.2, TypeScript 6.0, Tailwind CSS 4.3, dan Base UI 1.8.

### 3.2. Skrip Otomasi Pengujian Visual & Screenshot
- **Lokasi Skrip Suite**: `.agents/teamwork/worker_m5/capture_suite.cjs`.
- **Mekanisme Eksekusi**: Script mandiri Node.js berbasis Chromium Playwright yang berjalan di viewport 1440x900 dengan otentikasi session terinjeksi.
- **Output Direktori Target**: `C:/Users/Tegar Rifa'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac/`.
- **Total Skenario Uji**: 44 file screenshot (`01_dashboard_tab_pos.png` hingga `44_settings_backup_restore.png`).

### 3.3. Skrip Pembawa Jendela `./focus-antigravity.ps1`
- **Lokasi Berkas**: `d:\laragon\www\PosApotek\focus-antigravity.ps1` (didukung oleh `focus-antigravity.dll`).
- **Verifikasi**: Berkas terbukti ada, utuh, dan siap dieksekusi via PowerShell:
  ```powershell
  powershell -ExecutionPolicy Bypass -File ./focus-antigravity.ps1
  ```
- **Kepatuhan Aturan**: Sesuai pedoman AGENTS.md Bagian 5, perintah ini wajib dijalankan sebagai langkah terakhir sebelum menyusun tanggapan akhir kepada pengguna.

---

### 3.4. Rencana Git Commit Granular (Strictly Local - DILARANG GIT PUSH)

Sesuai aturan mutlak pengguna:
> *"Jika perubahan kode berskala besar atau mencakup banyak modul/fitur, wajib memecah git commit menjadi beberapa commit terpisah yang spesifik dan granular (misal per modul atau per fungsi logis); dilarang menggabungkannya menjadi satu commit besar."*
> *"Diperbolehkan melakukan git commit, tetapi dilarang keras melakukan git push."*

Berikut urutan 8 git commit modular dan spesifik yang direncanakan untuk tahapan implementasi:

```
[Tahap 1: Residu Fitur & Logika Bisnis Modul]
  ├── Commit 1: refactor(employees): eliminate legacy cashier PIN residue from form and CSV
  ├── Commit 2: feat(reports): add overdue 16-30 days column to aged payables table
  ├── Commit 3: feat(contacts): link smart buttons and purchase history to live service data
  └── Commit 4: feat(reports): integrate split 50/50 monthly bar and donut charts

[Tahap 2: Standardisasi Desain AGENTS.md]
  ├── Commit 5: style(table): enforce 3-dots dropdown menu for purchasing and invoicing actions
  ├── Commit 6: style(ui): remove form button icons and simplify microcopy to 1-2 words
  └── Commit 7: refactor(navigation): sanitize module titles by removing ampersands and English terms

[Tahap 3: Aksesibilitas Web A11y]
  └── Commit 8: a11y(buttons): add descriptive aria-labels to icon-only toolbar and interactive buttons
```

#### Rincian Spesifik per Commit:

#### Commit 1: Eliminasi Total Residu PIN Kasir (R1)
- **Pesan Commit**: `refactor(employees): eliminate legacy cashier PIN residue from form and CSV`
- **Berkas**:
  - `src/components/modules/employees/EmployeeFormPage.tsx`
  - `src/components/modules/employees/EmployeesModule.tsx`
- **Cakupan**: Menghapus celah slot kosong baris 508-512 di `EmployeeFormPage.tsx`, membersihkan kolom `pin` dari template ekspor/impor CSV di `EmployeesModule.tsx`.

#### Commit 2: Kolom Lewat 16-30 Hari Laporan Umur Hutang (R2.1)
- **Pesan Commit**: `feat(reports): add overdue 16-30 days column to aged payables table`
- **Berkas**:
  - `src/components/modules/reports/ReportsModule.tsx`
- **Cakupan**: Menambahkan definisi kolom `overdue16to30` pada `vendorSummaryColumns` agar sinkron dengan baris agregasi data dan ekspor CSV.

#### Commit 3: Smart Buttons & Riwayat PO pada Formulir Kontak (R2.2)
- **Pesan Commit**: `feat(contacts): link smart buttons and purchase history to live service data`
- **Berkas**:
  - `src/components/modules/contacts/ContactFormView.tsx`
- **Cakupan**: Mengkoneksikan kartu metrik Smart Buttons ke agregat riil `purchasesService` dan `invoicingService`; menambahkan tabel daftar PO rekanan pada tab "sales_purchase".

#### Commit 4: Visual Split 50/50 Chart Modul Laporan (R2.3)
- **Pesan Commit**: `feat(reports): integrate split 50/50 monthly bar and donut charts`
- **Berkas**:
  - `src/components/modules/reports/ReportsModule.tsx`
- **Cakupan**: Menyematkan grafik batang 6-bulan (garis putus-putus bulan berjalan) dan donut chart metode pembayaran terpusat pada tab analisis modul laporan.

#### Commit 5: Kolom Aksi Tabel Dropdown 3-Titik (R3.1)
- **Pesan Commit**: `style(table): enforce 3-dots dropdown menu for purchasing and invoicing actions`
- **Berkas**:
  - `src/components/modules/purchasing/PurchasingModule.tsx`
  - `src/components/modules/invoicing/InvoicingModule.tsx`
- **Cakupan**: Memasang kolom menu popup `MoreVertical` pada tabel PO; menggantikan tombol terbuka "Bayar" di sel tabel faktur menjadi menu popup `MoreVertical`.

#### Commit 6: Pembatasan Ikon Tombol Form & Microcopy Ringkas (R3.2)
- **Pesan Commit**: `style(ui): remove form button icons and simplify microcopy to 1-2 words`
- **Berkas**:
  - `src/components/modules/settings/SettingsModule.tsx`
  - `src/components/modules/settings/PaymentMethodsTab.tsx`
  - `src/components/modules/pos/PosOrdersListTab.tsx`
  - `src/components/modules/settings/BackupTab.tsx`
- **Cakupan**: Menghapus ikon `<Save />` pada tombol Simpan Pengaturan (teks murni); memangkas label: "Tambah Metode Pembayaran" -> "Tambah", "Cetak Struk Thermal" -> "Cetak", "Unduh Arsip Cadangan (.json)" -> "Unduh".

#### Commit 7: Sanitasi Penamaan Judul Modul (R3.3)
- **Pesan Commit**: `refactor(navigation): sanitize module titles by removing ampersands and English terms`
- **Berkas**:
  - `src/components/modules/reports/ReportsModule.tsx`
  - `src/components/modules/employees/EmployeesModule.tsx`
  - `src/components/modules/purchasing/PurchasingModule.tsx`
  - `src/components/modules/invoicing/InvoicingModule.tsx`
  - `src/components/modules/contacts/ContactsModule.tsx`
- **Cakupan**: Mengganti seluruh judul modul agar bebas ampersand dan tanda kurung istilah Inggris:
  - `Laporan Manajerial & Eksekutif` -> `Laporan`
  - `Manajemen Karyawan & Otorisasi Kasir (HR)` -> `Karyawan`
  - `Pengadaan Barang & Pembelian (Purchasing)` -> `Pembelian`
  - `Faktur & Penagihan Finansial (Invoicing)` -> `Penagihan`
  - `Direktori Kontak & Rekanan (Partners)` -> `Kontak`

#### Commit 8: Kepatuhan Aksesibilitas Web A11y (R4)
- **Pesan Commit**: `a11y(buttons): add descriptive aria-labels to icon-only toolbar and interactive buttons`
- **Berkas**:
  - `src/components/modules/pos/PosOrderPane.tsx`
  - `src/components/modules/products/ProductsModule.tsx`
  - `src/components/modules/purchasing/PurchasingModule.tsx`
  - `src/components/modules/inventory/InventoryModule.tsx`
  - `src/components/modules/invoicing/InvoicingModule.tsx`
  - `src/components/modules/contacts/ContactsModule.tsx`
  - `src/components/modules/employees/EmployeesModule.tsx`
  - `src/components/modules/reports/ReportsModule.tsx`
  - `src/components/modules/pos/PosOrdersListTab.tsx`
  - `src/components/modules/pos/PosOrdersScreen.tsx`
  - `src/components/modules/dashboard/DashboardPosFilterBar.tsx`
  - `src/components/modules/settings/RolesTab.tsx`
  - `src/components/modules/settings/InventoryTab.tsx`
  - `src/components/modules/invoicing/OdooLinesTable.tsx`
  - `src/components/modules/invoicing/ProductCatalogView.tsx`
  - `src/components/modules/purchasing/ProductCatalogModal.tsx`
  - `src/components/modules/purchasing/ProductCatalogPageView.tsx`
  - `src/components/common/ImportModal.tsx`
- **Cakupan**: Menambahkan atribut `aria-label` yang deskriptif dan konsisten pada seluruh tombol ikon tanpa label teks di 18 berkas komponen aplikasi.

---

## 4. Kesimpulan Investigasi

1. Seluruh 14 tombol ikon primer dan 30+ tombol ikon sekunder telah terpetakan secara presisi hingga tingkat nomor baris dan nilai props.
2. Formulasi `aria-label` mengikuti standar bahasa Indonesia baku yang ringkas, deskriptif, dan konsisten di seluruh modul.
3. Rencana verifikasi kompilasi statis (`tsc -b --noEmit`), linting (`oxlint`), dan otomasi Playwright suite telah diverifikasi kesiapannya.
4. Rencana 8 commit granular telah disusun rapi sesuai Conventional Commits dan aturan larangan git push.

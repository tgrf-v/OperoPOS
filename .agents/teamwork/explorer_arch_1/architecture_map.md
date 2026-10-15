# OperoPOS Technical Architecture Map

## 1. Ringkasan Eksekutif & Matriks Tech Stack

OperoPOS adalah sistem manajemen operasional dan Point of Sale (POS) apotek modern bergaya Odoo 17/20 ERP. Sistem ini berfokus pada efisiensi tinggi, antarmuka monokromatik bersih dengan aksen OperoPOS Emerald Green (#059669), dan alur kerja terpadu untuk ritel obat, pengadaan (PO), penagihan, persediaan berstandar FEFO, kontak rekanan, staf apotek, serta laporan finansial P&L.

### Matriks Teknologi Utama
- **Runtime & Core Framework:** React 19.2.8, React DOM 19.2.8
- **Bahasa:** TypeScript 6.0.2 (target ES2023, moduleResolution bundler / nodenext)
- **Build Tool & Bundler:** Vite 8.3.0 dengan plugin `@vitejs/plugin-react` v6.1.1
- **Styling Engine:** Tailwind CSS v4.3.3 (`@tailwindcss/vite` v4.3.3) dengan `@import "tailwindcss"` dan theme variables OKLCH
- **Komponen Primitif:** Base UI (`@base-ui/react` v1.8.0) dan shadcn v4.21.0
- **Icon Library:** Lucide React v1.49.0 (aturan ketat: tanpa emoji)
- **Tabel Data:** `@tanstack/react-table` v8.21.3 (resizable columns, sorting, pagination, filtering)
- **Tipografi:** `@fontsource-variable/geist` v5.3.0
- **Linter:** Oxlint v1.81.0 (`.oxlintrc.json`)
- **Backend & Database:** Supabase JS Client (`@supabase/supabase-js` v2.117.2) dengan skema PostgreSQL kustom dan in-memory caching layer
- **Deployment & Hosting:** Netlify (`netlify.toml`)

---

## 2. Konfigurasi Runtime & Dev Server

### Skrip package.json
- `npm run dev` atau `pnpm dev`: Menjalankan Vite dev server (`vite`).
- `npm run build` atau `pnpm build`: Kompilasi TypeScript project references (`tsc -b`) dilanjutkan build aset produksi (`vite build`).
- `npm run lint` atau `pnpm lint`: Menjalankan oxlint untuk static code analysis ultra-cepat.
- `npm run preview` atau `pnpm preview`: Membuka server preview untuk dist hasil build produksi.

### Port dan Status Dev Server
- **Vite Default Port:** 5173
- **Konfigurasi Server (`vite.config.ts`):**
  - Path alias: `@` mengarah ke `./src`
  - Plugin: `react()` dan `tailwindcss()`
  - Konfigurasi server: `server: { allowedHosts: true }`
- **Status Port 5173 Saat Investigasi:**
  - Protokol TCP `::1:5173` dalam status **LISTEN / Established** (dev server sudah aktif berjalan di latar belakang).
  - Target URL lokal yang dapat diakses: `http://localhost:5173` (atau `http://127.0.0.1:5173`).

---

## 3. Arsitektur Routing & RBAC (Role-Based Access Control)

Aplikasi tidak menggunakan library routing eksternal seperti `react-router-dom`, melainkan arsitektur SPA Router berbasis state dan window location hash (`#`).

### Mekanisme Router
1. **Source of Truth:** State `activePage` di `src/App.tsx` disinkronkan dua arah dengan `window.location.hash` dan `localStorage.getItem("operopos_active_page")`.
2. **Hash Change Listener:** Event listener `hashchange` menangani navigasi eksternal atau tombol back/forward browser.
3. **Pengujian Otomatis (Automation Hook):** `App.tsx` mengekspos `(window as any).__setActivePage` ke global window agar skrip uji (Playwright, Chrome DevTools Protocol, Puppeteer) dapat berpindah modul secara instan tanpa reload.
4. **Daftar Rute / PageId yang Valid:**
   - `#dashboard`
   - `#pos`
   - `#products`
   - `#contacts`
   - `#purchasing`
   - `#inventory`
   - `#invoicing`
   - `#reports`
   - `#employees`
   - `#settings`
   - `#design-system`

### Alur Autentikasi & RBAC
1. **AuthProvider (`src/contexts/AuthContext.tsx`):**
   - Mengelola state `user`, `isAuthenticated`, `isLoading`.
   - Jika `!isAuthenticated`, tampilan di-render langsung ke `LoginPage` (`src/components/modules/auth/LoginPage.tsx`).
   - Akun admin default: `admin@gmail.com` / kata sandi: `admin`.
2. **RolesService (`src/services/rolesService.ts`):**
   - Mendefinisikan peran bawaan: `admin`, `pharmacist`, `cashier`, `warehouse`.
   - Mendukung penambahan peran dinamis dan hak akses kustom via Settings -> Hak Akses & Peran (`RolesTab.tsx`).
   - Tersimpan di `localStorage` dengan key `operopos_roles_v1`.
   - Menyediakan `canAccessPage(pageId)`: jika user mencoba mengakses rute di luar hak aksesnya, `App.tsx` secara otomatis mengalihkan (redirect) ke `defaultPage` peranan tersebut.

---

## 4. Tata Letak Direktori (Directory & Codebase Layout)

```
d:\laragon\www\PosApotek\
├── .agents/                        # Skill dan teamwork metadata
├── .oxlintrc.json                  # Konfigurasi linter oxlint
├── AGENTS.md                       # Single source of truth pedoman AI & aturan desain UI
├── COMPONENTS.md                   # Katalog reusable components
├── components.json                 # Konfigurasi shadcn/ui Base Nova
├── index.html                      # Entry HTML point
├── netlify.toml                    # Konfigurasi deploy Netlify
├── package.json                    # Dependensi dan skrip proyek
├── tsconfig.json                   # Root TypeScript config
├── tsconfig.app.json               # TypeScript config aplikasi (src)
├── tsconfig.node.json              # TypeScript config tooling (vite.config.ts)
├── vite.config.ts                  # Vite build & plugin config
├── scratch/                        # Skrip pengujian otomatis CDP & profil browser uji
└── src/
    ├── App.css                     # Gaya dasar App
    ├── App.tsx                     # Root App shell, state routing, dan layout viewport
    ├── index.css                   # Tailwind v4 import, variabel tema OKLCH, print rules
    ├── main.tsx                    # React DOM entry point
    ├── assets/                     # Aset statis SVG dan gambar hero
    ├── components/
    │   ├── common/                 # Reusable domain-agnostic & domain-specific components
    │   ├── design-system/          # Seksi showcase design system
    │   ├── layout/                 # Layout AppSidebar, AppHeader
    │   ├── modules/                # 9 Modul bisnis + Auth + Design System
    │   └── ui/                     # Shadcn / Base UI primitive components
    ├── contexts/
    │   └── AuthContext.tsx         # Konteks autentikasi & otorisasi RBAC
    ├── data/
    │   └── mockData.ts             # Tipe TypeScript master data dan initial state
    ├── hooks/
    │   ├── use-mobile.ts           # Deteksi viewport mobile / desktop
    │   └── useSettings.ts          # Hook reaktif pengaturan apotek
    ├── lib/
    │   ├── dateUtils.ts            # Utilitas pemformatan tanggal Indonesia
    │   ├── spreadsheet.ts          # Utilitas ekspor CSV & template impor
    │   ├── supabase.ts             # Inisialisasi Supabase client
    │   ├── taxUtils.ts             # Utilitas kalkulasi PPN 11% & pajak kustom
    │   ├── terbilang.ts            # Konversi angka ke kata terbilang Rupiah
    │   └── utils.ts                # Helper cn (clsx + tailwind-merge)
    ├── services/                   # Service layer & data access
    └── types/
        └── database.types.ts       # Definisi skema Supabase PostgreSQL
```

---

## 5. Pemetaan 9 Modul Inti & Komponen Lengkap

Berikut adalah pemetaan menyeluruh 9 modul inti sistem OperoPOS beserta seluruh subkomponen, tab, modal, dan file pendukungnya:

### Modul 1: Dashboard (`#dashboard`)
- **Container File:** `src/components/modules/dashboard/DashboardModule.tsx`
- **Subkomponen & File:**
  - `DashboardPosFilterBar.tsx`: Baris filter terintegrasi di samping tab (Periode, Sesi, Terminal POS, Kasir/Responsible, Produk, tombol reset).
  - `DashboardPosReport.tsx`: KPI cards (Total Omzet, Rata-rata Keranjang, Total Transaksi, Margin), grafik batang 50/50 6 bulan dengan border putus-putus pada bulan berjalan, donut chart metode pembayaran.
  - `DashboardFinanceReport.tsx`: Ringkasan modul Penagihan (Outstanding Bills, Due Soon, Paid Invoices).
  - `DashboardPurchaseReport.tsx`: Ringkasan modul Pembelian (Pending POs, Received Goods, Invoiced).
  - `DashboardVendorsReport.tsx`: Ringkasan hutang pemasok PBF.
  - `DashboardInventoryReport.tsx`: Ringkasan nilai persediaan, obat menipis, dan peringatan kedaluwarsa.
  - `DashboardOverview.tsx`: Komponen ringkasan overview sekunder.

### Modul 2: Point of Sale Kasir (`#pos`)
- **Container File:** `src/components/modules/pos/PosModule.tsx`
- **Subkomponen & File:**
  - `PosDashboard.tsx`: Grid kartu register kasir, tombol buka kasir, lanjut transaksi, dan hapus register.
  - `PosRegisterCard.tsx`: Kartu register individu dengan status dibuka/ditutup, kasir aktif, dan omzet harian.
  - `PosSalesSparkline.tsx`: Grafik garis mini tren penjualan kasir harian.
  - `PosTerminal.tsx`: Terminal transaksi kasir layar penuh (katalog produk, filter kategori, keranjang belanja, keypad nominal, tombol resep/non-resep, checkout).
  - `PosProductCatalog.tsx`: Grid kartu produk obat dengan gambar, badge stok, dan harga.
  - `PosOrderPane.tsx`: Panel keranjang belanja di sisi kanan kasir dengan tombol aksi kuantitas, diskon, dan catatan.
  - `PosTopBar.tsx`: Baris status kasir atas (nama kasir, shift, jam, tombol keluar/kembali).
  - `PosPaymentModal.tsx`: Modal pembayaran (Tunai, QRIS, Transfer Bank, Debit/Kredit) dengan kalkulator uang diterima dan kembalian.
  - `PosThermalReceipt.tsx`: Template struk kasir thermal 58mm/80mm siap cetak (`#thermal-receipt-print-area`).
  - `PosZReportThermalReceipt.tsx`: Struk laporan penutupan kasir (Z-Report) thermal.
  - `zReportDownloader.ts`: Generator dan downloader teks/cetak Z-Report.
  - `PosOrdersListTab.tsx`: Tab daftar seluruh transaksi order penjualan dengan filter, pencarian, dan modal detail.
  - `PosOrderDetailModal.tsx`: Modal pop-up rincian transaksi order POS.
  - `PosSessionsListTab.tsx`: Tab daftar riwayat shift sesi kasir beserta status buka/tutup dan selisih kas.
  - `PosPaymentsListTab.tsx`: Tab rekonsiliasi seluruh pembayaran masuk berdasarkan kanal bayar.
  - `OpenSessionModal.tsx`: Modal input modal awal kas laci (kas pembuka) saat membuka kasir.
  - `CloseSessionModal.tsx`: Modal rekonsiliasi kas akhir saat pergantian shift atau tutup toko (hitung selisih kas dan cetak struk otomatis).
  - `CustomerSelectModal.tsx`: Modal pencarian dan pemilihan data pelanggan/pasien saat transaksi.
  - `OrderNoteModal.tsx`: Modal input instruksi khusus atau nomor resep dokter.
  - `NewRegisterModal.tsx`: Modal pembuatan terminal kasir baru.
  - `PosTransactionMotionGraphic.tsx`: Visual grafis status transaksi berhasil.
  - `types.ts`: Tipe model sesi, register, transaksi kasir, dan pembayaran.

### Modul 3: Produk & Stok Obat (`#products`)
- **Container File:** `src/components/modules/products/ProductsModule.tsx`
- **Fitur & Interaksi:**
  - Tabel master obat dengan filter kategori (`Semua Kategori`, `Obat Bebas`, `Obat Keras`, dll.).
  - SideDrawer pembuatan & pengeditan obat dengan kalkulasi otomatis modal + PPN 11%, margin non-resep %, harga jual, margin resep %, dan harga resep. Tombol simpan dilengkapi indikator loading spinner.
  - ActionModal konfirmasi hapus tunggal dan hapus massal (bulk delete).
  - Floating Bottom Dock untuk aksi seleksi massal.
  - ImportModal & ekspor CSV (`exportToCsv`, `downloadTemplate`).

### Modul 4: Pengadaan & Pembelian (`#purchasing`)
- **Container File:** `src/components/modules/purchasing/PurchasingModule.tsx`
- **Subkomponen & File:**
  - `PurchaseOrderFormView.tsx`: Formulir pembuatan PO gaya Odoo dengan status bertingkat (Draft -> Sent -> PO Confirmed -> Done).
  - `PurchaseOrderLinesTable.tsx`: Tabel baris barang pesanan dengan input kuantitas, satuan UOM, harga satuan, pajak PPN, dan subtotal.
  - `ProductCatalogPageView.tsx`: Antarmuka katalog produk satu halaman penuh ala Odoo dengan pencarian terpusat, sidebar ringkasan pesanan & filter kategori, stepper tombol (-/+), dan klik kartu untuk menambah item ke PO.
  - `ProductCatalogModal.tsx`: Modal katalog obat saat input baris PO.
  - `PurchaseOrderPrintDocument.tsx`: Format cetak dokumen resmi Surat Pesanan (PO) Farmasi ukuran A4 (`#purchase-order-printable`) dengan kop surat apotek, nomor SIA/SIPA Apoteker, dan kolom tanda tangan resmi.

### Modul 5: Penagihan & Faktur (`#invoicing`)
- **Container File:** `src/components/modules/invoicing/InvoicingModule.tsx`
- **Subkomponen & File:**
  - `InvoiceFormView.tsx`: Form faktur vendor / pelanggan gaya Odoo dengan validasi, posting jurnal, dan pencatatan pembayaran.
  - `InvoiceFormModal.tsx`: Modal formulir cepat faktur tagihan.
  - `OdooLinesTable.tsx`: Tabel input rincian baris faktur dengan kalkulasi subtotal dan pajak.
  - `ProductCatalogView.tsx`: Tampilan pemilih produk untuk baris faktur.
  - Fitur 3-Way Matching: Verifikasi kecocokan antara Purchase Order, Surat Jalan Penerimaan Gudang, dan Faktur Tagihan Vendor PBF.
  - Modal pelunasan faktur (`isPaymentModalOpen`) dengan pemilihan akun bank/kas dan tanggal bayar.

### Modul 6: Kontak & Rekanan (`#contacts`)
- **Container File:** `src/components/modules/contacts/ContactsModule.tsx`
- **Subkomponen & File:**
  - `ContactFormView.tsx`: Tampilan formulir kontak terpadu bergaya Odoo dengan:
    - Smart buttons di pojok kanan atas (Total Belanja/Transaksi, Total PO, Total Faktur).
    - Tabs internal: Catatan Internal dan Riwayat Pembelian/Faktur.
    - Seleksi tipe rekanan: Individu vs Perusahaan, peran PBF (Distributor), Pelanggan, atau Keduanya.
    - Informasi NPWP, rekening bank, alamat, telepon, dan email.
  - Filter peran kontak di tabel utama (Semua, Vendor/PBF, Pelanggan).
  - Aksi massal hapus dan ekspor CSV.

### Modul 7: Karyawan & SDM (`#employees`)
- **Container File:** `src/components/modules/employees/EmployeesModule.tsx`
- **Subkomponen & File:**
  - `EmployeeFormPage.tsx`: Formulir lengkap data staf apotek (nama, kode karyawan, jabatan, departemen, manajer atasan, email, telepon, PIN kasir 4-angka, peranan akses, dan switch izin khusus seperti void transaksi dan beri diskon).
  - `types.ts`: Tipe TypeScript `ExtendedEmployee` dan konfigurasi hak staf.
  - Toggle View Mode: Beralih instan antara mode **Tabel (List View)** dan mode **Bagan Organisasi (Org Chart View)**.
  - Tombol aksi cepat uji coba: Masuk sebagai akun demo karyawan bersangkutan (`loginAsDemoUser`).
  - Ekspor CSV data karyawan.

### Modul 8: Laporan Terpadu (`#reports`)
- **Container File:** `src/components/modules/reports/ReportsModule.tsx`
- **Subkomponen & Tab:**
  - **Tab 1: Laba Rugi (P&L):** Menghitung Pendapatan Penjualan POS, Modal HPP (COGS), Laba Kotor, Biaya Operasional, dan Laba Bersih berdasarkan filter periode. Dilengkapi Bar Chart 6 bulan dengan bulan berjalan bergaris putus-putus (`dashed border`) dan Donut Chart metode pembayaran.
  - **Tab 2: Umur Hutang PBF (Aged Payables):** Breakdown tagihan vendor berdasarkan jatuh tempo (Belum Jatuh Tempo, 1-30 Hari, 31-60 Hari, 61-90 Hari, >90 Hari).
  - **Tab 3: Analisis Belanja:** Metrik efisiensi pengadaan barang, jumlah PO diterbitkan, total nilai belanja, dan perbandingan vendor.
  - **Tab 4: Rekap Shift Kasir:** Rekapitulasi sesi kerja kasir, waktu buka/tutup, kas awal, total transaksi, setoran kas akhir, dan selisih kas laci.
  - Ekspor laporan per tab atau gabungan ke file spreadsheet CSV.

### Modul 9: Pengaturan Sistem (`#settings`)
- **Container File:** `src/components/modules/settings/SettingsModule.tsx`
- **Subkomponen Tab di `src/components/modules/settings/`:**
  - `CompanyTab.tsx`: Profil Apotek, Nama Legal, Nomor Izin SIA, Nama APJ & SIPA, Alamat, Kontak, Logo Apotek, serta Toggle Global Import/Export Excel.
  - `PosTab.tsx`: Konfigurasi kasir multi-register, pembulatan kas kembalian, batas toleransi selisih kas tutup sesi, proteksi ubah harga, dan audit trail kasir.
  - `PaymentMethodsTab.tsx`: Konfigurasi metode dan kanal pembayaran (Tunai, QRIS, Transfer BCA/Mandiri, Debit Card) tanpa filter pill kategori.
  - `ReceiptTab.tsx`: Kustomisasi struk thermal 58mm/80mm (header, footer, logo) dengan **Live Preview Sinkron** berdampingan langsung.
  - `EmailTab.tsx`: Konfigurasi Gmail SMTP untuk pengiriman struk digital dan purchase order via email.
  - `InventoryTab.tsx`: Kebijakan FEFO vs FIFO, batas peringatan kedaluwarsa (hari), blokir penjualan obat kedaluwarsa, dan daftar master lokasi rak.
  - `PurchasingTab.tsx`: Kebijakan 3-way matching, limit approval PO Apoteker (dengan format prefix Rp), dan tarif PPN standar (11%).
  - `RolesTab.tsx`: Manajemen peran kustom dan matriks hak akses per menu (RBAC).
  - `BackupTab.tsx`: Utilitas backup seluruh database lokal ke file JSON dan restore instan.
- **Aksi Global Settings:** Tombol simpan ringkas dengan floating toast notification dan tombol reset konfigurasi default dengan konfirmasi ActionModal.

---

## 6. Modul Pelengkap & Modul Persediaan Gudang

### Modul Persediaan di Tangan (`#inventory`)
- **Container File:** `src/components/modules/inventory/InventoryModule.tsx`
- **Fitur:**
  - Tab `stock`: Persediaan fisik di tangan per rak/lokasi.
  - Tab `receipts`: Penerimaan barang dari PO (Surat Jalan Gudang) untuk 3-Way Matching.
  - Tab `opname`: Stock opname fisik dengan pencatatan selisih dan penyesuaian otomatis.
  - Tab `stock-card`: Buku besar mutasi stok obat (kartu stok elektronik: Masuk, Keluar, Opname).
  - Tab `expiry`: Sistem pemantauan kedaluwarsa dan alokasi batch obat sesuai standar FEFO (First Expired, First Out).

### Halaman Login (`src/components/modules/auth/LoginPage.tsx`)
- Form autentikasi dengan input email dan password.
- Desain bersih berlatar abu-abu netral dengan kartu putih solid berbingkai tipis.
- Validasi akun via `authService.login()`.

### Design System Showcase (`#design-system`)
- **Container File:** `src/components/modules/design-system/DesignSystemModule.tsx`
- **Komponen Showcase di `src/components/design-system/`:**
  - `ModulesOverviewSection.tsx`: Ikhtisar 7+ modul utama apotek.
  - `ColorPaletteSection.tsx`: Spesifikasi token warna Monochromatic dan Emerald Green `#059669`.
  - `TypographySection.tsx`: Standar hierarki font Geist Variable.
  - `ButtonsSection.tsx`: Variasi tombol solid Base UI / shadcn.
  - `FormInputsSection.tsx`: Komponen input, select, checkbox, switch, dan date picker.
  - `DataTableSection.tsx`: Demo tabel interaktif resizable.
  - `OverlaysSection.tsx`: Dialog, Sheet / SideDrawer, DropdownMenu.
  - `ContentRendererSection.tsx`: Markdown AST renderer dan preview dokumen.

---

## 7. Arsitektur Komponen UI yang Dapat Digunakan Kembali (Common & UI)

### Katalog Komponen di `src/components/common/`
1. `DataTable.tsx`: Tabel data berbasis `@tanstack/react-table` dengan column resizing, sorting, row selection, dan pagination.
2. `SideDrawer.tsx`: Sheet geser samping kanan dengan container scrollable otomatis yang aman dari overflow.
3. `ActionModal.tsx`: Dialog konfirmasi aksi (warning, destructive, form input).
4. `AlertBanner.tsx`: Banner peringatan status kontekstual.
5. `StatusBadge.tsx`: Badge status berwarna solid (bukan gradasi).
6. `FeatureCard.tsx`: Kartu fitur monokromatik.
7. `KeyValueRow.tsx`: Baris informasi pasangan label dan nilai yang ringkas.
8. `OrderItemRow.tsx`: Baris transaksi item obat dengan kuantitas dan harga.
9. `SearchInput.tsx`: Input pencarian cepat dengan ikon Lucide Search terintegrasi.
10. `FormSelect.tsx`: Dropdown select ramah Base UI pengganti native select.
11. `CreatableTaxSelect.tsx`: Dropdown select pajak dengan opsi penambahan tarif baru.
12. `DatePicker.tsx`: Komponen pemilih tanggal dengan kalender popover.
13. `OperoLogo.tsx`: Logo vektor SVG resmi OperoPOS dan OperoIcon.
14. `DocumentChatter.tsx`: Log aktivitas dokumen dan jejak audit trail Odoo style.
15. `ResponsiveTabs.tsx`: Tab navigasi adaptif (dropdown di mobile, tab bar di desktop).
16. `ImportModal.tsx`: Modal impor file Excel / CSV dengan parsing otomatis.
17. `NotificationCenter.tsx`: Pusat notifikasi peringatan stok, PO pending, dan jatuh tempo.
18. `Toast.tsx`: Notifikasi melayang instan untuk konfirmasi simpan atau galat.

### Komponen Primitif di `src/components/ui/`
Berasal dari shadcn/ui dengan fondasi Base UI (`@base-ui/react`):
- `alert.tsx`, `badge.tsx`, `button.tsx`, `card.tsx`, `checkbox.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `input.tsx`, `popover.tsx`, `select.tsx`, `separator.tsx`, `sheet.tsx`, `sidebar.tsx`, `skeleton.tsx`, `switch.tsx`, `table.tsx`, `tabs.tsx`, `textarea.tsx`, `tooltip.tsx`.

---

## 8. Data Layer, State Management, & Integrasi Supabase

### Lapisan Akses Data (`src/services/`)
Aplikasi mengadopsi arsitektur layered architecture yang memisahkan komponen UI dari logika data:
1. `authService.ts`: Manajemen sesi autentikasi pengguna, penyimpanan token di `localStorage` (`operopos_auth_session_v1`), validasi kredensial terhadap data karyawan.
2. `productsService.ts`: Mengakses tabel `produk` dan `kategori_produk` di Supabase. Menyediakan pemetaan `mapProdukRowToProduct()`, pencarian, dan in-memory caching.
3. `posService.ts`: Mengelola data register meja kasir (`pos_register`), sesi kasir (`pos_session`), transaksi penjualan (`pos_order`), pembayaran (`pos_pembayaran`), dan riwayat grafik penjualan.
4. `purchasesService.ts`: Mengelola pesanan pembelian (`purchase_order`) dan baris barang pesanan (`purchase_order_lines`).
5. `invoicingService.ts`: Mengelola faktur tagihan pelanggan dan vendor (`faktur_tagihan`, `baris_faktur`).
6. `contactsService.ts`: Mengelola buku alamat rekanan (`kontak`).
7. `employeesService.ts`: Mengelola data SDM (`karyawan`).
8. `inventoryService.ts`: Mengelola penerimaan barang gudang (`penerimaan_barang`), penyesuaian opname (`penyesuaian_stok`), dan mutasi stok (`mutasi_stok`).
9. `settingsService.ts`: Mengelola preferensi sistem apotek secara reaktif dengan listener event custom.
10. `rolesService.ts`: Mengelola RBAC peranan pengguna dengan subscribe listener.
11. `backupService.ts`: Melakukan serialisasi seluruh penyimpanan lokal dan cache ke JSON serta memulihkannya.
12. `emailService.ts`: Layanan simulasi pengiriman email struk dan PO.
13. `cache.ts`: In-memory cache layer (`memoryCache`) dengan Time-To-Live default 5 menit (TTL = 300.000 ms) untuk mempercepat respons antarmuka (0ms cache hit).

### Konfigurasi Supabase
- **File:** `src/lib/supabase.ts`
- **Variabel Lingkungan (`.env`):**
  - `VITE_SUPABASE_URL=https://slunntfmmqhnninpavgm.supabase.co`
  - `VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1Ni...`
- **Fallback Strategis:** Seluruh service dilengkapi dengan fallback ke model in-memory dan data lokal jika koneksi Supabase terputus, sehingga sistem POS tetap berfungsi dalam mode offline/terputus.

---

## 9. Gaya Tampilan, Desain Sistem, & Sub-sistem Cetak

### Aturan Desain & Palet Warna
- **Monochromatic Basis:** Background `bg-background` (oklch 0.978), kartu `bg-card` (#ffffff solid), border `border-border` (oklch 0.915).
- **OperoPOS Emerald Green Accent:** `#059669` / `emerald-600` / `#16a34a` untuk tombol aksi utama, badge aktif, dan chart dominan.
- **Tanpa Warna Gradasi:** Seluruh background, teks, dan tombol menggunakan warna solid tegas.
- **Tanpa Emoji:** Seluruh indikator visual wajib menggunakan ikon Lucide React.
- **Kolom Aksi Tabel:** Konsisten menggunakan tombol titik tiga (`MoreVertical`) dropdown menu.
- **Bilah Aksi Massal:** Menggunakan kapsul mengambang (Floating Bottom Bulk Actions Dock).

### Sub-sistem Cetak Dokumen (`@media print` di `src/index.css`)
1. **Struk Thermal Kasir POS (Lebar 58mm / 80mm):** Menggunakan target container `#thermal-receipt-print-area`.
2. **Surat Pesanan (PO) Farmasi Standar A4:** Menggunakan target container `#purchase-order-printable`.
3. Seluruh elemen navigasi (`aside`, `header`, `nav`, `[data-sidebar="sidebar"]`) disembunyikan secara otomatis saat dialog cetak browser aktif.

---

## 10. Infrastruktur Pengujian & QA

### Status Framework Pengujian di Repository
- **Unit Testing Framework:** Belum terdapat konfigurasi Jest atau Vitest pada `package.json`.
- **E2E / Browser Automation Tools:** Terdapat folder `scratch/` yang berisi skrip pengujian interaksi berbasis Chrome DevTools Protocol (CDP) langsung:
  - `scratch/browser-test-cdp.ts`: Skrip eksekusi browser headless menggunakan Chrome DevTools Protocol.
  - `scratch/check-errors.ts`: Skrip pemantau galat runtime dan evaluasi interaksi tombol.
  - `scratch/test-click.ts`: Skrip uji klik elemen interaktif.
  - `scratch/test-workspace-isolation.ts`: Skrip validasi isolasi state antar workspace.
- **Window Test Hooks:** Aplikasi menyediakan `(window as any).__setActivePage` untuk memfasilitasi navigasi langsung antar halaman saat pengujian browser otomatis dilakukan.

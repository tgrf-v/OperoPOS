# Product Requirements Document (PRD) - OperoPOS Frontend

Dokumen ini adalah **Spesifikasi Kebutuhan Produk (PRD) & Sumber Kebenaran Mutlak (*Single Source of Truth*)** untuk antarmuka pengguna (*frontend*) aplikasi **OperoPOS**.

> **PERINGATAN KERAS UNTUK SELURUH AI AGENT:**
> Seluruh arsitektur visual, layout komponen, ukuran proporsional, dan alur transaksi yang tertulis dalam dokumen ini telah melalui pengujian dan persetujuan eksplisit dari Pengguna.
> **DILARANG MERUBAH, MENURUNKAN UKURAN, MERESTRUKTURISASI TATA LETAK, ATAU MENGHAPUS FITUR FRONTEND APA PUN TANPA PERINTAH EKSPLISIT DARI PENGGUNA.**

---

## 1. Ikhtisar & Identitas Produk

- **Nama Aplikasi:** OperoPOS (Sistem POS & Manajemen Operasional Apotek Terpadu)
- **Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Base UI (`@base-ui/react`), Lucide React.
- **Konsep Desain:** Terinspirasi dari efisiensi alur kerja Odoo 17/18 ERP & POS dengan estetika minimalis modern (*clean, uncluttered, enterprise-grade*).

---

## 2. Aturan Mutlak Desain UI (Design Guardrails)

1. **Warna Dasar & Aksen:**
   - **Monochromatic Bersih:** Menggunakan slate/putih/hitam sebagai warna dasar background kartu, border, dan teks.
   - **OperoPOS Emerald Green (`#059669` / `emerald-600`):** Digunakan khusus untuk aksi utama transaksi, tombol Pembayaran, lunas/tersedia, dan indikator aktif.
   - **Warna Solid:** Dilarang keras menggunakan warna gradasi (*no gradients*) pada background, border, maupun teks.
2. **Larangan Emoji:**
   - Dilarang keras menggunakan emoji di seluruh antarmuka (UI), placeholder, notifikasi, maupun teks. Selalu gunakan icon resmi dari library Lucide React.
3. **Format Heading & Judul:**
   - Dilarang keras menambahkan subtitle, keterangan, atau `<CardDescription>` di bawah `<CardTitle>` atau heading halaman.
   - Dilarang menempatkan badge/pill badge di atas judul section maupun heading apa pun.
4. **Komponen Interaktif:**
   - Dilarang memakai elemen HTML native interaktif seperti `<select>` native atau date picker native. Wajib gunakan Base UI / shadcn wrapper.

---

## 3. Spesifikasi Modul-Modul Frontend

### A. Modul Point of Sale (POS) - `src/components/modules/pos/`
Modul utama penjualan kasir apotek yang terdiri dari:

1. **Top Bar POS (`PosTopBar.tsx`):**
   - Header tinggi `h-12` (48px) dengan border bawah solid.
   - Navigasi tab kiri: `Daftar` (Katalog obat), `Order` (Daftar antrean transaksi dengan counter), tombol `+` antrean order baru, dan tab nomor order kasir (`2001`, `2002`, ...). Tinggi tombol `h-9`.
   - Navigasi kanan: Input pencarian obat `h-9` (`Cari produk...`), icon barcode scanner, avatar inisial kasir bertugas (`size-9`), dan hamburger menu dropdown sesi POS.

2. **Panel Keranjang & Numpad (`PosOrderPane.tsx`):**
   - Kolom kiri/panel keranjang lebar proporsional (`w-[440px] xl:w-[480px] 2xl:w-[500px]`).
   - **Selector Jenis Pembelian**: Toggle switch `Tanpa Resep (Reguler)` vs `Dengan Resep` (margin 25%) berukuran `h-10`.
   - **List Keranjang Obat**: Menampilkan nama obat, kuantitas, UoM, harga satuan, badge resep jika aktif, dan total harga baris dengan tombol hapus.
   - **Ringkasan Tagihan**: Menampilkan PPN (11%) dan **Total Tagihan Raksasa** (`text-2xl sm:text-3xl font-mono font-bold text-emerald-600`).
   - **Aksi Cepat**: Tombol `Pilih Pelanggan` (`h-10`) dan tombol `Catatan Pesanan` (`h-10`).
   - **Keypad Angka 4&times;4 Kasir (Numpad)**:
     - Tombol angka 1-9, 0, koma (`,`), `+/-`, dan `Backspace`.
     - Tombol mode input: `Jml` (kuantitas), `%` (diskon persen), `Harga` (ubah unit price).
     - Seluruh tombol numpad berukuran tinggi `h-12` (48px) dengan font angka monospaced tebal `text-lg font-bold`.
   - **Tombol Utama Pembayaran**:
     - Tombol besar hijau emerald di bawah numpad (`w-full h-12 rounded-xl bg-emerald-600 font-bold text-base`).

3. **Katalog Produk Obat (`PosProductCatalog.tsx`):**
   - Baris tab kategori obat di atas tanpa icon (`h-9 px-3.5 text-xs sm:text-sm font-semibold`).
   - Grid kartu obat tanpa foto (karena produk apotek berbasis barcode/SKU teks medis).
   - Setiap kartu menampilkan: Nama obat kapital, badge stok fisik real-time (`Strip/Box/Botol`), kategori, SKU, harga jual aktif (dinamis menyesuaikan mode resep atau reguler), dan tombol tambah kuantitas `size-7`.

4. **Modal Pembayaran Transaksi (`PosPaymentModal.tsx`):**
   - **Step 1: Input Pembayaran**:
     - Ringkasan total tagihan di atas.
     - Pilihan metode: **Tunai** dan **Kartu** (tanpa dummy QRIS). Tinggi tombol `h-16 rounded-xl border-2 font-bold`.
     - **Input Uang Diterima**: Kotak input tinggi `h-16`, prefix `Rp` `text-2xl font-bold`, dan angka nominal **besar & tebal** (`text-3xl sm:text-4xl md:text-4xl font-mono font-bold text-right`).
     - **Kotak Kembalian / Kurang Bayar**: Berukuran sama besar dengan input (`h-16`, font `text-3xl sm:text-4xl md:text-4xl font-mono font-bold`).
     - Tombol Batal dan Selesaikan Transaksi (`h-11`).
   - **Step 2: Transaksi Lunas & Struk Kasir**:
     - Header ringkas Transaksi Lunas dan total dibayar.
     - **Pratinjau Struk Thermal Asli (`PosThermalReceipt.tsx`)** di dalam kartu preview scrollable.
     - Form input kirim struk via email pelanggan.
     - Baris tombol aksi: `< Kembali`, `Cetak Struk` (memicu `@media print`), `Kirim Struk`, dan `Lanjutkan`.

5. **Struk Kasir Thermal Apotek (`PosThermalReceipt.tsx`):**
   - Mengikuti standar struk thermal apotek Indonesia (Vmedis).
   - Lebar standar thermal roll 80mm/58mm.
   - Header apotek rata tengah (nama apotek, alamat, telepon).
   - Metadata transaksi: Tanggal jam, No. Faktur (`PJ...`), Nama kasir.
   - **Aturan Rincian Obat**:
     - Pembelian **Tanpa Resep**: Menampilkan detail nama obat lengkap, UoM (`;Box`, `;Strip`), info expired date (`ED`), serta `Qty x Harga`.
     - Pembelian **Dengan Resep**: Nama obat disamarkan dan ditulis ringkas menjadi `RESEP 1 ;R/`, `RESEP 2 ;R/`, dst.
   - Subtotal, Pajak PPN (11%), Total tagihan.
   - **Ejaan Terbilang Otomatis Bahasa Indonesia** (`terbilang.ts`).
   - Rincian metode bayar (Tunai/Kartu), uang diterima, dan kembalian.
   - Footer apotek: *"Terima kasih Sudah Berbelanja"* dan *"Semoga lekas sembuh"*. Tanpa tanda salinan (*Copy*).
   - Aturan khusus `@media print` sehingga saat cetak hanya kertas struk yang dicetak printer kasir.

6. **Modal-Modal Pendukung POS:**
   - `CustomerSelectModal.tsx`: Pencarian pelanggan dengan tombol kartu lega (`p-3.5`, font `text-sm sm:text-base font-bold`).
   - `OrderNoteModal.tsx`: Form textarea catatan instruksi resep / dokter (`text-sm`, tombol `h-10`).
   - `OpenSessionModal.tsx` & `CloseSessionModal.tsx`: Input modal awal kas dan fisik kas penutupan berukuran besar (`h-11 sm:h-12 text-base sm:text-lg font-mono font-bold`).

---

### B. Modul Dashboard POS & Laporan - `src/components/modules/dashboard/`
1. **Navigasi Tab Modul Header**:
   - `Point of Sale` (aktif default), `Penagihan`, `Pembelian`, `Pemasok`, `Persediaan di Tangan`.
2. **Filter Header Terintegrasi**:
   - Berada di sisi kanan baris navigasi atas (tanpa memakan ruang vertikal).
   - Dropdown berlabel jelas: `Periode: 90 Hari`, `Sesi: Semua`, `POS: Semua`, `Kasir: Semua`, `Produk: Semua` disertai tombol reset icon `<RotateCcw />`.
3. **Standar Grafik Laporan Split 50/50 Grid**:
   - **Kiri (50%)**: Grafik Batang Vertikal 6 bulan dengan bulan berjalan ditandai border putus-putus (*dashed border*), warna emerald solid, dan label `(Bulan Berjalan)`.
   - **Kanan (50%)**: Donut Chart metode pembayaran proporsional dan terpusat dengan total omzet di tengah.

---

### C. Modul Karyawan (SDM / HR) - `src/components/modules/employees/`
- Daftar karyawan dengan kartu profil, filter departemen, dan status kerja.
- Form data karyawan: Nama, Kode Karyawan, Departemen, Jabatan, Atasan langsung, Email, Telepon, dan **Kode PIN Kasir** (untuk otentikasi sesi kasir POS).

---

### D. Modul Pembelian (Purchasing) - `src/components/modules/purchasing/`
- Daftar Pesanan Pembelian (Purchase Orders / PO ke PBF pemasok).
- Fitur pelacakan status 3-Way Matching: Status PO (`draft`, `sent`, `po_confirmed`, `done`), Status Penerimaan Barang (`pending`, `partial`, `received`), dan Status Penagihan (`no_bill`, `partial`, `billed`).

---

### E. Modul Persediaan Gudang (Inventory) - `src/components/modules/inventory/`
- **Tab 1: Stok di Tangan**: Tabel katalog obat, stok fisik, UoM, lokasi rak, nilai persediaan.
- **Tab 2: Penerimaan Barang**: Validasi barang masuk dari surat jalan PBF (pencocokan `demandQty` vs `doneQty` tanpa banner alert yang mengganggu).
- **Tab 3: Stock Opname**: Audit fisik berkala rak apotek untuk rekonsiliasi selisih stok.

---

### F. Modul Penagihan (Invoicing) - `src/components/modules/invoicing/`
- Menangani dua arah transaksi: **Faktur Tagihan Pelanggan** (*Customer Invoices*) dan **Tagihan Pemasok PBF** (*Vendor Bills*).
- Status pembayaran (`draft`, `posted`, `paid`, `partial`, `cancelled`).
- Modal pendaftaran pembayaran pelunasan tagihan bertahap.

---

### G. Modul Kontak Rekanan - `src/components/modules/contacts/`
- Manajemen direktori terpadu mitra apotek (PBF, klinik rekanan, dokter, dan pasien/member apotek).

---

## 4. Kebijakan Integritas Kode Frontend

- Dilarang mengganti gaya Tailwind atau mengubah styling Base UI menjadi native HTML.
- Dilarang mereduksi ukuran input dan tombol di halaman POS yang sudah disetel ramah sentuh layar kasir.
- Setiap penambahan logika backend/API wajib dihubungkan melalui service layer tanpa merusak mock UI fallback yang sudah stabil.

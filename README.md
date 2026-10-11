# OperoPOS

Sistem Point of Sale (POS) dan Manajemen Operasional Apotek Terpadu.

OperoPOS adalah aplikasi Single Page Application (SPA) modern yang dibangun khusus untuk operasional apotek independen maupun jaringan apotek ritel. Mengadopsi arsitektur proses bisnis ERP kelas industri (berdasarkan hasil rekayasa balik modul farmasi Odoo), OperoPOS memadukan kecepatan transaksi kasir ritel dengan ketelitian tata kelola rantai pasok kefarmasian: pelacakan lot/batch expired date, pesanan Pedagang Besar Farmasi (PBF), rekonsiliasi faktur 3-way matching, dan audit stock opname fisik.

---

## Modul dan Fitur Utama

### 1. Point of Sale (POS Kasir Farmasi)
- Antarmuka kasir layar sentuh cepat dengan katalog produk berbasis kartu visual dan filter kategori sediaan obat.
- Panel keranjang belanja responsif dengan kalkulasi otomatis subtotal, PPN 11%, dan pembulatan uang tunai (cash rounding).
- Tombol cepat uang pecahan pas (Rp 20.000, Rp 50.000, Rp 100.000) untuk mempercepat antrean transaksi tunai.
- Modal pembayaran multi-metode yang mendukung Tunai, QRIS Dinamis/Statis, dan Kartu Debit/Kredit EDC.
- Pencetakan struk digital kasir lengkap dengan nomor transaksi unik, identitas kasir, dan ringkasan pembayaran.

### 2. Master Data dan Katalog Obat
- Katalog obat dan alat kesehatan dengan tabel interaktif berbasis TanStack Table.
- Kolom tabel dapat digeser dan diubah ukurannya secara bebas (drag-to-resize) layaknya Odoo List View.
- Panel samping (drawer) untuk penambahan sediaan obat baru mencakup Kode SKU, Barcode EAN-13, Kategori Obat, Satuan (UoM), Harga Beli PBF, Harga Jual Kasir, Stok Awal Fisik, dan Lokasi Rak Gudang.
- Filter cepat status ketersediaan stok: Tersedia, Stok Menipis, dan Habis.

### 3. Pengadaan dan Pembelian (Purchasing / PBF)
- Siklus hidup pesanan pembelian berjenjang: Draft, Menunggu Persetujuan, Terkonfirmasi PO Resmi, dan Diterima di Gudang.
- Drawer pembuatan Purchase Order (PO) ke pemasok PBF terpilih dengan kalkulasi estimasi subtotal pemesanan otomatis.
- Panel detail verifikasi PO untuk membandingkan kuantitas pemesanan terhadap surat jalan fisik vendor.

### 4. Manajemen Persediaan dan Gudang (Inventory)
- Penerimaan Barang (Good Receipts) langsung dari supplier PBF dengan tombol validasi satu klik yang otomatis memperbarui saldo stok master.
- Pelacakan ketat nomor lot/batch produksi pabrik beserta tanggal kedaluwarsa (Expired Date).
- Modul fisik Stock Opname apotek dengan komparasi kuantitas sistem vs kuantitas hitung fisik di rak, kalkulasi selisih (discrepancy), dan penyesuaian nilai buku aset persediaan.

### 5. Keuangan dan Faktur (Invoicing)
- Pengelolaan Faktur Penjualan Kasir (Customer Invoices) dan Tagihan Pembelian Vendor PBF (Vendor Bills).
- Validasi kepatuhan 3-way matching (keselarasan antara PO, Surat Penerimaan Gudang, dan Tagihan PBF).
- Modal pencatatan pelunasan pembayaran dengan alokasi rekening bank apotek (BCA, Mandiri, atau Kas Laci Kasir).

### 6. Direktori Kontak dan Rekanan (Contacts)
- Buku alamat terpadu untuk Pemasok (PBF) dan Pelanggan/Member apotek.
- Penyimpanan parameter kepatuhan komersial: Nomor NPWP (Tax ID), nomor rekening bank vendor, alamat lengkap, dan riwayat transaksi.

### 7. Karyawan dan Akses Kasir (Employees)
- Manajemen staf farmasi (Apoteker Penanggung Jawab, Asisten Apoteker, Kasir, dan Petugas Logistik).
- Pengaturan 4-digit PIN rahasia untuk otorisasi akses dan pergantian kasir di modul POS.
- Visualisasi struktur hierarki pelaporan apotek (Organization Chart).

### 8. Laporan Manajerial & Eksekutif (Reports)
- **Laba Rugi Eksekutif (P&L):** Analitik omzet penjualan kasir (revenue), modal pokok HPP/COGS, laba kotor usaha, dan margin keuntungan (%) dengan filter periode (Hari Ini, 30 Hari, 90 Hari, Tahun Ini) serta breakdown per kategori sediaan obat.
- **Umur Hutang Pemasok (Aged Payables):** Analisis tempo hutang distributor farmasi PBF berbasis interval jatuh tempo Odoo (Belum Tempo, Lewat 1-15 Hari, Lewat 16-30 Hari, Lewat >30 Hari).
- **Rekap Belanja Pengadaan (Purchase Analysis):** Pemantauan volume pengadaan PO, belanja per distributor PBF, dan status pemenuhan gudang.
- **Audit Shift Kasir (Z-Report):** Rekapitulasi per sesi kasir: modal kas awal, total penjualan tunai, transaksi non-tunai (QRIS & EDC), kas fisik akhir, dan selisih rekonsiliasi kas.

### 9. Pengaturan Terpadu (Settings)
- Pusat kendali konfigurasi apotek mencakup 9 tab: Profil & Legalitas (SIA/SIPA), Kasir & POS, Metode Pembayaran, Struk Thermal, Email Notifikasi (Gmail SMTP), Persediaan & Gudang (kebijakan FEFO), Pembelian & Pajak (PPN 11% & 3-way matching), Peran & Hak Akses, serta Cadangkan & Pulihkan.

### 10. Fitur Impor & Ekspor Dua Arah Kompatibel Odoo 20
- Terintegrasi penuh pada 7 modul operasional utama:
  1. Master Obat & Produk (`product.template`)
  2. Stok Persediaan & Lembar Audit Opname (`stock.quant` / `stock.inventory`)
  3. Surat Pesanan Pembelian / PO (`purchase.order`)
  4. Faktur Pelanggan & Tagihan Vendor (`account.move`)
  5. Kontak Rekanan PBF & Pasien (`res.partner`)
  6. Karyawan & Staf Apotek (`hr.employee`)
  7. Riwayat Order Penjualan Kasir POS (`pos.order`)
- Dilengkapi template spreadsheet resmi Odoo dan validasi kolom otomatis via `ImportModal`.

### 11. Cadangkan & Pulihkan Sistem Menyeluruh (Full Backup & Restore)
- Unduh snapshot seluruh data apotek (19 tabel Supabase dan preferensi aplikasi) ke berkas arsip `.json` terenkapsulasi.
- Fasilitas pemulihan selektif berverifikasi dengan pratinjau jumlah baris data sebelum dieksekusi ke basis data.

### 12. Konektivitas Cloudflare Tunnel
- Integrasi bawaan dengan daemon `cloudflared` untuk menyediakan akses publik HTTPS instan ke server pengujian lokal tanpa memerlukan konfigurasi router atau IP statis.

---

## Fondasi Desain dan Arsitektur UI

Aplikasi OperoPOS mematuhi standar desain ketat dan konsisten:
- **Tema Visual**: Warna dasar monokromatik bersih (hitam, putih, slate gray) dengan aksen warna solid OperoPOS Emerald Green (`#16a34a`). Bebas dari gradasi warna untuk menjaga kontras dan kejelasan data klinis.
- **Navigasi Collapsible Sidebar**: Menggantikan navigasi 9 titik tradisional dengan sidebar collapsible modern dari shadcn/ui (`SidebarProvider` + `Sidebar collapsible="icon"`).
- **Arsitektur Reusable Components**: Seluruh elemen UI diekstraksi ke dalam folder `src/components/common/` (`DataTable`, `ActionModal`, `SideDrawer`, `StatusBadge`, `FormSelect`, `SearchInput`, `KeyValueRow`, `OrderItemRow`, dll.).
- **Bebas Komponen Native**: Seluruh dropdown menggunakan `FormSelect` berbasis Base UI / shadcn/ui untuk memastikan konsistensi visual lintas browser.
- **Ikonografi**: 100% menggunakan icon library resmi dari Lucide Icons tanpa menggunakan emoji.

---

## Teknologi yang Digunakan

- **Core**: React 19, TypeScript
- **Bundler & Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4, `@tailwindcss/vite`
- **UI Primitives**: shadcn/ui, Base UI (`@base-ui/react`)
- **Tabel Data**: `@tanstack/react-table` (v8)
- **Ikon**: Lucide React
- **Dokumentasi & Markdown**: `@tanstack/react-markdown`

---

## Struktur Direktori Proyek

```text
PosApotek/
├── public/                     # Aset statis, favicon SVG, dan logo
├── src/
│   ├── components/
│   │   ├── common/             # Reusable UI components (DataTable, FormSelect, Modals, Drawer, dll)
│   │   ├── layout/             # AppSidebar (collapsible) dan AppHeader
│   │   ├── modules/            # Halaman modul bisnis (pos, products, contacts, inventory, dll)
│   │   └── ui/                 # Komponen dasar shadcn/ui (button, card, dialog, sidebar, table)
│   ├── data/                   # Mock dataset farmasi realistis (mockData.ts)
│   ├── hooks/                  # Custom React hooks (use-mobile.ts)
│   ├── lib/                    # Utilitas styling (utils.ts)
│   ├── App.tsx                 # Root layout dan routing state SPA
│   ├── index.css               # Design tokens, palet monokromatik, dan konfigurasi tema
│   └── main.tsx                # Entry point aplikasi React
├── COMPONENTS.md               # Katalog resmi dokumentasi komponen reusable
├── REVERSE_ENGINEERING_REPORT.md # Laporan komprehensif reverse engineering alur ERP
├── package.json
└── vite.config.ts
```

---

## Panduan Memulai (Getting Started)

### Prasyarat
- Node.js versi 18 ke atas
- Package manager npm atau pnpm

### Instalasi dan Menjalankan Aplikasi

1. Clone repositori dari GitHub:
```bash
git clone https://github.com/tgrf-v/OperoPOS.git
cd OperoPOS
```

2. Pasang seluruh dependensi:
```bash
npm install
```

3. Jalankan server lokal untuk pengembangan (development mode):
```bash
npm run dev
```
Buka browser pada alamat `http://localhost:5173`.

4. Membangun bundle produksi (production build):
```bash
npm run build
```

---

## Dokumentasi Pendukung

- [COMPONENTS.md](COMPONENTS.md): Katalog lengkap props dan cara penggunaan komponen reusable.
- [REVERSE_ENGINEERING_REPORT.md](REVERSE_ENGINEERING_REPORT.md): Analisis mendalam alur proses bisnis Odoo POS Farmasi yang diadopsi ke dalam aplikasi ini.

---

## Lisensi

Proyek ini dikembangkan untuk kebutuhan operasional apotek modern. Hak cipta dilindungi undang-undang.

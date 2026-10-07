# SPESIFIKASI KEBUTUHAN PERANGKAT LUNAK (SRS)
## SOFTWARE REQUIREMENTS SPECIFICATION - SISTEM OPEROPOS

---

### IDENTITAS DOKUMEN & SISTEM

| Parameter | Keterangan | Parameter | Keterangan |
| :--- | :--- | :--- | :--- |
| **Nama Aplikasi** | OperoPOS (Apotek Terpadu) | **Pengembang** | Tegar Rifa'i |
| **Platform** | Web Cloud (Netlify: `https://operopos.netlify.app`) | **NIM / Instansi** | [Isi NIM] / [Nama Kampus] |
| **Basis Data** | PostgreSQL (Supabase Cloud) | **Mitra Apotek** | [Isi Nama Apotek Mitra] |
| **Versi Dokumen** | 1.0 (Final Sign-Off) | **Apoteker PIC** | [Isi Nama Apoteker / APA] |

---

## BAB I. PENDAHULUAN

### 1.1 Tujuan Dokumen
Dokumen Spesifikasi Kebutuhan Perangkat Lunak (*Software Requirements Specification* - SRS) ini merumuskan batasan operasional, kebutuhan fungsional (*functional requirements*), kebutuhan non-fungsional, serta aturan bisnis sistem **OperoPOS**. Dokumen ini menjadi rujukan legal dan teknis bersama antara pihak Pengembang dan Pihak Apoteker Mitra untuk validasi sistem sebelum tahap implementasi final.

### 1.2 Lingkup Sistem & Visi Produk
OperoPOS adalah sistem informasi manajemen operasional apotek dan *Point of Sale* (POS) terpadu berbasis cloud yang mengadopsi efisiensi alur kerja Odoo 17 ERP. Sistem mencakup pengelolaan transaksi kasir apotek, kalkulasi margin resep farmasi (+25%), pencetakan struk termal berstandar legalitas SIA/SIPA, manajemen persediaan obat berbasis FEFO (*First Expired, First Out*), pengadaan Pedagang Besar Farmasi (PBF) dengan validasi *3-Way Matching*, penagihan utang/piutang, manajemen SDM berkeamanan PIN, serta analitik bisnis dashboard.

### 1.3 Definisi Istilah & Singkatan

| Istilah / Singkatan | Definisi Operasional dalam Sistem |
| :--- | :--- |
| **POS (Point of Sale)** | Antarmuka kasir cepat untuk melayani pembelian obat langsung, antrean pelanggan, dan pencetakan bukti bayar. |
| **PBF & 3-Way Matching** | Pedagang Besar Farmasi rekanan resmi. 3-Way Matching adalah verifikasi sinkronisasi 3 dokumen: PO, Surat Jalan, dan Faktur Tagihan. |
| **FEFO & Expired Date** | *First Expired, First Out*: metode pengeluaran obat di mana obat dengan tanggal kedaluwarsa terdekat dijual lebih dahulu. |
| **SIA & SIPA Apoteker** | Surat Izin Apotek dan Surat Izin Praktik Apoteker yang sah, wajib dicantumkan pada header struk kasir dan dokumen resmi apotek. |
| **Markup Margin Resep** | Penyesuaian persentase harga jual sediaan obat (+25%) saat dilayani melalui resep dokter dibanding pembelian bebas. |

---

## BAB II. DESKRIPSI UMUM SISTEM

OperoPOS dibangun menggunakan arsitektur web modern *Single Page Application* (React 19, TypeScript, Tailwind CSS v4, Base UI) yang di-deploy di cloud hosting Netlify dan tersinkronisasi langsung dengan basis data relasional PostgreSQL Supabase. Pengguna mengakses sistem melalui peramban web modern tanpa instalasi rumit.

### Aktor Pengguna Sistem:
- **Apoteker Penanggung Jawab (APA):** Memegang otorisasi tertinggi, audit laporan, otorisasi pembatalan void transaksi, validasi selisih kas penutupan, dan verifikasi legalitas farmasi.
- **Asisten Apoteker / Tenaga Teknis Kefarmasian (TTK):** Melayani resep, mengelola master katalog obat, serta memverifikasi penerimaan fisik kiriman obat PBF.
- **Kasir Apotek:** Mengoperasikan terminal POS, membuka/menutup sesi kasir, mengelola keranjang transaksi, menerima pembayaran, dan mencetak struk.
- **Bagian Gudang & Pengadaan:** Menerbitkan draf pesanan pembelian (PO) ke PBF, memverifikasi surat jalan fisik masuk (Batch/ED), dan audit stock opname.
- **Administrator Sistem:** Mengatur akun pengguna, konfigurasi terminal POS, dan pemeliharaan sinkronisasi database cloud.

---

<div style="page-break-after: always;"></div>

## BAB III. SPESIFIKASI KEBUTUHAN FUNGSIONAL (FUNCTIONAL REQUIREMENTS)

| Kode | Nama Fitur / Modul | Deskripsi Spesifikasi Kebutuhan Fungsional |
| :---: | :--- | :--- |
| **FR-01** | **Autentikasi & Akun Admin** | Sistem menyediakan antarmuka login cloud aman via Supabase Auth dengan akun tunggal Administrator, proteksi sesi aktif, menu profil terintegrasi pada footer sidebar, dan mekanisme logout yang aman. |
| **FR-02** | **Sesi Kasir & Terminal POS** | Kasir dapat memilih terminal kasir aktif (Shop Utama / Shop Resep), menginput modal kas awal saat buka sesi, serta memantau ritme penjualan melalui sparkline analitik per jam. |
| **FR-03** | **Katalog & Antrean Kasir** | Kasir dapat mencari obat secara instan via nama/SKU/barcode opsional, membuka beberapa antrean transaksi sekaligus (#1, #2) tanpa kehilangan data transaksi lain, dan menetapkan pelanggan terkait. |
| **FR-04** | **Mode Resep (+25%) & Tagihan** | Sistem menyediakan switch mode 'Non-Resep' vs 'Dengan Resep'. Mode resep otomatis menerapkan markup margin farmasi +25% pada harga sediaan obat, serta menghitung PPN 11% secara otomatis. |
| **FR-05** | **Numpad Sentuh & Pembayaran** | Sistem menyediakan numpad touchscreen 4x4 untuk kontrol kuantitas/diskon/harga, modal pembayaran Tunai dan Bank EDC, tombol pecahan uang pas (Quick Cash), serta kalkulasi uang kembalian instan. |
| **FR-06** | **Cetak Struk Thermal Apotek** | Sistem menghasilkan struk thermal 80mm/58mm resmi berisikan header SIA/SIPA, privasi penyamaran nama obat resep ('RESEP 1 ;R/'), ejaan nominal terbilang otomatis Bahasa Indonesia, dan footer doa kesembuhan. |
| **FR-07** | **Rekonsiliasi Kas & Tutup Sesi** | Kasir mencatat nominal kas fisik riil saat penutupan sesi. Sistem otomatis menghitung selisih kas, membandingkan dengan batas toleransi selisih (default Rp 10.000), dan mewajibkan PIN Manajer jika melampaui batas. |
| **FR-08** | **Master Obat & Lokasi Rak** | Pengguna dapat mengelola data obat (nama dagang/generik, SKU, barcode, kategori bebas/keras/narkotika, satuan UoM, lokasi rak, batas minimum reorder point, NIE BPOM, dan aturan suhu simpan). |
| **FR-09** | **Pengadaan PBF & 3-Way Matching** | Pengguna dapat membuat draf PO ke supplier PBF, mengonfirmasi PO, mengunci dokumen PO yang disetujui menjadi read-only, serta menyelaraskan status penerimaan (Menunggu/Sebagian/Lengkap) dan penagihan. |
| **FR-10** | **Penerimaan Barang (Batch & ED)** | Bagian gudang dapat memvalidasi surat jalan fisik dari kurir PBF, mencocokkan jumlah datang vs pesanan, menginput Nomor Batch/Lot dan Tanggal Kedaluwarsa (ED), dan memperbarui kartu stok fisik. |
| **FR-11** | **Audit Stok (Stock Opname)** | Sistem menyediakan formulir audit sensus fisik rak apotek, membandingkan stok sistem vs hitungan fisik riil, menghitung selisih kuantitas & nilai rupiah, dan membukukan penyesuaian stok. |
| **FR-12** | **Penagihan Faktur Supplier** | Sistem mengelola tagihan utang PBF (Vendor Bills) dan piutang klinik (Customer Invoices) dengan status 'Belum Lunas' & 'Tervalidasi', serta meregistrasi pelunasan kas atau transfer bank. |
| **FR-13** | **SDM & Sinkronisasi PIN** | Sistem mengelola direktori staf apotek (APA, TTK, Kasir, Gudang) dan otorisasi PIN kasir 6-digit yang tersimpan serta tersinkronisasi secara langsung ke basis data PostgreSQL Supabase. |
| **FR-14** | **Dashboard Intelijen Bisnis** | Dashboard menyajikan 4 metrik KPI, grafik omzet 6 bulan Odoo-style dengan penanda bulan berjalan, Donut Chart metode bayar tunai vs bank, dan tabel 10 transaksi terkini berpaginasi. |
| **FR-15** | **Konfigurasi Operasional Apotek** | Pengaturan terpadu untuk identitas legalitas apotek (SIA/SIPA), kebijakan FEFO & masa karantina ED 30 hari, pembulatan kas, aturan approval PO pimpinan, dan pemetaan akun jurnal akuntansi. |

---

<div style="page-break-after: always;"></div>

## BAB IV. SPESIFIKASI KEBUTUHAN NON-FUNGSIONAL (NON-FUNCTIONAL REQUIREMENTS)

| Kode | Parameter Kebutuhan | Spesifikasi Kualitas & Batasan Teknis |
| :---: | :--- | :--- |
| **NFR-01** | **Kinerja & Kecepatan Respon** | Waktu muat data dari Supabase dioptimasi di bawah 1 detik dengan indikator loading spinner animasi Loader2 saat memuat data, serta animasi transisi entrance halus 200ms (Odoo Owl-Fade) antar-halaman. |
| **NFR-02** | **Keamanan & Jejak Audit** | Sistem menerapkan otorisasi PIN 6 digit untuk proteksi void transaksi dan selisih kas penutupan, sistem kunci PO terkonfirmasi menjadi read-only, serta protokol HTTPS TLS 1.3 pada seluruh komunikasi data. |
| **NFR-03** | **Ketersediaan & Keandalan Cloud** | Sistem berjalan di infrastruktur Netlify Edge Network dan database cloud PostgreSQL Supabase dengan target uptime 99.5%, dilengkapi pencadangan otomatis (automated backup). |
| **NFR-04** | **Kemudahan Penggunaan & UI** | Antarmuka menerapkan estetika Clean Monochromatic tanpa gradasi dan tombol aksi utama OperoPOS Emerald Green solid, numpad ramah sentuh layar sentuh (touchscreen), serta penyeragaman navigasi tab underline. |
| **NFR-05** | **Kepatuhan Regulasi Farmasi** | Mematuhi standar Cara Distribusi Obat yang Baik (CDOB), penerapan strategi pengeluaran obat FEFO (First Expired, First Out), batas karantina ED 30 hari, dan kerahasiaan penulisan resep pada struk kasir. |

---

## BAB V. BATASAN & ASUMSI OPERASIONAL SISTEM

1. **Kebutuhan Perangkat Keras:** Komputer desktop/laptop kasir atau tablet dengan peramban Chromium/Firefox terbaru dan printer thermal USB/Bluetooth 80mm atau 58mm.
2. **Konektivitas Internet:** Membutuhkan koneksi internet aktif untuk sinkronisasi transaksi ke cloud Supabase dan deployment Netlify.
3. **Standar Mata Uang:** Seluruh kalkulasi keuangan, pajak PPN (11%), dan format ejaan nominal terbilang menggunakan standar Rupiah Indonesia (IDR).

---

## BAB VI. LEMBAR PENGESAHAN SPESIFIKASI KEBUTUHAN (SIGN-OFF)

Dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS) OperoPOS ini telah dibahas, diverifikasi, dan disetujui bersama oleh Pihak Pengembang dan Pihak Apoteker Mitra sebagai acuan resmi kesesuaian sistem.

| Pihak Pengembang (Mahasiswa) | Pihak Mitra (Apotek Mitra) |
| :---: | :---: |
| **Dipersiapkan dan diajukan oleh,**<br><br><br><br><br>**( Tegar Rifa'i )**<br>NIM. ___________________________ | **Disetujui dan disahkan oleh,**<br><br><br><br><br>**( ______________________________ )**<br>SIPA / Jabatan: ____________________ |

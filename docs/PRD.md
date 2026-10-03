# Product Requirement Document (PRD)

## 1. Ringkasan Eksekutif & Visi Produk

Sistem ini adalah platform manajemen operasional bisnis terpadu (Business Management Suite) generasi baru yang dirancang untuk menggantikan sistem ERP monolitik warisan dengan arsitektur modern yang ramping, modular, dan berfokus pada pengalaman pengguna (*user-centric*).

Platform ini menyatukan 7 pilar operasional utama bisnis:
1. **Manajemen Kontak & Rekanan (Contacts)**
2. **Dashboard & Analitik Bisnis (Dashboard & Analytics)**
3. **Point of Sale Kasir Ritel (POS)**
4. **Faktur & Penagihan Finansial (Invoicing & Billing)**
5. **Manajemen Pengadaan & Pemasok (Purchasing)**
6. **Manajemen Stok Persediaan (Inventory)**
7. **Manajemen Data Karyawan (Employees)**

Visi utama produk adalah menghadirkan sistem operasional yang memiliki ketahanan transaksi tingkat enterprise, kepatuhan akuntansi yang akurat, fleksibilitas offline pada mesin kasir, serta alur kerja yang intuitif dan cepat tanpa kerumitan konfigurasi teknis yang berlebihan.

---

## 2. Masalah yang Diselesaikan (Problem Statement)

1. **Fragmentasi Data Operasional**: Bisnis sering menggunakan aplikasi kasir terpisah dari software pencatatan stok dan penagihan, sehingga stok barang terlambat sinkron dan pelaporan laba rugi tertunda.
2. **Ketergantungan Internet Penuh pada Kasir**: Sistem kasir berbasis cloud umum sering berhenti beroperasi saat jaringan internet putus, menyebabkan antrean panjang pelanggan di gerai fisik.
3. **Human Error pada Verifikasi Pembelian**: Ketidakcocokan antara dokumen pemesanan (PO), barang aktual yang tiba di gudang, dan tagihan faktur dari vendor yang sering kali lolos dari pengawasan manual.
4. **Kompleksitas ERP Tradisional**: Sistem ERP lama memiliki kurva belajar yang sangat tinggi, pemuatan halaman yang lambat, dan tampilan antarmuka yang membingungkan bagi staf operasional garis depan.

---

## 3. Profil Pengguna (User Personas)

### 1. Kasir / Staf Gerai (Cashier)
- **Tujuan**: Memproses transaksi antrean belanja pelanggan secepat mungkin, menerima berbagai metode pembayaran, mencetak struk fisik, dan menghitung uang kasir tanpa selisih.
- **Kebutuhan**: Antarmuka layar sentuh yang responsif, pemindaian barcode tanpa jeda, pencarian produk instan, dan kemampuan transaksi tetap berjalan saat internet padam (*offline resilience*).

### 2. Petugas Gudang (Warehouse Staff)
- **Tujuan**: Menerima barang masuk dari vendor, memverifikasi kuantitas fisik, menaruh barang di rak yang tepat, dan memproses surat jalan pengiriman ke pelanggan.
- **Kebutuhan**: Validasi parsial barang dengan pembuatan backorder otomatis, pencatatan stock opname yang ringkas, dan deteksi barang rusak (*scrap*).

### 3. Staf Pengadaan / Purchasing Officer
- **Tujuan**: Mengirim permintaan harga (RFQ) ke vendor, negosiasi harga terbaik, menerbitkan Purchase Order resmi, dan memastikan barang datang tepat waktu.
- **Kebutuhan**: Pelacakan status pesanan secara visual, pemantauan tanggal kedatangan barang, dan verifikasi 3-way matching sebelum tagihan disetujui.

### 4. Staf Keuangan & Penagihan (Billing / Finance Officer)
- **Tujuan**: Menerbitkan faktur pelanggan, mencatat tagihan vendor, memantau umur piutang/hutang, dan merekonsiliasi pembayaran bank.
- **Kebutuhan**: Perhitungan pajak otomatis yang patuh regulasi, alokasi pembayaran parsial/lunas, dan status pembayaran faktur yang terupdate secara real-time.

### 5. Manajer HR (HR Officer)
- **Tujuan**: Mengelola master data pegawai, memantau bagan struktur organisasi, mengatur penempatan kerja, dan mengelola alur onboarding karyawan baru.
- **Kebutuhan**: Perlindungan privasi data identitas/rekening pegawai, pengaturan PIN akses kasir, dan kemudahan pencarian direktori staf.

### 6. Pemilik Bisnis / Eksekutif (Business Owner / Manager)
- **Tujuan**: Memantau kesehatan arus kas, perputaran stok barang terlaris, pendapatan harian kasir, dan efisiensi pengeluaran.
- **Kebutuhan**: Dashboard KPI interaktif dengan filter dinamis, laporan ringkasan berkala, dan kendali hak akses pengguna yang ketat.

---

## 4. Ruang Lingkup Produk (Product Scope)

### In-Scope (Fitur Wajib MVP)
- Direktori kontak terpusat dengan dukungan multi-alamat dan pembedaan badan usaha vs individu.
- POS mandiri berbasis web dengan sistem offline lokal, cash control (modal awal, penutupan kas, deteksi selisih), dan multi-payment.
- Alur pengadaan terpadu dari RFQ hingga Purchase Order dengan pencatatan status kedatangan barang.
- Manajemen stok pergudangan berbasis lokasi asal-tujuan (Double-entry inventory logic), pencatatan kuantitas on-hand, reservasi stok order, dan penyesuaian stok fisik.
- Pembuatan dan pengelolaan siklus hidup Faktur Pelanggan dan Tagihan Vendor beserta perhitungan pajak dan pencatatan pembayaran.
- Direktori profil karyawan dengan struktur departemen, jabatan, bagan atasan-bawahan, dan PIN kasir.
- Dashboard metrik operasional dengan kartu KPI ringkasan data penjualan, inventaris, dan keuangan.

### Out-of-Scope (Bukan Prioritas Tahap Awal)
- Rekonsiliasi mutasi bank otomatis via Open Banking API / direct bank feed.
- Sistem produksi manufaktur bertingkat (BOM multi-level MRP).
- Pelacakan rute logistik kompleks multi-langkah (Cross-docking, Pick-Pack-Ship 3-step).
- Modul penggajian (*payroll computation*) kompleks dengan perhitungan pajak PPh 21 dinamis.

---

## 5. Kebutuhan Fungsional Utama (High-Level Functional Requirements)

1. **FR-01 (Manajemen Rekanan)**: Sistem wajib memfasilitasi pembuatan, pembaruan, dan pencarian kontak rekanan bisnis dengan kemampuan membedakan peran sebagai pelanggan, vendor, atau keduanya.
2. **FR-02 (Transaksional Kasir)**: Sistem wajib menyediakan antarmuka kasir yang mampu memuat katalog produk dalam hitungan milidetik, mendukung pemindaian barcode, mengelola keranjang multi-antrean, dan memvalidasi pembayaran tunai maupun nontunai.
3. **FR-03 (Ketahanan Offline POS)**: Terminal kasir wajib dapat memproses transaksi secara penuh tanpa koneksi internet dan melakukan sinkronisasi otomatis tanpa duplikasi saat koneksi pulih.
4. **FR-04 (Pencatatan Pergerakan Stok)**: Sistem wajib mencatat setiap mutasi fisik barang dari lokasi asal ke lokasi tujuan tanpa ada kuantitas yang hilang tanpa histori.
5. **FR-05 (Integrasi Pembelian dan Penerimaan)**: Setiap Purchase Order yang dikonfirmasi wajib secara otomatis membuat draf penerimaan barang di gudang dengan pelacakan kuantitas yang dipesan vs diterima.
6. **FR-06 (Validasi 3-Way Matching)**: Sistem wajib membatasi penerbitan tagihan vendor agar tidak melebihi kuantitas barang yang telah diverifikasi masuk oleh tim gudang.
7. **FR-07 (Integritas Buku Tagihan)**: Sistem wajib memastikan seluruh faktur yang diposting memiliki nomor urut urut tanpa celah (*gapless sequence*) dan tidak dapat diedit nilainya secara sembarangan.
8. **FR-08 (Hierarki Karyawan & Otorisasi)**: Sistem wajib menyediakan struktur organisasi staf dan mengisolasi data privat pegawai dari jangkauan pengguna umum.
9. **FR-09 (Agregasi Dashboard)**: Sistem wajib menampilkan ringkasan metrik performa bisnis yang teragregasi secara real-time berdasarkan hak akses pengguna.

---

## 6. Kebutuhan Non-Fungsional (Non-Functional Requirements)

1. **Performa & Kecepatan Respons**:
   - Waktu muat halaman pertama antarmuka kerja backend di bawah 1.5 detik pada koneksi standar.
   - Waktu respons pencarian produk dan penambahan ke cart pada POS di bawah 50 milidetik.
2. **Keandalan & Ketersediaan (Reliability & Availability)**:
   - Target ketersediaan layanan backend minimal 99.9% uptime.
   - Mesin kasir POS lokal memiliki toleransi kesalahan jaringan 100% (tidak pernah crash karena kegagalan API server).
3. **Integritas & Konsistensi Data**:
   - Transaksi database wajib mematuhi standar ACID penuh untuk mencegah anomali stok minus atau ketidakseimbangan jurnal finansial saat terjadi lonjakan trafik konkuren.
4. **Keamanan (Security)**:
   - Enkripsi kata sandi menggunakan hashing modern (Argon2id atau PBKDF2-SHA512).
   - Seluruh endpoint API terlindungi token otentikasi (JWT / HTTP-Only Session) dengan pembatasan hak akses berbasis peran (RBAC).
   - Proteksi penuh terhadap serangan SQL Injection, Cross-Site Scripting (XSS), dan CSRF.
5. **Skalabilitas**:
   - Arsitektur backend tanpa status (*stateless API*) yang memungkinkan penskalaan horizontal (*horizontal scaling*).
   - Database terindeks secara optimal untuk mendukung penelusuran jutaan baris transaksi tanpa degradasi performa.

---

## 7. Kriteria Keberhasilan Produk (Success Metrics / KPIs)

1. **Waktu Transaksi Kasir**: Rata-rata waktu proses checkout kasir per pelanggan di bawah 20 detik.
2. **Nol Selisih Transaksi Offline**: 100% transaksi yang dilakukan saat kasir offline berhasil disinkronkan ke database server tanpa kegagalan data.
3. **Akurasi Stok Gudang**: Tingkat akurasi antara kuantitas tercatat di sistem vs hitungan fisik gudang di atas 99%.
4. **Pencegahan Over-Billing**: 0% tagihan vendor dibayar melampaui kuantitas barang yang diterima secara fisik berkat aturan 3-way matching.
5. **Adopsi Pengguna**: Staf baru dapat mengoperasikan alur dasar (penjualan kasir atau pembuatan PO) dengan pelatihan mandiri kurang dari 30 menit.

---

## 8. Standar Desain Antarmuka & Pedoman UI/UX (OperoPOS Guidelines)

1. **Palet Warna & Identitas Visual**:
   - **Basis Monokromatik**: Latar belakang, kartu, border, dan teks dasar menggunakan warna solid bersih (Putih, Slate 50-950, Hitam).
   - **Aksen Resmi Brand**: Menggunakan warna solid **OperoPOS Emerald Green** (`#059669` / `emerald-600` / `#16a34a`) untuk elemen interaktif utama, indikator transaksi aktif, dan status sukses.
   - **Warna Solid Bersih**: Dilarang keras menggunakan gradasi (*no gradients*) pada background, teks, maupun border.
2. **Format Judul & Hirarki Visual**:
   - Dilarang menambahkan teks deskripsi, subtitle, atau `<CardDescription>` di bawah judul section/kartu/tabel.
   - Dilarang menaruh badge atau pill badge di atas judul section maupun heading.
3. **Ikonografi**:
   - Dilarang keras menggunakan emoji di UI, teks, maupun konten. Selalu gunakan icon dari library Lucide React.
4. **Komponen Interaktif**:
   - Dilarang memakai elemen HTML native (seperti `<select>` default). Wajib memakai komponen pengganti dari library Base UI / shadcn.
   - Dropdown filter di header bar wajib menyertakan label penjelas kategori (contoh: `Periode: 90 Hari`, `Sesi: Semua`, `POS: Semua`, `Kasir: Semua`, `Produk: Semua`).
5. **Pola Layout Dashboard**:
   - Navigasi tab modul langsung mengarah ke operasional Odoo (Point of Sale, Penagihan, Pembelian, Pemasok, Persediaan di Tangan).
   - Baris filter terintegrasi di header atas sejajar tab modul.
   - Laporan metrik visual menggunakan tata letak split 50/50 antara Grafik Batang Vertikal 6 bulan (dengan penanda putus-putus untuk bulan berjalan) dan Donut Chart metode pembayaran yang berdimensi besar dan bersih.


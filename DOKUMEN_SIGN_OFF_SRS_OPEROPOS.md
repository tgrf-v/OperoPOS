# DOKUMEN SERAH TERIMA & PERSETUJUAN (SIGN-OFF)
## SPESIFIKASI KEBUTUHAN PERANGKAT LUNAK (SRS) & PROTOTIPE UI SISTEM OPEROPOS

---

### I. INFORMASI PROYEK & PIHAK TERKAIT

| Parameter Dokumen | Keterangan & Rincian Proyek |
| :--- | :--- |
| **Nama Aplikasi** | **OperoPOS (Sistem POS & Manajemen Operasional Apotek Terpadu)** |
| **Platform & Deployment** | Web Application SPA (Cloud Netlify: `https://operopos.netlify.app` & Supabase PostgreSQL) |
| **Pengembang / Mahasiswa** | **Tegar Rifa'i** |
| **NIM** | [Isi NIM Mahasiswa] |
| **Instansi / Program Studi** | [Isi Nama Kampus / Universitas / Program Studi] |
| **Pihak Mitra Apotek** | [Isi Nama Apotek Mitra / Instansi Farmasi] |
| **Perwakilan Mitra (PIC)** | [Isi Nama Apoteker Pengelola Apotek / APA / Pimpinan Mitra] |
| **Tanggal Pertemuan / Demo** | Rabu, 07 Oktober 2026 |

---

### II. BERITA ACARA DEMO & VALIDASI SISTEM

Pada hari ini, ____________________ tanggal ______ / ______ / 2026, telah dilaksanakan demonstrasi prototipe aplikasi antarmuka pengguna (UI), pengujian alur fungsional, dan validasi Spesifikasi Kebutuhan Perangkat Lunak (SRS) OperoPOS bersama pihak Mitra Apotek.

Kedua belah pihak menyatakan bahwa:
1. **Pihak Pengembang** telah mendemonstrasikan secara langsung seluruh alur modul sistem yang telah aktif ter-deploy di cloud Netlify dan tersinkronisasi dengan basis data cloud PostgreSQL Supabase.
2. **Pihak Mitra** telah meninjau kesesuaian alur kerja farmasi (*workflow*), tampilan UI kasir POS touchscreen, tata letak struk kasir termal apotek, penanganan resep (+25%), manajemen stok gudang (FEFO), dan sistem 3-Way Matching pengadaan.
3. Kedua belah pihak telah melakukan pengujian bersama sesuai lembar Checklist *User Acceptance Testing* (UAT) terlampir dan menyatakan hasil fungsionalitas sistem telah memenuhi kebutuhan operasional apotek.

---

### III. LEMBAR PENGESAHAN & PERSETUJUAN (SIGN-OFF)

Dengan menandatangani dokumen ini, Pihak Mitra Apotek menyatakan **MENYETUJUI** hasil rancangan dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS) dan Prototipe Antarmuka (UI) OperoPOS, serta memberikan persetujuan kepada Pengembang untuk melanjutkan ke tahapan implementasi dan evaluasi akademik selanjutnya.

| Pihak Pertama (Pengembang) | Pihak Kedua (Mitra Apotek) |
| :---: | :---: |
| **Mahasiswa Pelaksana,**<br><br><br><br><br>**( Tegar Rifa'i )**<br>NIM. ___________________________ | **Apoteker Penanggung Jawab / Pimpinan,**<br><br><br><br><br>**( ______________________________ )**<br>SIPA / Jabatan: ____________________ |

---

<div style="page-break-after: always;"></div>

### IV. LAMPIRAN: CHECKLIST USER ACCEPTANCE TESTING (UAT)

*Petunjuk: Beri tanda centang [v] pada kolom Hasil (Sesuai / Tidak) saat demonstrasi berlangsung.*

| No | Fitur / Modul Diuji | Skenario & Ekspektasi Alur Kerja | Hasil Pengujian | Catatan / Masukan Mitra |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **Dashboard Operasional & Intelijen Bisnis** | Menampilkan KPI omzet, rata-rata belanja, grafik batang riwayat 6 bulan Odoo-style, Donut Chart metode bayar tunai/bank, serta tabel 10 transaksi terkini yang dilengkapi paginasi dan dropdown limit. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **2** | **Autentikasi & Proteksi Akun Admin** | Akses login cloud aman via Supabase Auth (`admin@gmail.com`), menu profil rapi di sidebar bawah, pembersihan form otomatis, dan logout berfungsi dengan aman. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **3** | **Terminal Kasir POS Farmasi & Buka Sesi** | Input modal awal laci kasir saat buka sesi kasir, monitoring terminal kasir aktif (Shop Utama / Shop Resep), sparkline ritme transaksi, dan tombol navigasi responsif. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **4** | **Keranjang Kasir & Mode Resep vs Non-Resep** | Antrean multi-transaksi (#1, #2), pencarian obat cepat, toggle Non-Resep vs Resep (otomatis markup margin +25%), keypad angka sentuh (kuantitas, diskon, harga), dan kalkulasi PPN 11%. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **5** | **Pembayaran Kasir & Struk Thermal Apotek** | Pilihan metode Tunai / Kartu EDC, tombol pecahan uang pas (Quick Cash), hitung kembalian akurat, pratinjau struk thermal apotek (SIA/SIPA, privasi nama obat resep, ejaan rupiah terbilang otomatis). | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **6** | **Tutup Sesi Kasir & Rekonsiliasi Kas Fisik** | Pencatatan hitungan uang fisik kasir, deteksi selisih otomatis terhadap catatan sistem, serta pemberitahuan batas toleransi selisih penutupan kas. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **7** | **Master Data Katalog Obat & Lokasi Rak** | Pencatatan data obat lengkap (SKU, barcode, kategori bebas/keras/narkotika, lokasi rak gudang, batas minimum reorder point, harga beli, harga reguler & harga resep). | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **8** | **Pengadaan PBF & 3-Way Matching Pembelian** | Pembuatan Draf PO ke supplier PBF, alur RFQ ke Confirmed, sistem kunci PO terkunci read-only saat disetujui, serta sinkronisasi status penerimaan dan penagihan. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **9** | **Persediaan Gudang, Batch, ED & Stock Opname** | Monitoring saldo stok fisik per rak, verifikasi surat jalan barang masuk dari PBF lengkap dengan nomor Batch & Expired Date, serta pencatatan audit Stock Opname rak fisik. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **10** | **Penagihan Faktur Supplier & Pelanggan** | Pencatatan Vendor Bills dari supplier PBF dan Customer Invoices pelanggan/klinik, pencatatan status faktur 'Belum Lunas' dan 'Tervalidasi', serta registrasi pelunasan kas/bank. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **11** | **Manajemen Staf Apotek & PIN Kasir Supabase** | Pencatatan profil karyawan (APA, Asisten Apoteker, Kasir, Gudang) dan manajemen PIN otorisasi kasir 6 digit yang tersinkronisasi live dengan database Supabase. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |
| **12** | **Performa, Transisi & Responsivitas UI** | Transisi halus 200ms antar-halaman dan antar-tab modul, indikator loading spinner saat memuat data dari database Supabase, dan tampilan rapi di laptop maupun tablet kasir. | [ &nbsp; ] Sesuai<br>[ &nbsp; ] Tidak | |

---

<div style="page-break-after: always;"></div>

### V. MATRIKS SPESIFIKASI KEBUTUHAN PERANGKAT LUNAK (SRS SUMMARY)

| No | Kode & Nama Kebutuhan | Deskripsi Spesifikasi Sistem OperoPOS |
| :---: | :--- | :--- |
| **1** | **[FR-01] Transaksi POS & Mode Resep** | Kasir dapat memproses transaksi kilat, memilih pelanggan, toggle margin resep (+25%), kalkulasi PPN 11%, dan pembayaran tunai/kartu. |
| **2** | **[FR-02] Struk Thermal & Rekonsiliasi** | Mencetak struk thermal 80mm/58mm resmi dengan nomor SIA/SIPA, ejaan terbilang, dan rekonsiliasi kas pembukaan/penutupan laci kasir. |
| **3** | **[FR-03] Master Data Obat & Lokasi Rak** | Pencatatan obat terintegrasi SKU/barcode, kategori obat bebas/keras/narkotika, lokasi rak gudang, dan batas reorder point minimum. |
| **4** | **[FR-04] Pengadaan PBF & 3-Way Matching** | Penerbitan PO pengadaan ke PBF, kunci PO saat confirmed, dan validasi kecocokan 3 dokumen (PO, Surat Jalan Gudang, Faktur Tagihan). |
| **5** | **[FR-05] Inventori FEFO & Mutasi Fisik** | Pengelolaan stok berbasis masa kedaluwarsa terdekat (FEFO), pencatatan No. Batch/Lot barang masuk, dan audit Stock Opname berkala. |
| **6** | **[FR-06] Penagihan & Keuangan Terpadu** | Pencatatan faktur vendor bill PBF dan piutang pelanggan dengan status 'Belum Lunas' & 'Tervalidasi' serta pelunasan kas/bank. |
| **7** | **[FR-07] Keamanan PIN & Otorisasi SDM** | Otorisasi kasir menggunakan PIN 6 digit dan otorisasi manajer/apoteker untuk pembatalan transaksi (void) dan toleransi selisih kas. |
| **8** | **[FR-08] Laporan & Intelijen Operasional** | Dashboard menyajikan grafik omzet 6 bulan, analitik metode bayar, metrik AOV, dan riwayat sesi kasir dengan batas baris paginasi. |
| **9** | **[NFR-01] Keandalan & Sinkronisasi Cloud** | Sistem beroperasi di cloud Netlify dengan database PostgreSQL Supabase untuk ketersediaan tinggi dan data terpusat. |
| **10** | **[NFR-02] Kinerja & Ketanggapan Transisi** | Perpindahan halaman dan antar-tab dilengkapi animasi entrance halus 200ms serta indikator loading spinner saat menarik data. |
| **11** | **[NFR-03] Standar Regulasi Kefarmasian** | Desain alur kerja mematuhi kaidah Cara Distribusi Obat yang Baik (CDOB) dan standar privasi resep medis pada struk pembayaran. |

---

### VI. CATATAN TAMBAHAN, REKOMENDASI & PERBAIKAN DARI MITRA APOTEK

*Area ini digunakan oleh Pihak Apoteker Mitra untuk memberikan catatan perbaikan minor, rekomendasi operasional, atau saran pengembangan lanjutan saat pertemuan/demo berlangsung:*

```
.........................................................................................................................................................

.........................................................................................................................................................

.........................................................................................................................................................

.........................................................................................................................................................

.........................................................................................................................................................
```

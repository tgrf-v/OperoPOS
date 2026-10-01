# Arsitektur Sistem Baru (System & Technical Architecture)

Dokumen ini menguraikan arsitektur sistem tingkat tinggi (*high-level technical architecture*) yang dirancang untuk membangun ulang fungsionalitas 7 modul bisnis inti ke dalam tumpukan teknologi modern yang modular, skalabel, dan tangguh.

---

## 1. Ikhtisar Arsitektur Tingkat Tinggi (High-Level Overview)

Sistem dirancang menggunakan arsitektur **Decoupled Client-Server (SPA + Stateless API)** dengan pemisahan tegas antara layer antarmuka pengguna (*Frontend Presentation*), layer layanan logika bisnis (*Backend Business Logic*), layer data persisten (*Relational Database*), dan layer pemrosesan asinkron (*Background Job Queue*).

```
+---------------------------------------------------------------------------------+
|                                 CLIENT LAYER                                    |
|                                                                                 |
|   [ Web Browser: Backoffice ERP ]               [ Touchscreen / Tablet: POS ]   |
|   (Admin, Finance, Purchasing, HR)              (Kasir Ritel - Offline Capable) |
|   - Component-Driven UI                         - Standalone SPA                |
|   - Server-State Cache                          - IndexedDB Local Storage       |
|   - WebSocket Listener                          - ESC/POS WebSerial Driver      |
+---------------------------------------+-----------------------------------------+
                                        | HTTPS / WSS
                                        v
+---------------------------------------------------------------------------------+
|                                API GATEWAY LAYER                                |
|                                                                                 |
|   [ Reverse Proxy & Rate Limiter ] (Nginx / Caddy / Cloudflare)                 |
|   - SSL/TLS Termination                                                         |
|   - CORS Handling & Security Headers                                            |
|   - Rate Limiting & DDoS Shield                                                 |
+---------------------------------------+-----------------------------------------+
                                        | Internal Network
                                        v
+---------------------------------------------------------------------------------+
|                            CORE BACKEND SERVICES                                |
|                                                                                 |
|   [ Stateless REST API Service ]                                                |
|   - Auth & RBAC Middleware                                                      |
|   - Domain Controllers (Contacts, Products, Purchase, Stock, Invoices, HR, POS) |
|   - 3-Way Matching Engine                                                       |
|   - Double-Entry Inventory Engine                                               |
|   - Double-Entry Invoicing & Rounding Engine                                    |
+-------------+-------------------------+-------------------------+---------------+
              |                         |                         |
              v                         v                         v
+-----------------------+ +-----------------------+ +-----------------------+
|   RELATIONAL DATABASE | |     CACHE & QUEUE     | |  REALTIME GATEWAY     |
|   (PostgreSQL)        | |     (Redis)           | |  (WebSocket Server)   |
|   - ACID Transactions | |   - Session & Tokens  | |   - POS Live Updates  |
|   - Strict Foreign K. | |   - Background Jobs   | |   - Stock Alerts      |
|   - Quants & Balances | |   - Query Cache       | |   - Chatter Events    |
+-----------------------+ +-----------+-----------+ +-----------------------+
                                      |
                                      v
                        +---------------------------+
                        |    ASYNC WORKER POOL      |
                        |                           |
                        |   - PDF Invoice Generator |
                        |   - Reordering Engine     |
                        |   - Email Dispatcher      |
                        |   - POS Batch Ingestion   |
                        +---------------------------+
```

---

## 2. Rincian Komponen Arsitektur

### 2.1 Layer Antarmuka Pengguna (Frontend Client Layer)
1. **Backoffice Web Application**:
   - Diperuntukkan bagi staf administrasi, keuangan, pengadaan, gudang, dan pimpinan perusahaan.
   - Menggunakan arsitektur Single Page Application (SPA) berbasis komponen modular yang dapat digunakan kembali (*reusable design system*).
   - Memiliki sistem routing berbasis peran (*role-based route guards*).
   - Dilengkapi caching data sisi klien (*server-state management*) untuk meminimalkan kueri duplikat saat berpindah halaman.
2. **Dedicated Point of Sale (POS) Client**:
   - Dirancang sebagai aplikasi web progresif (PWA) yang dapat berjalan di tablet, layar sentuh kasir, maupun desktop.
   - **Local Storage Engine**: Menggunakan **IndexedDB** untuk menyimpan seluruh katalog produk, harga, pelanggan, dan transaksi belanja lokal.
   - **Hardware Driver**: Berkomunikasi langsung dengan printer thermal struk melalui WebSerial API atau koneksi TCP/IP printer lokal tanpa memerlukan driver OS perantara.

### 2.2 Layer Backend & Logika Bisnis (Core Backend Service Layer)
- Beroperasi secara **Stateless**: Setiap permintaan API diverifikasi melalui JSON Web Token (JWT) pada header `Authorization`, memungkinkan server diskalakan secara horizontal (*multi-instance load balancing*) tanpa keterikatan sesi di memori server.
- **Dependency Injection & Clean Layering**:
  - **Controller / Route Handler**: Validasi format payload request, routing, dan penerjemahan kode status HTTP.
  - **Service / Domain Layer**: Eksekusi aturan bisnis murni (misal: verifikasi 3-way matching, formula pembulatan uang kembalian, pemecahan surat jalan backorder).
  - **Data Access / Repository Layer**: Interaksi kueri SQL teroptimasi dengan database.

### 2.3 Layer Basis Data Persisten (Relational Database)
- Menggunakan database relasional standar industri (**PostgreSQL**).
- Memanfaatkan transaksi ACID ketat untuk operasi pergerakan stok dan pembukuan finansial:
  - Operasi konfirmasi PO dan pembuatan dokumen penerimaan gudang dieksekusi dalam satu transaksi database tunggal.
  - Menerapkan penguncian baris eksplisit (`SELECT ... FOR UPDATE`) saat memotong kuantitas stok produk untuk meniadakan kondisi *race condition* saat terjadi lonjakan transaksi bersamaan.

### 2.4 Layer Pemrosesan Asinkron & Antrean Tugas (Queue & Worker Pool)
- Operasi komputasi berat dipisahkan dari thread utama API HTTP agar tidak memblokir respon ke pengguna:
  - **Pembuatan Berkas PDF**: Rendering faktur resmi dan struk laporan dijalankan oleh worker asinkron di latar belakang.
  - **Pengiriman Email**: Antrean pengiriman email RFQ dan faktur dikelola melalui Redis Queue.
  - **Aturan Pemesanan Ulang (Reordering Scheduler)**: Pengecekan ambang batas stok minimum dan pembuatan draf RFQ otomatis dijalankan secara periodik melalui background worker.

### 2.5 Gateway Komunikasi Real-time (WebSocket Realtime Layer)
- Digunakan untuk broadcast event instan dari server ke klien:
  - Notifikasi ke staf gudang saat Purchase Order baru dikonfirmasi dan membutuhkan penerimaan barang.
  - Notifikasi pembaruan stok ke seluruh terminal kasir saat ada penyesuaian opname di gudang.

---

## 3. Strategi Penyimpanan Berkas & Lampiran (File Storage Strategy)

- Seluruh berkas fisik (foto produk, pindaian surat jalan vendor, PDF faktur resmi, dan lampiran kontrak karyawan) **tidak disimpan** di dalam database relasional.
- Database hanya menyimpan metadata berkas (nama berkas, tipe MIME, ukuran, tanggal unggah, dan path URL).
- Berkas fisik disimpan di **Object Storage** (Amazon S3, MinIO lokal, atau sistem penyimpanan file terisolasi).
- **Deduplikasi Konten Berbasis Hash (Content-Addressable Storage)**:
  - Setiap berkas yang diunggah dihitung nilai hash SHA-256 kontennya.
  - Jika ada pengguna mengunggah gambar yang sama untuk produk yang berbeda, sistem hanya menyimpan satu berkas fisik di storage dan mereferensikan hash yang sama, menghemat ruang disk hingga 40%.

---

## 4. Arsitektur Sinkronisasi Offline POS

```
[ Antarmuka Kasir POS ]              [ IndexedDB Lokal ]                [ Backend Server ]
         |                                    |                                  |
Transaksi Belanja Selesai                     |                                  |
         |                                    |                                  |
Simpan Order Baru --------------------------->+                                  |
Cetak Struk Fisik                             |                                  |
         |                                    |                                  |
Cek Status Jaringan Online?                   |                                  |
         |                                    |                                  |
[ Kondisi: Online ]                           |                                  |
Kirim Order ke API ------------------------------------------------------------->+
         |                                    |                            Validasi Order &
Hapus dari Antrean Lokal <--------------------+                            Potong Stok Gudang
         |                                    |                                  |
[ Kondisi: Offline ]                          |                                  |
Tandai Status "Pending Sync" ---------------->+ (Tersimpan Aman di Storage)      |
Tetap Lanjut Transaksi Berikutnya             |                                  |
         |                                    |                                  |
Jaringan Terhubung Kembali                    |                                  |
Listener Jaringan Aktif                       |                                  |
Kirim Seluruh Antrean Batch ----------------->+--------------------------------->+
                                                                           Validasi Batch
                                                                           Berdasarkan Idempotency Key
```

### Jaminan Keamanan Transaksi Offline:
1. **Idempotency Key**: Setiap transaksi kasir memiliki pengenal acak unik (UUIDv7) yang diciptakan saat transaksi tuntas di mesin kasir.
2. Jika terjadi gangguan jaringan di tengah pengiriman data, pengiriman ulang tidak akan menduplikasi order karena server menolak pembuatan rekaman baru untuk Idempotency Key yang sama.
3. Kuantitas stok produk di server baru akan dipotong secara resmi setelah batch pesanan berhasil diterima dan diverifikasi integritasnya oleh server.

---

## 5. Model Keamanan & Perlindungan Data (Security Architecture)

1. **Prinsip Hak Akses Terkecil (Principle of Least Privilege)**:
   - Setiap pengguna hanya diberikan peran (*role*) yang relevan dengan fungsinya.
   - Endpoint API dilindungi oleh middleware otorisasi yang memvalidasi hak akses per rute secara spesifik.
2. **Sanitasi & Validasi Input**:
   - Seluruh payload request divalidasi menggunakan skema validasi deklaratif ketat sebelum mencapai layer logika bisnis.
   - Parameter kueri database selalu menggunakan *Parameterized Queries* / ORM terpercaya untuk mencegah serangan SQL Injection secara mutlak.
3. **Penyimpanan Kredensial & Rahasia**:
   - Kata sandi di-hash menggunakan algoritma **Argon2id** atau **PBKDF2-SHA512** dengan salt unik per baris data.
   - Kunci enkripsi, kredensial database, dan token integrasi pihak ketiga disimpan dalam variabel environment terisolasi (`.env`), bukan di dalam kode sumber.
4. **Isolasi Data Sensitif Karyawan**:
   - Data identitas kependudukan, nomor rekening pribadi, dan kontak darurat dipisahkan pada tabel khusus dengan kontrol akses otentikasi lapis kedua (*HR-only scope*).

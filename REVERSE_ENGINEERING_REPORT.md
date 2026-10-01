# Laporan Rekayasa Balik (Reverse Engineering) Arsitektur Odoo 20.0

Dokumen ini memuat hasil rekayasa balik komprehensif terhadap 7 modul inti pada repository Odoo 20.0:
1. **Kontak** (`contacts` & `base.res_partner`)
2. **Dashboard** (`spreadsheet_dashboard` & `board`)
3. **Point of Sale** (`point_of_sale`)
4. **Penagihan / Invoicing** (`account`)
5. **Pembelian** (`purchase`)
6. **Stok Persediaan / Inventory** (`stock`)
7. **Karyawan** (`hr`)

Tujuan dokumen ini adalah memberikan blueprint arsitektural, spesifikasi domain data, logika bisnis, dan alur kerja agar pengembang dapat membangun ulang fungsionalitas dan perilaku sistem dari awal menggunakan tumpukan teknologi (technology stack) yang berbeda.

---

## A. Feature Inventory

### 1. Modul Kontak (`contacts` & `res.partner`)
- **Penyimpanan Entitas Tunggal Terpadu**: Model tunggal `res.partner` merepresentasikan seluruh subjek bisnis: pelanggan (*customer*), pemasok (*vendor*), karyawan (*employee*), maupun kontak personal/individual.
- **Hierarki & Struktur Perusahaan**: Relasi induk-anak (*parent-child*) yang menghubungkan entitas perusahaan induk dengan kantor cabang atau kontak individual pegawai di bawahnya.
- **Dukungan Multi-Alamat**: Pengelompokan alamat spesifik per rekanan: Alamat Faktur (*Invoice Address*), Alamat Pengiriman (*Delivery Address*), Alamat Pribadi (*Private Address*), dan Alamat Lainnya (*Other Address*).
- **Parameter Fiskal & Komersial**: Nomor NPWP / Tax ID (`vat`), registrasi badan usaha, termin pembayaran standar (*payment terms*), mata uang transaksi, dan posisi fiskal (*fiscal position mapping*).
- **Data Perbankan Rekanan**: Multi-rekening bank per kontak (`res.partner.bank`) dengan validasi nomor rekening dan kode bank (SWIFT/BIC).
- **Log Komunikasi & Riwayat (Chatter)**: Pelacakan interaksi email, pencatatan log pesan internal, jadwal kegiatan/tugas (*scheduled activities*), dan daftar pengikut dokumen (*followers*).

### 2. Modul Dashboard (`spreadsheet_dashboard` & `board`)
- **Kategorisasi Dashboard**: Pengelompokan metrik berdasarkan domain bisnis (Penjualan, Keuangan, Operasional Gudang, SDM).
- **Engine Kalkulasi Spreadsheet**: Rendering spreadsheet berbasis sel di sisi klien dengan formula matematika, pemformatan angka/mata uang, dan diagram visual (bar, line, pie).
- **Agregasi Data Dinamis (Pivot & Graph)**: Penarikan data real-time dari model backend menggunakan kueri agregasi ORM (`read_group` / SQL agregasi).
- **Filter Global Sinkron**: Komponen filter di header dashboard (rentang tanggal, rekanan, departemen, mata uang) yang memfilter seluruh kartu KPI dan grafik secara simultan.
- **Berbagi & Ekspor Data**: Ekspor dokumen ke format berkas spreadsheet serta tautan berbagi dengan akses publik atau dibatasi hak akses.

### 3. Modul Point of Sale (`point_of_sale`)
- **Manajemen Sesi Kasir (Cashier Session Management)**:
  - Pembukaan Sesi (*Opening Cash Control*): input pencatatan kas modal awal di laci kasir.
  - Penutupan Sesi (*Closing Cash Control*): penghitungan fisik uang tunai di akhir giliran kerja (shift), komparasi otomatis dengan kalkulasi transaksi sistem, deteksi selisih kas (*cash difference*), serta posting otomatis entri jurnal penutupan.
  - Kas Masuk / Kas Keluar (*Cash In / Cash Out*): pencatatan pengeluaran atau penambahan kas kecil operasional di luar transaksi belanja.
- **Katalog Produk & Pemindaian Cepat**:
  - Navigasi layar sentuh berbasis hierarki kategori POS.
  - Pemindaian barcode instan standar EAN/UPC dan GS1.
  - Varian produk dan paket kombo makanan/barang (`product.combo`).
- **Antrean & Keranjang Belanja (Cart Management)**:
  - Dukungan multi-antrean transaksi secara paralel tanpa saling mengganggu.
  - Modifikasi kuantitas, input harga manual (jika diberi wewenang), dan diskon per item atau diskon keseluruhan order.
  - Catatan instruksi khusus per baris produk maupun catatan global pada pesanan.
- **Transaksi Pembayaran Fleksibel**:
  - Pembayaran terpisah (*Split Payment*): kombinasi sebagian uang tunai dan sebagian nontunai (kartu debit/kredit, transfer, QRIS).
  - Perhitungan uang kembali (*change*) dan aturan pembulatan kas (*cash rounding*).
- **Offline-First & Sinkronisasi Lokal**:
  - Transaksi kasir tetap dapat berjalan tanpa latensi dan tanpa koneksi internet; transaksi disimpan pada IndexedDB lokal browser dan disinkronkan secara otomatis ketika jaringan online kembali.
- **Retur & Pembatalan Pesanan**:
  - Validasi struk transaksi sebelumnya untuk pemrosesan retur barang dan pengembalian dana, yang secara otomatis mengembalikan stok persediaan.

### 4. Modul Penagihan (`account` / Invoicing)
- **Faktur Pelanggan & Tagihan Pemasok (Invoices & Bills)**:
  - Siklus status faktur: *Draft -> Posted -> In Payment -> Paid -> Cancelled*.
  - Perhitungan pajak multi-tingkat (Pajak Pertambahan Nilai, Pajak Penghasilan, pajak inklusif vs eksklusif).
  - Penentuan tanggal jatuh tempo otomatis berbasis termin pembayaran (*payment terms*, misal: Net 30, COD, 50% di muka).
- **Nota Retur (Credit Note & Debit Note)**:
  - Penerbitan nota kredit untuk pembatalan penuh atau koreksi parsial nilai transaksi sebelumnya.
- **Registrasi Pembayaran & Rekonsiliasi**:
  - Pencatatan pembayaran piutang/hutang secara parsial (*Partial Payment*) atau lunas (*Full Payment*).
  - Rekonsiliasi akuntansi silang antara baris jurnal piutang/hutang dengan baris rekening bank/kas.
  - Alokasi otomatis selisih kurs (*exchange gain/loss*) untuk transaksi beda mata uang.
- **Distribusi Akuntansi Analitis**:
  - Alokasi beban atau pendapatan ke akun analitis (proyek, cost center, unit divisi) per baris faktur.

### 5. Modul Pembelian (`purchase`)
- **Siklus Permintaan Penawaran ke Pesanan Resmi**:
  - Pembuatan *Request for Quotation (RFQ)* dengan perkiraan tanggal kedatangan barang.
  - Pengiriman RFQ ke vendor melalui integrasi template email.
  - Konfirmasi RFQ menjadi *Purchase Order (PO)* yang mengikat secara operasional dan finansial.
- **Katalog Harga Pemasok (Vendor Pricelist)**:
  - Pengambilan harga beli otomatis berdasarkan master pemasok (`product.supplierinfo`), kuantitas pemesanan minimum, dan masa berlaku diskon vendor.
- **Integrasi Penerimaan Gudang**:
  - Pembuatan dokumen penerimaan barang gudang (*Incoming Shipment / Receipt*) secara otomatis saat PO dikonfirmasi.
  - Matriks pelacakan kuantitas: Dipesan (*Ordered Qty*), Diterima Gudang (*Received Qty*), dan Ditagih (*Billed Qty*).
- **Pencocokan 3 Arah (3-Way Matching)**:
  - Kontrol kesesuaian antara apa yang dipesan di PO, apa yang diterima secara fisik di surat jalan gudang, dan apa yang ditagihkan oleh vendor.

### 6. Modul Stok Persediaan (`stock` / Inventory)
- **Double-Entry Inventory Ledger**:
  - Seluruh mutasi barang dicatat sebagai perpindahan unit dari Lokasi Asal (*Source Location*) ke Lokasi Tujuan (*Destination Location*). Prinsip konservasi kuantitas: total kuantitas stok global selalu seimbang.
- **Tipe Operasi Pergudangan**:
  - Penerimaan Barang Masuk (*Receipts*).
  - Pengiriman Barang Keluar (*Delivery Orders*).
  - Transfer Internal antar-lokasi rak atau antar-gudang (*Internal Transfers*).
- **Mekanisme Reservasi Stok**:
  - Penguncian kuantitas produk (*Reserved Qty*) saat order pengiriman terkonfirmasi untuk mencegah penjualan ganda atas barang yang sama.
- **Pengelolaan Pecahan Order (Backorders)**:
  - Jika barang yang dikirim/diterima hanya sebagian dari target, sistem secara otomatis menerbitkan dokumen pecahan (*Backorder*) untuk menampung sisa kuantitas.
- **Penyesuaian Stok Fisik (Stock Opname / Physical Inventory)**:
  - Komparasi kuantitas tercatat di sistem (*On-Hand Qty*) dengan hasil hitung fisik di lapangan (*Counted Qty*), dan membukukan mutasi penyesuaian selisihnya.
- **Pemusnahan & Barang Rusak (Scrap)**:
  - Pencatatan barang cacat atau kadaluarsa langsung dialihkan ke lokasi pembuangan (*Virtual Scrap Location*).
- **Aturan Pemesanan Ulang Otomatis (Reordering Rules)**:
  - Penentuan ambang batas minimum dan maksimum stok produk; memicu pembuatan draft RFQ pembelian secara otomatis jika stok menyentuh titik minimum.

### 7. Modul Karyawan (`hr` / Employees)
- **Master Data Pegawai**:
  - Data pekerjaan: Departemen, Jabatan/Posisi (*Job Position*), Manajer Langsung (*Manager*), Mentor (*Coach*), dan Lokasi Kerja.
  - Data personal terlindungi: Alamat tempat tinggal, kontak darurat, status pernikahan, nomor identitas kependudukan (KTP/Paspor), dan rekening bank penggajian.
- **Visualisasi Bagan Organisasi**:
  - Tampilan hierarki manajerial (*Organization Chart*) berbasis relasi atasan-bawahan.
- **Manajemen Departemen & Posisi Kerja**:
  - Struktur hierarki divisi perusahaan dan standarisasi tanggung jawab jabatan.
- **Rencana Orientasi & Pelepasan (Onboarding & Offboarding Plans)**:
  - Rangkaian tugas otomatis yang dibebankan ke berbagai staf terkait saat karyawan baru masuk atau mengundurkan diri.
- **Kredensial Akses Kasir**:
  - Penyimpanan PIN kasir dan barcode kartu identitas pegawai untuk login cepat pada terminal POS.

---

## B. User Roles & Permissions

Struktur otorisasi Odoo membagi kewenangan pengguna ke dalam grup fungsional (`res.groups`) yang dikombinasikan dengan pembatasan data tingkat baris (*Record Rules / Row-Level Security*).

### 1. Matriks Kewenangan Grup Pengguna

| Modul | Identifier Grup | Deskripsi Hak Akses |
| :--- | :--- | :--- |
| **Kontak** | `base.group_user` | Melihat direktori kontak, membuat kontak baru, mengedit data operasional dasar. |
| | `base.group_partner_manager` | Mengonfigurasi batasan piutang kredit, data perbankan, dan master data rekanan. |
| **Dashboard**| `spreadsheet_dashboard.group_spreadsheet_dashboard_user` | Mengakses dashboard visual dan berinteraksi dengan filter global. |
| | `spreadsheet_dashboard.group_spreadsheet_dashboard_manager` | Membuat dashboard baru, mengedit formula spreadsheet, dan membagikan dokumen. |
| **POS** | `point_of_sale.group_pos_user` | Membuka sesi kasir yang ditugaskan, memproses transaksi jual-beli, cetak struk. |
| | `point_of_sale.group_pos_manager` | Konfigurasi terminal kasir, otorisasi diskon manual, hapus antrean, audit sesi kasir. |
| **Penagihan**| `account.group_account_readonly` | Hanya melihat daftar faktur, rincian pembayaran, dan laporan status penagihan. |
| | `account.group_account_invoice` | Membuat, mengedit draf, dan memvalidasi faktur pelanggan serta tagihan vendor. |
| | `account.group_account_user` | Mendaftarkan pembayaran kas/bank, rekonsiliasi pembayaran, dan entri penyesuaian. |
| | `account.group_account_manager` | Menutup periode buku (*lock date*), mengonfigurasi bagan akun (CoA) dan aturan pajak. |
| **Pembelian**| `purchase.group_purchase_user` | Membuat draft RFQ, mencetak penawaran, mengirim email RFQ ke pemasok. |
| | `purchase.group_purchase_manager` | Konfirmasi Purchase Order bernilai besar, membatalkan PO, setelan master vendor. |
| **Stok** | `stock.group_stock_user` | Memproses dokumen penerimaan, pengiriman, transfer internal, dan stock opname. |
| | `stock.group_stock_manager` | Konfigurasi gudang dan lokasi, rute logistik, aturan reordering, pembatalan picking. |
| **Karyawan** | `hr.group_hr_user` | Mengelola data karyawan publik, struktur departemen, dan perencanaan onboarding. |
| | `hr.group_hr_manager` | Mengakses informasi sensitif (rekening, data identitas, catatan resign, kontrak). |

### 2. Aturan Pembatasan Baris Data (Record Rules)
1. **Multi-Company Isolation**:
   Setiap entitas transaksi (`account.move`, `purchase.order`, `stock.picking`, `pos.order`) memiliki atribut `company_id`. Aturan record rule menambahkan klausa SQL secara dinamis:
   `WHERE company_id IS NULL OR company_id IN (daftar_id_perusahaan_aktif_pengguna)`
   Hal ini menjamin pengguna tidak dapat membaca atau memodifikasi transaksi milik entitas cabang lain tanpa izin.
2. **Isolasi Data Pribadi Pegawai**:
   Data model `hr.employee` dibatasi ketat: pengguna umum hanya dapat membaca model publik `hr.employee.public` (nama, foto, jabatan, email kerja), sedangkan data lengkap hanya dapat dibaca oleh pemilik akun bersangkutan dan grup HR Officer ke atas.
3. **Validasi Sesi Kasir POS**:
   Kasir biasa hanya dapat memanipulasi order yang terhubung langsung dengan sesi yang dibuka atas namanya dan dalam kondisi sesi terbuka (`state = 'opened'`).

---

## C. Page / Screen Inventory & Struktur Navigasi

Aplikasi menggunakan navigasi berbasis hierarki menu (`ir.ui.menu`):
- **Level 1**: Main App Switcher (Grid modul di bar navigasi utama).
- **Level 2**: Navbar Menu Kategori (Daftar kategori horizontal di header atas).
- **Level 3**: Dropdown Submenu.
- **Level 4**: Tampilan Kerja Data (*List*, *Kanban*, *Form*, *Pivot*, *Graph*).

```
Main App Switcher
|-- Kontak
|   `-- Contacts (Kanban / List / Form / Hierarchy)
|-- Dashboard
|   `-- Spreadsheets (Interactive Grid Dashboard)
|-- Point of Sale
|   |-- Orders
|   |   |-- Orders (List / Form)
|   |   |-- Sessions (List / Form)
|   |   `-- Payments (List)
|   |-- Products
|   |   |-- Products (Kanban / List / Form)
|   |   |-- Product Combos (List / Form)
|   |   `-- Price Lists (List / Form)
|   |-- Reporting (Orders Analysis: Pivot / Graph)
|   `-- Configuration (Settings, POS Terminals, Payment Methods)
|-- Penagihan (Invoicing)
|   |-- Customers
|   |   |-- Invoices (List / Form)
|   |   |-- Credit Notes (List / Form)
|   |   `-- Payments (List / Form)
|   |-- Vendors
|   |   |-- Bills (List / Form)
|   |   |-- Refund Notes (List / Form)
|   |   `-- Payments (List / Form)
|   |-- Accounting
|   |   |-- Journal Entries (List / Form)
|   |   `-- Reconciliation Widget
|   |-- Reporting (Invoice Analysis, Aging Balance)
|   `-- Configuration (Chart of Accounts, Taxes, Payment Terms)
|-- Pembelian (Purchase)
|   |-- Orders
|   |   |-- Requests for Quotation (List / Form)
|   |   `-- Purchase Orders (List / Form)
|   |-- Products (Katalog Produk & Vendor Pricelists)
|   |-- Reporting (Purchase Analysis: Pivot / Graph)
|   `-- Configuration (Settings, Vendor Price Rules)
|-- Stok Persediaan (Inventory)
|   |-- Operations
|   |   |-- Transfers (Receipts, Deliveries, Internal)
|   |   |-- Physical Inventory (Stock Opname List)
|   |   `-- Scrap (List / Form)
|   |-- Products (Products, Lots/Serial Numbers, Packages)
|   |-- Reporting (Stock Valuation, Moves History)
|   `-- Configuration (Warehouses, Locations, Reordering Rules)
`-- Karyawan (Employees)
    |-- Employees (Kanban / List / Form / Org Chart)
    |-- Departments (Kanban / List / Form)
    `-- Configuration (Job Positions, Work Locations, Departure Reasons)
```

### Standar Tata Letak Layar (Screen Layout Standard)
1. **List / Kanban View dengan Search Bar**:
   - Header atas memuat breadcrumb navigasi, tombol Create (*New*), dan Search Box interaktif.
   - Search Box mendukung filter cepat (misal: "Draft", "My Orders"), grouping dinamis (misal: "Group by Vendor", "Group by Status"), dan pencarian teks bebas.
   - Paginasi data di kanan atas dengan format: `1-80 / 1420`.
2. **Form View Transaksi Dokumen**:
   - Bagian atas: Header status pipeline (misal: *Draft -> RFQ Sent -> Purchase Order*).
   - Tombol aksi utama (misal: *Confirm Order*, *Print*, *Cancel*).
   - Konten Form: Sheet kartu putih berisi judul/nomor dokumen, form header rekanan dan tanggal, tabel berulang (*One2many lines*) untuk rincian item barang, serta panel kalkulasi subtotal dan pajak di kanan bawah.
   - Sisi kanan/bawah: Komponen Chatter untuk log aktivitas, pengiriman pesan, dan lampiran berkas.
3. **Dedicated POS Interface (Single Page App)**:
   - Tampilan layar penuh tanpa reload halaman.
   - Panel Kiri (Orderline Pad): Daftar item yang dipilih, kuantitas, harga, diskon, subtotal, tombol Numpad virtual angka, dan tombol *Payment*.
   - Panel Kanan (Product Gallery): Bilah tab kategori produk di atas, kolom input pencarian instan, dan kisi (*grid*) kartu produk bergambar.
   - Layar Pembayaran (*Payment Screen*): Pilihan metode pembayaran, input nominal tunai, kalkulasi kembalian, dan tombol validasi nota.

---

## D. User Flows

### 1. Alur Pengadaan Barang ke Pembayaran (Purchase-to-Pay)

```
[ Purchase User ]        [ Purchase Manager ]       [ Warehouse Staff ]       [ Finance Officer ]
       |                          |                          |                         |
Buat Draft RFQ                    |                          |                         |
       |                          |                          |                         |
Kirim RFQ ke Vendor               |                          |                         |
       |                          |                          |                         |
Konfirmasi Negosiasi ----> Setujui & Konfirmasi PO           |                         |
                                  |                          |                         |
                                  +-------------------> Buat Dokumen SJ                |
                                                        Penerimaan Barang              |
                                                             |                         |
                                                        Cek Fisik & Validasi           |
                                                        (Stok Bertambah)               |
                                                             |                         |
                                                             +-------------------> Buat Draft Tagihan
                                                                                   Vendor (Bill)
                                                                                       |
                                                                                   Validasi 3-Way Match
                                                                                   (PO vs SJ vs Bill)
                                                                                       |
                                                                                   Posting Tagihan
                                                                                       |
                                                                                   Registrasi Pembayaran
                                                                                   (Status: Paid)
```

### 2. Alur Transaksi Kasir (Point of Sale Session Lifecycle)

```
[ Kasir ]                                              [ Terminal POS ]                  [ Server / Akuntansi ]
    |                                                          |                                    |
Buka Menu POS ----------------------------------------> Cek Sesi Sebelumnya                         |
    |                                                          |                                    |
Input Modal Awal Kas (Opening Balance) --------------> Simpan Status Sesi: Opened                  |
    |                                                          |                                    |
Pindai Barcode / Pilih Produk -----------------------> Tambah ke Cart                              |
    |                                                          |                                    |
Pilih Customer (Opsional) & Klik Payment ------------> Buka Layar Bayar                             |
    |                                                          |                                    |
Pilih Tunai / Kartu & Input Nominal -----------------> Validasi Transaksi                           |
    |                                                          |                                    |
Cetak Struk & Buka Laci Kas <-------------------------- Simpan Order ke LocalStorage ---------------> Sinkronisasi Order
    |                                                          |                                      ke Database
    |                                                          |                                            |
Shift Berakhir: Klik Close Session                             |                                            |
    |                                                          |                                            |
Hitung Fisik Kas Akhir (Closing Cash) ---------------> Komparasi Selisih (Difference)                      |
    |                                                          |                                            |
Konfirmasi Tutup Sesi -----------------------------------------------------------------------------> Posting Jurnal
                                                                                                      Pendapatan & Mutasi
                                                                                                      Stok Akhir Sesi
```

### 3. Alur Penagihan Pelanggan (Customer Invoicing Lifecycle)

```
[ Sales / Billing Staff ]                             [ Sistem / Ledger ]                [ Pelanggan ]
           |                                                   |                               |
Input Data Faktur Baru (Draft)                                 |                               |
- Pilih Pelanggan                                              |                               |
- Tambah Produk & Nilai Pajak                                  |                               |
- Tetapkan Termin Pembayaran (Payment Term)                    |                               |
           |                                                   |                               |
Klik Konfirmasi (Post Invoice) -----------------------> Terbitkan Nomor Urut Urut              |
           |                                            Posting Jurnal Piutang & Pajak         |
           |                                                   |                               |
Kirim via Email / Cetak Dokumen --------------------------------------------------------> Terima Tagihan
           |                                                   |                               |
           |<---------------------------------------------------------------------------- Bayar via Bank
           |                                                   |
Klik Register Payment --------------------------------> Alokasi Akun Kas/Bank
                                                        Rekonsiliasi Faktur
                                                        Status Berubah: "Paid"
```

---

## E. Database / Domain Model & Entity Relations

```
                             +-------------------+
                             |    res_partner    |<----------------------+
                             | (Kontak & Vendor) |                       |
                             +-------------------+                       |
                               | 1           ^ 1                         | 1
                               | M           | M                         | M
              +----------------+             +-----------------+         |
              |                              |                 |         |
              v                              |                 v         |
     +------------------+                    |        +------------------+
     |  purchase_order  |                    |        |   account_move   |
     +------------------+                    |        | (Faktur/Jurnal)  |
       | 1                                   |        +------------------+
       | M                                   |          | 1
       v                                     |          | M
+----------------------+                     |          v
| purchase_order_line  |                     |   +----------------------+
+----------------------+                     |   |  account_move_line   |
       | M                                   |   +----------------------+
       | 1                                   |          | M
       v                                     |          | 1
+----------------------+                     |          v
|   product_product    |<--------------------+   +----------------------+
|   (Varian Produk)    |                     |   |   account_account    |
+----------------------+                     |   +----------------------+
       ^ 1           ^ 1                     |
       | M           | M                     |
       |             +-----------------+     |
       |                               |     |
+----------------------+        +----------------------+
|      stock_move      |        |    pos_order_line    |
+----------------------+        +----------------------+
       | M                             | M
       | 1                             | 1
       v                               v
+----------------------+        +----------------------+
|    stock_picking     |        |      pos_order       |
|   (Surat Jalan)      |        |  (Transaksi Kasir)   |
+----------------------+        +----------------------+
                                       | 1
                                       | M
                                       v
                                +----------------------+
                                |     pos_payment      |
                                +----------------------+
```

### 1. Kamus Data & Relasi Entitas Inti

#### `res.partner` (Kontak)
| Kolom Database | Tipe Data | Deskripsi & Relasi |
| :--- | :--- | :--- |
| `id` | SERIAL PRIMARY KEY | Identifier unik kontak. |
| `name` | VARCHAR NOT NULL | Nama orang atau nama badan usaha. |
| `is_company` | BOOLEAN | `True` jika entitas berbentuk perusahaan, `False` jika individu. |
| `parent_id` | INTEGER | Many2one -> `res.partner` (perusahaan induk jika berupa kontak staf). |
| `type` | VARCHAR | Jenis alamat: `contact`, `invoice`, `delivery`, `other`, `private`. |
| `street`, `city`, `zip` | VARCHAR | Alamat fisik lokasi rekanan. |
| `email`, `phone`, `mobile` | VARCHAR | Jalur komunikasi resmi. |
| `vat` | VARCHAR | Nomor identifikasi pajak / NPWP. |
| `property_account_receivable_id` | INTEGER | Many2one -> `account.account` (Akun piutang default). |
| `property_account_payable_id` | INTEGER | Many2one -> `account.account` (Akun hutang default). |
| `company_id` | INTEGER | Many2one -> `res.company` (Multi-company partition). |

#### `product.template` & `product.product` (Katalog Produk)
- `product.template`: Konfigurasi global produk (nama, deskripsi, kategori umum).
- `product.product`: Entitas varian produk yang dapat dibeli, dijual, dan disimpan (memiliki barcode spesifik dan harga unik).

| Kolom Database | Tipe Data | Deskripsi & Relasi |
| :--- | :--- | :--- |
| `id` | SERIAL PRIMARY KEY | Identifier unik varian produk. |
| `product_tmpl_id` | INTEGER NOT NULL | Many2one -> `product.template`. |
| `barcode` | VARCHAR UNIQUE | Kode batang untuk scanner (EAN13, Code128, GS1). |
| `default_code` | VARCHAR | Nomor SKU / Kode internal produk. |
| `detailed_type` | VARCHAR NOT NULL | `consu` (Konsumsi), `product` (Stok Fisik), `service` (Jasa). |
| `list_price` | NUMERIC(16,2) | Harga jual dasar kepada pelanggan. |
| `standard_price` | NUMERIC(16,2) | Biaya pokok pembelian / HPP dasar. |
| `uom_id` | INTEGER NOT NULL | Many2one -> `uom.uom` (Satuan dasar produk). |
| `available_in_pos` | BOOLEAN | Penanda apakah produk diizinkan tampil pada kasir POS. |

#### `purchase.order` & `purchase.order.line` (Pembelian)
- **`purchase.order` (Header)**:
  - `id`: PK.
  - `name`: VARCHAR (Nomor urut dokumen, misal: `PO00014`).
  - `partner_id`: FK -> `res.partner` (Pemasok barang).
  - `state`: VARCHAR (`draft`, `sent`, `purchase`, `done`, `cancel`).
  - `date_order`: TIMESTAMP (Tanggal konfirmasi order).
  - `amount_untaxed`, `amount_tax`, `amount_total`: NUMERIC(16,2).
  - `picking_type_id`: FK -> `stock.picking.type` (Gudang tujuan penerimaan barang).
- **`purchase.order.line` (Baris Rincian)**:
  - `order_id`: FK -> `purchase.order`.
  - `product_id`: FK -> `product.product`.
  - `product_qty`: NUMERIC (Kuantitas yang diminta).
  - `qty_received`: NUMERIC (Kuantitas fisik yang telah diterima di gudang).
  - `qty_invoiced`: NUMERIC (Kuantitas yang telah dibukukan di tagihan vendor).
  - `price_unit`: NUMERIC (Harga satuan beli yang disepakati).

#### `stock.picking`, `stock.move`, `stock.quant` (Manajemen Inventaris)
- **`stock.location`**: Representasi lokasi (hierarkis dengan `parent_path`).
  - `usage`: `internal` (Gudang nyata), `customer` (Pelanggan), `supplier` (Pemasok), `inventory` (Penyesuaian stok), `production` (Produksi).
- **`stock.picking`**:
  - `name`: VARCHAR (Nomor dokumen, misal: `WH/IN/00021` atau `WH/OUT/00010`).
  - `picking_type_id`: FK -> `stock.picking.type` (Jenis operasi logistik).
  - `location_id`: FK -> `stock.location` (Lokasi asal).
  - `location_dest_id`: FK -> `stock.location` (Lokasi tujuan).
  - `state`: `draft`, `waiting`, `confirmed`, `assigned` (Siap/Tersedia), `done`, `cancel`.
- **`stock.move`**:
  - `picking_id`: FK -> `stock.picking`.
  - `product_id`: FK -> `product.product`.
  - `product_uom_qty`: Kuantitas rencana.
  - `quantity`: Kuantitas realisasi yang telah divalidasi.
- **`stock.quant`**:
  - Snapshot saldo kuantitas per produk per lokasi: `product_id`, `location_id`, `quantity` (On Hand), `reserved_quantity` (Terkunci untuk order).

#### `account.move` & `account.move.line` (Faktur & Entri Akuntansi)
- **`account.move` (Header Dokumen & Jurnal)**:
  - `name`: VARCHAR (Nomor urut faktur/jurnal, misal: `INV/2026/00045`).
  - `move_type`: `out_invoice` (Faktur Penjualan), `out_refund` (Retur Penjualan), `in_invoice` (Tagihan Pembelian), `in_refund` (Retur Pembelian), `entry` (Jurnal Umum).
  - `partner_id`: FK -> `res.partner`.
  - `state`: `draft`, `posted`, `cancel`.
  - `payment_state`: `not_paid`, `in_payment`, `paid`, `partial`.
  - `amount_total`: Nilai total bruto transaksi.
- **`account.move.line` (Buku Besar Rincian Debit/Kredit)**:
  - `move_id`: FK -> `account.move`.
  - `account_id`: FK -> `account.account` (Kode akun rekening akuntansi).
  - `debit`: NUMERIC (Nilai debit).
  - `credit`: NUMERIC (Nilai kredit).
  - `reconciled`: BOOLEAN (Indikator apakah baris piutang/hutang ini sudah terlunasi).

#### `pos.config`, `pos.session`, `pos.order`, `pos.payment` (Point of Sale)
- **`pos.session`**:
  - `config_id`: FK -> `pos.config` (Terminal kasir).
  - `user_id`: FK -> `res.users` (Kasir yang bertugas).
  - `state`: `opening_control`, `opened`, `closing_control`, `closed`.
  - `cash_register_balance_start`: Saldo uang kas awal.
  - `cash_register_balance_end_real`: Hasil hitung kas fisik akhir shift.
- **`pos.order`**:
  - `pos_reference`: VARCHAR (Nomor struk kasir unik).
  - `session_id`: FK -> `pos.session`.
  - `partner_id`: FK -> `res.partner` (Pelanggan, opsional).
  - `amount_total`: Total tagihan transaksi.
- **`pos.payment`**:
  - `pos_order_id`: FK -> `pos.order`.
  - `payment_method_id`: FK -> `pos.payment_method` (Tunai, Kartu, QRIS).
  - `amount`: Nilai nominal pembayaran pada baris tersebut.

#### `hr.employee` (Karyawan)
- `id`: PK.
- `name`: VARCHAR (Nama lengkap pegawai).
- `department_id`: FK -> `hr.department`.
- `parent_id`: FK -> `hr.employee` (Manajer / atasan langsung).
- `job_id`: FK -> `hr.job` (Posisi jabatan).
- `user_id`: FK -> `res.users` (Akun sistem jika memiliki hak akses aplikasi).
- `pin`: VARCHAR (PIN otorisasi kasir POS).
- `identification_id`: VARCHAR (Nomor KTP/Paspor).

---

## F. API & RPC Inventory

Arsitektur komunikasi klien-ke-server menggunakan protokol **JSON-RPC 2.0** melalui metode HTTP POST dengan format payload standar:

### 1. Endpoint Otentikasi
- **URL**: `POST /web/session/authenticate`
- **Tujuan**: Memverifikasi kredensial pengguna, membuka sesi HTTP, dan mengembalikan data profil pengguna serta hak akses perusahaan.
- **Payload Request**:
  ```json
  {
    "jsonrpc": "2.0",
    "method": "call",
    "params": {
      "db": "database_name",
      "login": "admin@example.com",
      "password": "user_password"
    }
  }
  ```
- **Response**: Cookie `session_id` pada HTTP Header, dan objek JSON `result` berisi metadata pengguna.

### 2. Universal Data Endpoint (`call_kw`)
- **URL**: `POST /web/dataset/call_kw`
- **Tujuan**: Gerbang universal untuk seluruh interaksi data (CRUD, eksekusi tombol alur kerja, dan kalkulasi dinamis).
- **Struktur Payload Universal**:
  ```json
  {
    "jsonrpc": "2.0",
    "method": "call",
    "params": {
      "model": "nama.model",
      "method": "nama_metode",
      "args": [],
      "kwargs": {}
    }
  }
  ```

#### Metode Standar yang Dipanggil melalui `call_kw`
1. **`search_read` (Mengambil Koleksi Data untuk List/Kanban View)**:
   ```json
   {
     "model": "purchase.order",
     "method": "search_read",
     "args": [[["state", "=", "purchase"]]],
     "kwargs": {
       "fields": ["name", "partner_id", "date_order", "amount_total", "state"],
       "limit": 80,
       "offset": 0,
       "order": "date_order desc"
     }
   }
   ```
2. **`web_read` (Mengambil Detail Dokumen Tunggal untuk Form View)**:
   ```json
   {
     "model": "account.move",
     "method": "web_read",
     "args": [[45]],
     "kwargs": {
       "specification": {
         "name": {},
         "partner_id": {"fields": {"name": {}}},
         "invoice_line_ids": {"fields": {"product_id": {}, "quantity": {}, "price_subtotal": {}}}
       }
     }
   }
   ```
3. **`onchange` (Simulasi Perubahan Form Interaktif di Memori Klien)**:
   - Dipanggil saat pengguna mengganti suatu field (misal: memilih Partner) sebelum form disimpan, untuk mengkalkulasi field turunan (pajak default, alamat, akun piutang).
4. **Eksekusi Tombol Aksi Dokumen**:
   - `purchase.order -> button_confirm`: Memvalidasi RFQ menjadi Purchase Order.
   - `stock.picking -> button_validate`: Memvalidasi penerimaan/pengiriman barang gudang.
   - `account.move -> action_post`: Memposting faktur ke buku besar akuntansi.

### 3. Endpoint Khusus Point of Sale
- **`POST /pos/load_data`**:
  Mengunduh seluruh katalog produk kasir, daftar harga, kategori produk, data pajak, dan setelan terminal kasir dalam satu payload besar terkompresi saat antarmuka POS dibuka.
- **`POST /pos/create_from_ui`**:
  Mengirimkan sekumpulan transaksi order kasir secara batch dari memori lokal browser ke server untuk dibuatkan entitas `pos.order`, memotong stok gudang, dan mencatat pembayaran.
- **`POST /pos/close_session`**:
  Mengirimkan rekapitulasi hitungan fisik kas akhir shift untuk menutup sesi kasir dan membukukan entri jurnal ringkasan.

---

## G. Business Rules & Validasi

1. **Prinsip Keseimbangan Debit-Kredit Akuntansi**:
   - Setiap entitas `account.move` yang diposting (`state = 'posted'`) wajib memenuhi kriteria matematis:
     $$\sum \text{Debit} - \sum \text{Kredit} = 0$$
   - Jika terdapat perbedaan 1 unit desimal terkecil sekalipun, server melemparkan `UserError` (*The move is not balanced*) dan menolak penyimpanan transaksi.
2. **Imutabilitas Transaksi Terposting (Posted Immutability)**:
   - Dokumen berstatus `posted` (pada faktur) atau `done` (pada pergerakan barang) terkunci secara permanen. Pengguna dilarang mengubah baris item atau nilai transaksi secara langsung.
   - Perubahan hanya dapat dilakukan melalui penerbitan dokumen pembalik (*Reversal / Credit Note / Return Transfer*).
3. **Validasi 3-Way Matching pada Pembelian**:
   - Pada konfigurasi kontrol berbasis penerimaan (*Received Quantities*): kuantitas pada baris tagihan vendor tidak boleh melebihi kuantitas yang telah berstatus divalidasi masuk oleh bagian gudang (`qty_invoiced <= qty_received`). Jika melanggar, sistem memunculkan peringatan ketidakcocokan (*Matching Exception*).
4. **Integritas Penyesuaian Kas POS (Cash Control Discrepancy)**:
   - Nilai selisih kas dihitung dengan formula:
     $$\text{Selisih} = \text{Kas Fisik Dihitung} - (\text{Kas Awal} + \text{Penerimaan Kas Bersih})$$
   - Jika kasir menutup sesi dengan status selisih tidak nol, sistem secara otomatis menerbitkan entri jurnal koreksi yang dialokasikan ke Akun Laba/Rugi Selisih Kas (*Cash Difference Gain/Loss Account*).
5. **Reservasi dan Penanganan Kekurangan Stok**:
   - Sistem menolak validasi pengiriman barang keluar jika kuantitas stok yang tersedia (*Available Quantity = On Hand - Reserved*) tidak mencukupi, kecuali jika hak akses pengguna memiliki wewenang khusus untuk memicu stok negatif.
   - Pengiriman sebagian barang wajib memecah dokumen menjadi *Backorder* untuk menjaga auditabilitas sisa barang yang belum terkirim.

---

## H. External Integrations & Hardware Protocols

1. **Perangkat Keras Kasir (POS Hardware Layer)**:
   - **Thermal Receipt Printer**: Protokol langsung ESC/POS melalui koneksi Ethernet/jaringan (Port 9100) atau komunikasi kabel via USB WebSerial API browser.
   - **Barcode Scanner**: Penangkapan input pemindai melalui deteksi kecepatan input keyboard (*keystroke timing detection* < 50ms per karakter untuk membedakan ketikan manusia vs laser scanner) serta penguraian data format GS1-128.
   - **Laci Kasir (Cash Drawer)**: Pemicuan sinyal pulsa elektromagnetik (*drawer kick*) yang dikirimkan melalui koneksi RJ11/RJ12 dari port printer kasir.
2. **Terminal Pembayaran Elektronik (Payment Terminals)**:
   - Integrasi komunikasi dua arah dengan mesin EDC / Payment Terminal (Stripe Terminal, Adyen, Pax) melalui webhook lokal atau API cloud.
3. **Format Dokumen Elektronik & Perpajakan (EDI)**:
   - Standar pertukaran faktur elektronik terstruktur berbasis UBL 2.1 (Universal Business Language), Peppol BIS Billing 3.0, Factur-X, dan e-Faktur.
4. **Protokol Email (SMTP/IMAP)**:
   - Pengiriman dokumen penawaran dan faktur via SMTP; penangkapan balasan email pelanggan via IMAP untuk ditempelkan otomatis pada riwayat chatter dokumen terkait.

---

## I. Authentication & Authorization Architecture

1. **Manajemen Sesi**:
   - Sesi klien dikenali melalui kuki `session_id` yang terikat pada data pengguna di sisi server.
   - Perlindungan serangan *Cross-Site Request Forgery (CSRF)* menggunakan validasi `csrf_token` pada setiap mutasi data bertipe HTTP POST/form.
2. **Penyimpanan Password**:
   - Kata sandi pengguna dienkripsi menggunakan algoritma **PBKDF2-SHA512** dengan 600.000 putaran iterasi hashing dan garam (*salt*) acak per pengguna.
3. **Model Otorisasi Berlapis (Three-Tier Authorization)**:
   - **Tingkat Antarmuka (UI Visibility)**: Visibilitas menu dan tombol aksi ditentukan oleh atribut `groups` pada definisi view XML.
   - **Tingkat Akses Tabel Model (`ir.model.access`)**: Mengatur hak akses dasar tabel database: *Perm Read*, *Perm Write*, *Perm Create*, *Perm Unlink (Delete)* berdasarkan grup pengguna.
   - **Tingkat Baris Data (`ir.rule`)**: Penambahan klausa `WHERE` pada query database SQL secara otomatis berdasarkan kepemilikan data (misal: hanya data buatan pengguna sendiri, atau data milik perusahaan/cabang yang sedang aktif).

---

## J. Important Technical Behavior

1. **Arsitektur Frontend (OWL - Odoo Web Library)**:
   - Menggunakan sistem komponen reaktif berbasis Javascript modern (OWL) dengan struktur virtual rendering mirip gabungan React dan Vue.
   - State management menggunakan objek reaktif berbasis Javascript Proxy: perubahan nilai objek data secara otomatis memicu pembaruan DOM pada komponen yang terikat.
   - Aplikasi POS beroperasi penuh sebagai *Single Page Application (SPA)* independen yang menyimpan seluruh katalog produk dalam memori dan IndexedDB lokal untuk meniadakan latensi transaksi di kasir.
2. **Mekanisme Kolom Terhitung ORM (Computed Fields & Dirty Tracking)**:
   - Kolom yang nilainya diturunkan dari perhitungan field lain didefinisikan dengan dekorator dependensi `@api.depends('relasi_ids.harga')`.
   - Engine ORM menerapkan *dirty tracking*: perhitungan ulang dan pembaruan database hanya dieksekusi jika field yang menjadi dependensinya mengalami perubahan nilai.
3. **Penyimpanan Lampiran Berkas (Filestore Handling)**:
   - Berkas fisik gambar produk, PDF faktur, dan lampiran dokumen (`ir.attachment`) tidak disimpan sebagai data mentah (BLOB/bytea) di dalam database SQL untuk mencegah pembengkakan ukuran database.
   - Berkas disimpan di sistem direktori lokal (*filestore*) menggunakan penamaan berbasis hash kriptografis SHA-1 dari konten berkas tersebut. Sistem ini secara otomatis mencegah penyimpanan berkas duplikat (*content-addressable de-duplication*).
4. **Penjadwal Tugas Latar Belakang (Asynchronous Cron Scheduler)**:
   - Eksekusi tugas berkala ditangani oleh tabel `ir.cron` yang diperiksa secara periodik oleh thread scheduler:
     - Pengecekan ambang batas stok dan pembuatan RFQ otomatis.
     - Pengiriman antrean email massal.
     - Penutupan sesi transaksi kadaluarsa.
5. **Event Bus Real-time (`addons/bus`)**:
   - Memanfaatkan protokol WebSocket (dengan fallback ke HTTP long-polling) untuk mengirimkan notifikasi asinkron dari server ke klien (misal: pembaruan status transfer stok, notifikasi pesan chatter, atau sinkronisasi pemesanan multi-kasir).

---

## K. Potential Edge Cases yang Ditangani

1. **Perlombaan Reservasi Stok Terakhir (Race Condition)**:
   - Saat dua pesanan mencoba memesan 1 unit produk terakhir secara bersamaan, sistem menerapkan mekanisme penguncian baris database tingkat rendah (`SELECT ... FOR UPDATE` pada tabel `stock_quant`) untuk mencegah stok bernilai negatif akibat transaksi bersamaan.
2. **Kompensasi Pembulatan Desimal Pajak & Mata Uang**:
   - Pada kalkulasi pajak per baris (*Tax per Line*) vs total pajak per dokumen (*Tax per Total*), sering timbul selisih 1 sen akibat pembulatan. Odoo menyediakan pengaturan metode pembulatan (*Round per Line* vs *Round Globally*) untuk memastikan dokumen konsisten dengan ketentuan otoritas pajak lokal.
3. **Pembayaran Lebih (Overpayment) & Pembayaran Menggantung**:
   - Jika pembayaran yang diterima melampaui nilai total faktur, saldo lebih dicatat sebagai pembayaran terbuka (*Open Credit Balance*) yang dapat digunakan sebagai pemotong tagihan pelanggan di masa mendatang.
4. **Fluktuasi Kurs Transaksi Multi-Mata Uang**:
   - Jika PO disepakati dalam mata uang asing (USD) pada kurs A, barang diterima pada kurs B, dan tagihan dibayar pada kurs C, sistem secara otomatis membukukan selisih fluktuasi nilai tersebut ke akun Selisih Kurs (*Realized Exchange Gain/Loss*).
5. **Resolusi Konflik Transaksi POS Offline**:
   - Jika terminal POS memproses puluhan transaksi saat internet mati, penomoran struk lokal disusun dengan format unik per terminal kasir (`Order-TerminalID-SessionID-Sequence`) guna mencegah tabrakan nomor unik dokumen (*Primary Key Collision*) saat transaksi disinkronkan kembali ke database server.

---

## L. Rekomendasi Batasan Ruang Lingkup untuk Implementasi Ulang

Jika Anda membangun ulang sistem ini dari nol pada stack teknologi baru, beberapa keputusan arsitektur berikut disarankan untuk disederhanakan pada tahap awal:

1. **Sederhanakan Topologi Pergudangan**:
   - Modul `stock` Odoo mendukung arsitektur multi-gudang, multi-lokasi rak, rute multi-langkah (*Cross-docking*, *Pick-Pack-Ship*), dan pelacakan lot/serial number. Untuk versi pertama sistem baru Anda, gunakan arsitektur **Single/Multi-Warehouse dengan Lokasi Sederhana** tanpa perlu mengimplementasikan *Push/Pull Logistics Rule Engine* yang rumit.
2. **Fokus pada Billing & Invoice (Bukan Full Ledger Accounting)**:
   - Modul `account` Odoo mencakup mesin buku besar akuntansi ganda lengkap dengan neraca dan rekonsiliasi bank otomatis. Jika kebutuhan utama Anda adalah operasional bisnis, fokuskan pembangunan pada pencatatan **Faktur Penjualan, Tagihan Pemasok, dan Buku Kas/Bank Masuk-Keluar sederhana** tanpa perlu membuat seluruh laporan keuangan akuntansi kompleks di awal.
3. **POS Standalone API Client**:
   - Bangun antarmuka kasir sebagai Single Page Application (SPA) modern yang berkomunikasi melalui REST API atau GraphQL yang bersih, menggunakan IndexedDB untuk menyimpan cache katalog produk dan antrean transaksi lokal saat koneksi internet terputus.

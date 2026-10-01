# Spesifikasi Fitur Lengkap (Feature Inventory & Specifications)

Dokumen ini mendefinisikan rincian seluruh fitur fungsional untuk 7 modul inti yang akan dibangun pada sistem baru. Setiap fitur dirancang berdasarkan perilaku operasional (*behavior*) aplikasi bisnis terintegrasi.

---

## 1. Modul Kontak (Contacts Management)

### F-CON-01: Direktori Kontak Terpadu (Unified Partner Directory)
- **Deskripsi**: Pusat data tunggal untuk seluruh pihak ketiga yang berinteraksi dengan bisnis (Pelanggan, Pemasok, Vendor Eksternal, dan Kontak Pribadi).
- **Tipe Entitas**:
  - `Company`: Entitas badan usaha / organisasi hukum.
  - `Individual`: Entitas orang perorangan. Kontak perorangan dapat berdiri sendiri (*standalone*) atau terafiliasi dengan entitas perusahaan induk (*child contact*).
- **Atribut Data Utama**:
  - Nama Lengkap / Nama Badan Usaha (Wajib).
  - Tipe Alamat: *Default Contact*, *Invoice Address*, *Delivery Address*, *Private Address*.
  - Alamat Lengkap: Jalan, Kota, Provinsi/Negara Bagian, Kode Pos, Negara.
  - Kontak Komunikasi: Email, Nomor Telepon, Nomor Handphone / WhatsApp, Website.
  - Legalitas & Fiskal: Nomor NPWP / Tax ID, Penanda Posisi Fiskal Pajak.
  - Keuangan Rekanan: Rekening Bank Rekanan (Nama Bank, Nomor Rekening, Pemilik Rekening), Termin Pembayaran Standar (Net 30, COD, dll).
- **Behavior & Logika**:
  - Jika `is_company` bernilai `False` dan memiliki `parent_id`, maka alamat default kontak akan diwarisi otomatis dari perusahaan induknya jika tidak diisi secara spesifik.
  - Kolom `supplier_rank` dan `customer_rank` bertambah secara otomatis berdasarkan riwayat transaksi yang pernah dibuat bersama rekanan tersebut.

### F-CON-02: Manajemen Multi-Alamat per Rekanan
- **Deskripsi**: Kemampuan menambahkan lebih dari satu alamat untuk satu rekanan bisnis yang sama.
- **Kasus Penggunaan**:
  - Sebuah perusahaan retail memiliki Kantor Pusat (alamat penagihan faktur) dan 3 cabang gudang penerimaan (alamat pengiriman surat jalan barang).
- **Behavior**:
  - Saat membuat Faktur Penjualan, sistem otomatis memilih alamat yang bertipe `invoice`.
  - Saat membuat Surat Jalan Pengiriman Barang (*Delivery Order*), sistem otomatis memilih alamat yang bertipe `delivery`.

### F-CON-03: Riwayat Transaksi & Log Terintegrasi (Smart Buttons & Chatter)
- **Deskripsi**: Tampilan ringkasan metrik transaksi langsung pada kartu profil rekanan.
- **Komponen Ringkasan (Smart Counters)**:
  - Jumlah total PO yang pernah dibuat untuk vendor ini.
  - Jumlah total Faktur Penjualan dan total piutang yang belum terbayar.
  - Nilai total belanja kasir (POS) yang terkait dengan pelanggan ini.
- **Log Interaksi**: Catatan riwayat pembuatan kontak, perubahan status, dan catatan internal yang hanya terlihat oleh staf internal.

---

## 2. Modul Dashboard & Analitik (Dashboard & Analytics)

### F-DSH-01: Kartu Metrik Kinerja Utama (KPI Summary Cards)
- **Deskripsi**: Tampilan kartu metrik ringkasan di bagian atas dashboard dengan perbandingan performa.
- **Metrik Utama yang Ditampilkan**:
  - **Total Penjualan Hari Ini & Bulan Ini**: Nilai bruto transaksi kasir dan faktur yang telah divalidasi.
  - **Pesanan Pembelian Aktif**: Jumlah PO yang sedang menunggu kedatangan barang di gudang.
  - **Tagihan Jatuh Tempo**: Akumulasi nilai piutang pelanggan dan hutang vendor yang melewati tanggal batas jatuh tempo.
  - **Peringatan Stok Kritis**: Jumlah item produk yang kuantitas fisiknya berada di bawah batas minimum (*Reordering Point*).
- **Behavior**:
  - Setiap kartu metrik dapat diklik untuk langsung mengarahkan pengguna ke halaman daftar transaksi terkait yang telah terfilter secara otomatis.

### F-DSH-02: Grafik & Analisis Agregasi Data
- **Deskripsi**: Visualisasi tren dan distribusi transaksi dalam bentuk diagram batang, garis, dan lingkaran.
- **Tipe Visualisasi**:
  - Tren Penjualan Harian / Bulanan (Line Chart).
  - Produk Terlaris berdasarkan Kuantitas dan Nilai Omzet (Bar Chart Top 10).
  - Komposisi Metode Pembayaran Kasir: Tunai vs Non-Tunai (Donut Chart).
  - Beban Pengeluaran per Kategori Pemasok (Stacked Bar Chart).

### F-DSH-03: Filter Global Dinamis
- **Deskripsi**: Bilah kontrol filter di tingkat header dashboard untuk membatasi cakupan data analitik secara instan.
- **Parameter Filter**:
  - Rentang Waktu: Hari Ini, Minggu Ini, Bulan Ini, Kuartal Berjalan, Tahun Berjalan, atau Custom Date Range.
  - Unit Cabang / Perusahaan: Pemilihan toko/cabang tertentu pada sistem multi-outlet.
  - Kategori Produk atau Rekanan Spesifik.
- **Behavior**:
  - Perubahan nilai pada filter global secara langsung memicu kueri agregasi ulang ke seluruh widget grafik dan kartu KPI tanpa perlu melakukan penyegaran (*refresh*) seluruh halaman.

---

## 3. Modul Point of Sale (POS)

### F-POS-01: Manajemen Sesi Kasir & Kontrol Arus Kas (Session & Cash Control)
- **Deskripsi**: Pengendalian giliran kerja (shift) kasir fisik dari pembukaan laci kas hingga penutupan dan audit keuangan harian.
- **Alur Kerja Sesi**:
  1. **Pembukaan Sesi (Opening Control)**:
     - Kasir memilih terminal kasir dan login menggunakan kredensial atau PIN 4 digit.
     - Kasir memasukkan rincian uang modal awal (misal: lembaran uang koin dan kertas receh).
     - Status sesi berubah menjadi `Opened`.
  2. **Operasional Berjalan**:
     - Sistem mencatat seluruh aliran masuk kas dari pesanan belanja.
     - Staf kasir dapat mengeksekusi fitur **Cash In** (misal: penambahan modal tengah hari) atau **Cash Out** (misal: pembayaran biaya operasional kebersihan lokal dari laci kasir).
  3. **Penutupan Sesi (Closing Control)**:
     - Kasir menghitung fisik uang tunai di laci kas dan menginput total nominal akhir (*Counted Cash*).
     - Sistem menghitung nilai yang seharusnya ada (*Theoretical Cash*) berdasarkan formula:
       $$\text{Theoretical} = \text{Opening} + \text{Cash Payments} + \text{Cash In} - \text{Cash Out}$$
     - Sistem menampilkan selisih kas (*Difference*).
     - Kasir dan Manajer mengonfirmasi penutupan; sistem mengunci sesi menjadi `Closed` dan membukukan mutasi keuangan serta mutasi stok.

### F-POS-02: Antarmuka Kasir Cepat (Touchscreen & Fast Barcode Cart)
- **Deskripsi**: Antarmuka Single Page Application (SPA) yang dirancang untuk kecepatan transaksi maksimum.
- **Fitur Antarmuka**:
  - **Navigasi Kategori**: Bilah tab horizontal kategori produk hierarkis.
  - **Pencarian Instan**: Input pencarian real-time berdasarkan nama, SKU, atau barcode produk.
  - **Barcode Scanner Engine**: Listener keyboard berkecepatan tinggi yang secara otomatis mendeteksi pemindaian barcode tanpa mengharuskan kursor aktif berada di kolom input tertentu.
  - **Multi-Order Tabs**: Kasir dapat membuka pesanan antrean kedua atau ketiga saat pelanggan pertama masih mengambil barang tambahan, lalu beralih kembali ke pesanan awal tanpa kehilangan item.
  - **Numpad Interaktif**: Tombol kontrol virtual untuk memodifikasi kuantitas item (+/-), mengubah harga satuan (jika authorized), dan menerapkan diskon persentase.

### F-POS-03: Pembayaran & Cetak Struk (Multi-Payment & Thermal Printing)
- **Deskripsi**: Layar pemrosesan pembayaran belanja dengan berbagai opsi metode pembayaran.
- **Fitur Pembayaran**:
  - **Split Payment**: Transaksi dapat dibayar menggunakan lebih dari satu metode bayar (misal: total belanja Rp 150.000 dibayar tunai Rp 50.000 dan kartu debit Rp 100.000).
  - **Kalkulasi Kembalian (Change Due)**: Penghitungan otomatis uang kembalian untuk pembayaran tunai dengan tombol pintas nominal uang pas (*quick cash buttons*).
  - **Aturan Pembulatan Kas (Cash Rounding)**: Pembulatan nilai akhir transaksi tunai ke kelipatan tertentu (misal: pembulatan ke kelipatan Rp 100 atau Rp 500 terdekat).
  - **Cetak Struk Otomatis**: Integrasi langsung dengan printer thermal (ESC/POS 58mm / 80mm) untuk mencetak struk belanja dan pemicuan pulsa pembuka laci kasir (*cash drawer kick*).

### F-POS-04: Ketahanan Mode Terputus (Offline Resilience Engine)
- **Deskripsi**: Menjamin terminal kasir tetap dapat melayani penjualan saat koneksi internet atau server pusat terputus.
- **Behavior**:
  - Seluruh master produk, harga, kategori, dan data pelanggan disimpan di memori klien dan IndexedDB browser.
  - Saat koneksi putus, pesanan tetap diproses, struk tetap dicetak, dan data pesanan disimpan dalam antrean offline lokal (*Local Offline Queue*).
  - Sistem mendeteksi pemulihan koneksi internet secara otomatis dan menyinkronkan antrean pesanan ke server pusat di latar belakang tanpa mengganggu interaksi kasir.

---

## 4. Modul Penagihan (Invoicing & Billing)

### F-INV-01: Siklus Faktur Penjualan (Customer Invoicing Lifecycle)
- **Deskripsi**: Pengelolaan dokumen penagihan resmi kepada pelanggan atas penjualan barang atau jasa.
- **Status Dokumen**:
  - `Draft`: Faktur sedang disusun, nomor resmi belum terbit, nilai belum mempengaruhi buku besar piutang.
  - `Posted`: Faktur telah diverifikasi, nomor urut unik resmi terbit (misal: `INV/2026/00001`), jurnal piutang dan pendapatan terbentuk permanen.
  - `In Payment`: Pembayaran telah dicatat namun proses kliring bank belum tuntas.
  - `Paid`: Tagihan telah lunas seutuhnya.
  - `Cancelled`: Faktur dibatalkan sebelum diposting.
- **Komponen Input**:
  - Pelanggan (*Customer*), Tanggal Faktur, Tanggal Jatuh Tempo (*Due Date*), Termin Pembayaran (*Payment Term*).
  - Baris Item: Produk, Deskripsi, Akun Pendapatan, Kuantitas, Satuan (UoM), Harga Satuan, Diskon (%), dan Pajak.
- **Perhitungan Nilai**:
  - Subtotal per baris item, kalkulasi pajak multi-tarif (PPN 11%, dll), dan nilai total akhir dokumen.

### F-INV-02: Siklus Tagihan Pemasok (Vendor Bills)
- **Deskripsi**: Pencatatan kewajiban hutang dagang kepada pemasok atas pengadaan barang/jasa.
- **Behavior**:
  - Dapat dibuat secara mandiri (*standalone*) atau dibuat otomatis melalui penarikan data dari Purchase Order yang telah berstatus penerimaan barang.
  - Memiliki tanggal tagihan vendor asli (*Bill Date*) dan referensi nomor surat tagihan fisik dari vendor (*Vendor Reference*).

### F-INV-03: Nota Retur (Credit Notes & Debit Notes)
- **Deskripsi**: Penerbitan dokumen pembalik untuk membatalkan atau mengurangi nilai faktur yang telah berstatus `Posted`.
- **Behavior**:
  - Nota kredit secara otomatis membuat baris jurnal pembalik (Kredit Piutang, Debit Pendapatan).
  - Pengguna dapat memilih untuk langsung merekonsiliasi nota kredit dengan faktur asal (sehingga nilai tagihan faktur asal berkurang secara otomatis) atau menyimpannya sebagai saldo kredit deposit pelanggan.

### F-INV-04: Registrasi Pembayaran & Rekonsiliasi (Payment Registration)
- **Deskripsi**: Antarmuka modal untuk membukukan penerimaan uang dari pelanggan atau pembayaran keluar ke vendor.
- **Komponen Input**:
  - Jurnal Pembayaran: Akun Bank atau Akun Kas.
  - Jumlah Bayar: Nilai nominal yang dibayarkan (mendukung pembayaran parsial).
  - Tanggal Pembayaran dan Catatan Memo / Nomor Bukti Transfer.
- **Logika Rekonsiliasi**:
  - Jika pembayaran sama dengan nilai tagihan, status faktur berubah menjadi `Paid`.
  - Jika pembayaran kurang dari nilai tagihan, status faktur berubah menjadi `Partial`, dan sistem menampilkan sisa saldo yang belum terbayar (*Amount Due*).

---

## 5. Modul Pembelian (Purchasing)

### F-PUR-01: Permintaan Penawaran Harga (Request for Quotation - RFQ)
- **Deskripsi**: Dokumen draf awal untuk menanyakan ketersediaan dan penawaran harga barang kepada vendor.
- **Komponen**:
  - Pemasok (*Vendor*), Referensi Vendor, Tanggal Batas Waktu Order, Perkiraan Tanggal Kedatangan (*Expected Arrival Date*).
  - Baris Permintaan: Produk, Kuantitas, Estimasi Harga Beli Satuan, Pajak Masukan.
- **Aksi Operasional**:
  - Cetak dokumen RFQ format PDF tanpa memunculkan harga (hanya kuantitas barang yang dicari).
  - Kirim RFQ ke email kontak vendor langsung dari sistem.

### F-PUR-02: Konfirmasi Purchase Order & Pemicu Gudang (PO Confirmation)
- **Deskripsi**: Perubahan status RFQ menjadi Purchase Order resmi yang mengikat.
- **Behavior Otomatis**:
  - Sistem mengunci nomor PO (misal: `PO00023`).
  - Sistem secara otomatis menerbitkan dokumen penerimaan barang gudang (*Incoming Shipment / Receipt*) pada modul Stok dengan kuantitas sesuai baris PO.
  - Menghubungkan nomor PO dengan dokumen penerimaan gudang melalui tautan *Smart Button*.

### F-PUR-03: Validasi Pencocokan Tiga Arah (3-Way Matching Engine)
- **Deskripsi**: Mekanisme proteksi finansial untuk memastikan perusahaan hanya membayar apa yang benar-benar diterima di gudang.
- **Matriks Validasi Tiga Kolom**:
  - Kolom 1: Kuantitas Dipesan (*Ordered Quantity*) dari dokumen PO.
  - Kolom 2: Kuantitas Diterima (*Received Quantity*) dari dokumen validasi tim gudang.
  - Kolom 3: Kuantitas Ditagih (*Billed Quantity*) dari faktur tagihan vendor.
- **Aturan**:
  - Jika kebijakan produk adalah *On Received Quantities*, tombol pembuatan tagihan vendor (*Create Bill*) hanya akan mengakui kuantitas maksimal sebesar `qty_received - qty_invoiced`.
  - Jika vendor menagih lebih banyak daripada barang yang diterima, sistem menampilkan status peringatan ketidakcocokan (*Exception Warning*).

---

## 6. Modul Stok Persediaan (Inventory)

### F-STK-01: Mesin Mutasi Buku-Ganda (Double-Entry Inventory Moves)
- **Deskripsi**: Inti arsitektur pergerakan persediaan di mana setiap mutasi barang berpindah dari Lokasi Asal ke Lokasi Tujuan.
- **Kategori Lokasi**:
  - **Lokasi Fisik (Internal Locations)**: Rak penyimpanan, gudang utama, gudang cabang toko.
  - **Lokasi Mitra (Partner Locations)**: Lokasi Vendor (sumber barang masuk), Lokasi Customer (tujuan barang keluar).
  - **Lokasi Virtual (Virtual Locations)**: Inventory Loss (penyesuaian selisih stock opname), Scrap (pemusnahan barang rusak).
- **Behavior**:
  - Penerimaan dari Vendor: Barang berpindah dari `Partner Locations/Vendors` ke `Internal Locations/WH/Stock`.
  - Pengiriman ke Pelanggan: Barang berpindah dari `Internal Locations/WH/Stock` ke `Partner Locations/Customers`.
  - Total stok fisik perusahaan adalah jumlah saldo produk pada seluruh lokasi bertipe `Internal`.

### F-STK-02: Operasi Penerimaan Barang (Incoming Receipts)
- **Deskripsi**: Dokumen kerja staf gudang untuk memeriksa dan menerima barang masuk dari pembelian vendor.
- **Behavior**:
  - Staf gudang mengisi kolom kuantitas aktual yang diterima (*Done Quantity*).
  - Jika kuantitas yang diterima kurang dari target, saat tombol **Validate** diklik, sistem menampilkan dialog konfirmasi pembuatan **Backorder**.
  - Jika pengguna memilih *Create Backorder*, dokumen saat ini diselesaikan untuk kuantitas yang sudah ada, dan sistem otomatis membuat dokumen penerimaan baru untuk menampung sisa barang yang belum tiba.

### F-STK-03: Operasi Pengiriman Barang (Delivery Orders)
- **Deskripsi**: Dokumen kerja pemenuhan pesanan penjualan dan pengeluaran barang dari gudang.
- **Mekanisme Reservasi**:
  - Saat dokumen dibuat, sistem mengecek stok yang tersedia di gudang (*Available Quantity*).
  - Jika stok cukup, sistem mengunci stok tersebut (*Reserved Quantity*); status dokumen menjadi `Assigned / Ready`.
  - Saat barang fisik dikirimkan, petugas memvalidasi dokumen; stok on-hand dan stok reservasi berkurang secara permanen.

### F-STK-04: Penyesuaian Stok Fisik (Physical Inventory / Stock Opname)
- **Deskripsi**: Fitur audit berkala untuk menyelaraskan catatan sistem dengan kuantitas fisik riil di rak gudang.
- **Behavior**:
  - Sistem menampilkan daftar seluruh produk beserta kuantitas teoritis saat ini (*On Hand*).
  - Petugas mengisi kolom hasil hitungan fisik (*Counted Quantity*).
  - Sistem secara otomatis menghitung selisih (*Difference = Counted - On Hand*).
  - Saat tombol **Apply** ditekan, sistem menerbitkan mutasi penyesuaian otomatis ke lokasi *Virtual Inventory Adjustment* sehingga saldo stok sistem menjadi tepat sama dengan hasil hitung fisik.

### F-STK-05: Pemusnahan Barang Rusak (Scrap Operations)
- **Deskripsi**: Mengeluarkan barang yang cacat, kedaluwarsa, atau rusak dari stok aktif tanpa melalui proses penjualan.
- **Behavior**:
  - Pengguna memilih produk, kuantitas rusak, dan lokasi gudang asal barang.
  - Sistem langsung memindahkan barang dari lokasi gudang internal ke lokasi `Virtual Locations/Scrap`. Nilai stok on-hand produk berkurang seketika.

### F-STK-06: Aturan Pemesanan Ulang Otomatis (Reordering Rules)
- **Deskripsi**: Menjaga ketersediaan barang dengan menetapkan titik pemesanan kembali.
- **Parameter**:
  - `Min Quantity`: Titik batas bawah stok yang memicu pengadaan.
  - `Max Quantity`: Target kuantitas stok yang diinginkan di gudang setelah pengadaan.
- **Behavior**:
  - Ketika stok yang diproyeksikan (*Forecasted Stock = On Hand + Incoming - Outgoing*) turun di bawah `Min Quantity`, proses scheduler otomatis membuat draft RFQ pembelian kepada vendor utama produk dengan kuantitas sebesar `Max Quantity - Forecasted Stock`.

---

## 7. Modul Karyawan (Employees)

### F-EMP-01: Direktori Profil Pegawai (Employee Master Profile)
- **Deskripsi**: Pengelolaan data komprehensif seluruh staf dan tenaga kerja perusahaan.
- **Struktur Data Terbagi**:
  - **Informasi Pekerjaan (Publik)**: Nama Lengkap, Jabatan (*Job Position*), Departemen, Manajer Langsung (*Manager*), Lokasi Kerja, Email Kantor, Nomor Telepon Kantor.
  - **Informasi Pribadi (Terlindungi / Konfidensial)**: Alamat Tempat Tinggal, Nomor KTP/Paspor, Tempat & Tanggal Lahir, Jenis Kelamin, Status Pernikahan, Jumlah Tanggungan, Kontak Darurat (Nama & Nomor Telepon), Rekening Bank Payroll.
  - **Pengaturan Sistem (Keamanan)**: Akun Pengguna Tertaut (*Linked User Account*), PIN Masuk Kasir POS, Barcode Badge ID Pegawai.

### F-EMP-02: Visualisasi Bagan Struktur Organisasi (Organization Chart)
- **Deskripsi**: Diagram hierarkis visual yang menampilkan garis komando manajerial perusahaan.
- **Behavior**:
  - Dibangun secara dinamis berdasarkan relasi field `parent_id` (Manager) pada profil setiap karyawan.
  - Menampilkan kartu atasan, rekan sejajar dalam satu tim, serta daftar bawahan langsung (*subordinates*).
  - Mengklik salah satu kartu karyawan langsung memfokuskan bagan pada hierarki karyawan tersebut.

### F-EMP-03: Manajemen Departemen & Jabatan Kerja
- **Deskripsi**: Pengelompokan divisi operasional dan standarisasi nama posisi dalam perusahaan.
- **Atribut Departemen**:
  - Nama Departemen, Departemen Induk (*Parent Department*), Manajer Departemen.
  - Kartu ringkasan jumlah karyawan aktif pada departemen tersebut.

### F-EMP-04: Rencana Tugas Orientasi & Pelepasan (Onboarding & Offboarding Plans)
- **Deskripsi**: Templat daftar tugas otomatis yang dibagikan ke departemen terkait saat ada pergantian staf.
- **Kasus Penggunaan**:
  - Saat karyawan baru berstatus masuk: sistem menerbitkan tugas ke IT (persiapan laptop & email), ke HR (penandatanganan kontrak kerja), dan ke Finance (pembukaan rekening bank).

# Alur Pengguna (User Flows & Journeys)

Dokumen ini memetakan seluruh perjalanan pengguna (*user journeys*) dan alur kerja (*workflows*) terperinci lintas modul untuk memandu tim perancang antarmuka (UI/UX) dan pengembang frontend-backend dalam membangun interaksi sistem yang kohesif.

---

## 1. Alur Siklus Pengadaan Barang (Purchase-to-Pay Flow)

Siklus ini menghubungkan Departemen Pengadaan (Purchasing), Bagian Gudang (Warehouse), dan Bagian Keuangan (Finance).

```
[ Purchasing ]               [ Warehouse ]                  [ Finance ]
      |                            |                             |
1. Buat Draft RFQ                  |                             |
      |                            |                             |
2. Kirim Email ke Vendor           |                             |
      |                            |                             |
3. Konfirmasi Pesanan (PO)         |                             |
      |                            |                             |
      +--- (Sistem buat Receipt) ->+                             |
                                   |                             |
                        4. Barang Tiba di Gudang                 |
                                   |                             |
                        5. Cek Fisik & Input Qty                 |
                                   |                             |
                        6. Klik "Validate" (Stok Masuk)          |
                                   |                             |
                                   +--- (Sistem Update PO Qty) ->+
                                                                 |
                                                    7. Klik "Create Bill" di PO
                                                                 |
                                                    8. Verifikasi 3-Way Match
                                                       (PO vs SJ vs Bill)
                                                                 |
                                                    9. Klik "Post" Tagihan
                                                                 |
                                                   10. Klik "Register Payment"
                                                                 |
                                                   11. Tagihan Lunas ("Paid")
```

### Langkah-Langkah Terperinci:

#### Tahap 1: Pengajuan & Negosiasi Penawaran (RFQ)
1. **Pemicu**: Staf Pengadaan melihat ada stok produk menipis atau menerima permintaan barang internal.
2. Pengguna membuka menu **Pembelian > Requests for Quotation > Klik Tombol "New"**.
3. Pengguna memilih **Vendor** dari dropdown auto-complete.
4. Pengguna menambahkan baris produk: memilih produk, kuantitas target, dan estimasi harga satuan beli.
5. Pengguna menekan tombol **Send by Email**:
   - Sistem membuka modal pratinjau pesan email lengkap dengan lampiran PDF penawaran resmi.
   - Pengguna meninjau teks email dan menekan **Send**.
   - Status dokumen berubah dari `Draft` menjadi `RFQ Sent`.

#### Tahap 2: Konfirmasi Pesanan Menjadi PO Resmi
1. Vendor menyetujui harga dan tanggal pengiriman barang.
2. Staf Pengadaan memperbarui harga final pada form RFQ jika ada penyesuaian negosiasi.
3. Pengguna menekan tombol **Confirm Order**:
   - Dokumen berubah status menjadi `Purchase Order`.
   - Sistem secara otomatis menerbitkan dokumen penerimaan barang gudang (*Incoming Receipt*) pada modul Stok.
   - Pada header form PO, muncul kartu pintas (*Smart Button*) berlabel **Receipts (1)**.

#### Tahap 3: Penerimaan Fisik di Gudang
1. Truk vendor tiba di gudang membawa surat jalan dan barang fisik.
2. Petugas Gudang membuka menu **Stok Persediaan > Operations > Receipts**.
3. Petugas mencari dokumen yang sesuai menggunakan nomor PO atau nama Vendor.
4. Petugas memeriksa kondisi barang dan menghitung kuantitas riil, kemudian mengisi kolom **Done Quantity**:
   - **Kondisi A (Barang Tiba Lengkap)**: Done Quantity = Demand Quantity. Petugas menekan **Validate**. Stok di gudang resmi bertambah. Status dokumen menjadi `Done`.
   - **Kondisi B (Barang Tiba Parsial)**: Done Quantity < Demand Quantity. Petugas menekan **Validate**.
     - Sistem memunculkan jendela modal: *"You have processed less products than the initial demand. Do you want to create a backorder?"*
     - Jika petugas memilih **Create Backorder**, sistem menyelesaikan penerimaan saat ini untuk kuantitas yang ada dan otomatis membuat dokumen penerimaan baru untuk sisa kuantitas yang belum tiba.

#### Tahap 4: Penagihan & Pembayaran (Finance)
1. Pemasok mengirimkan faktur tagihan fisik/elektronik.
2. Staf Finance membuka dokumen PO terkait di sistem dan menekan tombol **Create Bill**:
   - Sistem membuat draf tagihan vendor (`account.move` tipe `in_invoice`) dengan rincian produk dan kuantitas yang telah terverifikasi diterima di gudang (*3-way matching check*).
3. Staf Finance mengisi tanggal faktur (*Bill Date*) dan nomor referensi faktur vendor (*Vendor Reference*).
4. Staf Finance menekan tombol **Post**:
   - Dokumen tagihan resmi dibukukan ke buku besar hutang dagang.
5. Saat pembayaran ditransfer ke rekening bank vendor:
   - Pengguna menekan tombol **Register Payment**.
   - Memilih akun bank pengirim dan nominal transfer.
   - Klik **Create Payment**. Status faktur berganti menjadi **Paid**.

---

## 2. Alur Pengoperasian Mesin Kasir (Point of Sale User Journey)

Alur ini dijalankan oleh kasir gerai fisik dari awal giliran kerja (shift) hingga toko tutup.

```
[ Kasir ]                             [ Layar POS ]                       [ Database / Server ]
   |                                        |                                      |
1. Buka Menu POS                            |                                      |
   |                                        |                                      |
2. Klik "New Session" --------------------->+                                      |
   |                                        |                                      |
3. Input Modal Awal (Modal Tunai) --------->+--- Simpan Sesi (State: Opened) ----->+
   |                                        |                                      |
   |                                   [ Layar Transaksi Siap ]                    |
   |                                        |                                      |
4. Pindai Barcode / Klik Produk ----------->+ Tambah ke Cart                       |
   |                                        |                                      |
5. Ubah Qty / Beri Diskon ----------------->+ Update Subtotal                      |
   |                                        |                                      |
6. Pilih Pelanggan (Member) --------------->+ Tempelkan ke Pesanan                 |
   |                                        |                                      |
7. Klik Tombol "Payment" ------------------>+ Buka Layar Pembayaran                |
   |                                        |                                      |
8. Pilih Metode (Cash / EDC / QRIS) ------->+ Input Nominal & Hitung Kembalian     |
   |                                        |                                      |
9. Klik "Validate" ------------------------>+ Cetak Struk Fisik & Buka Laci Kas    |
   |                                        |                                      |
   |                                        +--- Simpan ke IndexedDB Lokal ------->+ Kirim Order ke Server
   |                                        |                                      |
   |                                   [ Transaksi Baru Terbuka ]                  |
   |                                        |                                      |
10. Selesai Shift: Klik "Close" ----------->+ Buka Modal Hitung Kas Akhir          |
   |                                        |                                      |
11. Input Uang Fisik Hasil Hitung --------->+ Hitung Selisih (Difference)          |
   |                                        |                                      |
12. Klik "Close Session" ------------------>+ Kunci Sesi ------------------------->+ Posting Jurnal
                                                                                     Penjualan & Potong Stok
```

### Penanganan Kasus Khusus POS:

#### Skenario A: Transaksi Parsial / Split Payment
1. Total belanja pelanggan adalah Rp 350.000.
2. Pelanggan ingin membayar Rp 100.000 menggunakan uang tunai, dan sisanya Rp 250.000 menggunakan Kartu Debit BCA.
3. Kasir memilih tombol **Cash**, memasukkan angka `100000`. Sistem menampilkan sisa tagihan `Rp 250.000`.
4. Kasir kemudian memilih tombol **Bank / Card**, memasukkan sisa `250000`.
5. Karena sisa tagihan menjadi `0`, tombol **Validate** menyala hijau. Kasir menekan tombol validasi untuk mencetak struk.

#### Skenario B: Mode Terputus / Jaringan Internet Offline
1. Saat jam sibuk, kabel fiber internet terputus.
2. Indikator status jaringan di pojok kanan atas layar POS berubah warna dari hijau menjadi abu-abu dengan label *"Offline"*.
3. Kasir tetap memindai produk, menerima pembayaran tunai, dan mencetak struk seperti biasa tanpa hambatan sedikit pun.
4. Setiap pesanan yang tuntas disimpan dalam antrean lokal browser (*IndexedDB*).
5. Ketika internet kembali menyala, indikator berubah menjadi hijau, dan sistem secara otomatis mengirimkan antrean transaksi ke database server satu per satu hingga sinkron sempurna.

---

## 3. Alur Penagihan Pelanggan (Customer Invoicing Flow)

Alur penagihan piutang dagang atas pengiriman pesanan atau tagihan jasa bulanan.

```
[ Staf Penagihan ]                      [ Sistem Faktur ]                      [ Pelanggan ]
       |                                       |                                     |
1. Buka Menu Invoices & Klik "New"             |                                     |
       |                                       |                                     |
2. Input Data:                                 |                                     |
   - Pilih Customer                            |                                     |
   - Tanggal Faktur & Jatuh Tempo              |                                     |
   - Baris Produk, Qty, Harga, Pajak           |                                     |
       |                                       |                                     |
3. Klik "Confirm" ---------------------------->+                                     |
                                               |                                     |
                                        4. Terbitkan Nomor Urut                      |
                                           Posting Jurnal Piutang                    |
                                           Status: "Posted"                          |
                                               |                                     |
5. Klik "Send & Print" ------------------------+--- Kirim Email Berkas PDF --------->+
                                               |                                     |
                                               |                                6. Terima Email
                                               |                                   & Transfer Dana
                                               |                                     |
7. Periksa Mutasi Rekening Masuk <-------------+-------------------------------------+
       |                                       |
8. Buka Faktur & Klik "Register Payment"       |
       |                                       |
9. Input Tanggal & Akun Bank Tujuan ---------->+
                                               |
                                        10. Rekonsiliasi Pembayaran
                                            Status Berubah: "Paid"
```

---

## 4. Alur Audit Penyesuaian Stok Gudang (Stock Opname Flow)

Alur berkala tim logistik untuk menyinkronkan saldo fisik di rak gudang dengan data sistem.

```
[ Supervisor Gudang ]                  [ Petugas Lapangan ]                   [ Sistem Stok ]
        |                                       |                                    |
1. Buka Menu Physical Inventory                 |                                    |
        |                                       |                                    |
2. Klik "Start Inventory Count"                 |                                    |
        |                                       |                                    |
        +--- Cetak Lembar Hitung / Ekspor ----->+                                    |
                                                |                                    |
                                        3. Hitung Fisik Barang                       |
                                           di Setiap Rak Gudang                      |
                                                |                                    |
4. Masukkan Hasil Hitung Fisik <----------------+                                    |
   pada Kolom "Counted Qty"                     |                                    |
        |                                       |                                    |
        +--- Kirim Data Hitungan --------------------------------------------------->+
                                                                                     |
                                                                        5. Kalkulasi Otomatis:
                                                                           Difference = Counted - On Hand
                                                                                     |
6. Tinjau Baris yang Memiliki Selisih <----------------------------------------------+
   (Verifikasi Hitung Ulang jika Selisih Besar)
        |
7. Klik "Apply All"
        |
        +--- Perintahkan Pembukuan Penyesuaian ------------------------------------->+
                                                                                     |
                                                                        6. Buat Mutasi Virtual:
                                                                           Lokasi Fisik <-> Lokasi Inventory Loss
                                                                           Saldo On-Hand Kini = Counted Qty
```

---

## 5. Alur Penerimaan Karyawan Baru (Employee Onboarding Flow)

Alur divisi Human Resources dalam mendokumentasikan pegawai baru dan menyiapkan akses kerjanya.

```
[ Tim HR ]                             [ Manajer Departemen ]                 [ Staf TI / Admin ]
   |                                              |                                   |
1. Buat Profil Pegawai Baru                       |                                   |
   - Input Nama, Jabatan, Departemen              |                                   |
   - Pilih Manajer Langsung (Atasan) ------------>+                                   |
   - Input Kontak Darurat & Alamat                |                                   |
   |                                              |                                   |
2. Klik "Launch Plan" (Onboarding Plan)           |                                   |
   |                                              |                                   |
   +--- Sistem Terbitkan Tugas Otomatis --------->+ Verifikasi Deskripsi Kerja        |
   |                                              |                                   |
   +--- Sistem Terbitkan Tugas Otomatis --------------------------------------------->+ Siapkan Laptop & Akun
   |                                                                                  |
3. Pengaturan Akses Kasir (Jika Staf Ritel):                                          |
   - Tetapkan 4-Digit PIN Masuk Kasir                                                 |
   - Daftarkan Nomor Barcode Kartu Pengenal                                           |
   |                                                                                  |
4. Pegawai Resmi Aktif di Direktori                                                   |
   dan Terhubung pada Bagan Organisasi                                                |
```

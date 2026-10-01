# Aturan & Logika Bisnis Sistem (Business Rules & Logic Engine)

Dokumen ini merupakan sumber kebenaran (*source of truth*) untuk seluruh logika bisnis, rumus matematis, konstrain integritas data, dan validasi operasional yang wajib diterapkan pada layer backend dan frontend aplikasi.

---

## 1. Aturan Finansial & Penagihan (Invoicing & Accounting Rules)

### BR-ACC-01: Keseimbangan Debit dan Kredit (Double-Entry Balance)
- Setiap kali suatu dokumen faktur atau pembayaran diposting ke buku besar, total sisi Debit harus tepat sama dengan total sisi Kredit:
  $$\sum \text{Debit} - \sum \text{Credit} = 0$$
- **Toleransi**: $0.00$ (Nol). Tidak ada toleransi perbedaan nilai bahkan untuk 1 sen. Jika terjadi selisih akibat pembulatan desimal, selisih wajib dialokasikan ke akun penampung *Rounding Differences*.

### BR-ACC-02: Formula Perhitungan Nilai Faktur & Pajak
Perhitungan nilai baris faktur (*Invoice Line*):
1. **Harga Setelah Diskon Baris**:
   $$\text{Line Price Subtotal} = \text{Quantity} \times \text{Unit Price} \times \left(1 - \frac{\text{Discount \%}}{100}\right)$$
2. **Kalkulasi Pajak per Baris**:
   - Jika Pajak Eksklusif (PPN belum termasuk dalam harga):
     $$\text{Line Tax Amount} = \text{Line Price Subtotal} \times \left(\frac{\text{Tax Rate \%}}{100}\right)$$
     $$\text{Line Total} = \text{Line Price Subtotal} + \text{Line Tax Amount}$$
   - Jika Pajak Inklusif (Harga sudah termasuk PPN):
     $$\text{Line Price Subtotal} = \frac{\text{Quantity} \times \text{Unit Price}}{1 + \left(\frac{\text{Tax Rate \%}}{100}\right)} \times \left(1 - \frac{\text{Discount \%}}{100}\right)$$
     $$\text{Line Tax Amount} = (\text{Quantity} \times \text{Unit Price}) - \text{Line Price Subtotal}$$
3. **Akumulasi Dokumen Header**:
   $$\text{Amount Untaxed} = \sum \text{Line Price Subtotal}$$
   $$\text{Amount Tax} = \sum \text{Line Tax Amount}$$
   $$\text{Amount Total} = \text{Amount Untaxed} + \text{Amount Tax}$$

### BR-ACC-03: Penentuan Tanggal Jatuh Tempo (Due Date Calculation)
- Tanggal jatuh tempo dihitung secara otomatis saat tanggal faktur (*Invoice Date*) dipilih, berdasarkan aturan termin pembayaran (*Payment Terms*):
  - `Immediate Payment / COD`: $\text{Due Date} = \text{Invoice Date}$
  - `Net X Days`: $\text{Due Date} = \text{Invoice Date} + X \text{ hari}$
  - `End of Month`: $\text{Due Date} = \text{Hari terakhir pada bulan dari Invoice Date}$
- Pengguna dengan wewenang Finance dapat mengubah tanggal jatuh tempo secara manual jika ada kesepakatan tertulis.

### BR-ACC-04: Transisi Status Pembayaran (Payment State Transitions)
- `not_paid`: Nilai pembayaran terdaftar $= 0$.
- `partial`: $0 < \text{Total Pembayaran} < \text{Amount Total Faktur}$.
  - Nilai sisa tagihan: $\text{Amount Due} = \text{Amount Total} - \text{Amount Paid}$.
- `paid`: $\text{Total Pembayaran} \ge \text{Amount Total Faktur}$. Sisa tagihan $\text{Amount Due} = 0.00$.

### BR-ACC-05: Imutabilitas Dokumen Terposting (Posted Document Immutability)
- Dokumen faktur yang telah berstatus `Posted` tidak dapat diubah nilai angka, baris item, pelanggan, maupun tanggalnya.
- Jika ada kesalahan pada faktur yang telah diposting, alur koreksi yang diizinkan hanya:
  1. Menerbitkan **Credit Note** (Nota Retur) pembalik untuk membatalkan seluruh nilai tagihan secara formal.
  2. Menerbitkan faktur baru dengan data yang telah dikoreksi.

---

## 2. Aturan Pengadaan & 3-Way Matching (Purchasing Rules)

### BR-PUR-01: Verifikasi Pencocokan 3 Arah (Three-Way Matching Policy)
- Kebijakan penagihan pada produk fisik ditetapkan sebagai **Control Policy: Based on Received Quantities**.
- Rumus kuantitas maksimal yang berhak ditagih pada draf tagihan vendor:
  $$\text{Max Invoiced Qty} = \text{Quantity Received} - \text{Quantity Already Billed}$$
- **Validasi Sistem**:
  - Jika $\text{Quantity Billed} > \text{Quantity Received}$, sistem menandai dokumen tagihan dengan status peringatan *Matching Exception*.
  - Tagihan berstatus *Matching Exception* diblokir secara otomatis dan tidak dapat disetujui untuk pembayaran (*Post*) hingga Supervisor Pengadaan memberikan otorisasi *Force Approval* atau tim gudang memvalidasi penerimaan sisa barang.

### BR-PUR-02: Otomatisasi Pembuatan Surat Jalan Gudang dari PO
- Saat tombol **Confirm Order** pada Purchase Order dieksekusi:
  1. Status PO berubah dari `draft` / `rfq_sent` menjadi `confirmed`.
  2. Sistem wajib secara atomik (*atomic transaction*) membuat rekaman `stock_pickings` bertipe `incoming` dengan lokasi tujuan gudang internal perusahaan.
  3. Dokumen penerimaan gudang mewarisi nomor referensi PO dan seluruh baris produk beserta kuantitas pemesanannya.

---

## 3. Aturan Manajemen Stok & Pergudangan (Inventory Rules)

### BR-STK-01: Hukum Konservasi Kuantitas Stok (Inventory Conservation Law)
- Stok tidak pernah ditambah atau dikurangi secara langsung pada satu titik. Setiap pergerakan persediaan adalah pemindahan kuantitas $Q$ dari `Source Location` $L_A$ ke `Destination Location` $L_B$:
  $$\Delta \text{Stock}(L_A) = -Q$$
  $$\Delta \text{Stock}(L_B) = +Q$$
- Total saldo stok fisik di gudang perusahaan adalah agregasi kuantitas produk pada seluruh lokasi yang memiliki tipe `internal`:
  $$\text{Company On-Hand Stock} = \sum_{L \in \text{Internal}} \text{Quantity}(L)$$

### BR-STK-02: Proteksi Stok Negatif (No Negative Inventory)
- Sistem melarang pergerakan barang keluar (`outgoing` atau `internal transfer`) jika:
  $$\text{Available Quantity} = \text{Quantity On Hand} - \text{Quantity Reserved} < \text{Requested Quantity}$$
- Pengecualian hanya dapat dilakukan jika setelan global *Allow Negative Stock* diaktifkan oleh Administrator (misal: untuk operasional retail cepat di mana pencatatan fisik sering mendahului input sistem).

### BR-STK-03: Mekanisme Pemecahan Pesanan (Backorder Generation)
- Jika staf gudang memvalidasi dokumen penerimaan atau pengiriman dengan realisasi kuantitas selesai $\text{Done Qty} < \text{Demand Qty}$:
  - Dokumen mutasi saat ini diselesaikan hanya sebesar $\text{Done Qty}$.
  - Sistem membuat dokumen mutasi pecahan baru (*Backorder*) dengan kuantitas:
    $$\text{Backorder Demand Qty} = \text{Initial Demand Qty} - \text{Done Qty}$$
  - Dokumen pecahan mewarisi referensi dokumen induknya (`backorder_of_id`).

### BR-STK-04: Penyesuaian Selisih Stock Opname (Inventory Adjustment Logic)
- Selisih hitungan fisik (*Difference*) dihitung dengan rumus:
  $$\text{Difference} = \text{Counted Quantity} - \text{Current On-Hand Quantity}$$
- Jika $\text{Difference} > 0$: Sistem membuat mutasi masuk otomatis dari lokasi virtual `Inventory Loss` ke lokasi gudang `Internal` sebesar $|\text{Difference}|$.
- Jika $\text{Difference} < 0$: Sistem membuat mutasi keluar otomatis dari lokasi gudang `Internal` ke lokasi virtual `Inventory Loss` sebesar $|\text{Difference}|$.

---

## 4. Aturan Point of Sale & Kontrol Kasir (POS Rules)

### BR-POS-01: Penutupan Sesi & Rumus Rekonsiliasi Kas (Cash Control Formula)
- Pada akhir sesi kasir, kasir menghitung fisik uang tunai di laci kas (*Counted Cash*).
- Sistem menghitung nilai saldo kas teoritis yang diharapkan (*Expected Cash*) berdasarkan buku kasir:
  $$\text{Expected Cash} = \text{Opening Cash} + \text{Total Cash Transactions} + \text{Cash In} - \text{Cash Out}$$
- Selisih kas (*Cash Difference*) dihitung dengan:
  $$\text{Cash Difference} = \text{Counted Cash} - \text{Expected Cash}$$
- **Tindakan Sistem**:
  - Jika $\text{Cash Difference} = 0$: Sesi ditutup dengan status seimbang (*Balanced*).
  - Jika $\text{Cash Difference} \ne 0$: Sesi ditutup dengan status selisih, dan sistem mewajibkan pengisian catatan keterangan alasan sebelum memposting nilai selisih tersebut ke akun penampung rugi/laba selisih kas.

### BR-POS-02: Aturan Pembulatan Kas Transaksi Tunai (Cash Rounding)
- Untuk memfasilitasi ketiadaan uang pecahan kecil pada transaksi tunai, sistem menerapkan pembulatan kelipatan (misal: pembulatan ke kelipatan Rp 100 terdekat):
  - Pembulatan ke Atas (*Up*): Rp 12.310 menjadi Rp 12.400.
  - Pembulatan Setengah (*Half-Up*): Rp 12.340 menjadi Rp 12.300, Rp 12.350 menjadi Rp 12.400.
- Pembulatan **hanya berlaku** jika metode pembayaran yang dipilih adalah `Cash`. Transaksi via kartu/QRIS tetap ditagih sesuai nilai persis tanpa pembulatan.

### BR-POS-03: Resolusi Konflik Sinkronisasi Offline (Idempotent Offline Sync)
- Setiap transaksi yang dibuat saat kasir dalam kondisi offline diberikan nomor referensi unik berbasis klien:
  $$\text{Client Order ID} = \text{Terminal ID} + \text{Session ID} + \text{Timestamp} + \text{Local Sequence}$$
- Saat koneksi online kembali dan kumpulan transaksi dikirim secara batch ke server:
  - Server wajib memeriksa apakah `Client Order ID` tersebut sudah ada di database (*Idempotency Key*).
  - Jika sudah ada, server mengabaikan pembuatan ulang dan mengembalikan status sukses (mencegah duplikasi data belanja saat terjadi kegagalan jaringan di tengah transmisi).
  - Jika belum ada, server memvalidasi pesanan dan memproses pemotongan stok.

---

## 5. Aturan Keamanan & Hak Akses Data (Security & RBAC Rules)

### BR-SEC-01: Pembedaan Hak Akses Kasir vs Manajer POS
- Staf dengan peran **Kasir (Cashier)** dilarang:
  - Memberikan diskon melebihi batas toleransi persentase (misal: diskon manual > 10% memerlukan input PIN Manajer).
  - Mengubah harga satuan produk secara manual.
  - Menghapus baris item belanja yang telah dimasukkan ke antrean (*Void Item*) tanpa persetujuan Manajer.
  - Menutup sesi yang memiliki selisih kas besar tanpa otorisasi Manajer.

### BR-SEC-02: Kerahasiaan Informasi Karyawan (HR Data Privacy)
- Data pribadi non-pekerjaan pada model karyawan (nomor KTP, nomor rekening bank, catatan evaluasi, kontak darurat keluarga) terisolasi ketat:
  - Hanya dapat dibaca dan diedit oleh pengguna dengan peran `HR Manager` atau pengguna yang bersangkutan sendiri (*Own Profile Access*).
  - Pengguna lain di luar divisi HR hanya dapat mengakses profil publik (nama, jabatan, email kantor, departemen, ekstensi telepon).

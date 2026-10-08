# Roadmap Fitur Lanjutan OperoPOS

Dokumen ini mendokumentasikan rencana pengembangan teknis dan daftar backlog fitur lanjutan berdasarkan hasil audit antarmuka (UI) dan logika sistem. Seluruh item prioritas utama (sinkronisasi logika pengaturan, toggle ekspor-impor, metode pembayaran dinamis, pembulatan kas, proteksi PIN apoteker, penguncian harga, dan blokir obat kedaluwarsa) telah berhasil diselesaikan.

Dokumen ini menjadi acuan kerja untuk pengembangan pada fase berikutnya.

---

## 1. Prioritas Menengah: Integrasi Filter Header & Notifikasi Sistem

### 1.1 Baris Filter Header Terintegrasi Multi-Modul
- **Kondisi Saat Ini:**
  Dropdown filter header atas (Periode Tanggal, Sesi POS, Terminal POS, Kasir, dan Produk) saat ini memfilter metrik kartu dan grafik di dasbor utama. Ketika pengguna berpindah ke sub-modul lain (Penagihan, Pembelian, Pemasok, atau Persediaan), filter di header tetap tampil namun datanya belum otomatis menyaring tabel pada modul-modul tersebut.
- **Rencana Pengembangan:**
  1. Buat state filter global atau context (`HeaderFilterContext`) yang dapat dibaca oleh seluruh modul.
  2. Sambungkan filter `Periode Tanggal` ke tabel Faktur Penagihan (`invoiceDate`), Pesanan Pembelian (`orderDate`), dan Penerimaan Barang (`date`).
  3. Sambungkan filter `Pemasok / Produk` untuk menyaring baris barang pada modul Pembelian dan Persediaan.
  4. Tambahkan tombol reset filter cepat di samping trigger filter header.

### 1.2 Pusat Notifikasi Lonceng Header
- **Kondisi Saat Ini:**
  Ikon lonceng di header aplikasi (`Header.tsx`) belum memiliki dropdown atau popover yang menampilkan daftar pemberitahuan operasional.
- **Rencana Pengembangan:**
  1. Buat popover notifikasi menggunakan Base UI / Popover component.
  2. Tampilkan notifikasi otomatis berbasis aturan apotek:
     - Peringatan stok obat mencapai atau berada di bawah batas minimum (`stok <= stok_minimum`).
     - Peringatan obat mendekati masa kedaluwarsa sesuai batas hari peringatan (`expiryAlertDays`).
     - Pengingat pesanan pembelian (PO) yang melewati estimasi tanggal tiba (`expectedArrival`).
     - Pengingat faktur tagihan supplier yang mendekati atau melewati jatuh tempo (`dueDate`).
  3. Sediakan tombol aksi cepat langsung dari popover (misalnya: "Buka PO", "Lihat Persediaan", "Tandai Telah Dibaca").

### 1.3 Riwayat Nota Kasir Dinamis (POS Order History)
- **Kondisi Saat Ini:**
  Modal riwayat nota kasir (`PosReceiptHistoryModal.tsx`) menampilkan daftar transaksi sesi yang disimpan di memori sementara.
- **Rencana Pengembangan:**
  1. Hubungkan pencarian nota ke database Supabase dan cache lokal IndexedDB.
  2. Tambahkan filter berdasarkan nomor struk, nama kasir, metode pembayaran, dan rentang tanggal.
  3. Tambahkan fitur cetak ulang struk (*reprint receipt*) dan kirim struk digital (PDF/WhatsApp) dengan format nota termal 58mm/80mm sesuai pengaturan `receipt.*`.

---

## 2. Prioritas Pendukung: Aksi Massal (Bulk Actions) & Manajemen Kontak

### 2.1 Aksi Massal (Bulk Operations) pada Tabel Master
- **Kondisi Saat Ini:**
  Checkbox multi-select pada baris tabel modul Kontak Rekanan (`ContactsModule.tsx`) dan Karyawan (`EmployeesModule.tsx`) telah tersedia di antarmuka, namun belum ada bilah aksi massal (*bulk action bar*) saat beberapa baris dipilih.
- **Rencana Pengembangan:**
  1. Tampilkan bilah tindakan mengambang (*floating bulk action bar*) saat satu atau lebih item dipilih:
     - Nonaktifkan Masal / Aktifkan Masal.
     - Ekspor Baris Terpilih ke Excel/CSV.
     - Hapus Masal (dengan dialog konfirmasi keamanan).
  2. Tambahkan aksi multi-select pada tabel Penagihan dan Pembelian (misalnya: cetak faktur masal atau konfirmasi masal).

### 2.2 Form Drawer Edit & Hapus Kontak Rekanan
- **Kondisi Saat Ini:**
  Modul Kontak telah memiliki drawer untuk penambahan pelanggan dan pemasok baru, tetapi klik pada baris kontak yang sudah ada belum membuka drawer dalam mode edit.
- **Rencana Pengembangan:**
  1. Tambahkan trigger klik baris atau tombol menu aksi tiga titik pada setiap baris kontak untuk membuka drawer edit.
  2. Implementasikan fungsi pembaruan data kontak ke Supabase melalui `contactsService.updateContact()`.
  3. Tambahkan tombol hapus kontak dengan validasi pencegahan jika kontak tersebut memiliki relasi riwayat transaksi faktur atau PO.

---

## 3. Prioritas Penguatan Standar Odoo ERP: Approval & Kebijakan Lanjutan

### 3.1 Kebijakan 3-Way Matching Otomatis Tagihan Pemasok
- **Kondisi Pengaturan:**
  Field `purchasing.threeWayMatching` dan `purchasing.vendorBillControlPolicy` sudah tersimpan di Pengaturan Pembelian.
- **Rencana Pengembangan:**
  1. Saat membuat atau mengonfirmasi Tagihan Pemasok (*Vendor Bill*), bandingkan otomatis tiga parameter: Kuantitas Dipesan di PO vs Kuantitas Diterima di Surat Jalan (GRN) vs Kuantitas Ditagih di Faktur.
  2. Tampilkan status badge verifikasi otomatis: "Cocok Penuh (Matched)", "Selisih Kuantitas", atau "Belum Diterima".
  3. Berikan peringatan jika kasir/akuntan mencoba membayar tagihan sebelum barang fisik diterima di gudang (sesuai kebijakan `vendorBillControlPolicy: 'received_quantities'`).

### 3.2 Batas Otorisasi Nominal Pesanan Pembelian (PO Approval Limit)
- **Kondisi Pengaturan:**
  Field `purchasing.poApprovalRequired` dan `purchasing.poApprovalLimit` sudah tersimpan di Pengaturan Pembelian.
- **Rencana Pengembangan:**
  1. Jika total nilai pesanan pembelian melebihi batas nominal (misal Rp 10.000.000), status PO berubah menjadi `waiting_approval` alih-alih langsung `po_confirmed`.
  2. Tombol konfirmasi final hanya dapat ditekan setelah Apoteker Penanggung Jawab (APJ) / Pemilik Apotek memasukkan PIN supervisor atau login dengan role Admin.

### 3.3 Mode Multi-Kasir Cepat (Fast Cashier Switch Overlay)
- **Kondisi Pengaturan:**
  Field `pos.multiCashier` sudah tersimpan di Pengaturan POS.
- **Rencana Pengembangan:**
  1. Sediakan tombol ganti kasir di header layar POS.
  2. Tampilkan dialog PIN 4 digit untuk beralih kasir yang sedang aktif melayani tanpa perlu logout akun atau menutup sesi kasir utama.
  3. Setiap nota yang tercetak akan merekam nama kasir spesifik yang memproses transaksi tersebut pada struk.

---

## 4. Jadwal & Rekomendasi Tahapan Pengerjaan

| Tahap | Modul & Fitur | Kebutuhan Utama |
|---|---|---|
| Fase 2A | Pusat Notifikasi Lonceng & Drawer Edit Kontak | Popover Base UI, service notifikasi stok/ED, drawer update kontak |
| Fase 2B | Riwayat Nota Kasir Dinamis & Cetak Ulang Struk | Integrasi query order Supabase, format nota thermal ESC/POS |
| Fase 2C | Integrasi Filter Header Global | HeaderFilterContext, listener di tabel Pembelian, Penagihan, Persediaan |
| Fase 2D | Bulk Actions Toolbar | State selectedRows, dialog konfirmasi masal, ekspor baris terpilih |
| Fase 3A | 3-Way Matching & PO Approval Limit | Validasi lintas PO-GRN-Bill, otorisasi PIN untuk PO bernilai tinggi |
| Fase 3B | Multi-Kasir Fast Switch Overlay | Keypad PIN kasir cepat di layar POS, pencatatan kasir per nota |

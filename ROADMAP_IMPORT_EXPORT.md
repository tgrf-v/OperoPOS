# Rencana Pengembangan Fitur Impor & Ekspor OperoPOS (Future Roadmap)

Dokumen ini mendokumentasikan pemetaan fitur Impor dan Ekspor data spreadsheet (CSV & Excel-compatible) pada sistem OperoPOS, selaras dengan standar alur kerja Odoo 20 ERP.

---

## 1. Status Implementasi Fase 1 (Telah Selesai)

Fitur Impor & Ekspor pada modul-modul inti operasional apotek telah selesai diimplementasikan dengan mesin RFC 4180 dan UTF-8 BOM bawaan:

1. **Katalog Produk & Master Obat (`ProductsModule.tsx`)**:
   - **Ekspor Data**: Mengunduh seluruh data master obat (SKU, Barcode, Nama Produk, Kategori, Satuan UoM, Modal Beli, Modal x PPN, Margin %, Harga Jual Non-Resep, Harga Resep, Stok Fisik, Lokasi Rak, Min/Max Stok, dan Status Ketersediaan).
   - **Impor Data**: Mengunggah berkas CSV/Excel massal untuk menambahkan atau memperbarui katalog obat, dilengkapi pratinjau data (data preview) dan unduh template resmi.

2. **Stok Persediaan & Operasi Gudang (`InventoryModule.tsx`)**:
   - **Ekspor Saldo Stok Fisik**: Mengunduh rekap saldo stok on-hand dan batas minimum stok seluruh rak.
   - **Ekspor Surat Jalan**: Mengunduh rekap daftar penerimaan barang dari vendor PBF.
   - **Ekspor Lembar Hitung (Count Sheet)**: Mengunduh format lembar hitung fisik untuk keperluan audit opname di rak apotek secara offline.
   - **Impor Hasil Opname**: Mengunggah kembali berkas hasil hitungan fisik dari tim gudang untuk mencocokkan stok sistem, menghitung selisih (variance), dan memperbarui saldo gudang otomatis.

3. **Pengadaan Barang & Pembelian (`PurchasingModule.tsx`)**:
   - **Ekspor Rekap PO**: Mengunduh rekap surat pesanan pembelian (Nomor PO, Vendor PBF, Tanggal Order, Estimasi Tiba, Total Nilai, Status Pesanan, Status Gudang, dan Status Penagihan).

4. **Faktur & Penagihan Finansial (`InvoicingModule.tsx`)**:
   - **Ekspor Rekap Tagihan**: Mengunduh dokumen faktur pelanggan dan tagihan pemasok PBF (Nomor Faktur, Mitra Rekanan, Tanggal, Jatuh Tempo, Nilai Total, Terbayar, Sisa Belum Lunas, Status Tagihan, dan Metode Pembayaran).

---

## 2. Rencana Pengembangan Fitur Impor & Ekspor Fase 2 (Mendatang)

Berdasarkan referensi standar Odoo 20 ERP (`D:\laragon\www\odoo-20.0`), berikut adalah modul-modul yang dijadwalkan untuk penambahan fitur Impor & Ekspor pada rilis berikutnya:

### A. Modul Kontak & Pemasok (`res.partner`)
- **Impor Massal Pemasok PBF**:
  - Fasilitas unggah daftar distributor rekanan farmasi baru saat onboarding apotek.
  - Kolom impor: Nama PBF, Alamat Gudang, Nama Kontak PIC, Nomor Telepon/WhatsApp, Nomor NPWP PBF, dan Termin Pembayaran (TOP: COD / 14 Hari / 30 Hari).
- **Impor Massal Pasien / Pelanggan Apotek**:
  - Fasilitas impor data riwayat pasien klinik apotek, nomor rekam medis, dan nomor kontak.
- **Ekspor Buku Alamat**:
  - Mengunduh rekapitulasi kontak rekanan distributor dan pelanggan aktif.

### B. Modul Point of Sale (POS) - Laporan & Audit Kasir
- **Ekspor Rekapitulasi Shift (Z-Report / Sales Details)**:
  - Mengunduh rekap transaksi per sesi kasir saat pergantian shift atau penutupan toko harian.
  - Kolom rekap: ID Sesi, Nama Kasir, Saldo Modal Awal, Total Penjualan Tunai, Total Penjualan Non-Tunai (QRIS & EDC), Total Kas Akhir, dan Nilai Selisih Kas.
- **Ekspor Riwayat Pesanan Kasir (`pos.order`)**:
  - Mengunduh rincian seluruh struk transaksi kasir beserta daftar obat yang terjual.

### C. Modul Penerimaan Barang Gudang (`stock.picking`)
- **Impor Berkas Surat Jalan PBF**:
  - Jika distributor PBF mengirimkan berkas CSV surat jalan pengiriman, staf gudang dapat langsung mengimpor berkas tersebut untuk membuat draf penerimaan barang masuk tanpa input item satu per satu.
- **Ekspor Arsip Bukti Barang Masuk**:
  - Mengunduh laporan bulanan barang yang telah divalidasi masuk ke gudang beserta nomor batch pabrikan dan tanggal kedaluwarsa (expired date).

### D. Modul Karyawan & Manajemen SDM (`hr.employee`)
- **Impor Data Staf Apotek**:
  - Mengunggah daftar apoteker, asisten apoteker (AA), dan kasir lengkap dengan nomor SIPA, jabatan, dan jadwal shift kerja.
- **Ekspor Rekap Staf & Hak Akses**:
  - Mengunduh rekap profil karyawan dan pemetaan peranan akses sistem.

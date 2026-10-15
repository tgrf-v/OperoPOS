# Ringkasan Perubahan Kode — Worker M4: Kepatuhan Aksesibilitas Web (A11y)

**Komit Git**: `dc6c56f1edebcfb09a30a3a5affdd179620fb24f` (`feat(a11y): add descriptive aria-labels to all toolbar icon buttons and keypad`)  
**Lingkup**: 16 Berkas Komponen UI  
**Status Pengujian**: `tsc -b --noEmit` lolos 0 error; `oxlint` lolos 0 error.

---

## 1. Rincian Modifikasi per Berkas

### 1. `src/components/modules/pos/PosOrderPane.tsx`
- **Hapus Produk Keranjang**: Menambahkan atribut `aria-label="Hapus Produk"` pada tombol hapus baris produk keranjang kasir (`Trash2`).
- **Numpad Backspace**: Menambahkan atribut `aria-label="Hapus satu digit"` pada tombol keypad backspace kasir (`Delete`).

### 2. `src/components/modules/products/ProductsModule.tsx`
- **Reset Kategori**: Menambahkan atribut `aria-label="Reset kategori obat"` pada tombol reset filter kategori (`RotateCcw`).
- **Toolbar Impor**: Menambahkan atribut `aria-label="Impor master obat dari CSV"` pada tombol upload CSV (`Upload`).
- **Toolbar Ekspor**: Menambahkan atribut `aria-label="Ekspor data obat ke CSV"` pada tombol unduh CSV (`Download`).

### 3. `src/components/modules/purchasing/PurchasingModule.tsx`
- **Toolbar Impor PO**: Menambahkan atribut `aria-label="Impor surat pesanan dari CSV"` (`Upload`).
- **Toolbar Ekspor PO**: Menambahkan atribut `aria-label="Ekspor rekap surat pesanan ke CSV"` (`Download`).
- **Hapus Baris Item PO**: Menambahkan atribut `aria-label="Hapus baris"` pada tombol hapus baris tabel pemesanan (`Trash2`).

### 4. `src/components/modules/inventory/InventoryModule.tsx`
- **Impor Saldo Stok**: Menambahkan atribut `aria-label="Impor saldo stok gudang dari CSV"` (`Upload`).
- **Ekspor Saldo Stok**: Menambahkan atribut `aria-label="Ekspor saldo stok gudang ke CSV"` (`Download`).
- **Ekspor Surat Jalan**: Menambahkan atribut `aria-label="Ekspor Surat Jalan"` (`Download`).
- **Ekspor Kartu Stok**: Menambahkan atribut `aria-label="Ekspor Kartu Stok"` (`Download`).
- **Ekspor Monitoring FEFO**: Menambahkan atribut `aria-label="Ekspor Monitoring Kedaluwarsa"` (`Download`).
- **Unduh Lembar Kerja Hitung Fisik**: Menambahkan atribut `aria-label="Unduh Lembar Kerja Hitung Fisik"` pada tab Stock Opname (`Download`).
- **Impor Hasil Hitungan Fisik**: Menambahkan atribut `aria-label="Impor Hasil Hitungan Fisik"` pada tab Stock Opname (`Upload`).

### 5. `src/components/modules/invoicing/InvoicingModule.tsx`
- **Toolbar Impor Faktur**: Menambahkan atribut `aria-label="Impor faktur dan tagihan dari CSV"` (`Upload`).
- **Toolbar Ekspor Faktur**: Menambahkan atribut `aria-label="Ekspor daftar faktur dan tagihan ke CSV"` (`Download`).

### 6. `src/components/modules/contacts/ContactsModule.tsx`
- **Toolbar Impor Kontak**: Menambahkan atribut `aria-label="Impor kontak rekanan dari CSV"` (`Upload`).
- **Toolbar Ekspor Kontak**: Menambahkan atribut `aria-label="Ekspor seluruh kontak ke CSV"` (`Download`).

### 7. `src/components/modules/employees/EmployeesModule.tsx`
- **Toolbar Impor Karyawan**: Menambahkan atribut `aria-label="Impor data karyawan dari CSV"` (`Upload`).
- **Toolbar Ekspor Karyawan**: Menambahkan atribut `aria-label="Ekspor seluruh data karyawan ke CSV"` (`Download`).

### 8. `src/components/modules/reports/ReportsModule.tsx`
- **Ekspor Laba Rugi**: Menambahkan atribut `aria-label="Ekspor Laba Rugi ke CSV"` (`Download`).
- **Ekspor Umur Hutang PBF**: Menambahkan atribut `aria-label="Ekspor Umur Hutang PBF ke CSV"` (`Download`).
- **Ekspor Rekap Belanja**: Menambahkan atribut `aria-label="Ekspor Rekap Belanja ke CSV"` (`Download`).
- **Ekspor Rekap Shift Kasir**: Menambahkan atribut `aria-label="Ekspor Rekap Shift Kasir ke CSV"` (`Download`).

### 9. `src/components/modules/pos/PosOrdersListTab.tsx`
- **Toolbar Impor Order Kasir**: Menambahkan atribut `aria-label="Impor Riwayat Order"` (`Upload`).
- **Toolbar Ekspor Order Kasir**: Menambahkan atribut `aria-label="Ekspor Riwayat Order"` (`Download`).

### 10. `src/components/modules/settings/RolesTab.tsx`
- **Ubah Peran**: Menambahkan atribut `aria-label="Edit Peran"` pada tombol ikon pensil (`Pencil`).
- **Hapus Peran**: Menambahkan atribut `aria-label="Hapus Peran"` pada tombol ikon tempat sampah (`Trash2`).

### 11. `src/components/modules/settings/InventoryTab.tsx`
- **Hapus Lokasi Rak**: Menambahkan atribut `aria-label="Hapus Lokasi Rak"` pada tombol hapus rak penyimpanan (`Trash2`).

### 12. `src/components/modules/invoicing/OdooLinesTable.tsx`
- **Hapus Baris Seksi**: Menambahkan atribut `aria-label="Hapus seksi"` (`Trash2`).
- **Hapus Baris Catatan**: Menambahkan atribut `aria-label="Hapus catatan"` (`Trash2`).
- **Hapus Baris Produk**: Menambahkan atribut `aria-label="Hapus produk"` (`Trash2`).

### 13. `src/components/modules/invoicing/ProductCatalogView.tsx`
- **Kurangi Kuantitas**: Menambahkan atribut `aria-label="Kurangi kuantitas"` pada tombol stepper (`Minus`).
- **Tambah Kuantitas**: Menambahkan atribut `aria-label="Tambah kuantitas"` pada tombol stepper (`Plus`).

### 14. `src/components/modules/purchasing/ProductCatalogModal.tsx`
- **Hapus Pencarian**: Menambahkan atribut `aria-label="Hapus pencarian"` pada tombol silang input pencarian (`X`).
- **Kurangi/Hapus Kuantitas**: Menambahkan atribut dinamis `aria-label={qtyInOrder <= 1 ? "Hapus dari pesanan" : "Kurangi kuantitas"}` pada tombol stepper (`Minus`/`Trash2`).
- **Tambah Kuantitas**: Menambahkan atribut `aria-label="Tambah kuantitas"` pada tombol stepper (`Plus`).

### 15. `src/components/modules/purchasing/ProductCatalogPageView.tsx`
- **Hapus Pencarian**: Menambahkan atribut `aria-label="Hapus pencarian"` (`X`).
- **Paginasi Halaman Sebelumnya**: Menambahkan atribut `aria-label="Halaman sebelumnya"` (`ChevronLeft`).
- **Paginasi Halaman Berikutnya**: Menambahkan atribut `aria-label="Halaman berikutnya"` (`ChevronRight`).
- **Kurangi/Hapus Kuantitas**: Menambahkan atribut dinamis `aria-label={qtyInOrder <= 1 ? "Hapus dari pesanan" : "Kurangi kuantitas"}` (`Minus`/`Trash2`).
- **Tambah Kuantitas**: Menambahkan atribut `aria-label="Tambah kuantitas"` (`Plus`).

### 16. `src/components/common/ImportModal.tsx`
- **Ganti Berkas Unggahan**: Menambahkan atribut `aria-label="Ganti berkas"` pada tombol silang reset unggahan berkas (`X`).

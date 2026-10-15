# Ringkasan Perubahan Kode — Worker M3 (Milestone 3 / R3)

**Tanggal**: 15 Oktober 2026  
**Commit**: `7c0a896` (`feat(ui): standardize 3-dots table actions, microcopy, and clean module naming per AGENTS.md`)  
**Lingkup**: Standardisasi Desain UI & Penamaan Sesuai Pedoman AGENTS.md (R3)

---

## 1. Kolom Aksi Tabel (Dropdown 3-Titik / MoreVertical per AGENTS.md Bagian 2.F)

### `src/components/modules/purchasing/PurchasingModule.tsx`
- Menambahkan kolom aksi (`id: "actions"`, `size: 42`, `minSize: 42`, `maxSize: 42`, `header: () => null`) di akhir array `columns` tabel PO.
- Menggunakan tombol titik tiga (`MoreVertical`, `size-4`, `p-1`) dengan trigger popup `<DropdownMenu>`.
- Menyediakan 3 item tindakan terstandarisasi:
  1. `"Lihat Detail"` (membuka modal detail PO via `setSelectedOrder(order)` dan `setIsDetailOpen(true)`)
  2. `"Cetak PO"` (berpindah ke form view PO dan memicu `window.print()` untuk dokumen cetak A4 resmi)
  3. `"Buat Tagihan"` (jika status PO sudah dikonfirmasi/selesai dan belum ditagih, memicu `handleCreateBillFromPo(order)`)
- Mengimpor `MoreVertical`, `Eye`, `Printer` dari `lucide-react` serta komponen `DropdownMenu` dari `@/components/ui/dropdown-menu`.

### `src/components/modules/invoicing/InvoicingModule.tsx`
- Menggantikan kolom `paymentAction` yang sebelumnya merender tombol `<Button>` terbuka telanjang (`"Bayar"` / `"Lunas"`) dengan kolom `actions` terstandarisasi menu popup 3-titik (`MoreVertical`).
- Menyediakan item tindakan:
  1. `"Lihat Faktur"` (membuka tampilan formulir detail faktur via `setEditingInvoice(inv)` dan `setViewMode("form")`)
  2. `"Catat Pembayaran"` (hanya jika status faktur belum lunas, memicu modal pelunasan faktur via `setSelectedInvoice(inv)`, `setPaymentAmount(...)`, dan `setIsPaymentModalOpen(true)`)
- Mengimpor `MoreVertical`, `Eye` dari `lucide-react` serta komponen `DropdownMenu` dari `@/components/ui/dropdown-menu`.
- Menghapus impor `cn` yang sudah tidak terpakai.

---

## 2. Pembatasan Ikon Tombol Form Standar (per AGENTS.md Bagian 2.I.4)

### `src/components/modules/settings/SettingsModule.tsx`
- Menghapus ikon `<Save className="size-3.5 mr-1.5" />` pada tombol standar `"Simpan"`. Tombol kini menampilkan teks murni `"Simpan"` tanpa ikon sesuai aturan 2.I.4.
- Menghapus impor `Save` yang tidak terpakai dari `lucide-react`.

---

## 3. Microcopy Ringkas (1–2 Kata per AGENTS.md Bagian 2.I.1)

### `src/components/modules/settings/PaymentMethodsTab.tsx`
- Mengubah teks tombol `"Tambah Metode Pembayaran"` menjadi teks ringkas 1 kata `"Tambah"` tanpa ikon.
- Menghapus impor `Plus` yang tidak terpakai dari `lucide-react`.

### `src/components/modules/pos/PosOrdersListTab.tsx`
- Mengubah properti modal `confirmLabel="Cetak Struk Thermal"` menjadi teks ringkas 1 kata `confirmLabel="Cetak"`.

### `src/components/modules/settings/BackupTab.tsx`
- Mengubah label tombol `"Unduh Arsip Cadangan (.json)"` menjadi teks ringkas 1 kata `"Unduh"` tanpa ikon pada status idle, dan `"Mengunduh..."` dengan spinner saat proses berlangsung.

---

## 4. Penamaan Judul Modul Bersih (Tanpa '&' dan Tanpa Istilah Inggris dalam Kurung per AGENTS.md Bagian 2.I.2 & 2.I.3)

1. `src/components/modules/reports/ReportsModule.tsx`:
   - Judul heading diubah dari `"Laporan Manajerial & Eksekutif"` menjadi `"Laporan"`.
2. `src/components/modules/employees/EmployeesModule.tsx`:
   - Judul heading diubah dari `"Manajemen Karyawan & Otorisasi Kasir (HR)"` menjadi `"Karyawan"`.
3. `src/components/modules/purchasing/PurchasingModule.tsx`:
   - Judul heading diubah dari `"Pengadaan Barang & Pembelian (Purchasing)"` menjadi `"Pembelian"`.
4. `src/components/modules/invoicing/InvoicingModule.tsx`:
   - Judul heading diubah dari `"Faktur & Penagihan Finansial (Invoicing)"` menjadi `"Penagihan"`.
5. `src/components/modules/contacts/ContactsModule.tsx`:
   - Judul heading diubah dari `"Direktori Kontak & Rekanan (Partners)"` menjadi `"Kontak"`.
6. `src/components/layout/AppHeader.tsx`:
   - `reports.title`: diubah dari `"Laporan Terpadu"` menjadi `"Laporan"`.
   - `settings.title`: diubah dari `"Pengaturan Sistem"` menjadi `"Pengaturan"`.
   - Tooltip tombol pengaturan cepat diubah dari `"Pengaturan Sistem"` menjadi `"Pengaturan"`.
7. `src/components/modules/inventory/InventoryModule.tsx`:
   - Judul heading diubah dari `"Stok Persediaan & Operasi Gudang (Inventory)"` menjadi `"Persediaan"`.
8. `src/components/modules/products/ProductsModule.tsx`:
   - Judul heading diubah dari `"Katalog Obat & Produk Farmasi"` menjadi `"Produk"`.
9. `src/components/modules/settings/SettingsModule.tsx`:
   - Judul heading diubah dari `"Pengaturan Operasional Apotek"` menjadi `"Pengaturan"`.
10. `src/components/modules/contacts/ContactFormView.tsx`:
   - Label section ketentuan pembayaran diubah dari `"Penjualan (Sales)"` menjadi `"Penjualan"`.
   - Label section ketentuan pembayaran diubah dari `"Pembelian (Purchasing)"` menjadi `"Pembelian"`.

---

## 5. Ringkasan Verifikasi Teknis

- **TypeScript Compiler (`npx tsc -b --noEmit`)**: Lulus 100% (0 error).
- **Linter (`npm run lint` / `oxlint`)**: Lulus 100% (0 error).
- **Git Commit**: `7c0a896` (13 berkas di-stage & di-commit lokal tanpa `git push`).

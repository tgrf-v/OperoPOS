# Daftar Pembersihan Komponen & Kode Sementara (Cleanup / Deprecation List)

Dokumen ini mencatat seluruh komponen, file, atau modul sementara yang sudah dinonaktifkan dari antarmuka pengguna (UI) dan dijadwalkan untuk dihapus secara permanen pada saat pembersihan final sebelum tahap rilis atau *production*.

---

## 1. Modul Showcase Design System & AST

- **Kategori**: Dokumentasi Internal & Referensi Desain Awal
- **Status Saat Ini**: **Nonaktif** (Sudah disembunyikan dari navigasi sidebar di `src/components/layout/AppSidebar.tsx`)
- **Tujuan Awal**: Digunakan sebagai papan referensi internal untuk menguji komponen UI (tombol, formulir, tabel data, palet warna, tipografi) dan memastikan kepatuhan desain pada fase awal pembangunan aplikasi.
- **Alasan Dihapus**: Tidak dibutuhkan oleh pengguna akhir apotek (Apoteker, Kasir, atau Staf Gudang) dalam alur kerja operasional harian.

### Daftar File Terkait yang Akan Dihapus:

1. **Modul Halaman Utama:**
   - `src/components/modules/design-system/DesignSystemModule.tsx`

2. **Komponen Bagian Desain:**
   - `src/components/design-system/ButtonsSection.tsx`
   - `src/components/design-system/ColorPaletteSection.tsx`
   - `src/components/design-system/ContentRendererSection.tsx`
   - `src/components/design-system/DataTableSection.tsx`
   - `src/components/design-system/FormInputsSection.tsx`
   - `src/components/design-system/ModulesOverviewSection.tsx`
   - `src/components/design-system/OverlaysSection.tsx`
   - `src/components/design-system/TypographySection.tsx`

3. **Referensi Kode di File Lain yang Perlu Dibersihkan:**
   - `src/components/modules/index.ts` (Hapus baris export `DesignSystemModule`)
   - `src/App.tsx` (Hapus import `DesignSystemModule` dan blok kondisi `activePage === "design-system"`)
   - `src/components/layout/AppSidebar.tsx` (Hapus `"design-system"` dari definisi `type PageId`)
   - `src/components/layout/AppHeader.tsx` (Hapus baris `"design-system"` dari kamus `pageTitles`)

---

## Catatan Pengingat untuk AI Assistant:
Ketika pengguna memberikan instruksi seperti *"bersihkan komponen yang sudah tidak dipakai"* atau *"eksekusi file di cleanup list"*, periksa daftar file di dokumen ini, lakukan penghapusan file beserta referensinya, dan perbarui status di dokumen ini menjadi selesai (*removed*).

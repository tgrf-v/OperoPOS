---
description: Panduan wajib penggunaan reusable components pada proyek OperoPOS
globs: ["src/**/*.tsx", "src/**/*.ts"]
---

# Aturan Penggunaan Reusable Components - OperoPOS

Saat merancang, mengedit, atau menambahkan antarmuka pengguna (UI) baru di proyek OperoPOS:

1. **Wajib Memeriksa COMPONENTS.md**:
   Sebelum menulis komponen baru, periksa katalog di `COMPONENTS.md` dan impor dari `@/components/common`. Dilarang menduplikasi atau membuat komponen sejenis dari nol.

2. **Daftar Reusable Components yang Tersedia di `@/components/common`**:
   - `OperoLogo`, `OperoIcon`: Logo & icon resmi OperoPOS berbasis SVG murni.
   - `DataTable`: Tabel interaktif bergaya Odoo list view dengan column drag resizing, row selection, dan search filter.
   - `SideDrawer`: Panel samping (sheet) dengan scrollable container dan padding aman (bebas isu teks terpotong).
   - `ActionModal`: Dialog modal konfirmasi & form transaksi.
   - `StatusBadge`: Badge status entitas (tersedia = emerald green solid, habis = red solid teks putih).
   - `OrderItemRow`: Baris belanja / pesanan transaksi.
   - `KeyValueRow`: Baris kunci-nilai untuk struk kasir & ringkasan pembayaran.
   - `SearchInput`: Input pencarian dengan icon dan tombol clear terintegrasi.
   - `FeatureCard`: Kartu modular modul & metrik.
   - `AlertBanner`: Banner notifikasi audit & validasi sistem.
   - `MarkdownRenderer`: Renderer konten teknis AST TanStack Markdown.

3. **Style Visual**:
   - Pertahankan tema monokromatik bersih (hitam, putih, slate gray) dengan warna aksen identitas OperoPOS Emerald Green (`#16a34a`).
   - Hindari gradasi warna; gunakan warna solid yang bersih.
   - Dilarang keras menggunakan emoji di bagian UI atau konten teks; selalu gunakan ikon dari library Lucide React.

4. **Format Judul & Tipografi**:
   - Dilarang keras menambahkan teks keterangan, subtitle, atau komponen `<CardDescription>` di bawah judul kartu/section/tabel. Biarkan judul tampil bersih dan to-the-point.
   - Dilarang menambahkan badge atau pill badge di atas judul section maupun heading apa pun.

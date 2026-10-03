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

3. **Style Visual & Warna**:
   - Gunakan gaya monokromatik bersih (hitam, putih, slate gray) dengan warna aksen resmi brand OperoPOS **Emerald Green** (`#059669` / `#16a34a` / `emerald-600`) untuk tombol aksi utama, indikator aktif, dan status sukses.
   - Hindari segala bentuk gradasi warna; wajib gunakan warna solid yang bersih dan tegas.
   - Dilarang keras menggunakan emoji di bagian UI atau konten teks mana pun; selalu gunakan ikon dari library Lucide React.

4. **Format Judul & Tipografi**:
   - Dilarang keras menambahkan teks keterangan, sub-heading, subtitle, atau komponen `<CardDescription>` di bawah judul kartu/section/tabel. Biarkan judul tampil bersih dan to-the-point.
   - Dilarang menambahkan badge atau pill badge di atas judul section maupun heading apa pun.

5. **Komponen Interaktif & Filter**:
   - Dilarang menggunakan elemen HTML native untuk komponen interaktif (seperti native `<select>`, date picker browser bawaan); wajib gunakan komponen library Base UI / shadcn.
   - Setiap tombol dropdown filter wajib memiliki label penjelas yang jelas di tombol triggernya (contoh: `Periode: 90 Hari`, `Sesi: Semua`, `POS: Semua`, `Kasir: Semua`, `Produk: Semua`), bukan sekadar menampilkan nilai raw seperti "all".

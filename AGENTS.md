# Panduan Agen AI & Pedoman Proyek - OperoPOS

Dokumen ini adalah sumber kebenaran (*single source of truth*) untuk setiap AI coding assistant (Antigravity, Cursor, Claude, Copilot, dll.) yang bekerja di repository **OperoPOS**.

---

## 1. Identitas & Visi Proyek

- **Nama Aplikasi:** OperoPOS (Sistem POS & Manajemen Operasional Apotek Terpadu)
- **Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Base UI (`@base-ui/react`), Lucide React.
- **Konsep Desain:** Terinspirasi dari efisiensi alur kerja Odoo 17 & 20 ERP & POS dengan estetika minimalis modern (*clean, uncluttered, enterprise-grade*).
- **Referensi Codebase Odoo Lokal:** `D:\laragon\www\odoo-20.0` (Modul utama: `addons/point_of_sale`, `addons/account`, `addons/purchase`, dll.). AI wajib merujuk ke folder ini setiap kali pengguna meminta pengecekan standar Odoo tanpa perlu mengetik ulang foldernya.

---

## 2. Aturan Mutlak & Batasan Desain UI (Strict Rules)

Setiap AI yang bekerja pada codebase ini **WAJIB** mematuhi aturan berikut tanpa pengecualian:

### A. Palet Warna & Tema (Bukan Murni Hitam-Putih)
1. **Basis Warna:** Gunakan gaya *Clean Monochromatic* (Putih, Slate 50-950, Hitam) sebagai warna latar belakang, kartu, border, dan teks dasar.
2. **Aksen Resmi Brand:** Gunakan warna **OperoPOS Emerald Green** (`#059669` / `emerald-600` / `#16a34a`) untuk:
   - Tombol aksi utama (contoh: tombol transaksi, checkout, CTA penting).
   - Indikator status sukses/aktif (contoh: badge tersedia, sesi aktif, ID transaksi terpilih).
   - Aksen chart batang berjalan dan segmen dominan pada donut chart.
3. **Warna Solid:** **Hindari segala bentuk warna gradasi** (*no gradients*) pada background, teks, maupun border. Seluruh komponen wajib menggunakan warna solid yang bersih dan tegas.

### B. Larangan Emoji
- **Dilarang keras menggunakan emoji** di bagian mana pun dari antarmuka (UI), teks label, placeholder, maupun konten halaman.
- **Selalu gunakan icon resmi dari library Lucide React** (contoh: `<RotateCcw />`, `<CalendarDays />`, `<ShoppingCart />`, dll.).

### C. Format Judul & Heading
1. **Dilarang Keras Subtitle / Deskripsi di Bawah Judul:**
   - Jangan pernah menambahkan teks keterangan, sub-heading, subtitle, atau komponen `<CardDescription>` di bawah judul kartu (`<CardTitle>`), section, tabel, maupun halaman.
   - Biarkan judul tampil bersih, ringkas, tegas, dan *to-the-point*.
2. **Dilarang Badge di Atas Judul:**
   - Jangan pernah menambahkan badge atau pill badge di atas judul section maupun heading apa pun.

### D. Komponen Interaktif & Library
1. **Dilarang Menggunakan Elemen HTML Native:**
   - Dilarang memakai elemen native browser seperti `<select>` atau input date picker default.
   - Wajib gunakan komponen pengganti dari library Base UI / shadcn (seperti `<Select>`, `<SelectTrigger>`, `<SelectContent>`, `<SelectItem>`).
2. **Arsitektur Reusable Component:**
   - Komponen baru yang memiliki logika tersendiri atau dipakai berulang wajib dipisahkan ke file tersendiri di dalam direktori komponen yang sesuai (misalnya `@/components/common` atau sub-modul terkait).
   - Jangan menduplikasi komponen yang sudah terdaftar di `COMPONENTS.md`.

### E. Larangan Pembungkus Ikon dalam Kotak (No Nested Icon Box)
- **Dilarang membungkus ikon di dalam kotak background/border tersendiri** jika sudah berada di dalam tombol, kartu, atau baris list.
- **Ikon harus langsung diletakkan berdampingan secara alami dengan teks atau angkanya** tanpa bingkai tambahan.

### F. Standar Kolom Aksi Tabel (Hanya Ikon Titik Tiga / 3-Dots Dropdown Menu)
- **Dilarang keras menaruh tombol aksi terbuka/berjejer langsung di dalam baris atau sel tabel** (misal tombol Edit dan Hapus berdampingan secara telanjang).
- **Wajib menggunakan tombol titik tiga (`MoreVertical`)** berukuran ringkas (`size: 42`, `p-1`) yang memicu popup dropdown menu (`<DropdownMenu>`).
- Komponen dropdown menu menggunakan `@/components/ui/dropdown-menu` dengan item:
  - Tindakan utama: `<DropdownMenuItem onClick={...} className="cursor-pointer text-xs gap-2"><Pencil className="size-3.5" /> <span>Edit ...</span></DropdownMenuItem>`
  - Tindakan destruktif: `<DropdownMenuItem variant="destructive" onClick={...} className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive"><Trash2 className="size-3.5" /> <span>Hapus ...</span></DropdownMenuItem>`

### G. Standar Bilah Aksi Massal (Floating Bottom Bulk Actions Dock)
- **Dilarang keras menyisipkan bilah aksi massal secara statis di atas tabel** karena menyebabkan *layout shift* yang mendorong tabel ke bawah saat baris dicentang.
- **Wajib menggunakan Floating Bottom Dock** yang melayang di bagian bawah tengah layar (`fixed bottom-6 left-1/2 -translate-x-1/2 z-50`):
  - Wadah dock kapsul bersih: `bg-card border border-border shadow-2xl rounded-full px-4 py-2 flex items-center gap-3`.
  - Dilengkapi badge hitungan item terpilih (`bg-emerald-500/10 text-emerald-600 font-semibold`).
  - Dilengkapi tombol silang/batal (`<X className="size-3.5" />`) untuk membatalkan seluruh centang seleksi secara instan.

### H. Standar Tampilan Formulir: Read-Only vs Input Interaktif
1. **Field Read-Only / Informasi Statis:**
   - Dilarang keras membungkus nilai read-only, teks panduan/instruksi kasir, atau informasi statis di dalam kotak berbingkai border atau background abu-abu yang menyerupai input form (seperti disabled input atau container box).
   - Wajib ditampilkan sebagai teks polos biasa yang bersih, tegas, dan mudah dibaca tepat di bawah labelnya atau di bawah kartunya.
2. **Field Input Interaktif (Input Teks, Dropdown Select, Textarea, DatePicker):**
   - Seluruh input form interaktif (bisa diklik, diketik, dipilih) **DILARANG KERAS menggunakan background abu-abu (`bg-background` atau `bg-muted`)**.
   - **Wajib menggunakan latar putih solid (`bg-card` / `#ffffff`)** dengan border tipis teratur (`border border-input` atau `border-border`) agar bersih, konsisten, dan seragam dengan dropdown `FormSelect`.

### I. Aturan UI/UX Writing, Penamaan, & Ikon
1. **Microcopy Ringkas & Natural (UX Writing):**
   - Gunakan maksimal 1–2 kata untuk semua label tombol dan navigasi. Hindari kata yang boros dan kaku.
   - Contoh wajib: Gunakan "Masuk" (bukan "Masuk Sistem"), "Daftar" (bukan "Daftarkan Akun Baru"), "Simpan" (bukan "Simpan Perubahan"), "Batal", "Tambah", "Unduh".
2. **Penamaan Halaman & Menu (Information Architecture):**
   - Buat judul halaman dan menu navigasi sesingkat mungkin (1–2 kata inti).
   - Dilarang menggabungkan kata yang maknanya berdekatan dengan tanda "&" (Contoh: Gunakan "Pembelian" bukan "Pengadaan Barang & Pembelian"; gunakan "Laporan" bukan "Laporan Manajerial & Eksekutif").
3. **Konsistensi Bahasa (Strict Localization):**
   - Gunakan Bahasa Indonesia yang murni dan natural untuk antarmuka berbahasa Indonesia.
   - DILARANG KERAS menyisipkan istilah Bahasa Inggris di dalam kurung setelah judul Bahasa Indonesia (Contoh: Jangan pernah menulis "Direktori Kontak (Partners)" atau "Penagihan (Invoicing)", cukup tulis "Kontak" atau "Penagihan").
4. **Pembatasan Ikon (Anti-Visual Clutter):**
   - Jangan berikan ikon pada setiap tombol.
   - Tombol aksi standar pada form atau modal ("Simpan", "Batal", "Masuk", "Daftar") wajib menggunakan teks saja tanpa ikon.
   - Gunakan ikon hanya pada menu navigasi utama (sidebar) atau tombol aksi kompak di dalam tabel.
5. **Netralitas Platform (Larangan Penyebutan Vendor / Brand Pihak Ketiga):**
   - Dilarang keras menyebutkan nama brand, sistem, atau perangkat lunak pihak ketiga (seperti Odoo, SAP, Zahir, Accurate, dll.) pada seluruh teks UI yang terlihat pengguna (judul, deskripsi, tooltip, tombol, maupun pesan error).
   - Antarmuka wajib tampil mandiri, universal, dan profesional sebagai sistem OperoPOS.
   - Kompatibilitas dengan sistem eksternal (seperti pembacaan nama kolom/alias bawaan Odoo) hanya boleh diimplementasikan di lapisan logika kode internal (*under-the-hood*), bukan di teks antarmuka.
6. **Microcopy Judul Modal & Drawer (Maksimal 1–2 Kata):**
   - Judul modal panel wajib ringkas dan langsung ke inti tindakan, maksimal 1–2 kata (Contoh: "Impor Faktur", "Impor Produk", "Impor Kontak", "Impor Karyawan", "Impor Stok").
   - Dilarang menggabungkan dua fungsi atau objek dengan tanda "&" pada judul modal (Hindari: "Impor Faktur Pelanggan & Tagihan PBF").
7. **Pesan Kesalahan & Keterangan Template yang Bersih:**
   - Pesan validasi kolom wajib hanya boleh mengarahkan pengguna ke template resmi sistem (Contoh baku: *"Kolom wajib tidak ditemukan: [Kolom]. Pastikan menggunakan format template yang disediakan."*).
   - Deskripsi format pendukung cukup menyebutkan tipe berkas standar secara umum (Contoh: *"Mendukung berkas Excel (.xlsx) dan CSV (.csv)."*).
   - Dilarang menyisipkan nama teknis berkas template di dalam kurung pada kalimat deskripsi umum.

### J. Standar Desain Dokumen & Laporan Cetak (Anti-AI Slop & Minimalis Murni)
1. **Larangan Ornamen Artifisial (Anti-AI Slop):**
   - Dilarang keras membuat desain dokumen cetak, laporan, atau pratinjau yang terkesan "AI-slop" (seperti KOP buatan yang berlebihan, hiasan badge warna-warni, box/card tebal bersudut tumpul, banner gelap pekat, atau elemen dekoratif yang tidak lazim di dunia bisnis nyata).
   - Seluruh desain laporan cetak wajib simpel, bersih, profesional, dan mengacu pada standar dokumen akuntansi/keuangan riil.
2. **Struktur Dokumen Keuangan Otentik:**
   - **Header Terpusat Formal:** Judul entitas, jenis laporan, dan periode transaksi diletakkan rapi di tengah atas secara proporsional.
   - **Tabel Akuntansi Bersih:** Menggunakan garis horizontal tipis dan tegas, indentasi hierarkis untuk rincian akun, rata kanan angka dengan font tabular mono, notasi kurung untuk nilai pengurang `(Rp ...)`, dan penutup garis ganda akuntansi (*double-line accounting underline*) pada baris total akhir.
   - **Format Neraca Skontro (2 Sisi):** Neraca disajikan dalam bentuk 2 kolom seimbang (kiri: Aktiva/Aset, kanan: Kewajiban & Ekuitas) dengan garis vertikal pembatas di tengah dan nilai total yang seimbang.
   - **Larangan Lembar Pengesahan Fiktif:** Dilarang menyisipkan kolom tanda tangan fiktif ("Disusun oleh", "Disetujui oleh") kecuali secara eksplisit diminta oleh pengguna.
3. **Standar Tata Letak & Spasi Modal Dialog:**
   - **Jarak Aman Tombol Close (X):** Area header modal atau tab switcher wajib memiliki padding kanan yang cukup (`pr-10` / `pr-12`) agar tidak menabrak atau tertimpa oleh tombol silang penutup modal (`DialogClose`).
   - **Spasi Tombol Footer (DialogFooter):** Seluruh tombol aksi pada footer modal wajib memiliki jarak renggang yang jelas dan nyaman (`gap-3` / minimal 12px); dilarang keras menggunakan `gap-0` yang menyebabkan tombol berhimpitan.

---

## 3. Standar Pola Antarmuka & Dashboard

### A. Navigasi Tab Modul
- Tab navigasi atas langsung mengarah ke sub-modul operasional Odoo tanpa tab perantara:
  - `Point of Sale` (aktif default)
  - `Penagihan`
  - `Pembelian`
  - `Pemasok`
  - `Persediaan di Tangan`

### B. Baris Filter Header Terintegrasi
- Kontrol filter berada di sisi kanan baris navigasi tab header atas (sejajar dengan tab), bukan sebagai card terpisah yang memakan ruang vertikal.
- **Label Dropdown Wajib Jelas:** Tombol trigger dropdown filter **wajib menampilkan label kategori**, bukan sekadar teks mentah "all" atau nilai kosong. Contoh yang benar:
  - `Periode: 90 Hari` (interaktif: Hari Ini, 7 Hari, 14 Hari, 30 Hari, 90 Hari, 6 Bulan, Tahun Ini) disertai tombol reset icon `<RotateCcw />`.
  - `Sesi: Semua` (atau `Sesi: POS/00375`)
  - `POS: Semua` (atau `POS: Shop Utama`)
  - `Kasir: Semua` (atau `Kasir: Budi S.`)
  - `Produk: Semua` (atau `Produk: Paracetamol`)

### C. Standar Grafik Laporan (Split 50/50 Grid)
- Card laporan performa menggunakan tata letak seimbang split 50/50:
  - **Sisi Kiri (50%):** Grafik Batang Vertikal (*Vertical Bar Chart*) menampilkan data 6 bulan. Bulan berjalan (bulan aktif) wajib diberi penanda visual garis putus-putus (*dashed border*), warna pembeda emerald solid, dan label `(Bulan Berjalan)` tepat di atas nilainya.
  - **Sisi Kanan (50%):** Donut Chart metode pembayaran yang berukuran besar, proporsional, dan terpusat di tengah dengan metrik total omzet di bagian lubang tengah. Dilarang menaruh kotak-kotak list rincian yang tebal di bawahnya agar donut chart tetap lega dan elegan.

---

## 4. Kebijakan Interaksi & Git

1. **Kebijakan Menjawab Pertanyaan:**
   - Jika instruksi atau pesan pengguna mengandung pertanyaan atau terkesan bertanya, **dilarang langsung mengedit kode**. Jelaskan terlebih dahulu solusinya sampai tuntas, lalu edit kode hanya setelah pengguna memberi persetujuan atau perintah eksplisit.
2. **Kebijakan Git & Aturan Ketat Commit (Git & Commit Strict Rules):**
   - **Diperbolehkan** membuat git commit lokal dengan pesan commit konvensional (*conventional commits*, contoh: `feat:`, `fix:`, `refactor:`).
   - **Wajib Commit Terpisah untuk Perubahan Besar:** Jika perubahan kode berskala besar atau mencakup banyak modul/fitur, wajib memecah git commit menjadi beberapa commit terpisah yang spesifik dan granular (misal per modul atau per fungsi logis); dilarang menggabungkannya menjadi satu commit besar.
   - **Dilarang keras melakukan `git push`** ke remote repository dalam kondisi apa pun.
   - **Dilarang men-stage atau commit berkas biner, skrip bantu, atau workaround OS:** Jangan pernah commit file seperti `*.dll`, `*.exe`, `*.cs`, `*.ps1` (misal skrip fokus helper `focus-antigravity.*`).
   - **Dilarang commit format dokumen office biner:** Jangan pernah commit file format biner seperti `*.docx`, `*.xlsx`, `*.pdf`. Selalu gunakan format Markdown (`.md`) untuk dokumentasi proyek.
   - **Dilarang commit metadata internal AI, checklist sementara, atau scratchpad:** Jangan commit folder `.agents/`, `skills-lock.json`, `qa-checklist.html`, `CLEANUP_LIST.md`, atau berkas audit/checklist sementara lainnya kecuali secara eksplisit diminta oleh pengguna.
   - **Selalu periksa `.gitignore` sebelum membuat artefak sementara:** Jika skrip pengujian atau skrip pembantu fokus sementara dibutuhkan, pastikan statusnya strictly untracked (masuk dalam `.gitignore`).
3. **Penyampaian Respon:**
   - Setelah selesai mengedit kode, berikan penjelasan singkat dan jelas dengan bahasa Indonesia yang santai, lugas, dan mudah dipahami.
4. **Kebijakan Deploy Netlify:**
   - **Dilarang keras melakukan deploy ke Netlify secara otomatis**. Deploy hanya boleh dilakukan jika pengguna secara eksplisit memberikan instruksi atau perintah untuk deploy.

---

## 5. Workflow Rules: Membawa Jendela Antigravity ke Depan

Whenever you finish generating code, fixing bugs, or completing a requested task:
1. Always execute `powershell -ExecutionPolicy Bypass -File ./focus-antigravity.ps1` in the terminal as the very last step.
2. Only after executing that script, submit your final completion response.


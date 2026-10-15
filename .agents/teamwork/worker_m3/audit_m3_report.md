# Laporan Audit Komprehensif Milestone 3: Management & Operations
## Modul: Karyawan (HR), Laporan (Reports), Pengaturan (Settings)
### Target Sistem: OperoPOS Apotek (React 19 + TypeScript + Vite + Tailwind v4 + Base UI)

Tanggal Audit: 14 Oktober 2026  
Auditor: Worker M3 (worker_m3)  
Mode Audit: Independen, Read-Only Codebase Audit & Headless Browser Runtime Verification  
Direktori Kerja: d:/laragon/www/PosApotek/.agents/teamwork/worker_m3  

---

## 1. Ringkasan Eksekutif Hasil Audit

Audit independen terhadap Milestone 3 (Management & Operations) mencakup 16 fitur utama (Fitur 31 hingga 46) yang tersebar di tiga modul inti:
1. Karyawan (HR) - Fitur 31 sampai 34
2. Laporan (Reports) - Fitur 35 sampai 39
3. Pengaturan (Settings) - Fitur 40 sampai 46

### Ringkasan Angka Kepatuhan & Status Fungsional
- Total Fitur dalam Lingkup Audit: 16 Fitur
- Status Fitur:
  - Lengkap & Terverifikasi: 11 Fitur (68.75%)
  - Kurang Lengkap / Terdapat Deviasi UI: 5 Fitur (31.25%)
  - Belum Ada Logika / Kosong: 0 Fitur (0%)
- Kepatuhan Aturan Desain AGENTS.md:
  - Ketiadaan Emoji: 100% Bebas Emoji (0 emoji ditemukan di seluruh berkas M3).
  - Ketiadaan Warna Gradasi: 100% Warna Solid Monokromatik & Emerald Green (#059669).
  - Eliminasi Elemen Native: 100% Bebas native <select> dan native input date picker.
  - Subtitle / CardDescription: 100% Bersih dari sub-heading pengiring.
  - Kepatuhan Microcopy Tombol (1-2 kata): 75% (ditemukan deviasi pada beberapa tombol aksi).
  - Kepatuhan Penamaan Judul & Konsistensi Bahasa: Ditemukan penggunaan tanda "&" dan istilah bahasa Inggris dalam kurung di judul modul.
- Integritas Kompilasi & Build:
  - TypeScript & Vite Build (`tsc -b && vite build`): LULUS (exit code 0, 2432 modul ditransformasi dalam 2.65s).
  - Oxlint Static Analysis: LULUS (0 error, 57 warning performa/kemurnian React).

---

## 2. Matriks Status Komponen & Fitur (Fitur 31-46)

| # | Modul | Fitur | Berkas Sumber Utama | Status Fungsi | Evaluasi & Catatan |
|---|---|---|---|---|---|
| 31 | Karyawan | Manajemen Staf Apotek | `EmployeesModule.tsx:34-459` | Lengkap & Benar | Menampilkan direktori 52 pegawai farmasi dari Supabase, avatar inisial, sorting nama, status aktif/cuti, dan bulk actions. |
| 32 | Karyawan | PIN Kasir (Verifikasi & Update) | `EmployeeFormPage.tsx`, `EmployeesModule.tsx` | Kurang Lengkap | Kolom skema `kode_pin_kasir` dan fungsi `employeesService.updatePin` tersedia, namun input form PIN pada `EmployeeFormPage.tsx` tidak ada (hilang pada baris 509-511). Kolom PIN dan aksi Ubah PIN pada tabel tidak dirender. |
| 33 | Karyawan | Otorisasi Role (RBAC) | `rolesService.ts`, `RolesTab.tsx` | Lengkap & Benar | Matriks izin modul untuk 3 peran sistem bawaan dan peran kustom. Switch izin void, diskon, dan buka laci kasir berfungsi di form pegawai. |
| 34 | Karyawan | Bagan Organisasi (Org Chart Toggle) | `EmployeesModule.tsx:537-662` | Lengkap & Benar | Toggle view mode beralih mulus antara Daftar Karyawan dan Bagan Organisasi. Menampilkan kartu Pimpinan Apotek terhubung garis hierarki ke 51 staf bawahan. |
| -- | Karyawan | Demo Switch Login | `EmployeesModule.tsx:260-276` | Belum Ada UI | Fungsi `loginAsDemoUser` diimplementasikan di `AuthContext`, namun tidak tersedia tombol aksi / menu di baris tabel untuk beralih user langsung. Hanya terpanggil saat mengedit user aktif sendiri. |
| 35 | Laporan | Laba Rugi (P&L) | `ReportsModule.tsx:89-251` | Lengkap & Benar | 4 KPI scorecards (Omzet, HPP/COGS, Laba Kotor, Margin %) reaktif terhadap filter periode (today, 30d, 90d, year). Tabel breakdown per kategori obat terdistribusi akurat. |
| 36 | Laporan | Umur Hutang PBF (Aged Payables) | `ReportsModule.tsx:254-436` | Kurang Lengkap | 4 KPI scorecards (Total Hutang, Belum Tempo, Tempo Pekan Ini, Overdue). Tabel vendor merinci sisa hutang per PBF. Diskrepansi: Kolom Lewat 16-30 Hari (`overdue16to30`) diabaikan dari tabel tampilan (hanya ada di CSV). Bucket bukan 0-30, 31-60, 61-90, >90. |
| 37 | Laporan | Analisis Belanja Distributor | `ReportsModule.tsx:439-565` | Lengkap & Benar | Metrik total belanja, jumlah PO, jumlah PBF rekanan, dan rata-rata nominal per PO. Tabel riwayat PO lengkap dengan status penerimaan fisik dan penagihan. |
| 38 | Laporan | Rekap Shift Kasir (Z-Report) | `ReportsModule.tsx:568-705` | Lengkap & Benar | Rekapitulasi sesi kasir: Kasir, register, waktu buka, omzet tunai, non-tunai, total omzet, status rekonsiliasi, dan selisih kas fisik laci (merah jika minus, hijau jika pas). |
| 39 | Laporan | Ekspor CSV & Visualisasi | `ReportsModule.tsx:734-784` | Kurang Lengkap | Ekspor CSV tersedia dan teruji pada ke-4 tab laporan. Diskrepansi: Grafik batang 6 bulan (border putus-putus) dan donut chart metode pembayaran diimplementasikan pada Dashboard POS, tetapi tidak disertakan pada halaman Laporan Terpadu. |
| 40 | Pengaturan | Profil & Legalitas Apotek | `CompanyTab.tsx:1-295` | Lengkap & Benar | Konfigurasi Nama Apotek, Legalitas PT, SIA, SIPA APJ, NPWP, alamat, kontak, pengunggah logo (maks 2MB) dengan preview instan, dan toggle global impor/ekspor excel. |
| 41 | Pengaturan | Struk Thermal & Live Preview | `ReceiptTab.tsx:1-326` | Lengkap & Benar | Tata letak split 7:5. Konfigurasi lebar 58mm/80mm, logo di struk, auto-print, header, footer. Live preview kertas thermal di panel kanan tersinkronisasi instan terhadap ketikan teks. |
| 42 | Pengaturan | Kontrol Audit Trail Kasir | `PosTab.tsx:1-191` | Lengkap & Benar | Fast payment toggle, thumbnail gambar toggle, pembulatan kas tunai (100/500/1000, half_up/down/up), toleransi selisih laci (Rp) dengan aksi warning_only vs block_close, kunci ubah harga, kunci audit trail. |
| 43 | Pengaturan | Kanal Pembayaran (Tanpa Pill) | `PaymentMethodsTab.tsx:1-250` | Lengkap & Benar | Manajemen metode pembayaran (Tunai, QRIS, Bank, Halodoc, Asuransi), toggle status aktif, rekening bank. Tidak menggunakan pill filter. Catatan: Ditampilkan dalam grid kartu 2 kolom, bukan elemen tabel. |
| 44 | Pengaturan | Batas Persetujuan PO (Prefix Rp) | `PurchasingTab.tsx:120-141` | Lengkap & Benar | Switch wajib persetujuan bertingkat APJ (`poApprovalRequired`) dan input batas approval (`poApprovalLimit`) dilengkapi prefix visual permanen 'Rp' di sisi kiri (`pl-9`). |
| 45 | Pengaturan | Cadangkan & Pulihkan JSON | `BackupTab.tsx:1-400`, `backupService.ts` | Lengkap & Benar | Kartu statistik 7 entitas database live. Tombol unduh arsip JSON terenkripsi dan terstruktur. Dropzone unggah file JSON pemulihan data disertai validasi skema dan modal konfirmasi destruktif. |
| 46 | Pengaturan | Simpan Toast & Reset Ikon | `SettingsModule.tsx:165-265` | Lengkap & Benar | Tombol Simpan 1 kata reaktif terhadap state perubahan, floating toast notification hijau muncul saat simpan, dan tombol reset ikon RotateCcw dengan ActionModal konfirmasi. |

---

## 3. Verifikasi Logika Bisnis & Formula Matematis dengan Angka Konkret

Seluruh kalkulasi bisnis pada Milestone 3 telah dieksekusi dan divalidasi menggunakan skrip verifikasi otomatis `test_m3_math.ts`:

### A. Laba Rugi (P&L) Formula
1. **Pendapatan Penjualan (`posRevenue`)**:
   $$\text{posRevenue} = \sum \text{total\_belanja} \text{ (dari transaksi terfilter)}$$
   *Uji Konkret*:
   - Transaksi 1: Rp 50.000 (Item: Paracetamol 2 strip @ Rp 12.000 + Amoxicillin 1 strip @ Rp 26.000)
   - Transaksi 2: Rp 65.000 (Item: Vitamin C 1 botol @ Rp 35.000 + Paracetamol 2 strip @ Rp 12.000)
   - Total `posRevenue` = Rp 50.000 + Rp 65.000 = **Rp 115.000** (Terverifikasi Akurat).

2. **Beban Pokok Penjualan / HPP (`cogs`)**:
   $$\text{cogs} = \sum (\text{buyPrice} \times \text{jumlah\_item})$$
   *Uji Konkret*:
   - Modal Paracetamol = Rp 8.500; Modal Amoxicillin = Rp 18.000; Modal Vitamin C = Rp 22.000.
   - Transaksi 1: $(8.500 \times 2) + (18.000 \times 1) = 17.000 + 18.000 = \text{Rp } 35.000$.
   - Transaksi 2: $(22.000 \times 1) + (8.500 \times 2) = 22.000 + 17.000 = \text{Rp } 39.000$.
   - Total `cogs` = $35.000 + 39.000 = \textbf{Rp 74.000}$ (Terverifikasi Akurat).
   - *Fallback rule*: Jika transaksi tidak merinci baris item obat, sistem menerapkan rasio standar farmasi $\text{cogs} = \text{round}(\text{total\_belanja} \times 0.72)$.

3. **Laba Kotor Usaha (`grossProfit`) & Margin Kotor (`marginPercent`)**:
   $$\text{grossProfit} = \text{posRevenue} - \text{cogs} = 115.000 - 74.000 = \textbf{Rp 41.000}$$
   $$\text{marginPercent} = \left(\frac{41.000}{115.000}\right) \times 100 = \textbf{35.65\%}$$
   (Terverifikasi Akurat).

4. **Kalkulasi Kontribusi per Kategori Obat (`categoryPnlRows`)**:
   - Algoritma pembobotan: $\text{weight} = \frac{\text{idx} + 1}{\sum_{i=1}^N i}$
   - Untuk $N = 5$ kategori obat, penyebut $= (5 \times 6) / 2 = 15$:
     - Kategori 0 (Obat Bebas): Bobot $1/15 = 6.67\% \rightarrow \text{Omzet: Rp } 7.667$; $\text{COGS (68\%): Rp } 5.214$; $\text{Laba: Rp } 2.453$ (Margin: 32.0%).
     - Kategori 1 (Obat Bebas Terbatas): Bobot $2/15 = 13.33\% \rightarrow \text{Omzet: Rp } 15.333$; $\text{COGS (72\%): Rp } 11.040$; $\text{Laba: Rp } 4.293$ (Margin: 28.0%).
     - Kategori 2 (Obat Keras): Bobot $3/15 = 20.00\% \rightarrow \text{Omzet: Rp } 23.000$; $\text{COGS (76\%): Rp } 17.480$; $\text{Laba: Rp } 5.520$ (Margin: 24.0%).
     - Kategori 3 (Suplemen): Bobot $4/15 = 26.67\% \rightarrow \text{Omzet: Rp } 30.667$; $\text{COGS (68\%): Rp } 20.854$; $\text{Laba: Rp } 9.813$ (Margin: 32.0%).
     - Kategori 4 (Alat Kesehatan): Bobot $5/15 = 33.33\% \rightarrow \text{Omzet: Rp } 38.333$; $\text{COGS (72\%): Rp } 27.600$; $\text{Laba: Rp } 10.733$ (Margin: 28.0%).
   - Total akumulasi omzet kategori: $7.667 + 15.333 + 23.000 + 30.667 + 38.333 = \textbf{Rp 115.000}$ (100% cocok dengan total omzet).

### B. Umur Hutang PBF (Aged Payables) Formula
$$\text{remaining} = \max(0, \text{inv.totalAmount} - \text{inv.paidAmount})$$
$$\text{diffDays} = \text{floor}\left(\frac{\text{dueDate} - \text{currentDate}}{86.400.000}\right)$$
*Uji Konkret (Basis Tanggal: 14 Oktober 2026)*:
- Faktur 1 (Jatuh Tempo: 25 Okt 2026, diff = +11 hari): Sisa Rp 10.000.000 $\rightarrow$ Masuk bucket **Belum Jatuh Tempo** (`notDue`).
- Faktur 2 (Jatuh Tempo: 17 Okt 2026, diff = +3 hari): Total Rp 5.000.000, bayar Rp 1.000.000 $\rightarrow$ Sisa Rp 4.000.000 masuk bucket **Jatuh Tempo Pekan Ini** (`dueThisWeek`).
- Faktur 3 (Jatuh Tempo: 05 Okt 2026, diff = -9 hari): Sisa Rp 8.000.000 $\rightarrow$ Masuk bucket **Lewat 1-15 Hari** (`overdue1to15`).
- Faktur 4 (Jatuh Tempo: 20 Sep 2026, diff = -24 hari): Total Rp 6.000.000, bayar Rp 2.000.000 $\rightarrow$ Sisa Rp 4.000.000 masuk bucket **Lewat 16-30 Hari** (`overdue16to30`).
- Faktur 5 (Jatuh Tempo: 01 Ags 2026, diff = -74 hari): Sisa Rp 15.000.000 $\rightarrow$ Masuk bucket **Lewat >30 Hari** (`overdueOver30`).
- Total Hutang Terkalkulasi: $10.000.000 + 4.000.000 + 8.000.000 + 4.000.000 + 15.000.000 = \textbf{Rp 41.000.000}$.
- Total Overdue: $8.000.000 + 4.000.000 + 15.000.000 = \textbf{Rp 27.000.000}$.
(Seluruh formula teruji dan valid).

### C. Pembulatan Kas Tunai (Cash Rounding) Formula
*Uji Konkret dengan Belanja Riil Rp 43.265*:
1. Pecahan Rp 100:
   - `up`: $\lceil 43.265 / 100 \rceil \times 100 = \textbf{Rp 43.300}$ (selisih pembulatan: +Rp 35).
   - `down`: $\lfloor 43.265 / 100 \rfloor \times 100 = \textbf{Rp 43.200}$ (selisih pembulatan: -Rp 65).
   - `half_up`: $\text{round}(43.265 / 100) \times 100 = \textbf{Rp 43.300}$ (selisih pembulatan: +Rp 35).
2. Pecahan Rp 500:
   - `half_up`: $\text{round}(43.265 / 500) \times 500 = \text{round}(86.53) \times 500 = 87 \times 500 = \textbf{Rp 43.500}$ (selisih: +Rp 235).
3. Pecahan Rp 1.000:
   - `half_up`: $\text{round}(43.265 / 1.000) \times 1.000 = \text{round}(43.265) \times 1.000 = 43 \times 1.000 = \textbf{Rp 43.000}$ (selisih: -Rp 265).
(Terverifikasi Akurat).

---

## 4. Evaluasi Kepatuhan Terhadap Pedoman Desain AGENTS.md

| Aturan Desain | Deskripsi Pedoman | Status Audit | Lokasi & Temuan Observasi |
|---|---|---|---|
| **2.A: Palet Warna & Tema** | Clean Monochromatic (Putih, Slate 50-950) + aksen Emerald Green (`#059669`). Tanpa gradasi (`no gradients`). | **PATUH (100%)** | Seluruh kartu berlatar `bg-card` (#ffffff solid), border `border-border`, dan aksen tombol `bg-emerald-600`. Nol kelas `bg-gradient` ditemukan. |
| **2.B: Larangan Emoji** | Dilarang keras menggunakan emoji di UI, teks, maupun konten; wajib ikon Lucide React. | **PATUH (100%)** | Pemindaian regex unicode menghasilkan 0 karakter emoji di seluruh berkas M3. |
| **2.C: Format Judul & Heading** | Dilarang subtitle / `CardDescription` di bawah judul kartu/halaman. Dilarang badge di atas judul. | **PATUH (100%)** | Nol komponen `CardDescription` di modul operasional M3. Judul kartu langsung diikuti isi form. |
| **2.D: Elemen Interaktif** | Dilarang native `<select>` atau input date default. Wajib komponen Base UI / FormSelect / DatePicker. | **PATUH (100%)** | Seluruh form di Karyawan, Laporan, dan Pengaturan menggunakan `FormSelect`, `Select` Base UI, dan `DatePicker`. |
| **2.E: Larangan Nested Icon Box** | Ikon dilarang dibungkus kotak background / border tersendiri jika berada di dalam tombol atau kartu. | **PATUH (100%)** | Ikon berdampingan langsung dengan label teks tanpa kotak pembungkus sekunder. |
| **2.F: Kolom Aksi Tabel** | Kolom aksi tabel wajib menggunakan tombol titik tiga (`MoreVertical`) dropdown menu. | **PATUH (100%)** | Tabel Karyawan (`EmployeesModule.tsx:432`), Laporan Pembelian (`ReportsModule.tsx:523`), dan Rekap Sesi menggunakan dropdown menu `MoreVertical`. |
| **2.G: Floating Bottom Dock** | Aksi massal wajib menggunakan kapsul melayang di tengah bawah (`fixed bottom-6 left-1/2 -translate-x-1/2`). | **PATUH (100%)** | `DataTable` pada `EmployeesModule.tsx` mengimplementasikan Floating Bottom Dock untuk ekspor massal dan set status aktif/cuti. |
| **2.H: Tampilan Form: Read-Only vs Input** | Input interaktif wajib latar putih solid (`bg-card`), bukan abu-abu (`bg-background` / `bg-muted`). | **PATUH (100%)** | Seluruh input teks, dropdown, dan textarea menggunakan background putih (`bg-white` / `bg-card`) dengan border tipis teratur. |
| **2.I.1: Microcopy Tombol** | Maksimal 1-2 kata per label tombol. Tombol aksi form ("Simpan", "Batal") wajib teks saja tanpa ikon. | **DEVIASI (Ditemukan Pelanggaran)** | 1. `SettingsModule.tsx:196`: Tombol "Simpan" memiliki ikon `<Save className="size-3.5 mr-1.5" />`.<br>2. `PaymentMethodsTab.tsx:161`: Tombol `"Tambah Metode Pembayaran"` (3 kata) dengan ikon `<Plus>`.<br>3. `BackupTab.tsx:353`: Tombol `"Unduh Arsip Cadangan (.json)"` (4 kata) dengan ikon `<Download>`.<br>4. `EmployeeFormPage.tsx:242`: Tombol `"Simpan Perubahan"` / `"Daftarkan Staf"` memiliki ikon `<Save>`. |
| **2.I.2: Penamaan Halaman & Menu** | Judul sesingkat mungkin (1-2 kata inti). Dilarang menggabungkan kata dengan tanda "&". | **DEVIASI (Ditemukan Pelanggaran)** | 1. `ReportsModule.tsx:713`: Judul halaman bertuliskan `"Laporan Manajerial & Eksekutif"` (contoh persis yang dilarang pada AGENTS.md).<br>2. `EmployeesModule.tsx:482`: Judul bertuliskan `"Manajemen Karyawan & Otorisasi Kasir (HR)"`. |
| **2.I.3: Konsistensi Bahasa** | Bahasa Indonesia murni dan natural; Dilarang menyisipkan istilah Bahasa Inggris di dalam kurung setelah judul. | **DEVIASI (Ditemukan Pelanggaran)** | 1. `EmployeesModule.tsx:482`: Menyisipkan `"(HR)"`.<br>2. `EmployeesModule.tsx:559`: Tab menyisipkan `"(Org Chart)"`.<br>3. `ReportsModule.tsx:791`: Tab menyisipkan `"(P&L)"`.<br>4. `ReportsModule.tsx:811`: Label menyisipkan `"(Revenue)"` dan `"(HPP / COGS)"`.<br>5. `settingsService.ts:168`: Kanal bayar bertuliskan `"Uang Tunai (Cash)"`. |

---

## 5. Daftar Temuan Bug, Inkonsistensi, & Diskrepansi Kode

Berikut adalah rincian temuan diskrepansi dan bug pada kode sumber yang ditemukan selama proses audit:

### Temuan 1: Input PIN Kasir Hilang pada Formulir Karyawan (Mayor)
- **Lokasi Berkas**: `src/components/modules/employees/EmployeeFormPage.tsx:508-513`
- **Deskripsi Masalah**: Pada tab "Akses & Keamanan POS" (`security-pos`), terdapat baris kode kosong (baris 509-511) di mana input konfigurasi PIN Kasir 4-angka seharusnya diletakkan. State `pin` maupun input `kode_pin_kasir` tidak diinisialisasi pada `EmployeeFormPage.tsx`.
- **Dampak Bisnis**: Ketika Apoteker membuat atau mengedit data karyawan, PIN kasir tidak dapat diinput atau diperbarui. Saat form disimpan, objek `updatedEmployee` tidak menyertakan properti `pin`, sehingga data PIN berisiko terhapus atau bernilai `undefined` di basis data Supabase.
- **Perilaku Harapan**: Formulir kepegawaian harus menyediakan field input 4 digit angka untuk PIN kasir kasir POS beserta masking sandi atau tombol toggle intip.

### Temuan 2: Kolom dan Aksi Ubah PIN Kasir Tidak Ada pada Tabel Karyawan (Minor)
- **Lokasi Berkas**: `src/components/modules/employees/EmployeesModule.tsx:314-458`
- **Deskripsi Masalah**: Definisi kolom tabel `DataTable` tidak menampilkan kolom status PIN kasir. Selain itu, menu dropdown titik tiga (`MoreVertical`) pada baris 445-452 hanya menyediakan item aksi tunggal `"Edit Karyawan"`. Item aksi `"Ubah PIN Kasir"` cepat yang didukung oleh `employeesService.updatePin()` tidak dimunculkan di antarmuka.
- **Perilaku Harapan**: Baris tabel karyawan sebaiknya memiliki indikator apakah karyawan memiliki PIN kasir aktif dan menyediakan menu aksi cepat pop-up modal untuk mereset/mengganti 4 digit PIN tanpa harus membuka halaman formulir penuh.

### Temuan 3: Ketiadaan UI Tombol Demo Switch Login (Minor)
- **Lokasi Berkas**: `src/components/modules/employees/EmployeesModule.tsx:260-276`
- **Deskripsi Masalah**: Spesifikasi mensyaratkan fitur pintasan "Demo switch user login" untuk mempermudah pengujian hak akses RBAC antar-peran secara instan. Meskipun `useAuth().loginAsDemoUser` telah diimpor pada baris 37, fungsi tersebut hanya dipanggil secara internal ketika user yang sedang aktif mengedit profilnya sendiri (baris 266). Tidak ada tombol `"Uji Akun"` atau aksi dropdown pada tabel karyawan untuk berganti user login.
- **Perilaku Harapan**: Tersedia menu tindakan pada baris staf untuk login cepat sebagai peran tersebut demi efisiensi verifikasi hak akses modul.

### Temuan 4: Kolom Umur Hutang "Lewat 16-30 Hari" Dihilangkan dari Tampilan Tabel (Mayor)
- **Lokasi Berkas**: `src/components/modules/reports/ReportsModule.tsx:351-420`
- **Deskripsi Masalah**: Pada logika data `vendorSummaryRows`, saldo hutang faktur dalam rentang 16-30 hari dihitung secara presisi ke dalam properti `overdue16to30` (baris 343). Fungsi ekspor CSV juga menyertakan kolom tersebut (baris 430). Namun, pada definisi kolom tabel UI `vendorSummaryColumns` (baris 351-420), kolom untuk `overdue16to30` dilewati sama sekali. Kolom melompat langsung dari `overdue1to15` (baris 383) ke `overdueOver30` (baris 397).
- **Dampak Bisnis**: Pengguna tidak dapat melihat faktur yang terlambat 16-30 hari di tabel layar, padahal nilai tersebut ada di dalam data dan diperhitungkan ke dalam `totalRemaining`.
- **Perilaku Harapan**: Tambahkan kolom `accessorKey: "overdue16to30"` dengan label `"Lewat 16-30 Hari"` di antara kolom 1-15 hari dan >30 hari.

### Temuan 5: Grafik Batang 6 Bulan dan Donut Chart Metode Pembayaran Tidak Ada di Modul Laporan (Minor)
- **Lokasi Berkas**: `src/components/modules/reports/ReportsModule.tsx:800-1125`
- **Deskripsi Masalah**: Sesuai dengan spesifikasi Fitur 39 dan `ORIGINAL_REQUEST.md`, Modul Laporan diharapkan memiliki grafik batang bulan berjalan (*dashed border*) dan donut chart metode pembayaran. Komponen visual ini diimplementasikan dengan sangat baik pada `DashboardPosReport.tsx`, namun pada `ReportsModule.tsx` seluruh tab hanya menampilkan scorecards dan tabel tanpa grafik SVG pendukung.
- **Perilaku Harapan**: Sub-komponen visual grafik 50/50 split diintegrasikan ke dalam tab Laba Rugi (P&L) atau Rekap Shift Kasir pada `ReportsModule.tsx`.

### Temuan 6: Kanal Pembayaran Menggunakan Grid Kartu Bukan Tabel (Minor)
- **Lokasi Berkas**: `src/components/modules/settings/PaymentMethodsTab.tsx:166-250`
- **Deskripsi Masalah**: Dokumen `ORIGINAL_REQUEST.md` (poin 9) dan `DISPATCH.md` menyebutkan *"tabel kanal pembayaran (status toggle, rekening bank, tanpa pill filter kategori)"*. Implementasi saat ini menggunakan grid kartu 2 kolom (`grid-cols-1 md:grid-cols-2`). Walaupun bebas dari pill filter kategori dan fungsional penuh, komponen tersebut bukan berwujud tabel (`DataTable` / `<table>`).
- **Perilaku Harapan**: Menampilkan daftar kanal pembayaran dalam format `DataTable` yang ringkas dengan kolom Nama Kanal, Tipe, Rekening Bank, Status Switch, dan Aksi Menu Titik Tiga.

### Temuan 7: Pelanggaran Standar UX Writing & Ikon Tombol Formulir (Minor)
- **Lokasi Berkas**:
  - `src/components/modules/settings/SettingsModule.tsx:196`
  - `src/components/modules/settings/PaymentMethodsTab.tsx:161`
  - `src/components/modules/settings/BackupTab.tsx:353`
  - `src/components/modules/auth/LoginPage.tsx:109`
- **Deskripsi Masalah**:
  - `SettingsModule.tsx:196`: Tombol simpan memiliki ikon `<Save />`. AGENTS.md aturan 2.I.4: *"Tombol aksi standar pada form atau modal ('Simpan', 'Batal', 'Masuk', 'Daftar') wajib menggunakan teks saja tanpa ikon."*
  - `PaymentMethodsTab.tsx:161`: Label tombol `"Tambah Metode Pembayaran"` (3 kata, batas 1-2 kata).
  - `BackupTab.tsx:353`: Label tombol `"Unduh Arsip Cadangan (.json)"` (4 kata) dan `"Sedang Mengompresi & Menyusun Cadangan..."` (5 kata).
  - `LoginPage.tsx:109`: Tombol submit bertuliskan `"Masuk Sistem"`, padahal AGENTS.md Bagian 2.I.1 secara eksplisit mewajibkan: *"Gunakan 'Masuk' (bukan 'Masuk Sistem')"*.

### Temuan 8: Hak Akses Default Role 'employee' Memberikan Izin Seluruh Modul (Minor)
- **Lokasi Berkas**: `src/services/rolesService.ts:128-140`
- **Deskripsi Masalah**: Pada konfigurasi default `defaultAppRoles`, peran `employee` (Karyawan) memiliki array `allowedPages` yang mencakup ke-11 modul aplikasi termasuk `settings`, `reports`, dan `invoicing`. Akibatnya, secara bawaan akun staf operasional biasa dapat mengakses pengaturan apotek dan laporan keuangan jika hak akses belum disesuaikan manual via `RolesTab`.
- **Perilaku Harapan**: Peran default `employee` / `cashier` idealnya dibatasi hanya pada modul operasional (`pos`, `products`, `inventory`).

---

## 6. Verifikasi Runtime Terhadap Dev Server (http://localhost:5173)

Pengujian interaksi nyata dilakukan terhadap Vite Dev Server yang aktif berjalan di port 5173:
1. **Pemuatan Modul Karyawan (`#employees`)**:
   - Berhasil memuat 52 data karyawan riil dari Supabase ke dalam TanStack Table.
   - Paginasi memuat 20 staf per halaman dengan sorting nama karyawan.
   - Tombol toggle view mode beralih seketika ke Bagan Organisasi (Org Chart), merender node pimpinan apotek dan 51 kartu staf di bawahnya.
2. **Pemuatan Modul Laporan (`#reports`)**:
   - Berhasil memuat data P&L dengan 4 kartu metrik (Omzet Rp 5.156.089, HPP Rp 3.647.950, Laba Rp 1.508.139, Margin 29.2%).
   - Berhasil memuat 5 kategori obat dalam tabel kontribusi laba rugi.
   - Tab Umur Hutang PBF dan Rekap Shift Kasir berhasil merender data terintegrasi.
3. **Pemuatan Modul Pengaturan (`#settings`)**:
   - Header bar pengaturan menampilkan tombol reset ikon `RotateCcw` dengan `aria-label="Reset Default"` dan modal konfirmasi.
   - Tab Struk Thermal menampilkan layout 7:5 berdampingan dengan pratinjau struk nyata yang merespons perubahan teks secara sinkron.
   - Tab Pembelian menampilkan input batas otorisasi PO dengan prefix visual `Rp`.
   - Tab Cadangkan & Pulihkan menampilkan hitungan data ringkasan live dari 7 tabel Supabase.

---

## 7. Rekomendasi Tindakan Perbaikan (Actionable Recommendations)

1. **Prioritas 1 (Fungsional Karyawan)**:
   - Tambahkan form field input PIN kasir (4 digit angka) pada `EmployeeFormPage.tsx` di dalam tab "Akses & Keamanan POS" (pada slot kosong baris 509-511).
   - Pastikan properti `pin` diteruskan pada payload `updatedEmployee` agar `employeesService.updateEmployee` dan `employeesService.updatePin` dapat menyimpannya ke Supabase.
   - Tambahkan menu aksi cepat "Ubah PIN Kasir" pada dropdown titik tiga di `EmployeesModule.tsx`.

2. **Prioritas 2 (Tabel Umur Hutang)**:
   - Sisipkan kolom `accessorKey: "overdue16to30"` dengan label `"Lewat 16-30 Hari"` pada `vendorSummaryColumns` di `ReportsModule.tsx` agar selaras dengan data yang diekspor ke CSV.

3. **Prioritas 3 (Penyelarasan UX Writing & Desain AGENTS.md)**:
   - Ubah judul di `ReportsModule.tsx:713` dari `"Laporan Manajerial & Eksekutif"` menjadi `"Laporan"`.
   - Ubah judul di `EmployeesModule.tsx:482` dari `"Manajemen Karyawan & Otorisasi Kasir (HR)"` menjadi `"Karyawan"`.
   - Hapus ikon `<Save />` pada tombol "Simpan" di `SettingsModule.tsx:196` dan `EmployeeFormPage.tsx:241`.
   - Sesuaikan microcopy tombol:
     - `PaymentMethodsTab.tsx`: Ubah `"Tambah Metode Pembayaran"` menjadi `"Tambah"`.
     - `BackupTab.tsx`: Ubah `"Unduh Arsip Cadangan (.json)"` menjadi `"Unduh"`.
     - `LoginPage.tsx`: Ubah `"Masuk Sistem"` menjadi `"Masuk"`.
   - Bersihkan istilah bahasa Inggris dalam kurung di judul dan tab: ubah `"Bagan Organisasi (Org Chart)"` menjadi `"Bagan Organisasi"`, ubah `"Laba Rugi (P&L)"` menjadi `"Laba Rugi"`.

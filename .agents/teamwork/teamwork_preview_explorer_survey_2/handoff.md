# Handoff Report — Survey Explorer 2 (Requirement R3)

**Penyusun**: Survey Explorer 2  
**Tanggal**: 15 Oktober 2026  
**Status**: Task Complete (Hard Handoff)  
**Tujuan**: Menyerahkan hasil penyelidikan kode dan rencana aksi untuk Requirement R3 (Standardisasi Desain UI & Penamaan Sesuai Pedoman AGENTS.md) kepada Parent Orchestrator / Implementer Agent.

---

## 1. Observation

Berdasarkan inspeksi langsung berkas kode sumber menggunakan `view_file` dan `grep_search`:

1. **Kolom Aksi Tabel PO Pembelian** (`src/components/modules/purchasing/PurchasingModule.tsx`):
   - Baris 512–648: Array `columns: ColumnDef<PurchaseOrder>[]` berakhir pada baris 648 setelah kolom `receiptStatus`. Tidak ada definisi kolom aksi (`id: "actions"`) dengan tombol titik tiga `MoreVertical`.
   - Baris 60–73: Komponen sudah memiliki state `editingOrder`, `selectedOrder`, `isDetailOpen`, dan fungsi `handleCreateBillFromPo`, namun belum dipicu dari dropdown sel baris tabel.

2. **Kolom Aksi Tabel Faktur** (`src/components/modules/invoicing/InvoicingModule.tsx`):
   - Baris 551–574: Kolom aksi didefinisikan sebagai `id: "paymentAction"` yang merender tombol telanjang:
     ```tsx
     <Button
       size="sm"
       variant={isPaid ? "outline" : "default"}
       disabled={isPaid}
       onClick={() => { ... }}
       className={cn("h-7 px-2.5 text-[11px]", !isPaid && "bg-emerald-600 hover:bg-emerald-700 text-white")}
     >
       {isPaid ? "Lunas" : "Bayar"}
     </Button>
     ```
   - Ini melanggar `AGENTS.md` Bagian 2.F yang melarang tombol terbuka di dalam sel tabel.

3. **Ikon Tombol Form Standar** (`src/components/modules/settings/SettingsModule.tsx`):
   - Baris 196: Tombol Simpan merender `<Save className="size-3.5 mr-1.5" /> <span>Simpan</span>`.
   - Baris 11: `Save` diimpor dari `lucide-react`.
   - Melanggar `AGENTS.md` Bagian 2.I.4 yang mewajibkan tombol aksi standar form menggunakan teks saja tanpa ikon.

4. **Microcopy Lebih dari 1–2 Kata**:
   - `src/components/modules/settings/PaymentMethodsTab.tsx` baris 161: `<Button ...><Plus className="size-3.5 mr-1.5" />Tambah Metode Pembayaran</Button>` (3 kata dan ber-ikon).
   - `src/components/modules/pos/PosOrdersListTab.tsx` baris 1240: `confirmLabel="Cetak Struk Thermal"` (3 kata).
   - `src/components/modules/settings/BackupTab.tsx` baris 352: `<Download className="size-3.5 mr-2" />Unduh Arsip Cadangan (.json)` (4 kata dan ber-ikon).

5. **Penamaan Judul Modul dengan Tanda `&` dan Istilah Bahasa Inggris dalam Kurung**:
   - `src/components/modules/reports/ReportsModule.tsx` baris 713: `"Laporan Manajerial & Eksekutif"` (mengandung `&` dan 4 kata).
   - `src/components/modules/employees/EmployeesModule.tsx` baris 482: `"Manajemen Karyawan & Otorisasi Kasir (HR)"` (mengandung `&` dan `(HR)`).
   - `src/components/modules/purchasing/PurchasingModule.tsx` baris 694: `"Pengadaan Barang & Pembelian (Purchasing)"` (mengandung `&` dan `(Purchasing)`).
   - `src/components/modules/invoicing/InvoicingModule.tsx` baris 598–599: `"Faktur & Penagihan Finansial (Invoicing)"` (mengandung `&` dan `(Invoicing)`).
   - `src/components/modules/contacts/ContactsModule.tsx` baris 498: `"Direktori Kontak & Rekanan (Partners)"` (mengandung `&` dan `(Partners)`).

6. **Titik Koordinasi Terkait di Luar 5 Modul Utama**:
   - `src/components/layout/AppHeader.tsx` baris 21 (`"Laporan Terpadu"`) dan baris 23 (`"Pengaturan Sistem"`).
   - `src/components/modules/inventory/InventoryModule.tsx` baris 1341 (`"Stok Persediaan & Operasi Gudang (Inventory)"`).
   - `src/components/modules/products/ProductsModule.tsx` baris 685 (`"Katalog Obat & Produk Farmasi"`).
   - `src/components/modules/contacts/ContactFormView.tsx` baris 521 (`"Penjualan (Sales)"`) dan baris 528 (`"Pembelian (Purchasing)"`).
   - `src/components/modules/settings/SettingsModule.tsx` baris 169 (`"Pengaturan Operasional Apotek"`).

---

## 2. Logic Chain

1. **Premis 1 (Aturan Kolom Aksi Tabel)**: Berdasarkan `AGENTS.md` Bagian 2.F, seluruh sel baris tabel dilarang memuat tombol aksi terbuka dan wajib menggunakan tombol titik tiga (`MoreVertical`, `size: 42`, `p-1`) yang memicu `<DropdownMenu>`.
   - Mengacu pada Observasi 1: `PurchasingModule.tsx` belum memiliki kolom aksi. Maka harus ditambahkan kolom `actions` dengan dropdown menu berukuran 42.
   - Mengacu pada Observasi 2: `InvoicingModule.tsx` merender button terbuka ("Bayar"/"Lunas"). Maka tombol ini harus digantikan dengan dropdown `MoreVertical` berisi item "Lihat Faktur" dan "Catat Pembayaran".

2. **Premis 2 (Aturan Pembatasan Ikon Form Standar)**: Berdasarkan `AGENTS.md` Bagian 2.I.4, tombol aksi standar form ("Simpan", "Batal", "Masuk", "Daftar") wajib menggunakan teks saja tanpa ikon.
   - Mengacu pada Observasi 3: Tombol Simpan di `SettingsModule.tsx` memuat `<Save />`. Maka ikon ini harus dieliminasi.

3. **Premis 3 (Aturan Microcopy Ringkas)**: Berdasarkan `AGENTS.md` Bagian 2.I.1, label tombol wajib maksimal 1–2 kata inti (contoh: "Tambah", "Unduh", "Cetak").
   - Mengacu pada Observasi 4: "Tambah Metode Pembayaran" (3 kata) dipersingkat menjadi "Tambah"; "Cetak Struk Thermal" (3 kata) dipersingkat menjadi "Cetak"; "Unduh Arsip Cadangan (.json)" (4 kata) dipersingkat menjadi "Unduh".

4. **Premis 4 (Aturan Penamaan Judul & Istilah Inggris)**: Berdasarkan `AGENTS.md` Bagian 2.I.2 dan 2.I.3, judul halaman wajib dibuat sesingkat mungkin (1–2 kata inti), dilarang menggabungkan sinonim dengan tanda `&`, dan dilarang menyisipkan istilah Inggris dalam tanda kurung.
   - Mengacu pada Observasi 5 dan 6: Seluruh judul modul harus dinormalisasi menjadi kata tunggal bersih: "Laporan", "Karyawan", "Pembelian", "Penagihan", "Kontak", "Persediaan", "Produk", "Pengaturan".

---

## 3. Caveats

1. **Mode Read-Only Terjaga**: Explorer ini tidak memodifikasi baris kode apa pun di `src/` selama proses survei.
2. **Ketergantungan dengan Modul Form Lain**: Modul form lain seperti `EmployeeFormPage.tsx` dan `ContactFormView.tsx` juga memiliki beberapa tombol form dengan ikon (seperti `<Save />` atau `<CheckCircle2 />`). Perubahan pada form tersebut dapat dilakukan bersamaan dengan modul masing-masing atau dikoordinasikan dengan implementer terkait.
3. **Penyelarasan Desain System**: File `ModulesOverviewSection.tsx` berada di modul showcase desain sistem (`design-system`), bukan halaman operasional bisnis.

---

## 4. Conclusion

1. Seluruh 4 sub-tugas dalam Requirement R3 telah terpetakan secara lengkap dan rinci dengan solusi drop-in code yang siap dieksekusi.
2. Solusi yang dirancang sepenuhnya memenuhi:
   - `AGENTS.md` Bagian 2.F (Kolom aksi dropdown titik tiga `MoreVertical` ukuran 42).
   - `AGENTS.md` Bagian 2.I.1 (Microcopy maksimal 1–2 kata tanpa pemborosan kata).
   - `AGENTS.md` Bagian 2.I.2 (Eliminasi tanda `&` pada judul halaman/modul).
   - `AGENTS.md` Bagian 2.I.3 (Eliminasi istilah bahasa Inggris dalam tanda kurung).
   - `AGENTS.md` Bagian 2.I.4 (Tombol form standar teks murni tanpa ikon).
3. Rincian kode lengkap sebelum dan sesudah telah didokumentasikan di berkas:
   `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_2\survey_r3.md`.

---

## 5. Verification Method

Implementer Agent berikutnya dapat memverifikasi implementasi ini secara independen melalui langkah-langkah berikut:

1. **Inspeksi Berkas Kode**:
   - Periksa `src/components/modules/purchasing/PurchasingModule.tsx` baris 512–670 untuk memastikan keberadaan kolom `id: "actions"` dengan ikon `MoreVertical`.
   - Periksa `src/components/modules/invoicing/InvoicingModule.tsx` untuk memastikan kolom `id: "paymentAction"` telah digantikan dengan kolom `id: "actions"`.
   - Periksa `src/components/modules/settings/SettingsModule.tsx` untuk memastikan tombol Simpan tidak lagi merender `<Save />`.
   - Periksa `PaymentMethodsTab.tsx` ("Tambah"), `PosOrdersListTab.tsx` ("Cetak"), dan `BackupTab.tsx` ("Unduh").
   - Periksa judul heading pada 5 modul target dan koordinasi pada `AppHeader.tsx`, `InventoryModule.tsx`, dan `ProductsModule.tsx`.

2. **Verifikasi Statis**:
   - `npx tsc -b --noEmit` wajib menghasilkan 0 error tipe TypeScript.
   - `npm run lint` / `npx oxlint` wajib menghasilkan 0 lint warning/error.

3. **Kondisi Invalidasi**:
   - Terdapat tombol aksi terbuka di dalam baris tabel PO atau Faktur.
   - Terdapat tanda `&` atau kurung bahasa Inggris pada heading utama modul.
   - Terdapat ikon pada tombol "Simpan" pengaturan.
   - Label tombol form melebihi 2 kata.

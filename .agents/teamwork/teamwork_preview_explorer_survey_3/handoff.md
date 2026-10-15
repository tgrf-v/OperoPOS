# Handoff Report: Survey Explorer 3 (R4 A11y & R5 Verification / Git Commit Plan)

**Agent**: Survey Explorer 3  
**Working Directory**: `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_3`  
**Parent Orchestrator ID**: `3f41ad3a-54e5-4838-837f-afc99bf3d25d`  
**Type**: Hard Handoff (Investigation & Survey Complete)

---

## 1. Observation

### 1.1. Status Berkas dan Skrip Verifikasi
- `package.json` memuat skrip:
  ```json
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  }
  ```
- Pemeriksaan `git status --short`:
  ```
   M vite.config.ts
  ?? .agents/teamwork/
  ```
  Direktori `src/` berstatus 100% bersih tanpa modifikasi (mode read-only terjaga).
- Berkas `./focus-antigravity.ps1` dan `focus-antigravity.dll` telah diverifikasi eksistensinya di root repositori (`d:\laragon\www\PosApotek\focus-antigravity.ps1`).
- Berkas skrip otomasi screenshot Playwright suite 44 skenario telah diverifikasi di `.agents/teamwork/worker_m5/capture_suite.cjs` dengan direktori penyimpanan target di `C:/Users/Tegar Rifa'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac/`.

### 1.2. Lokasi Aktual & Kode Eksisting 14 Tombol Ikon Toolbar & Keypad (R4)
- **`src/components/modules/pos/PosOrderPane.tsx:441-448`**:
  ```tsx
  <button
    type="button"
    onClick={() => handleKeyClick("backspace")}
    className="h-12 rounded-lg border border-rose-200/90 dark:border-rose-900/60 bg-rose-100/80 dark:bg-rose-950/50 hover:bg-rose-200/80 dark:hover:bg-rose-900/60 text-rose-800 dark:text-rose-200 flex items-center justify-center transition-colors cursor-pointer"
    title="Hapus / Backspace"
  >
    <Delete className="size-4.5" />
  </button>
  ```
  Tombol keypad backspace memiliki `title="Hapus / Backspace"` namun **tanpa `aria-label`**.

- **`src/components/modules/products/ProductsModule.tsx:710-742`**:
  - Baris 710–719: Tombol reset kategori memiliki `title="Reset Kategori"`, **tanpa `aria-label`**.
  - Baris 723–731: Tombol impor obat memiliki `title="Impor master obat dari berkas CSV/Excel"`, **tanpa `aria-label`**.
  - Baris 733–742: Tombol ekspor obat memiliki `title="Ekspor data obat ke spreadsheet CSV/Excel"`, **tanpa `aria-label`**.

- **`src/components/modules/purchasing/PurchasingModule.tsx:701-719`**:
  - Baris 701–709: Tombol impor PO memiliki `title="Impor surat pesanan (PO) dari berkas CSV/Excel Odoo"`, **tanpa `aria-label`**.
  - Baris 711–719: Tombol ekspor PO memiliki `title="Ekspor rekap surat pesanan ke spreadsheet CSV/Excel"`, **tanpa `aria-label`**.

- **`src/components/modules/inventory/InventoryModule.tsx:1349-1365`**:
  - Baris 1349–1356: Tombol impor stok on-hand memiliki `title="Impor Saldo Stok Gudang dari CSV/Excel (Odoo stock.quant)"`, **tanpa `aria-label`**.
  - Baris 1357–1365: Tombol ekspor stok on-hand memiliki `title="Ekspor Saldo Stok Gudang ke CSV/Excel"`, **tanpa `aria-label`**.

- **`src/components/modules/invoicing/InvoicingModule.tsx:606-625`**:
  - Baris 606–614: Tombol impor faktur/tagihan memiliki `title="Impor faktur dan tagihan dari spreadsheet CSV/Excel Odoo"`, **tanpa `aria-label`**.
  - Baris 616–625: Tombol ekspor faktur/tagihan memiliki `title="Ekspor daftar faktur dan tagihan ke spreadsheet CSV/Excel"`, **tanpa `aria-label`**.

- **`src/components/modules/contacts/ContactsModule.tsx:505-524`**:
  - Baris 505–513: Tombol impor rekanan memiliki `title="Impor kontak rekanan dari berkas CSV/Excel"`, **tanpa `aria-label`**.
  - Baris 515–524: Tombol ekspor rekanan memiliki `title="Ekspor seluruh kontak ke spreadsheet CSV"`, **tanpa `aria-label`**.

- **`src/components/modules/employees/EmployeesModule.tsx:489-508`**:
  - Baris 489–498: Tombol impor karyawan memiliki `title="Impor data karyawan dari berkas CSV/Excel"`, **tanpa `aria-label`**.
  - Baris 499–508: Tombol ekspor karyawan memiliki `title="Ekspor seluruh data karyawan ke spreadsheet CSV"`, **tanpa `aria-label`**.

- **`src/components/modules/reports/ReportsModule.tsx:737-782`**:
  - Baris 737–746: Tombol ekspor PnL memiliki `title="Ekspor Laba Rugi ke CSV"`, **tanpa `aria-label`**.
  - Baris 749–758: Tombol ekspor Umur Hutang memiliki `title="Ekspor Umur Hutang PBF ke CSV"`, **tanpa `aria-label`**.
  - Baris 761–770: Tombol ekspor Analisis Belanja memiliki `title="Ekspor Rekap Belanja ke CSV"`, **tanpa `aria-label`**.
  - Baris 773–782: Tombol ekspor Shift Kasir memiliki `title="Ekspor Rekap Shift Kasir ke CSV"`, **tanpa `aria-label`**.

### 1.3. Observasi Tombol Ikon Sekunder Tambahan (30 Tombol)
- `src/components/modules/pos/PosOrdersListTab.tsx:1185-1203`: Toolbar impor & ekspor riwayat order kasir (`Upload` dan `Download`).
- `src/components/modules/pos/PosOrderPane.tsx:211-222`: Tombol hapus item keranjang kasir (`Trash2`).
- `src/components/modules/pos/PosOrdersScreen.tsx:190-212`: Tombol detail pesanan (`Info`) dan hapus pesanan (`Trash2`).
- `src/components/modules/inventory/InventoryModule.tsx:1370-1403 & 1465-1484`: Ekspor surat jalan, kartu stok, FEFO, serta unduh/unggah lembar hitung opname fisik.
- `src/components/modules/dashboard/DashboardPosFilterBar.tsx:282-311`: Reset global filter (`RotateCcw`) dan tombol hapus chip filter aktif (`X`).
- `src/components/modules/settings/RolesTab.tsx:243-265`: Edit peran (`Pencil`) dan hapus peran (`Trash2`).
- `src/components/modules/settings/InventoryTab.tsx:223-230`: Hapus rak lokasi (`Trash2`).
- `src/components/modules/purchasing/PurchasingModule.tsx:982-992`: Hapus baris item PO (`Trash2`).
- `src/components/modules/invoicing/OdooLinesTable.tsx:134, 170, 249`: Hapus baris section, note, dan item produk (`Trash2`).
- `src/components/modules/invoicing/ProductCatalogView.tsx:234-254`: Stepper kuantitas katalog (`Minus`, `Plus`).
- `src/components/modules/purchasing/ProductCatalogModal.tsx:376-418`: Stepper kuantitas modal katalog (`Minus`/`Trash2`, `Plus`) dan hapus cari (`X`).
- `src/components/modules/purchasing/ProductCatalogPageView.tsx:290-350 & 611-652`: Paginasi katalog (`ChevronLeft`, `ChevronRight`), stepper kuantitas (`Minus`/`Trash2`, `Plus`), dan hapus pencarian (`X`).
- `src/components/common/ImportModal.tsx:227-236`: Ganti berkas impor (`X`).

---

## 2. Logic Chain

1. **Premis 1 (WCAG 2.1 & WAI-ARIA Standard)**: Elemen tombol yang hanya memiliki ikon visual (`<Button><Icon /></Button>`) tanpa konten teks pembaca layar memerlukan accessible name yang terprogram (`aria-label="..."` atau `<span className="sr-only">...</span>`) agar terbaca oleh screen reader. Atribut HTML native `title="..."` saja tidak dijamin terbaca oleh seluruh assistive technologies.
2. **Premis 2 (Observasi 1.2 & 1.3)**: 14 tombol primer dan 30 tombol sekunder diidentifikasi hanya mengandalkan atribut `title` atau bahkan tidak memiliki atribut penjelas sama sekali.
3. **Premis 3 (User Global Rules & AGENTS.md)**: Seluruh label tombol dan teks aksesibilitas wajib menggunakan Bahasa Indonesia yang ringkas, baku, natural, dan bebas istilah asing yang tidak perlu.
4. **Deduksi 1 (Solusi R4)**: Menambahkan atribut `aria-label="..."` langsung pada elemen `<Button>` atau `<button>` yang bersangkutan menyelesaikan seluruh isu A11y tanpa mengubah tata letak visual maupun memicu layout shift.
5. **Premis 4 (Aturan Git Commit User Global Rules)**: Perubahan skala besar yang menyentuh multi-modul wajib dipecah menjadi beberapa git commit granular per modul/fungsi logis (conventional commits), dan dilarang keras melakukan `git push`.
6. **Deduksi 2 (Solusi R5)**: Remediasi OperoPOS wajib dibagi menjadi 8 commit modular berurutan (R1 Karyawan, R2.1 Umur Hutang, R2.2 Kontak, R2.3 Grafik Laporan, R3.1 Kolom Aksi Tabel, R3.2 Microcopy Form, R3.3 Sanitasi Judul Modul, R4 Aksesibilitas Web A11y), lalu diakhiri verifikasi kompilasi statis `tsc -b --noEmit`, `oxlint`, dan eksekusi `./focus-antigravity.ps1`.

---

## 3. Caveats

- **Cakupan Investigasi**: Investigasi dilakukan secara strict read-only tanpa eksekusi build atau uji lint baru pada turn ini, menjaga zero-write policy pada source code.
- **Dukungan Asosiasi Baris Audit**: Perbedaan nomor baris antara `MASTER_AUDIT_REPORT.md` (misal Purchasing baris 185, 195 vs 708, 718) disebabkan oleh referensi awal audit report yang mencatat baris handler alih-alih baris render JSX. Seluruh baris render JSX riil telah berhasil dipetakan 100%.

---

## 4. Conclusion

1. Kebutuhan R4 telah selesai dipetakan secara tuntas ke dalam 48 lokasi tombol interaktif (18 tombol toolbar/keypad primer dan 30 tombol sekunder). Rekomendasi sebelum dan sesudah (`before` vs `after`) telah didokumentasikan di `survey_r4_r5.md`.
2. Kebutuhan R5 telah memiliki fondasi verifikasi yang solid:
   - Skrip `tsc -b --noEmit` dan `oxlint` terverifikasi di `package.json`.
   - Skrip screenshot 44 skenario terverifikasi di `.agents/teamwork/worker_m5/capture_suite.cjs`.
   - Skrip fokus jendela `./focus-antigravity.ps1` terverifikasi di root repositori.
   - Rencana 8 git commit modular granular telah disusun rapi sesuai Conventional Commits dan aturan larangan git push.

---

## 5. Verification Method

Implementer atau auditor dapat memverifikasi hasil investigasi ini melalui:
1. **Pemeriksaan Berkas Laporan**:
   - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_3\survey_r4_r5.md`
2. **Pemeriksaan AST / Ripgrep Label ARIA Pasca-Implementasi**:
   ```powershell
   # Verifikasi bahwa seluruh toolbar import/export memiliki aria-label
   npx oxlint --deny=jsx-a11y/control-has-associated-label
   ```
3. **Pemeriksaan Kompilasi TypeScript**:
   ```powershell
   npx tsc -b --noEmit
   ```
4. **Pemeriksaan Riwayat Git Commit Modular**:
   ```powershell
   git log --oneline -n 10
   ```
   (Memastikan terdapat commit granular per modul tanpa adanya git push ke remote).
5. **Pemeriksaan Fokus Jendela**:
   ```powershell
   powershell -ExecutionPolicy Bypass -File ./focus-antigravity.ps1
   ```

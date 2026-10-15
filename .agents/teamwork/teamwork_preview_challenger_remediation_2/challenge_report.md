# Empirical Challenge Report — Remediation R3 & R4 Audit

**Target Project**: OperoPOS Comprehensive Remediation  
**Auditor**: Empirical Challenger 2 (critic, specialist)  
**Date**: 2026-10-15  
**Verdict**: **REJECT**  
**Overall Risk Assessment**: HIGH

---

## Executive Summary

An adversarial empirical audit was conducted on the implementation of **R3 (UI Standardization, Microcopy, Module Naming)** and **R4 (A11y & ARIA-Labels)** across the entire OperoPOS codebase. 

While significant improvements were verified (such as the removal of open "Bayar" action buttons in favor of 3-dots `MoreVertical` dropdowns in `PurchasingModule.tsx` and `InvoicingModule.tsx`, removal of `<Save>` icon from "Simpan" in `SettingsModule.tsx`, and addition of `aria-label` to keypad backspace in `PosOrderPane.tsx`), several critical violations of AGENTS.md rules and ORIGINAL_REQUEST specifications were empirically uncovered:
1. Multiple buttons in `BackupTab.tsx` and `PosOrdersListTab.tsx` exceed the strict 1–2 word microcopy rule (up to 7 words) and still contain disallowed button icons.
2. English terms in parentheses (e.g., `(POS Sessions)`, `(POS Payments)`, `(POS Orders)`) and ampersands (`&`) remain in active module tabs and page headings.
3. Several active toolbar buttons (including the Dashboard filter reset button and filter chip close buttons) lack `aria-label` or accessible text, violating WCAG / A11y requirements explicitly stated in R3 & R4.

---

## Detailed Empirical Findings

### 1. Challenge R3.1: Table Action Buttons in `PurchasingModule.tsx` & `InvoicingModule.tsx`
- **Criteria**: Zero open action buttons inside table cells; strictly `MoreVertical` 3-dots dropdown menu.
- **Empirical Test**: AST & JSX inspection of TanStack Table definitions in both modules.
- **Findings**:
  - `PurchasingModule.tsx` (lines 658–720): The `actions` column uses strictly `<DropdownMenu>` with `<DropdownMenuTrigger>` wrapping `<MoreVertical className="size-4" />` and `aria-label={`Opsi tindakan pesanan ${order.orderNumber}`}`. Action items ("Lihat Detail", "Cetak PO", "Buat Tagihan") are inside the dropdown.
  - `InvoicingModule.tsx` (lines 559–612): The `actions` column uses strictly `<DropdownMenu>` with `<MoreVertical className="size-4" />` and `aria-label={`Opsi tindakan tagihan ${inv.invoiceNumber}`}`. The former naked "Bayar" button has been completely eliminated and replaced with dropdown item "Catat Pembayaran".
- **Status**: **PASS**

---

### 2. Challenge R3.2: "Simpan" Button in `SettingsModule.tsx`
- **Criteria**: Pure text button without `<Save>` or any other icon.
- **Empirical Test**: Inspection of `SettingsModule.tsx` lines 184–196.
- **Findings**:
  ```tsx
  <Button
    size="sm"
    onClick={handleSave}
    disabled={!hasChanges}
    className={cn(
      "text-xs h-9 px-4 transition-colors text-white font-medium cursor-pointer",
      hasChanges
        ? "bg-emerald-600 hover:bg-emerald-700"
        : "bg-slate-700 hover:bg-slate-800 opacity-90"
    )}
  >
    Simpan
  </Button>
  ```
  The `<Save />` icon has been completely removed.
- **Status**: **PASS**

---

### 3. Challenge R3.3: Microcopy Length in `PaymentMethodsTab.tsx`, `PosOrdersListTab.tsx`, `BackupTab.tsx`
- **Criteria**: Strictly 1–2 words per button label; standard form buttons text-only without icons (AGENTS.md 2.I.1, 2.I.4).
- **Empirical Test**: AST extraction of all button components and JSX child strings.
- **Findings**:
  - `PaymentMethodsTab.tsx`:
    - "Tambah" (1 word) — PASS
    - "Ubah" (1 word) — PASS
    - "Hapus" (1 word) — PASS
    - `confirmLabel="Simpan Metode"` (2 words) — PASS
  - `PosOrdersListTab.tsx`:
    - Modal `confirmLabel="Cetak"` (1 word) — PASS
    - **VIOLATION** (Line 1228):
      `<Button ...><Download ... /> Ekspor {selectedRows.length} Order Terpilih </Button>`
      Label is **4 words** (`Ekspor [N] Order Terpilih`). In other modules (`ContactsModule:595`, `EmployeesModule:580`, `InvoicingModule:734`, `PurchasingModule:830`), this is standardized to "Ekspor Terpilih" (2 words).
  - `BackupTab.tsx`:
    - "Unduh" (1 word) — PASS
    - "Segarkan Status" (2 words) — PASS
    - **CRITICAL VIOLATION 1** (Line 513):
      `<Button ...><RotateCcw className="size-3 mr-1" /> Muat Ulang Halaman untuk Memperbarui Layar </Button>`  
      -> **7 words** (`Muat Ulang Halaman untuk Memperbarui Layar`) AND contains an icon inside a form button. Should be "Muat Ulang" (2 words, no icon).
    - **CRITICAL VIOLATION 2** (Line 535):
      `<Button ...><HardDrive className="size-3.5 mr-2" /> Pulihkan Data Sistem dari Berkas Ini </Button>`  
      -> **6 words** (`Pulihkan Data Sistem dari Berkas Ini`) AND contains an icon. Should be "Pulihkan" (1 word, no icon).
    - **CRITICAL VIOLATION 3** (Line 530 - loading state):
      `Sedang Memulihkan Data ke Sistem...` (**5 words**). Should be "Memulihkan...".
    - **CRITICAL VIOLATION 4** (Line 627):
      `confirmLabel="Ya, Lanjutkan Pemulihan Data"` (**5 words**). Should be "Pulihkan" or "Lanjutkan".
- **Status**: **FAIL (REJECT)**

---

### 4. Challenge R3.4: Ampersands (`&`) and English Terms in Parentheses
- **Criteria**: Zero ampersands (`&`) joining close concepts; zero English terms in parentheses in page/module/tab titles (AGENTS.md 2.I.2, 2.I.3; ORIGINAL_REQUEST R3).
- **Empirical Test**: Regex and AST multi-line traversal across `src/components/`.
- **Findings**:
  - The 5 primary module headings were fixed (`Laporan`, `Karyawan`, `Pembelian`, `Penagihan`, `Kontak`).
  - However, pervasive violations remain in active user-facing sub-modules, tabs, and headings:
    1. **`src/components/modules/pos/PosSessionsListTab.tsx:149`**:
       `<h2 className="text-lg font-bold text-foreground">Riwayat Sesi Kasir & Shift (POS Sessions)</h2>`  
       -> Contains `&` ("Kasir & Shift") AND English in parentheses `(POS Sessions)`. Should be `Sesi Kasir`.
    2. **`src/components/modules/pos/PosPaymentsListTab.tsx:139`**:
       `<h2 className="text-lg font-bold text-foreground">Buku Pembayaran POS (POS Payments)</h2>`  
       -> Contains English in parentheses `(POS Payments)`. Should be `Buku Pembayaran`.
    3. **`src/components/modules/pos/PosOrdersListTab.tsx:1179`**:
       `<h2 className="text-lg font-bold text-foreground">Daftar Order Penjualan Kasir (POS Orders)</h2>`  
       -> Contains English in parentheses `(POS Orders)`. Should be `Daftar Order`.
    4. **`src/components/modules/pos/PosOrdersListTab.tsx:1162`**:
       Dropdown item: `<span>Lihat & Cetak Struk</span>` -> contains `&`.
    5. **`src/components/modules/settings/PaymentMethodsTab.tsx:150`**:
       `<h2 className="text-sm font-semibold text-foreground">Kanal & Metode Pembayaran Kasir POS</h2>`  
       -> Contains `&`. Should be `Metode Pembayaran`.
    6. **`src/components/modules/pos/PosSessionFormView.tsx:285`**:
       `<h2 ...>Rekonsiliasi Kas & Kontrol Saldo</h2>`  
       -> Contains `&`.
    7. **`src/components/modules/inventory/InventoryModule.tsx:1460`**:
       `<h3 ...>Audit Fisik Rak Apotek (Stock Opname)</h3>`  
       -> Contains English in parentheses `(Stock Opname)`. Should be `Audit Stok Fisik`.
    8. **`src/components/modules/settings/RolesTab.tsx:177`**:
       `<h3 ...>Hak Akses & Peran Pengguna (RBAC)</h3>`  
       -> Contains `&` and English in parentheses `(RBAC)`.
    9. **`src/components/modules/settings/SettingsModule.tsx:37-46` (Tab Navigation)**:
       - `Profil & Legalitas`
       - `Kasir & POS`
       - `Email (Gmail SMTP)`
       - `Persediaan & Obat`
       - `Pembelian & Pajak`
       - `Hak Akses & Peran`
       - `Cadangkan & Pulihkan`  
       -> 7 out of 9 settings tab labels violate AGENTS.md 2.I.2/2.I.3.
- **Status**: **FAIL (REJECT)**

---

### 5. Challenge R4.1: Keypad Backspace in `PosOrderPane.tsx`
- **Criteria**: Clear and descriptive `aria-label`.
- **Empirical Test**: View lines 442–451 of `PosOrderPane.tsx`.
- **Findings**:
  ```tsx
  <button
    type="button"
    onClick={() => handleKeyClick("backspace")}
    className="..."
    title="Hapus / Backspace"
    aria-label="Hapus satu digit"
  >
    <Delete className="size-4.5" />
  </button>
  ```
  Verified: line 447 has `aria-label="Hapus satu digit"`.
- **Status**: **PASS**

---

### 6. Challenge R4.2: Toolbar and Icon Button Accessibility Audit
- **Criteria**: All toolbar buttons and icon-only buttons across all modules must have `aria-label` or `<span className="sr-only">` (ORIGINAL_REQUEST R3 & R4; AGENTS.md).
- **Empirical Test**: AST parser `scratch/audit_toolbar_a11y.cjs` scanned all JSX elements across the codebase.
- **Findings**:
  - The 14 CSV table export/import buttons in the main modules were successfully given `aria-label` in commit `dc6c56f`.
  - However, multiple active toolbar and icon-only buttons STILL LACK `aria-label`:
    1. **`src/components/modules/dashboard/DashboardPosFilterBar.tsx:282`**:
       `<Button variant="outline" size="sm" onClick={onResetFilters} className="h-8 w-8 p-0 ..." title="Reset Seluruh Filter"><RotateCcw className="size-3.5" /></Button>`  
       -> Icon-only reset button in main dashboard filter toolbar has NO `aria-label` and NO `sr-only`. (Explicitly cited in ORIGINAL_REQUEST R3: "tombol reset ikon").
    2. **`src/components/modules/dashboard/DashboardPosFilterBar.tsx:304`**:
       `<button type="button" onClick={f.onClear} className="... p-0.5 rounded ..." title={'Hapus filter ${f.label}'}><X className="size-3" /></button>`  
       -> Filter chip close button has NO `aria-label`. (Explicitly cited in ORIGINAL_REQUEST R3: "tombol tutup silang").
    3. **`src/components/modules/contacts/ContactFormView.tsx:318 & 328`**:
       `<Button type="button" variant="ghost" size="sm" disabled={!hasPrev} onClick={handlePrev} className="h-7 w-7 p-0 cursor-pointer disabled:opacity-30"><ChevronLeft className="size-3.5" /></Button>`  
       `<Button type="button" variant="ghost" size="sm" disabled={!hasNext} onClick={handleNext} className="h-7 w-7 p-0 cursor-pointer disabled:opacity-30"><ChevronRight className="size-3.5" /></Button>`  
       -> Pager navigation buttons in contact form header have NO `aria-label`, NO `title`, NO `sr-only`.
    4. **`src/components/modules/pos/PosOrdersScreen.tsx:98 & 105`**:
       `<button type="button" className="size-8 flex items-center justify-center ..." disabled><ChevronLeft className="size-3.5" /></button>`  
       `<button type="button" className="size-8 flex items-center justify-center ..." disabled><ChevronRight className="size-3.5" /></button>`  
       -> Pagination buttons in POS order screen have NO `aria-label` and NO `title`.
    5. **`src/components/modules/pos/PosOrdersScreen.tsx:189 & 202`**:
       `<button ... title="Lihat Detail Pesanan"><Info className="size-4" /></button>`  
       `<button ... title="Hapus Order"><Trash2 className="size-4" /></button>`  
       -> Order card action buttons have NO `aria-label`.
    6. **`src/components/modules/purchasing/PurchaseOrderFormView.tsx:739`**:
       `<button type="button" onClick={() => setIsStarred(!isStarred)} className="p-1 ..." title="Tandai Dokumen Bintang"><Star className="..." /></button>`  
       -> Document star toggle button has NO `aria-label`.
    7. **`src/components/modules/purchasing/PurchaseOrderLinesTable.tsx:218`**:
       `<button type="button" onClick={() => onRemoveLine(idx)} className="... p-1 rounded" title="Hapus baris obat"><Trash2 className="size-3.5" /></button>`  
       -> PO draft line delete button has NO `aria-label`.
    8. **`src/components/modules/settings/EmailTab.tsx:180`**:
       `<button type="button" onClick={() => setShowPassword(!showPassword)} ... title={...}><Eye / EyeOff /></button>`  
       -> Password reveal button has NO `aria-label`.
    9. **`src/components/modules/employees/EmployeeFormPage.tsx:288`**:
       `<button type="button" onClick={handleRemovePhoto} ... title="Hapus foto profil"><Trash2 className="size-3.5" /></button>`  
       -> Profile photo remove button has NO `aria-label`.
- **Status**: **FAIL (REJECT)**

---

## TypeScript and Linting Verification

- **`npx tsc -b --noEmit`**: PASSED (0 errors, exit code 0).
- **`npm run lint` (`oxlint`)**: PASSED (0 errors, 80 warnings, exit code 0).

---

## Recommendations for Remediation Worker

To achieve full compliance and pass verification, the remediation worker must address:

1. **`BackupTab.tsx` Microcopy**:
   - Change line 513 button text to `"Muat Ulang"` (remove `<RotateCcw>` icon from inside the button text).
   - Change line 535 button text to `"Pulihkan"` (remove `<HardDrive>` icon).
   - Change line 530 loading state to `"Memulihkan..."`.
   - Change line 627 modal confirm to `confirmLabel="Pulihkan"`.
2. **`PosOrdersListTab.tsx` Microcopy**:
   - Change line 1228 bulk export dock button text from `"Ekspor {selectedRows.length} Order Terpilih"` to `"Ekspor Terpilih"` (matching all other modules).
3. **Titles & Headings (`&` and English in Parentheses)**:
   - `PosSessionsListTab.tsx:149`: Change to `"Sesi Kasir"`.
   - `PosPaymentsListTab.tsx:139`: Change to `"Buku Pembayaran"`.
   - `PosOrdersListTab.tsx:1179`: Change to `"Daftar Order"`.
   - `PaymentMethodsTab.tsx:150`: Change to `"Metode Pembayaran"`.
   - `InventoryModule.tsx:1460`: Change to `"Audit Stok Fisik"`.
   - `RolesTab.tsx:177`: Change to `"Peran & Hak Akses"`.
   - `SettingsModule.tsx:37-46`: Clean tab labels (e.g., `Profil`, `Kasir`, `Email`, `Persediaan`, `Pembelian`, `Hak Akses`, `Cadangkan`).
4. **Missing `aria-label` Attributes**:
   - `DashboardPosFilterBar.tsx:282`: Add `aria-label="Reset Seluruh Filter"`.
   - `DashboardPosFilterBar.tsx:304`: Add `aria-label={`Hapus filter ${f.label}`}`.
   - `ContactFormView.tsx:318 & 328`: Add `aria-label="Kontak sebelumnya"` and `aria-label="Kontak berikutnya"`.
   - `PosOrdersScreen.tsx:98 & 105`: Add `aria-label="Halaman sebelumnya"` and `aria-label="Halaman berikutnya"`.
   - `PosOrdersScreen.tsx:189 & 202`: Add `aria-label="Lihat Detail Pesanan"` and `aria-label="Hapus Order"`.
   - `PurchaseOrderFormView.tsx:739`: Add `aria-label="Tandai Dokumen Bintang"`.
   - `PurchaseOrderLinesTable.tsx:218`: Add `aria-label="Hapus baris obat"`.
   - `EmailTab.tsx:180`: Add `aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}`.
   - `EmployeeFormPage.tsx:288`: Add `aria-label="Hapus foto profil"`.

# Changes Report — Remediation Fix

**Date**: 2026-10-15  
**Worker**: Worker Remediation Fix  
**Commit**: `a76ec99` (`fix(ui,a11y): clean remaining sub-page titles, button microcopy, and secondary aria-labels`)  

---

## 1. Microcopy Fixes (1–2 Words & Text-Only Standards)

### `src/components/modules/settings/BackupTab.tsx`
- **Line 513**: Shortened "Muat Ulang Halaman untuk Memperbarui Layar" -> "Muat Ulang" and removed the nested `<RotateCcw>` icon inside the button text.
- **Line 530**: Shortened "Sedang Memulihkan Data ke Sistem..." -> "Memulihkan...".
- **Line 535**: Shortened "Pulihkan Data Sistem dari Berkas Ini" -> "Pulihkan" and removed the nested `<HardDrive>` icon.
- **Line 624**: Modal confirmation `confirmLabel="Ya, Lanjutkan Pemulihan Data"` -> `confirmLabel="Pulihkan"`, `cancelLabel="Batalkan"` -> `cancelLabel="Batal"`.
- Cleaned unused icon imports (`HardDrive`, `RotateCcw`).

### `src/components/modules/pos/PosOrdersListTab.tsx`
- **Line 1162**: Shortened dropdown item `<span>Lihat & Cetak Struk</span>` -> `<span>Cetak Struk</span>` (removed ampersand).
- **Line 1228**: Standardized floating bulk export dock button from `"Ekspor {selectedRows.length} Order Terpilih"` to `"Ekspor Terpilih"` (2 words), aligning with other modules.

---

## 2. Clean Sub-tab & Page Titles (1–2 Words, No `&`, No English in Parentheses)

### `src/components/modules/pos/PosSessionsListTab.tsx`
- **Line 149**: Header changed from `"Riwayat Sesi Kasir & Shift (POS Sessions)"` -> `"Sesi"`.

### `src/components/modules/pos/PosPaymentsListTab.tsx`
- **Line 139**: Header changed from `"Buku Pembayaran POS (POS Payments)"` -> `"Pembayaran"`.

### `src/components/modules/pos/PosOrdersListTab.tsx`
- **Line 1179**: Header changed from `"Daftar Order Penjualan Kasir (POS Orders)"` -> `"Penjualan"`.

### `src/components/modules/settings/PaymentMethodsTab.tsx`
- **Line 150**: Header changed from `"Kanal & Metode Pembayaran Kasir POS"` -> `"Pembayaran"`.

### `src/components/modules/inventory/InventoryModule.tsx`
- **Line 1460**: Section header changed from `"Audit Fisik Rak Apotek (Stock Opname)"` -> `"Opname"`.

### `src/components/modules/settings/RolesTab.tsx`
- **Line 177**: Header changed from `"Hak Akses & Peran Pengguna (RBAC)"` -> `"Peran"`.

### `src/components/modules/settings/SettingsModule.tsx`
- **Lines 37–46**: Standardized all settings tabs to 1-word clean Indonesian names:
  - "Profil & Legalitas" -> `"Profil"`
  - "Kasir & POS" -> `"Kasir"`
  - "Metode Pembayaran" -> `"Pembayaran"`
  - "Struk Thermal" -> `"Struk"`
  - "Email (Gmail SMTP)" -> `"Email"`
  - "Persediaan & Obat" -> `"Persediaan"`
  - "Pembelian & Pajak" -> `"Pembelian"`
  - "Hak Akses & Peran" -> `"Peran"`
  - "Cadangkan & Pulihkan" -> `"Cadangan"`

### `src/components/modules/pos/PosSessionFormView.tsx`
- **Line 286**: Cleaned section title `"Rekonsiliasi Kas & Kontrol Saldo"` -> `"Rekonsiliasi Kas"`.
- **Lines 291–331**: Cleaned labels removing English terms in parentheses:
  - `"Modal Kas Awal (Opening Balance):"` -> `"Modal Kas Awal:"`
  - `"+ Transaksi Tunai (Cash Sales):"` -> `"+ Transaksi Tunai:"`
  - `"+ Transaksi Non-Tunai (QRIS / Bank / App):"` -> `"+ Transaksi Non-Tunai:"`
  - `"Selisih Kas Fisik (Difference):"` -> `"Selisih Kas Fisik:"`

### `src/components/modules/dashboard/DashboardVendorsReport.tsx`
- **Line 162**: Cleaned `<CardTitle>` from `"Pemasok & Distributor PBF"` -> `"Pemasok"`.

---

## 3. Secondary Icon Buttons `aria-label` & A11y

### `src/components/modules/dashboard/DashboardPosFilterBar.tsx`
- **Line 282**: Added `aria-label="Reset filter"` to `<RotateCcw />` reset button.
- **Line 304**: Added `aria-label={`Hapus filter ${f.label}`}` to filter chip close button `<X />`.

### `src/components/modules/contacts/ContactFormView.tsx`
- **Lines 324 & 334**: Added `aria-label="Kontak sebelumnya"` and `aria-label="Kontak berikutnya"` (with `title`) to `<ChevronLeft />` and `<ChevronRight />` pager buttons.

### `src/components/modules/pos/PosOrdersScreen.tsx`
- **Lines 101 & 109**: Added `aria-label="Halaman sebelumnya"` and `aria-label="Halaman berikutnya"` to pagination buttons.
- **Lines 201 & 212**: Added `aria-label="Detail pesanan"` and `aria-label="Hapus pesanan"` to order card action buttons.

### `src/components/modules/purchasing/PurchaseOrderFormView.tsx`
- **Line 743**: Added `aria-label="Tandai bintang"` to document star button.
- **Lines 761 & 779**: Added `aria-label="Dokumen penerimaan gudang"` and `aria-label="Faktur tagihan vendor"` to smart stat buttons.

### `src/components/modules/purchasing/PurchaseOrderLinesTable.tsx`
- **Line 222**: Added `aria-label="Hapus baris obat"` to PO line delete button.

### `src/components/modules/settings/EmailTab.tsx`
- **Line 184**: Added `aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}` to password reveal button.

### `src/components/modules/employees/EmployeeFormPage.tsx`
- **Line 292**: Added `aria-label="Hapus foto profil"` to photo delete button.

### `src/components/layout/Header.tsx`
- **Lines 29 & 32**: Added `aria-label="Notifikasi"` and `aria-label="Pengaturan"` to header utility buttons.

---

## 4. Verification Results

- **`npx tsc -b --noEmit`**: PASSED (Exit code 0, 0 type errors).
- **`npm run lint` (`oxlint`)**: PASSED (Exit code 0, 0 errors, 80 compiler purity/effect warnings).
- **AST A11y Scan (`node scratch/audit_toolbar_a11y.cjs`)**: All targeted icon-only buttons resolved.

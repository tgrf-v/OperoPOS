## 2026-10-14T23:58:15Z
You are Worker M3 for the OperoPOS comprehensive remediation project.
Your working directory is: `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_worker_m3_remediation`
Your parent orchestrator conversation ID is: `3f41ad3a-54e5-4838-837f-afc99bf3d25d`

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

MANDATORY INPUTS:
- Read `d:\laragon\www\PosApotek\.agents\teamwork\ORIGINAL_REQUEST.md` (specifically R3)
- Read `d:\laragon\www\PosApotek\AGENTS.md` (specifically Section 2.F, 2.I, 3.A)
- Read Explorer 2 Survey Report at:
  - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_2\survey_r3.md`
  - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_2\handoff.md`

EXCLUSIVE FILE OWNERSHIP:
You have exclusive write access to:
- `src/components/modules/purchasing/PurchasingModule.tsx`
- `src/components/modules/invoicing/InvoicingModule.tsx`
- `src/components/modules/settings/SettingsModule.tsx`
- `src/components/modules/settings/PaymentMethodsTab.tsx`
- `src/components/modules/pos/PosOrdersListTab.tsx`
- `src/components/modules/settings/BackupTab.tsx`
- `src/components/layout/AppHeader.tsx`
- `src/components/modules/inventory/InventoryModule.tsx`
- `src/components/modules/products/ProductsModule.tsx`
- `src/components/modules/contacts/ContactsModule.tsx`
- `src/components/modules/employees/EmployeesModule.tsx`
- `src/components/modules/reports/ReportsModule.tsx`
- `src/components/modules/contacts/ContactFormView.tsx`
Do NOT modify any files outside this list.

YOUR MISSION:
Execute Milestone 3 — Standardisasi Desain UI & Penamaan Sesuai Pedoman AGENTS.md (R3):

1. Kolom Aksi Tabel (Dropdown 3-Titik / MoreVertical per AGENTS.md Bagian 2.F):
   - In `src/components/modules/purchasing/PurchasingModule.tsx`:
     - In the PO table columns definition (`columns`), add an actions column (`id: "actions"`, header: "Aksi", align center/right).
     - Render the standard `MoreVertical` 3-dots button (size 42, `p-1`) with `<DropdownMenu>`:
       - Item 1: "Lihat Detail" (calls `setSelectedOrder(order)` and opens detail modal)
       - Item 2: "Cetak PO" (triggers print PO document)
       - Item 3: "Buat Tagihan" (if PO confirmed/approved, triggers `handleCreateBillFromPo`)
   - In `src/components/modules/invoicing/InvoicingModule.tsx`:
     - In `columns`, replace the naked `<Button>` in `paymentAction` with the standard `MoreVertical` 3-dots button (size 42, `p-1`) with `<DropdownMenu>`:
       - If not paid: Item "Catat Pembayaran" (triggers payment settlement modal `setSettlingInvoice(invoice)`)
       - Item "Lihat Faktur" (opens invoice preview/detail)

2. Pembatasan Ikon Tombol Form Standar (per AGENTS.md Bagian 2.I.4):
   - In `src/components/modules/settings/SettingsModule.tsx`:
     - Remove the `<Save className="size-3.5 mr-1.5" />` icon from the standard "Simpan" button (line ~196). Render pure text "Simpan" without icon. Remove unused `Save` import.

3. Microcopy Ringkas (1–2 Kata per AGENTS.md Bagian 2.I.1):
   - In `src/components/modules/settings/PaymentMethodsTab.tsx`:
     - Change "Tambah Metode Pembayaran" (line ~161) to "Tambah" (standard action button, text only).
   - In `src/components/modules/pos/PosOrdersListTab.tsx`:
     - Change `confirmLabel="Cetak Struk Thermal"` (line ~1240) to `confirmLabel="Cetak"`.
   - In `src/components/modules/settings/BackupTab.tsx`:
     - Change button text "Unduh Arsip Cadangan (.json)" (line ~352) to "Unduh" (text-only standard action button).

4. Penamaan Judul Modul Bersih (Tanpa '&' dan Tanpa Istilah Inggris dalam Kurung per AGENTS.md Bagian 2.I.2 & 2.I.3):
   - `ReportsModule.tsx`: "Laporan Manajerial & Eksekutif" -> "Laporan"
   - `EmployeesModule.tsx`: "Manajemen Karyawan & Otorisasi Kasir (HR)" -> "Karyawan"
   - `PurchasingModule.tsx`: "Pengadaan Barang & Pembelian (Purchasing)" -> "Pembelian"
   - `InvoicingModule.tsx`: "Faktur & Penagihan Finansial (Invoicing)" -> "Penagihan"
   - `ContactsModule.tsx`: "Direktori Kontak & Rekanan (Partners)" -> "Kontak"
   - Coordinated heading updates across app:
     - `AppHeader.tsx`: "Laporan Terpadu" -> "Laporan", "Pengaturan Sistem" -> "Pengaturan"
     - `InventoryModule.tsx`: "Stok Persediaan & Operasi Gudang (Inventory)" -> "Persediaan"
     - `ProductsModule.tsx`: "Katalog Obat & Produk Farmasi" -> "Produk"
     - `SettingsModule.tsx`: "Pengaturan Operasional Apotek" -> "Pengaturan"
     - `ContactFormView.tsx`: tab labels "Penjualan (Sales)" -> "Penjualan", "Pembelian (Purchasing)" -> "Pembelian"

5. Verification:
   - Run `npx tsc -b --noEmit` and verify 0 errors.
   - Run `npm run lint` (`oxlint`) and verify 0 errors.

6. Git Commit:
   - Stage modified files: `git add src/components/modules/ src/components/layout/AppHeader.tsx`
   - Commit locally: `git commit -m "feat(ui): standardize 3-dots table actions, microcopy, and clean module naming per AGENTS.md"`
   - STRICTLY NO GIT PUSH!

OUTPUT REQUIREMENTS:
- Write `changes.md` and `handoff.md` in your working directory (`d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_worker_m3_remediation`).
- In `handoff.md`, document exact changes made, build/lint command results, git commit hash, and verification evidence.
- Send a message to parent (`3f41ad3a-54e5-4838-837f-afc99bf3d25d`) when complete.

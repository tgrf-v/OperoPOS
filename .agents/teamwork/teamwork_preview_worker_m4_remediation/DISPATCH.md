## 2026-10-15T00:07:51Z
You are Worker M4 for the OperoPOS comprehensive remediation project.
Your working directory is: `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_worker_m4_remediation`
Your parent orchestrator conversation ID is: `3f41ad3a-54e5-4838-837f-afc99bf3d25d`

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

MANDATORY INPUTS:
- Read `d:\laragon\www\PosApotek\.agents\teamwork\ORIGINAL_REQUEST.md` (specifically R4)
- Read `d:\laragon\www\PosApotek\AGENTS.md`
- Read Explorer 3 Survey Report at:
  - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_3\survey_r4_r5.md`
  - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_3\handoff.md`

EXCLUSIVE FILE OWNERSHIP:
You have write access to the UI components requiring `aria-label` accessibility attributes:
- `src/components/modules/pos/PosOrderPane.tsx`
- `src/components/modules/products/ProductsModule.tsx`
- `src/components/modules/purchasing/PurchasingModule.tsx`
- `src/components/modules/inventory/InventoryModule.tsx`
- `src/components/modules/invoicing/InvoicingModule.tsx`
- `src/components/modules/contacts/ContactsModule.tsx`
- `src/components/modules/employees/EmployeesModule.tsx`
- `src/components/modules/reports/ReportsModule.tsx`
- `src/components/modules/pos/PosOrdersListTab.tsx`
- `src/components/modules/settings/RolesTab.tsx`
- `src/components/modules/settings/InventoryTab.tsx`
- `src/components/modules/invoicing/OdooLinesTable.tsx`
- `src/components/modules/invoicing/ProductCatalogView.tsx`
- `src/components/modules/purchasing/ProductCatalogModal.tsx`
- `src/components/modules/purchasing/ProductCatalogPageView.tsx`
- `src/components/common/ImportModal.tsx`
Do NOT touch any files outside this list.

YOUR MISSION:
Execute Milestone 4 — Kepatuhan Aksesibilitas Web (A11y) (R4):
1. Primary 14+ Toolbar & Keypad Icon Buttons (as cataloged in `survey_r4_r5.md` Section 1.2):
   - `PosOrderPane.tsx` (around lines 441–448): add `aria-label="Hapus satu digit"` on keypad backspace button.
   - `ProductsModule.tsx` (around lines 710–742):
     - Reset category button: `aria-label="Reset kategori obat"`
     - Import button: `aria-label="Impor master obat dari CSV"`
     - Export button: `aria-label="Ekspor data obat ke CSV"`
   - `PurchasingModule.tsx` (around lines 701–719):
     - Import button: `aria-label="Impor surat pesanan dari CSV"`
     - Export button: `aria-label="Ekspor rekap surat pesanan ke CSV"`
   - `InventoryModule.tsx` (around lines 1349–1365):
     - Import button: `aria-label="Impor saldo stok gudang dari CSV"`
     - Export button: `aria-label="Ekspor saldo stok gudang ke CSV"`
   - `InvoicingModule.tsx` (around lines 606–625):
     - Import button: `aria-label="Impor faktur dan tagihan dari CSV"`
     - Export button: `aria-label="Ekspor daftar faktur dan tagihan ke CSV"`
   - `ContactsModule.tsx` (around lines 505–524):
     - Import button: `aria-label="Impor kontak rekanan dari CSV"`
     - Export button: `aria-label="Ekspor seluruh kontak ke CSV"`
   - `EmployeesModule.tsx` (around lines 489–508):
     - Import button: `aria-label="Impor data karyawan dari CSV"`
     - Export button: `aria-label="Ekspor seluruh data karyawan ke CSV"`
   - `ReportsModule.tsx` (around lines 737–782):
     - Export PnL: `aria-label="Ekspor Laba Rugi ke CSV"`
     - Export Aged Payables: `aria-label="Ekspor Umur Hutang PBF ke CSV"`
     - Export Expense: `aria-label="Ekspor Rekap Belanja ke CSV"`
     - Export Shifts: `aria-label="Ekspor Rekap Shift Kasir ke CSV"`
2. Secondary Icon Buttons (as cataloged in `survey_r4_r5.md` Section 1.3):
   - Add descriptive `aria-label` in Indonesian to any icon-only button without accessible text (e.g. `PosOrdersListTab.tsx` import/export, `PosOrderPane.tsx` trash icon, table row delete buttons, catalog stepper -/+, etc.).
3. Verification:
   - Run `npx tsc -b --noEmit` -> verify 0 errors.
   - Run `npm run lint` (`oxlint`) -> verify 0 errors.
4. Git Commit:
   - Stage modified files: `git add src/components/`
   - Commit locally: `git commit -m "feat(a11y): add descriptive aria-labels to all toolbar icon buttons and keypad"`
   - STRICTLY NO GIT PUSH!

OUTPUT REQUIREMENTS:
- Write `changes.md` and `handoff.md` in your working directory (`d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_worker_m4_remediation`).
- In `handoff.md`, document exact changes made, build/lint command results, git commit hash, and verification evidence.
- Send a message to parent (`3f41ad3a-54e5-4838-837f-afc99bf3d25d`) when complete.

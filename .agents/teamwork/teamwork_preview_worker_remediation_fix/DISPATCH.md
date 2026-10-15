## 2026-10-15T00:35:17Z
You are Worker Remediation Fix for the OperoPOS comprehensive remediation project.
Your working directory is: `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_worker_remediation_fix`
Your parent orchestrator conversation ID is: `3f41ad3a-54e5-4838-837f-afc99bf3d25d`

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

MANDATORY INPUTS:
- Read Challenger 2's report at:
  - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_challenger_remediation_2\challenge_report.md`
  - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_challenger_remediation_2\handoff.md`
- Read `d:\laragon\www\PosApotek\AGENTS.md` (specifically 2.F, 2.I, 3.A)

YOUR MISSION:
Resolve all findings identified by Challenger 2:

1. Microcopy 1-2 words:
   - `src/components/modules/settings/BackupTab.tsx`:
     - Line 513: Change "Muat Ulang Halaman untuk Memperbarui Layar" -> "Muat Ulang"
     - Line 535: Change "Pulihkan Data Sistem dari Berkas Ini" -> "Pulihkan"
     - Line 530: Change "Sedang Memulihkan Data ke Sistem..." -> "Memulihkan..."
     - Line 627: confirmLabel="Ya, Lanjutkan Pemulihan Data" -> confirmLabel="Pulihkan"
   - `src/components/modules/pos/PosOrdersListTab.tsx`:
     - Line 1228: Change "Ekspor {selectedRows.length} Order Terpilih" -> "Ekspor Terpilih"

2. Clean Sub-tab & Page Titles (1-2 words, 0 ampersands `&`, 0 English terms in parentheses per AGENTS.md 2.I.2 & 2.I.3):
   - `src/components/modules/pos/PosSessionsListTab.tsx` (line 149): "Riwayat Sesi Kasir & Shift (POS Sessions)" -> "Sesi"
   - `src/components/modules/pos/PosPaymentsListTab.tsx` (line 139): "Buku Pembayaran POS (POS Payments)" -> "Pembayaran"
   - `src/components/modules/pos/PosOrdersListTab.tsx` (line 1179): "Daftar Order Penjualan Kasir (POS Orders)" -> "Penjualan"
   - `src/components/modules/settings/PaymentMethodsTab.tsx` (line 150): "Kanal & Metode Pembayaran Kasir POS" -> "Pembayaran"
   - `src/components/modules/inventory/InventoryModule.tsx` (line 1460): "Audit Fisik Rak Apotek (Stock Opname)" -> "Opname"
   - `src/components/modules/settings/RolesTab.tsx` (line 177): "Hak Akses & Peran Pengguna (RBAC)" -> "Peran"
   - `src/components/modules/settings/SettingsModule.tsx` (lines 37–46): Normalize tabs list labels to 1-2 words:
     - "Profil & Legalitas" -> "Profil"
     - "Kasir & POS" -> "Kasir"
     - "Kanal Pembayaran" -> "Pembayaran"
     - "Struk & Thermal" -> "Struk"
     - "Pembelian & PO" -> "Pembelian"
     - "Hak Akses (RBAC)" -> "Peran"
     - "Inventaris & Gudang" -> "Persediaan"
     - "Email (Gmail SMTP)" -> "Email"
     - "Cadangkan & Pulihkan" -> "Cadangan"

3. Add missing `aria-label` to secondary icon buttons:
   - `src/components/modules/dashboard/DashboardPosFilterBar.tsx`:
     - Line 282: Reset button `<RotateCcw />` -> `aria-label="Reset filter"`
     - Line 304: Chip close button `<X />` -> `aria-label="Hapus filter"`
   - `src/components/modules/contacts/ContactFormView.tsx`:
     - Lines 318, 328: `<ChevronLeft />`, `<ChevronRight />` -> `aria-label="Kontak sebelumnya"`, `aria-label="Kontak berikutnya"`
   - `src/components/modules/pos/PosOrdersScreen.tsx`:
     - Lines 98, 105: paginasi -> `aria-label="Halaman sebelumnya"`, `aria-label="Halaman berikutnya"`
     - Lines 189, 202: kartu order actions -> `aria-label="Detail pesanan"`, `aria-label="Hapus pesanan"`
   - `src/components/modules/purchasing/PurchaseOrderFormView.tsx`:
     - Line 739: star button -> `aria-label="Tandai bintang"`
   - `src/components/modules/purchasing/PurchaseOrderLinesTable.tsx`:
     - Line 218: delete row button -> `aria-label="Hapus baris obat"`
   - `src/components/modules/settings/EmailTab.tsx`:
     - Line 180: toggle password visibility -> `aria-label="Tampilkan sandi"`

4. Verification:
   - Run `npx tsc -b --noEmit` -> verify 0 errors.
   - Run `npm run lint` (`oxlint`) -> verify 0 errors.

5. Git Commit:
   - Stage modified files: `git add src/components/`
   - Commit locally: `git commit -m "fix(ui,a11y): clean remaining sub-page titles, button microcopy, and secondary aria-labels"`
   - STRICTLY NO GIT PUSH!

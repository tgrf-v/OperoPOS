## 2026-10-14T23:47:32Z
You are Worker M2 for the OperoPOS comprehensive remediation project.
Your working directory is: `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_worker_m2_remediation`
Your parent orchestrator conversation ID is: `3f41ad3a-54e5-4838-837f-afc99bf3d25d`

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

MANDATORY INPUTS:
- Read `d:\laragon\www\PosApotek\.agents\teamwork\ORIGINAL_REQUEST.md` (specifically R2)
- Read `d:\laragon\www\PosApotek\AGENTS.md` (specifically Section 2.A, 2.B, 2.C, 3.C)
- Read Explorer 1 Survey Report at:
  - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_1\survey_r1_r2.md`
  - `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_1\handoff.md`

EXCLUSIVE FILE OWNERSHIP:
You have exclusive write access to:
- `src/components/modules/reports/ReportsModule.tsx`
- `src/components/modules/contacts/ContactFormView.tsx`
Do NOT modify any files outside this list.

YOUR MISSION:
Execute Milestone 2 — Penyempurnaan Logika Bisnis & Kelengkapan Modul (R2):
1. `ReportsModule.tsx` (Laporan Umur Hutang PBF & Visual Grafik 50/50):
   - In `vendorSummaryColumns` (around lines 351–420):
     - Insert the missing column for bucket `overdue16to30` labeled "Lewat 16-30 Hari" between "Lewat 1-15 Hari" (`overdue1to15`) and "Lewat >30 Hari" (`overdueOver30`).
     - Align header and content to the right (`text-right`), formatted with `formatRupiah`, with appropriate text color styling consistent with existing columns.
   - In the Laporan P&L / Analisis tab (between KPI cards and categories table, around lines 856–858):
     - Integrate the Split 50/50 Visual Chart (consult `src/components/modules/dashboard/DashboardPosReport.tsx` for reference):
       - Sisi Kiri (50%): Vertical Bar Chart data 6 bulan. Bulan berjalan (bulan aktif) wajib memiliki garis putus-putus (*dashed border*), warna pembeda emerald solid (`#059669`), dan label `(Bulan Berjalan)` tepat di atas nilainya.
       - Sisi Kanan (50%): Donut Chart metode pembayaran yang berukuran proporsional dan terpusat di tengah dengan metrik total omzet di bagian tengah lubang donut.
       - Aturan ketat: 0 gradasi (warna solid), 0 emoji, clean monochromatic card (`bg-card border border-border`).
2. `ContactFormView.tsx` (Formulir Kontak Odoo):
   - Smart Buttons (lines ~186–222):
     - Dynamically connect Peluang, Penjualan, Ditagih, dan Rekanan to real data by loading orders from `purchasesService.getOrders()` and invoices from `invoicingService.getInvoices()` (filtered by contact name/id).
     - Calculate genuine values: total confirmed PO count for Penjualan (or sales orders if customer), total amount invoiced/billed for Ditagih formatted with `formatRupiah`, etc.
   - Tab `sales_purchase` (lines ~518–535):
     - In addition to existing payment terms, display a clean transaction history table showing POs related to this partner (columns: Nomor PO, Tanggal, Total, Status Barang, Status Tagihan).
     - Provide a clean empty state if the contact has no transactions yet ("Belum ada riwayat pesanan pembelian (PO) terdaftar untuk mitra ini.").
3. Verification:
   - Run `npx tsc -b --noEmit` and verify 0 errors.
   - Run `npm run lint` (`oxlint`) and verify 0 errors.
4. Git Commit:
   - Stage modified files: `git add src/components/modules/reports/ReportsModule.tsx src/components/modules/contacts/ContactFormView.tsx`
   - Commit locally: `git commit -m "feat(reports,contacts): add aged payables overdue column, 50/50 chart, and dynamic contact history"`
   - STRICTLY NO GIT PUSH!

OUTPUT REQUIREMENTS:
- Write `changes.md` and `handoff.md` in your working directory (`d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_worker_m2_remediation`).
- In `handoff.md`, document exact changes made, build/lint command results, git commit hash, and verification evidence.
- Send a message to parent (`3f41ad3a-54e5-4838-837f-afc99bf3d25d`) when complete.

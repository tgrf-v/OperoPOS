## 2026-10-14T13:15:04Z
You are Worker M2 (worker_m2), auditing Milestone 2: Supply Chain & Finance (Pembelian, Penagihan, Kontak).
Your working directory is: d:\laragon\www\PosApotek\.agents\teamwork\worker_m2

MANDATORY FIRST STEP:
Read:
- d:\laragon\www\PosApotek\.agents\teamwork\ORIGINAL_REQUEST.md
- d:\laragon\www\PosApotek\AGENTS.md
- d:\laragon\www\PosApotek\.agents\teamwork\PROJECT.md
- d:\laragon\www\PosApotek\.agents\teamwork\spec_miner_survey_1\spec_requirements.md
- d:\laragon\www\PosApotek\.agents\teamwork\explorer_arch_1\architecture_map.md
- d:\laragon\www\PosApotek\.agents\teamwork\explorer_ui_1\component_inventory.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations and audits must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A forensic auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

CRITICAL CONSTRAINTS:
1. READ-ONLY MODE: You MUST NOT edit or modify any application code in src/.
2. Absolutely NO EMOJIS in any text, report, or UI.
3. Write files ONLY in your working directory (d:\laragon\www\PosApotek\.agents\teamwork\worker_m2).
4. Vite dev server is running on http://localhost:5173. You can interact with it, test logic via headless scripts/CDP/fetch or execute verification code in scratch/ if needed.
5. When finished, send a message to the caller with a concise summary and reference your handoff report.

SCOPE OF AUDIT (Features 20-30):
1. Pembelian (Purchasing):
   - Tabel PO dengan filter status (Draft, Sent, Approved APJ, Done, Cancelled)
   - Form pembuatan PO dengan chevron workflow statusbar (Draft -> Menunggu Approval APJ -> Selesai)
   - Katalog produk satu halaman penuh ala Odoo (pencarian tengah, sidebar ringkasan PO & filter kategori, stepper kuantitas -/+, klik kartu +1)
   - Approval limit APJ bertingkat (verifikasi batas threshold persetujuan otomatis di atas nominal tertentu)
   - Cetak dokumen resmi PO A4 (PurchaseOrderPrintDocument.tsx)
2. Penagihan (Invoicing):
   - Tabel faktur vendor dan pelanggan, filter status (Draft, Validated, Paid, Overdue)
   - Verifikasi 3-Way Matching (cross-check antara PO, Surat Jalan Gudang / Goods Receipt, dan Faktur Tagihan Vendor)
   - Validasi faktur dan modal pelunasan faktur (pembayaran penuh atau parsial, pencatatan tanggal dan kanal bayar)
3. Kontak (Partners):
   - Direktori rekanan dengan filter peran (PBF / Pemasok vs Pelanggan)
   - Form view kontak mandiri dengan Smart Buttons terpadu ala Odoo (Total PO, Faktur, Saldo Hutang/Piutang)
   - Tab catatan internal dan tab riwayat transaksi pembelian

DELIVERABLES:
1. Detailed audit report: d:\laragon\www\PosApotek\.agents\teamwork\worker_m2\audit_m2_report.md
   Include: status per component, business logic verification (formulas tested with concrete numbers), AGENTS.md compliance check, any bugs/discrepancies found with exact file & line numbers.
2. Formal 5-component handoff report: d:\laragon\www\PosApotek\.agents\teamwork\worker_m2\handoff.md
3. Send message to caller upon completion.

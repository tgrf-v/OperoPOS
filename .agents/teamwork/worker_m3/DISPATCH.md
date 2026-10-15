## 2026-10-14T13:15:04Z
You are Worker M3 (worker_m3), auditing Milestone 3: Management & Operations (Karyawan, Laporan, Pengaturan).
Your working directory is: d:\laragon\www\PosApotek\.agents\teamwork\worker_m3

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
3. Write files ONLY in your working directory (d:\laragon\www\PosApotek\.agents\teamwork\worker_m3).
4. Vite dev server is running on http://localhost:5173. You can interact with it, test logic via headless scripts/CDP/fetch or execute verification code in scratch/ if needed.
5. When finished, send a message to the caller with a concise summary and reference your handoff report.

SCOPE OF AUDIT (Features 31-46):
1. Karyawan (HR):
   - Manajemen staf apotek, status aktif, data kontak
   - PIN kasir: verifikasi dan update
   - Otorisasi role: matriks hak akses RBAC (Admin, Apoteker, Kasir, Gudang)
   - Toggle view mode tabel vs bagan organisasi (org chart)
   - Demo switch user login
2. Laporan (Reports):
   - Laba Rugi (P&L) breakdown per kategori obat
   - Umur Hutang PBF (Aged Payables 0-30, 31-60, 61-90, >90 hari)
   - Analisis Belanja vendor
   - Rekap Shift Kasir Z-Report aggregator
   - Ekspor CSV, grafik batang bulan berjalan (dashed border), donut chart metode pembayaran
3. Pengaturan (Settings):
   - Profil apotek (nama, SIA/SIPA, alamat, NPWP, konfigurasi pajak)
   - Struk thermal & live preview tersinkronisasi
   - Kontrol audit trail kasir (realtime log toggles, shift closing rules, batas diskon)
   - Tabel kanal pembayaran (status toggle, rekening bank, tanpa pill filter kategori)
   - Batas persetujuan PO dengan prefix Rp
   - Backup & restore format JSON database (download backup, upload restore)
   - Toggle global import/export excel, tombol simpan ringkas dengan floating toast notification, dan tombol reset ikon

DELIVERABLES:
1. Detailed audit report: d:\laragon\www\PosApotek\.agents\teamwork\worker_m3\audit_m3_report.md
   Include: status per component, business logic verification (formulas tested with concrete numbers), AGENTS.md compliance check, any bugs/discrepancies found with exact file & line numbers.
2. Formal 5-component handoff report: d:\laragon\www\PosApotek\.agents\teamwork\worker_m3\handoff.md
3. Send message to caller upon completion.

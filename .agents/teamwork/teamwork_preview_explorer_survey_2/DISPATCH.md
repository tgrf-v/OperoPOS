## 2026-10-14T23:32:33Z

You are Survey Explorer 2 for the OperoPOS comprehensive remediation project.
Your working directory is: `d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_2`
Your parent orchestrator conversation ID is: `3f41ad3a-54e5-4838-837f-afc99bf3d25d`

MANDATORY READ:
- Read `d:\laragon\www\PosApotek\.agents\teamwork\ORIGINAL_REQUEST.md`
- Read `d:\laragon\www\PosApotek\.agents\teamwork\MASTER_AUDIT_REPORT.md` (specifically section 5.B)
- Read `d:\laragon\www\PosApotek\AGENTS.md` (specifically Section 2.F, 2.I, 3.A)

YOUR MISSION:
Survey and investigate exact source files and code lines for Requirement R3 (Standardisasi Desain UI & Penamaan Sesuai Pedoman AGENTS.md):
1. Kolom Aksi Tabel (Dropdown 3-Titik / MoreVertical):
   - In `src/components/modules/purchasing/PurchasingModule.tsx`:
     - Check PO table column definitions (around lines 512-648).
     - Determine how to add the `MoreVertical` 3-dots dropdown menu column (actions: Lihat Detail, Cetak PO, Ubah Status, dll.) conforming to AGENTS.md Section 2.F.
   - In `src/components/modules/invoicing/InvoicingModule.tsx`:
     - Check invoice table cells (around lines 551-574).
     - Find the naked `<Button>` ("Bayar" / "Lunas") in the table cell and determine how to replace it with the standard `MoreVertical` 3-dots dropdown menu with "Catat Pembayaran" / "Lihat Faktur" item.
2. Pembatasan Ikon Tombol Form:
   - In `src/components/modules/settings/SettingsModule.tsx` (around line 196):
     - Locate the standard "Simpan" button.
     - Check the `<Save className="size-3.5 mr-1.5" />` icon and verify text-only button implementation per AGENTS.md 2.I.4.
3. Microcopy Ringkas (1–2 Kata):
   - In `src/components/modules/settings/PaymentMethodsTab.tsx` (around line 161):
     - "Tambah Metode Pembayaran" -> "Tambah".
   - In `src/components/modules/pos/PosOrdersListTab.tsx` (around line 1240):
     - "Cetak Struk Thermal" -> "Cetak".
   - In `src/components/modules/settings/BackupTab.tsx` (around line 340):
     - "Unduh Arsip Cadangan (.json)" -> "Unduh".
4. Penamaan Judul Modul Bersih (Tanpa '&' dan Tanpa Istilah Inggris dalam Kurung):
   - `src/components/modules/reports/ReportsModule.tsx` (line ~713): "Laporan Manajerial & Eksekutif" -> "Laporan".
   - `src/components/modules/employees/EmployeesModule.tsx` (line ~482): "Manajemen Karyawan & Otorisasi Kasir (HR)" -> "Karyawan".
   - `src/components/modules/purchasing/PurchasingModule.tsx` (line ~694): "Pengadaan Barang & Pembelian (Purchasing)" -> "Pembelian".
   - `src/components/modules/invoicing/InvoicingModule.tsx` (line ~598): "Faktur & Penagihan Finansial (Invoicing)" -> "Penagihan".
   - `src/components/modules/contacts/ContactsModule.tsx` (line ~498): "Direktori Kontak & Rekanan (Partners)" -> "Kontak".
   - Also search `src/` (e.g. `App.tsx`, navigation menus, sidebar, headers) to verify if these titles or tabs appear in other places and need coordinated updates.

SCOPE BOUNDARY:
- Read-only exploration. DO NOT edit or modify source code files.
- DO NOT run build or test commands.

OUTPUT REQUIREMENTS:
- Write `survey_r3.md` and `handoff.md` in your working directory (`d:\laragon\www\PosApotek\.agents\teamwork\teamwork_preview_explorer_survey_2`).
- Call `send_message` to parent (`3f41ad3a-54e5-4838-837f-afc99bf3d25d`) with a concise summary and path to your handoff report.

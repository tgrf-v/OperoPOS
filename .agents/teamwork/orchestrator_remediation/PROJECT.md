# Project: OperoPOS Remediasi Menyeluruh

## Architecture
- Module boundaries:
  - `src/components/modules/employees/`: Employee directory, form, staff model
  - `src/components/modules/reports/`: Reports, charts, aged payables, P&L
  - `src/components/modules/contacts/`: Contacts directory, form, smart buttons, transaction history
  - `src/components/modules/purchasing/`: PO table, form, catalog, print PO
  - `src/components/modules/invoicing/`: Invoicing tables, bills, 3-way matching, payment registration
  - `src/components/modules/settings/`: App settings, payment methods, backup, receipt preview
  - `src/components/modules/pos/`: POS terminal, keypad, order pane, orders list, sessions
  - `src/components/modules/products/` & `inventory/`: Product catalog, drawer, inventory tools

## Feature Inventory
| # | Feature | Description | Milestone | Source | Status |
|---|---------|-------------|-----------|--------|--------|
| 1 | R1.1 PIN Kasir Slot Cleanup | Hapus celah kosong baris 508-512 di EmployeeFormPage.tsx | M1 | ORIGINAL_REQUEST §R1 | DONE |
| 2 | R1.2 PIN CSV Residue Cleanup | Hapus sisa properti pin pada CSV import/export di EmployeesModule.tsx | M1 | ORIGINAL_REQUEST §R1 | DONE |
| 3 | R1.3 Total Staff PIN Residue Elimination | Pastikan tidak ada form input, field, atau logika tersisa terkait PIN kasir | M1 | ORIGINAL_REQUEST §R1 | DONE |
| 4 | R2.1 Laporan Umur Hutang PBF 16-30 Hari | Tampilkan kolom overdue16to30 pada tabel ReportsModule.tsx | M2 | ORIGINAL_REQUEST §R2 | DONE |
| 5 | R2.2 Smart Buttons Kontak Dinamis | Hubungkan smart buttons ContactFormView.tsx ke data riil purchasesService & invoicingService | M2 | ORIGINAL_REQUEST §R2 | DONE |
| 6 | R2.3 Riwayat Transaksi Kontak Tab | Tampilkan tabel riwayat transaksi/PO terkait kontak pada tab sales_purchase di ContactFormView.tsx | M2 | ORIGINAL_REQUEST §R2 | DONE |
| 7 | R2.4 Visual Chart Modul Laporan | Replikasi chart split 50/50 (bar chart putus-putus & donut chart) di ReportsModule.tsx | M2 | ORIGINAL_REQUEST §R2 | DONE |
| 8 | R3.1 Kolom Aksi Tabel PO (3-Titik) | Pasang menu popup MoreVertical pada tabel PO PurchasingModule.tsx | M3 | ORIGINAL_REQUEST §R3 | DONE |
| 9 | R3.2 Kolom Aksi Tabel Faktur (3-Titik) | Ganti tombol Bayar telanjang pada sel tabel faktur InvoicingModule.tsx jadi menu MoreVertical | M3 | ORIGINAL_REQUEST §R3 | DONE |
| 10 | R3.3 Pembatasan Ikon Tombol Form | Hapus ikon Save pada tombol Simpan di SettingsModule.tsx | M3 | ORIGINAL_REQUEST §R3 | DONE |
| 11 | R3.4 Microcopy Ringkas Tombol Form | Ubah tombol jadi 1-2 kata di PaymentMethodsTab, PosOrdersListTab, BackupTab | M3 | ORIGINAL_REQUEST §R3 | DONE |
| 12 | R3.5 Penamaan Judul Modul Bersih | Hapus ampersand (&) dan istilah Inggris dalam kurung di 5 modul | M3 | ORIGINAL_REQUEST §R3 | DONE |
| 13 | R4.1 Aria-Labels Toolbar CSV & Keypad | Tambahkan atribut aria-label pada 14 tombol toolbar/keypad | M4 | ORIGINAL_REQUEST §R4 | DONE |
| 14 | R4.2 Aksesibilitas Kontras & Fokus | Verifikasi fokus interaktif dan kontras WCAG AA | M4 | ORIGINAL_REQUEST §R4 | DONE |
| 15 | R5.1 Verifikasi TypeScript & Linter | Validasi npx tsc -b --noEmit & npm run lint dengan 0 error | M5 | ORIGINAL_REQUEST §R5 | DONE |
| 16 | R5.2 Visual Screenshot Verification | Verifikasi screenshot halaman yang diperbaiki | M5 | ORIGINAL_REQUEST §R5 | DONE |
| 17 | R5.3 Git Commit Granular & Focus Script | Commit spesifik per modul, NO git push, jalankan focus-antigravity.ps1 | M5 | ORIGINAL_REQUEST §R5 | DONE |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | M1: Eliminasi PIN Kasir | R1.1 - R1.3 | none | DONE |
| 2 | M2: Logika Bisnis & Fitur Modul | R2.1 - R2.4 | none | DONE |
| 3 | M3: Standardisasi UI & Penamaan | R3.1 - R3.5 | none | DONE |
| 4 | M4: Aksesibilitas A11y | R4.1 - R4.2 | M1-M3 | DONE |
| 5 | M5: Verifikasi, Commit & Finish | R5.1 - R5.3 | M1-M4 | DONE |

## Code Layout & Git Commit Hash Verification
- Commit 1 (`eaf6543`): `fix(employees): eliminate cashier PIN residue from forms and services`
- Commit 2 (`d6a4667`): `feat(reports,contacts): add aged payables overdue column, 50/50 chart, and dynamic contact history`
- Commit 3 (`7c0a896`): `feat(ui): standardize 3-dots table actions, microcopy, and clean module naming per AGENTS.md`
- Commit 4 (`dc6c56f`): `feat(a11y): add descriptive aria-labels to all toolbar icon buttons and keypad`
- Commit 5 (`a76ec99`): `fix(ui,a11y): clean remaining sub-page titles, button microcopy, and secondary aria-labels`
- All commits created locally with strictly NO git push.

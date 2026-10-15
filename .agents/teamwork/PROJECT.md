# Project: OperoPOS Apotek Comprehensive Read-Only Audit

## Architecture
- Framework: React 19 + TypeScript + Vite
- Styling: Tailwind CSS v4 + Base UI (@base-ui/react) + Lucide React
- Routing: Hash-based SPA routing with window.__setActivePage hook
- Active Dev Server: http://localhost:5173
- Design System: Clean Monochromatic with OperoPOS Emerald Green (#059669), 0 emojis, 0 gradients, strict AGENTS.md rules

## Code Layout
- src/App.tsx: Root application & hash router
- src/components/layout/: AppHeader, AppSidebar, MainLayout
- src/components/modules/:
  - dashboard/: DashboardModule, KPI cards, 50/50 chart, reports
  - pos/: PosModule, PosTerminal, order pane, payment modal, close session, Z-report
  - products/: ProductsModule, stock cards, side drawer, physical adjustments, excel import/export
  - purchasing/: PurchasingModule, PO catalog Odoo style, APJ approval, print PO A4
  - invoicing/: InvoicingModule, vendor/customer invoices, 3-way matching, payment modal
  - contacts/: ContactsModule, partner directory, Odoo smart buttons
  - employees/: EmployeesModule, staff management, PIN kasir, org chart toggle
  - reports/: ReportsModule, P&L, aged payables, expense analysis, cashier shift recap
  - settings/: SettingsModule, thermal receipt live preview, payment channels, backup/restore JSON
  - inventory/: InventoryModule, stock opname, FEFO expiry tracking
- src/components/common/: DataTable, FormSelect, DatePicker, FilterBar
- src/components/ui/: Base UI primitives and dropdowns
- src/services/: productsService, posService, purchasesService, invoicingService, contactsService, employeesService, inventoryService, settingsService, rolesService, authService, cache
- artifacts: C:/Users/Tegar Rifa'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac/

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Dashboard KPI Metrics | Revenue, transactions, profit, average basket size | M1 | Survey |
| 2 | Dashboard Period Filter | Interactive period selector (Hari Ini, 7 Hari, 14 Hari, 30 Hari, 90 Hari, 6 Bulan, Tahun Ini) with reset icon | M1 | Survey |
| 3 | Dashboard 50/50 Chart | 6-month vertical bar chart (dashed current month) & large centered donut chart | M1 | Survey |
| 4 | Dashboard Recent Transactions | Recent order feed with live details | M1 | Survey |
| 5 | Dashboard Quick Actions | Shortcuts to POS, products, inventory, purchasing | M1 | Survey |
| 6 | POS Open Session | Cashier starting float modal, shift assignment | M1 | Survey |
| 7 | POS Terminal Cashier | Product search, barcode scanning, category filter | M1 | Survey |
| 8 | POS Cart & Keypad | Item list, quantity stepper, numeric keypad, clear cart | M1 | Survey |
| 9 | POS Price Modes & Discount | Non-resep vs Resep (25% margin markup), percentage discount | M1 | Survey |
| 10 | POS Checkout & Payment | Cash with auto change calculation, non-cash QRIS/transfer/card | M1 | Survey |
| 11 | POS Thermal Receipt | 58mm & 80mm printable thermal receipt generator | M1 | Survey |
| 12 | POS Orders List & Detail | Orders table with status filter, date range, detail modal, CSV export | M1 | Survey |
| 13 | POS Shift Sessions List | Historical sessions table, cashier filter, status badge | M1 | Survey |
| 14 | POS Close Session & Z-Report | Cash drawer reconciliation, difference tolerance, automatic Z-Report PNG generation | M1 | Survey |
| 15 | Produk Master Table | Medicine catalog, SKU, barcode, stock quantity, unit prices | M1 | Survey |
| 16 | Produk Side Drawer Add/Edit | Full medicine form, buy price, margin %, PPN 11%, sell price calculation | M1 | Survey |
| 17 | Produk Batch & Expired FEFO | Batch numbers, expiry date tracking, status badge | M1 | Survey |
| 18 | Produk Physical Stock Adjust | Stock adjustment modal with reason and audit log | M1 | Survey |
| 19 | Produk Import & Export Excel | Bulk CSV/Excel template download, import validator, export | M1 | Survey |
| 20 | Purchasing PO Table | PO list with status (Draft, Sent, APJ Approved, Done, Cancelled) | M2 | Survey |
| 21 | Purchasing PO Form View | Header, supplier selection, PO lines table, tax calculation | M2 | Survey |
| 22 | Purchasing Full-Page Catalog | Odoo-style full page catalog, center search, category sidebar, +/- quantity stepper, +1 card click | M2 | Survey |
| 23 | Purchasing APJ Tiered Approval | Automatic APJ approval limit gate for POs exceeding threshold | M2 | Survey |
| 24 | Purchasing Official PO Print | Official A4 purchase order document printable preview | M2 | Survey |
| 25 | Invoicing Vendor/Customer Bills | Bill list, status (Draft, Validated, Paid, Overdue) | M2 | Survey |
| 26 | Invoicing 3-Way Matching | Cross-check PO, Goods Receipt (Surat Jalan Gudang), and Vendor Bill | M2 | Survey |
| 27 | Invoicing Validation & Payment | Invoice validation trigger, payment register modal, partial/full payment | M2 | Survey |
| 28 | Contacts Partner Directory | Supplier (PBF) and Customer directories with search and role filter | M2 | Survey |
| 29 | Contacts Standalone Form View | Contact detail form with Odoo-style Smart Buttons (Total PO, Invoices, Balance) | M2 | Survey |
| 30 | Contacts Internal Notes & Tabs | Tabs for general info, internal notes, purchase history | M2 | Survey |
| 31 | Employees Staff Directory | Staff table, role assignment, active status, contact details | M3 | Survey |
| 32 | Employees Cashier PIN | POS access PIN management and validation | M3 | Survey |
| 33 | Employees Role Authorization | RBAC permission matrix for Admin, Apoteker, Kasir, Gudang | M3 | Survey |
| 34 | Employees Org Chart Toggle | Interactive toggle switching between table view and visual organizational tree | M3 | Survey |
| 35 | Reports Profit & Loss (P&L) | Category breakdown of gross margin, operational costs, net profit | M3 | Survey |
| 36 | Reports Aged Payables | PBF debt aging buckets (0-30, 31-60, 61-90, >90 days) | M3 | Survey |
| 37 | Reports Purchasing Analysis | Spending breakdown by vendor, volume, and monthly trend | M3 | Survey |
| 38 | Reports Cashier Shift Recap | Aggregate session reports, cashier variance, turnover summary | M3 | Survey |
| 39 | Reports Export & Visuals | CSV export, 6-month bar chart (dashed current month), donut payment chart | M3 | Survey |
| 40 | Settings Pharmacy Profile | Name, SIA/SIPA license, address, phone, NPWP, tax configuration | M3 | Survey |
| 41 | Settings Thermal Receipt & Preview | Synchronized live thermal receipt preview with configurable header/footer | M3 | Survey |
| 42 | Settings Cashier Audit Trail | Real-time audit log toggles, shift closing rules, discount limit | M3 | Survey |
| 43 | Settings Payment Channels | Payment methods table, status toggle, account number (no pill filters) | M3 | Survey |
| 44 | Settings PO Limits & Prefix | Purchase order approval threshold with Rp prefix | M3 | Survey |
| 45 | Settings Backup & Restore | JSON database backup download, restore validator, sample data loader | M3 | Survey |
| 46 | Settings Save Toast & Reset Icon | Compact save button with floating toast notification, reset icon button | M3 | Survey |
| 47 | Core Web Vitals LCP Evaluation | LCP measurement, TTFB, load delay, render delay on Dashboard | M4 | Survey |
| 48 | Core Web Vitals POS LCP Evaluation | LCP measurement and cashier interaction responsiveness on POS Terminal | M4 | Survey |
| 49 | Accessibility Focus Management | Focus trap and restore on modals and side drawers | M4 | Survey |
| 50 | Accessibility ARIA Labels | ARIA labels on all pure icon buttons (3-dots, reset, close, pagination) | M4 | Survey |
| 51 | Accessibility Color Contrast | WCAG AA compliance (4.5:1 ratio) on text and emerald #059669 accents | M4 | Survey |
| 52 | Accessibility Keyboard Navigation | Tab, Enter, Space, Escape, and Arrow key operability | M4 | Survey |
| 53 | Visual Screenshot Suite | 44+ comprehensive verification screenshots saved to artifacts directory | M5 | Survey |
| 54 | Master Audit Report Compilation | Executive summary, compliance matrices, bug inventory, verification signoff | M5 | Survey |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Front-Office Core Audit | Dashboard, POS, Produk & Stok (Features 1-19) | none | DONE |
| M2 | Supply Chain & Finance Audit | Pembelian, Penagihan, Kontak (Features 20-30) | none | DONE |
| M3 | Management & Operations Audit | Karyawan, Laporan, Pengaturan (Features 31-46) | none | DONE |
| M4 | Non-Functional CWV & A11y Audit | LCP performance and A11y accessibility (Features 47-52) | M1, M2, M3 | DONE |
| M5 | Visual Proof & Final Audit Report | Screenshot suite, master report synthesis, verification (Features 53-54) | M1, M2, M3, M4 | DONE |

## Interface Contracts & Audit Protocol
- Mode: READ-ONLY (no source code edits).
- Artifacts Directory: C:/Users/Tegar Rifa'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac/
- Output Formats: Markdown reports with structured evidence chains, file line references, and image links.
- Rules: 0 emojis, strict AGENTS.md design checks, verify both happy paths and edge cases.

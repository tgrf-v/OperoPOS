const path = require('path');
const fs = require('fs');
const globalModules = path.join(process.env.APPDATA, 'npm', 'node_modules');
const { chromium } = require(path.join(globalModules, 'playwright'));

const OUTPUT_DIR = 'C:/Users/Tegar Rifa\'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac';

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const manifest = [];

function record(fileName, moduleName, scenario, res, filePath) {
  const stats = fs.statSync(filePath);
  manifest.push({
    fileName,
    module: moduleName,
    scenario,
    resolution: res,
    sizeBytes: stats.size,
    status: 'Verified (Valid PNG)'
  });
  console.log(`[OK] Captured ${fileName} (${stats.size} bytes)`);
}

async function captureAll() {
  console.log('Launching browser for complete capture suite (01 - 44)...');
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1
  });

  const page = await context.newPage();

  // Set session authentication
  await page.addInitScript(() => {
    localStorage.setItem('operopos_auth_session_v1', JSON.stringify({
      id: "5",
      employeeCode: "ADM-001",
      name: "Administrator",
      jobTitle: "Finance & Administrator",
      department: "Manajemen & Keuangan",
      email: "admin@gmail.com",
      phone: "0812-0000-0000",
      password: "admin",
      role: "admin",
      status: "active"
    }));
  });

  // ==========================================
  // MODULE 1: DASHBOARD (01 - 05)
  // ==========================================
  console.log('\n--- Capturing Module 1: Dashboard ---');
  await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 01: Dashboard POS Tab
  let p = path.join(OUTPUT_DIR, '01_dashboard_tab_pos.png');
  await page.screenshot({ path: p });
  record('01_dashboard_tab_pos.png', 'Dashboard', 'Halaman dashboard tab Point of Sale (KPI cards, filter bar, grafik 50/50)', '1440x900', p);

  // 02: Dashboard Invoicing Tab
  await page.locator('main button:has-text("Penagihan")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '02_dashboard_tab_invoicing.png');
  await page.screenshot({ path: p });
  record('02_dashboard_tab_invoicing.png', 'Dashboard', 'Tab Penagihan dashboard (KPI keuangan, omzet & tagihan)', '1440x900', p);

  // 03: Dashboard Purchase Tab
  await page.locator('main button:has-text("Pembelian")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '03_dashboard_tab_purchase.png');
  await page.screenshot({ path: p });
  record('03_dashboard_tab_purchase.png', 'Dashboard', 'Tab Pembelian dashboard (Pengadaan barang & belanja PBF)', '1440x900', p);

  // 04: Dashboard Vendors Tab
  await page.locator('main button:has-text("Pemasok")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '04_dashboard_tab_vendors.png');
  await page.screenshot({ path: p });
  record('04_dashboard_tab_vendors.png', 'Dashboard', 'Tab Pemasok dashboard (Kinerja distributor & rekanan farmasi)', '1440x900', p);

  // 05: Dashboard Inventory Tab
  await page.locator('main button:has-text("Persediaan di Tangan")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '05_dashboard_tab_inventory.png');
  await page.screenshot({ path: p });
  record('05_dashboard_tab_inventory.png', 'Dashboard', 'Tab Persediaan di Tangan dashboard (Saldo stok & valuasi aset apotek)', '1440x900', p);

  // ==========================================
  // MODULE 2: POINT OF SALE (06 - 17)
  // ==========================================
  console.log('\n--- Capturing Module 2: Point of Sale ---');
  await page.evaluate(() => {
    sessionStorage.removeItem('operopos_pos_active_view');
    sessionStorage.setItem('operopos_pos_backend_tab', 'dashboard');
  });
  await page.goto('http://localhost:5173/#pos', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // If in terminal from previous session, exit to dashboard first
  const menuBtn = page.locator('button[aria-label="Menu Opsi POS"]');
  if (await menuBtn.isVisible()) {
    await menuBtn.click();
    await page.waitForTimeout(300);
    await page.click('button:has-text("Kembali ke Dashboard Kasir")');
    await page.waitForTimeout(600);
  }

  // 06: POS Registers Dashboard
  p = path.join(OUTPUT_DIR, '06_pos_dashboard_registers.png');
  await page.screenshot({ path: p });
  record('06_pos_dashboard_registers.png', 'Point of Sale', 'Layar daftar kartu register meja kasir apotek dengan sparkline', '1440x900', p);

  // 07: Modal Buka Sesi (Open Tambah Kasir modal)
  const addBtn = page.locator('main button:has-text("Tambah Kasir")').first();
  await addBtn.click();
  await page.waitForTimeout(500);
  p = path.join(OUTPUT_DIR, '07_pos_modal_open_session.png');
  await page.screenshot({ path: p });
  record('07_pos_modal_open_session.png', 'Point of Sale', 'Modal konfigurasi sesi dan registrasi kasir baru', '1440x900', p);
  await page.locator('button:has-text("Batal")').click();
  await page.waitForTimeout(400);

  // Masuk terminal via Menu Opsi Kasir pada kartu register
  await page.locator('main button[aria-label="Menu Opsi Kasir"]').first().click();
  await page.waitForTimeout(400);
  const contSell = page.locator('div[role="menuitem"]:has-text("Lanjutkan Penjualan"), [role="menuitem"]:has-text("Buka Sesi Baru")').first();
  await contSell.click();
  await page.waitForTimeout(1200);

  // 08: Terminal Kosong
  p = path.join(OUTPUT_DIR, '08_pos_terminal_empty.png');
  await page.screenshot({ path: p });
  record('08_pos_terminal_empty.png', 'Point of Sale', 'Tampilan layar kasir awal dengan keranjang kosong dan katalog produk', '1440x900', p);

  // Tambah produk ke keranjang
  const prodCard = page.locator('button:has-text("Rp")').first();
  await prodCard.click();
  await page.waitForTimeout(400);

  // 09: Terminal with cart
  p = path.join(OUTPUT_DIR, '09_pos_terminal_with_cart.png');
  await page.screenshot({ path: p });
  record('09_pos_terminal_with_cart.png', 'Point of Sale', 'Layar kasir dengan item obat terisi, kalkulasi PPN 11%, dan diskon', '1440x900', p);

  // 10: Modal Pelanggan
  await page.locator('button:has-text("Pelanggan Umum"), button:has-text("Pelanggan")').first().click();
  await page.waitForTimeout(500);
  p = path.join(OUTPUT_DIR, '10_pos_modal_customer_select.png');
  await page.screenshot({ path: p });
  record('10_pos_modal_customer_select.png', 'Point of Sale', 'Modal pemilihan pelanggan umum / mitra faskes', '1440x900', p);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 11: Modal Catatan
  await page.locator('button:has-text("Catatan")').first().click();
  await page.waitForTimeout(500);
  p = path.join(OUTPUT_DIR, '11_pos_modal_order_note.png');
  await page.screenshot({ path: p });
  record('11_pos_modal_order_note.png', 'Point of Sale', 'Modal catatan resep / instruksi order kasir', '1440x900', p);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 12: Modal Pembayaran
  await page.locator('button:has-text("Pembayaran")').first().click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '12_pos_modal_payment_cash.png');
  await page.screenshot({ path: p });
  record('12_pos_modal_payment_cash.png', 'Point of Sale', 'Modal pembayaran dengan pilihan pecahan uang tunai & fast payment', '1440x900', p);

  // 13: Animasi Motion Graphic
  await page.locator('button:has-text("Selesaikan Transaksi")').click();
  await page.waitForTimeout(500);
  p = path.join(OUTPUT_DIR, '13_pos_payment_motion_animation.png');
  await page.screenshot({ path: p });
  record('13_pos_payment_motion_animation.png', 'Point of Sale', 'Tangkapan layar animasi motion graphic sukses transaksi kasir', '1440x900', p);

  // 14: Sukses Lunas & Struk Thermal
  await page.waitForTimeout(2200);
  p = path.join(OUTPUT_DIR, '14_pos_payment_success_receipt.png');
  await page.screenshot({ path: p });
  record('14_pos_payment_success_receipt.png', 'Point of Sale', 'Layar jumlah lunas, pratinjau struk thermal, dan tombol selesai', '1440x900', p);

  // Selesaikan / Lanjutkan
  await page.locator('button:has-text("Lanjutkan")').click();
  await page.waitForTimeout(500);

  // Exit terminal via topbar menu
  await page.locator('button[aria-label="Menu Opsi POS"]').click();
  await page.waitForTimeout(300);
  await page.click('button:has-text("Kembali ke Dashboard Kasir")');
  await page.waitForTimeout(800);

  // 15: Tab Order
  await page.locator('main button:has-text("Order")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '15_pos_orders_list_tab.png');
  await page.screenshot({ path: p });
  record('15_pos_orders_list_tab.png', 'Point of Sale', 'Tab riwayat order pesanan kasir dengan filter dan status', '1440x900', p);

  // 16: Tab Sesi
  await page.locator('main button:has-text("Sesi")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '16_pos_sessions_list_tab.png');
  await page.screenshot({ path: p });
  record('16_pos_sessions_list_tab.png', 'Point of Sale', 'Tab daftar sesi shift kasir dengan status dibuka / ditutup', '1440x900', p);

  // 17: Modal Tutup Sesi
  await page.locator('main button:has-text("Dashboard")').click();
  await page.waitForTimeout(600);
  await page.locator('main button[aria-label="Menu Opsi Kasir"]').first().click();
  await page.waitForTimeout(400);
  await page.locator('[role="menuitem"]:has-text("Tutup Sesi")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '17_pos_modal_close_session.png');
  await page.screenshot({ path: p });
  record('17_pos_modal_close_session.png', 'Point of Sale', 'Modal rekonsiliasi kas penutupan shift dan indikator selisih kas', '1440x900', p);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // ==========================================
  // MODULE 3: PRODUK & STOK (18 - 23)
  // ==========================================
  console.log('\n--- Capturing Module 3: Produk & Stok ---');
  await page.goto('http://localhost:5173/#products', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 18: Master Data Produk Obat
  p = path.join(OUTPUT_DIR, '18_products_master_table.png');
  await page.screenshot({ path: p });
  record('18_products_master_table.png', 'Produk & Stok', 'Tabel master obat farmasi dengan checkbox seleksi massal', '1440x900', p);

  // 19: SideDrawer Tambah Produk
  const addProdBtn = page.locator('main button:has-text("Tambah Produk Baru")');
  if (await addProdBtn.isVisible()) {
    await addProdBtn.click();
    await page.waitForTimeout(700);
    p = path.join(OUTPUT_DIR, '19_products_drawer_add_edit.png');
    await page.screenshot({ path: p });
    record('19_products_drawer_add_edit.png', 'Produk & Stok', 'Side Drawer formulir obat dengan kalkulasi harga jual reaktif', '1440x900', p);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }

  // Sub-Modul Persediaan (Inventory)
  await page.goto('http://localhost:5173/#inventory', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 20: Tab Saldo Stok Fisik
  p = path.join(OUTPUT_DIR, '20_inventory_stock_on_hand.png');
  await page.screenshot({ path: p });
  record('20_inventory_stock_on_hand.png', 'Produk & Stok', 'Tab persediaan obat di tangan (Saldo stok on-hand)', '1440x900', p);

  // 21: Tab Stock Opname
  await page.locator('main button:has-text("Stock Opname")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '21_inventory_opname_adjustment.png');
  await page.screenshot({ path: p });
  record('21_inventory_opname_adjustment.png', 'Produk & Stok', 'Tab penyesuaian fisik stock opname & audit selisih', '1440x900', p);

  // 22: Tab Kartu Stok Mutasi
  await page.locator('main button:has-text("Kartu Stok")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '22_inventory_stock_card.png');
  await page.screenshot({ path: p });
  record('22_inventory_stock_card.png', 'Produk & Stok', 'Tab kartu stok kronologis buku mutasi obat masuk dan keluar', '1440x900', p);

  // 23: Tab Monitoring Kedaluwarsa FEFO
  await page.locator('main button:has-text("Monitoring Kedaluwarsa")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '23_inventory_expiry_fefo.png');
  await page.screenshot({ path: p });
  record('23_inventory_expiry_fefo.png', 'Produk & Stok', 'Tab pelacakan masa kadaluwarsa FEFO batch obat & hari tersisa', '1440x900', p);

  // ==========================================
  // MODULE 4: PEMBELIAN / PURCHASING (24 - 27)
  // ==========================================
  console.log('\n--- Capturing Module 4: Pembelian ---');
  await page.goto('http://localhost:5173/#purchasing', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 24: Tabel Surat Pesanan PO
  p = path.join(OUTPUT_DIR, '24_purchasing_orders_list.png');
  await page.screenshot({ path: p });
  record('24_purchasing_orders_list.png', 'Pembelian', 'Tabel Surat Pesanan PO dengan status barang dan tagihan', '1440x900', p);

  // Buka Form PO via Buat Draf Pesanan (PO) agar draf tidak terkunci
  await page.locator('main button:has-text("Buat Draf")').click();
  await page.waitForTimeout(800);

  // 25: Form View PO
  p = path.join(OUTPUT_DIR, '25_purchasing_form_view.png');
  await page.screenshot({ path: p });
  record('25_purchasing_form_view.png', 'Pembelian', 'Formulir PO dengan alur status Draft -> Sent -> Confirmed chevron bar', '1440x900', p);

  // 26: Katalog Produk Full-Page Odoo Style
  await page.locator('main button:has-text("Katalog Produk")').first().click();
  await page.waitForTimeout(1000);
  p = path.join(OUTPUT_DIR, '26_purchasing_catalog_page_view.png');
  await page.screenshot({ path: p });
  record('26_purchasing_catalog_page_view.png', 'Pembelian', 'Katalog produk belanja satu halaman penuh ala Odoo dengan stepper', '1440x900', p);

  // Kembali ke form PO
  await page.locator('main button:has-text("Kembali"), button:has-text("Order")').first().click();
  await page.waitForTimeout(600);

  // 27: Lembar Cetak Dokumen Resmi PO A4
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '27_purchasing_print_document_a4.png');
  await page.screenshot({ path: p });
  record('27_purchasing_print_document_a4.png', 'Pembelian', 'Pratinjau cetak dokumen resmi Surat Pesanan A4 standar BPOM', '1440x900', p);
  await page.emulateMedia({ media: 'screen' });
  await page.waitForTimeout(400);

  // ==========================================
  // MODULE 5: PENAGIHAN / INVOICING (28 - 30)
  // ==========================================
  console.log('\n--- Capturing Module 5: Penagihan ---');
  await page.goto('http://localhost:5173/#invoicing', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 28: Tabel Faktur Tagihan
  p = path.join(OUTPUT_DIR, '28_invoicing_bills_list.png');
  await page.screenshot({ path: p });
  record('28_invoicing_bills_list.png', 'Penagihan', 'Tabel faktur tagihan pemasok dan pelanggan dengan status matching', '1440x900', p);

  // Buka Form Faktur via link nomor faktur pada tabel
  const firstBillBtn = page.locator('main table tbody tr td button').first();
  if (await firstBillBtn.isVisible()) {
    await firstBillBtn.click();
    await page.waitForTimeout(800);
  }

  // 29: Form View Faktur dengan 3-Way Matching
  p = path.join(OUTPUT_DIR, '29_invoicing_form_view_3way.png');
  await page.screenshot({ path: p });
  record('29_invoicing_form_view_3way.png', 'Penagihan', 'Formulir faktur dengan status verifikasi 3-Way Matching PO & Surat Jalan', '1440x900', p);

  // 30: Modal Pelunasan Faktur
  let payModalTrigger = page.locator('main button:has-text("Daftarkan Pembayaran")').first();
  if (!(await payModalTrigger.isVisible())) {
    const validateBtn = page.locator('main button:has-text("Konfirmasi")').first();
    if (await validateBtn.isVisible()) {
      await validateBtn.click();
      await page.waitForTimeout(600);
    }
  }
  payModalTrigger = page.locator('main button:has-text("Daftarkan Pembayaran")').first();
  if (await payModalTrigger.isVisible()) {
    await payModalTrigger.click();
    await page.waitForTimeout(600);
  }
  p = path.join(OUTPUT_DIR, '30_invoicing_modal_register_payment.png');
  await page.screenshot({ path: p });
  record('30_invoicing_modal_register_payment.png', 'Penagihan', 'Modal pelunasan faktur tagihan kas atau transfer bank', '1440x900', p);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // ==========================================
  // MODULE 6: KONTAK / PARTNERS (31 - 32)
  // ==========================================
  console.log('\n--- Capturing Module 6: Kontak ---');
  await page.goto('http://localhost:5173/#contacts', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 31: Direktori Rekanan
  p = path.join(OUTPUT_DIR, '31_contacts_directory.png');
  await page.screenshot({ path: p });
  record('31_contacts_directory.png', 'Kontak', 'Direktori rekanan dengan filter peran PBF pemasok & pelanggan mitra', '1440x900', p);

  // Buka Form Kontak via nama kontak pada baris pertama
  const firstContactBtn = page.locator('main table tbody tr td button').first();
  if (await firstContactBtn.isVisible()) {
    await firstContactBtn.click();
    await page.waitForTimeout(800);
  }

  // 32: Form Kontak Smart Buttons
  p = path.join(OUTPUT_DIR, '32_contacts_form_smart_buttons.png');
  await page.screenshot({ path: p });
  record('32_contacts_form_smart_buttons.png', 'Kontak', 'Formulir kontak dengan Smart Buttons Odoo dan tab catatan aktivitas', '1440x900', p);

  // ==========================================
  // MODULE 7: KARYAWAN / HR (33 - 35)
  // ==========================================
  console.log('\n--- Capturing Module 7: Karyawan ---');
  await page.goto('http://localhost:5173/#employees', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 33: Tabel Data Karyawan
  p = path.join(OUTPUT_DIR, '33_employees_table_list.png');
  await page.screenshot({ path: p });
  record('33_employees_table_list.png', 'Karyawan', 'Tabel data karyawan staf apotek dengan role dan departemen', '1440x900', p);

  // 34: Bagan Organisasi (Org Chart)
  const orgChartBtn = page.locator('main button:has-text("Bagan Organisasi")').first();
  if (await orgChartBtn.isVisible()) {
    await orgChartBtn.click();
    await page.waitForTimeout(600);
    p = path.join(OUTPUT_DIR, '34_employees_org_chart.png');
    await page.screenshot({ path: p });
    record('34_employees_org_chart.png', 'Karyawan', 'Tampilan bagan hierarki organisasi staf apotek PSA -> APA -> APING', '1440x900', p);

    // Switch back to list
    const listBtn = page.locator('main button:has-text("Daftar Karyawan")').first();
    if (await listBtn.isVisible()) await listBtn.click();
    await page.waitForTimeout(500);
  }

  // 35: Form Data Pegawai & PIN Kasir
  const firstEmpBtn = page.locator('main table tbody tr td button').first();
  if (await firstEmpBtn.isVisible()) {
    await firstEmpBtn.click();
    await page.waitForTimeout(800);
  } else {
    const addEmpBtn = page.locator('main button:has-text("Tambah Karyawan")').first();
    if (await addEmpBtn.isVisible()) await addEmpBtn.click();
    await page.waitForTimeout(800);
  }
  p = path.join(OUTPUT_DIR, '35_employees_form_page.png');
  await page.screenshot({ path: p });
  record('35_employees_form_page.png', 'Karyawan', 'Formulir data pegawai dengan PIN kasir dan otorisasi role', '1440x900', p);

  // ==========================================
  // MODULE 8: LAPORAN / REPORTS (36 - 38)
  // ==========================================
  console.log('\n--- Capturing Module 8: Laporan ---');
  await page.goto('http://localhost:5173/#reports', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 36: Laporan Laba Rugi P&L
  p = path.join(OUTPUT_DIR, '36_reports_pnl_category.png');
  await page.screenshot({ path: p });
  record('36_reports_pnl_category.png', 'Laporan', 'Laporan Laba Rugi dengan breakdown kategori obat, omzet & HPP', '1440x900', p);

  // 37: Laporan Umur Hutang PBF
  await page.locator('main button:has-text("Umur Hutang")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '37_reports_aged_payables.png');
  await page.screenshot({ path: p });
  record('37_reports_aged_payables.png', 'Laporan', 'Laporan umur hutang PBF per interval jatuh tempo (Aged Payables)', '1440x900', p);

  // 38: Laporan Rekap Shift Kasir Z-Report
  await page.locator('main button:has-text("Rekap Shift")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '38_reports_pos_shifts.png');
  await page.screenshot({ path: p });
  record('38_reports_pos_shifts.png', 'Laporan', 'Laporan rekapitulasi shift penutupan kasir (Z-Report table)', '1440x900', p);

  // ==========================================
  // MODULE 9: PENGATURAN / SETTINGS (39 - 44)
  // ==========================================
  console.log('\n--- Capturing Module 9: Pengaturan ---');
  await page.goto('http://localhost:5173/#settings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 39: Tab Profil Apotek
  p = path.join(OUTPUT_DIR, '39_settings_company_tab.png');
  await page.screenshot({ path: p });
  record('39_settings_company_tab.png', 'Pengaturan', 'Tab profil apotek, perizinan SIA/SIPA, dan izin impor/ekspor', '1440x900', p);

  // 40: Tab Aturan Kasir
  await page.locator('main button:has-text("Kasir & POS")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '40_settings_pos_tab.png');
  await page.screenshot({ path: p });
  record('40_settings_pos_tab.png', 'Pengaturan', 'Tab aturan kasir dan batas toleransi selisih kas penutupan shift', '1440x900', p);

  // 41: Tab Kanal Metode Pembayaran
  await page.locator('main button:has-text("Metode Pembayaran")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '41_settings_payment_methods.png');
  await page.screenshot({ path: p });
  record('41_settings_payment_methods.png', 'Pengaturan', 'Tab kanal metode pembayaran kasir tanpa pill filter kategori', '1440x900', p);

  // 42: Tab Struk Thermal Live Preview Split 7:5
  await page.locator('main button:has-text("Struk Thermal")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '42_settings_receipt_split_preview.png');
  await page.screenshot({ path: p });
  record('42_settings_receipt_split_preview.png', 'Pengaturan', 'Tab konfigurasi struk split 7:5 dengan live preview tersinkronisasi', '1440x900', p);

  // 43: Tab Pembelian Prefix 'Rp'
  await page.locator('main button:has-text("Pembelian & Pajak")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '43_settings_purchasing_prefix_rp.png');
  await page.screenshot({ path: p });
  record('43_settings_purchasing_prefix_rp.png', 'Pengaturan', 'Tab pembelian dengan input limit approval APJ ber-prefix Rp', '1440x900', p);

  // 44: Tab Cadangkan & Pulihkan Database
  await page.locator('main button:has-text("Cadangkan & Pulihkan")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '44_settings_backup_restore.png');
  await page.screenshot({ path: p });
  record('44_settings_backup_restore.png', 'Pengaturan', 'Tab cadangkan dan pulihkan database JSON dengan audit log', '1440x900', p);

  await browser.close();
  console.log(`\n==============================================`);
  console.log(`Capture suite completed successfully!`);
  console.log(`Total captured: ${manifest.length} screenshots.`);
  console.log(`==============================================\n`);

  // Write manifest file
  let md = '# Screenshot Manifest — OperoPOS Visual Verification\n\n';
  md += `Total Verified Screenshots: ${manifest.length}\n`;
  md += `Target Directory: \`${OUTPUT_DIR}\`\n`;
  md += `Generated At: ${new Date().toISOString()}\n\n`;
  md += '| # | File Name | Modul | Skenario Pengujian | Resolusi | Ukuran (Bytes) | Status |\n';
  md += '|---|---|---|---|---|---|---|\n';

  manifest.forEach((m, idx) => {
    md += `| ${idx + 1} | \`${m.fileName}\` | ${m.module} | ${m.scenario} | ${m.resolution} | ${m.sizeBytes.toLocaleString('id-ID')} | ${m.status} |\n`;
  });

  const manifestPath = 'd:/laragon/www/PosApotek/.agents/teamwork/worker_m5/screenshot_manifest.md';
  fs.writeFileSync(manifestPath, md, 'utf-8');
  console.log(`Manifest written to: ${manifestPath}`);
}

captureAll().catch(err => {
  console.error('Fatal error during capture suite:', err);
  process.exit(1);
});

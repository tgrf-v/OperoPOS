const path = require('path');
const fs = require('fs');
const globalModules = path.join(process.env.APPDATA, 'npm', 'node_modules');
const { chromium } = require(path.join(globalModules, 'playwright'));

const TARGET_DIR_BRAIN = 'C:/Users/Tegar Rifa\'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac';
const TARGET_DIR_ARTIFACTS = 'd:/laragon/www/PosApotek/.agents/teamwork/teamwork_preview_worker_m5_remediation/artifacts';

if (!fs.existsSync(TARGET_DIR_BRAIN)) {
  fs.mkdirSync(TARGET_DIR_BRAIN, { recursive: true });
}
if (!fs.existsSync(TARGET_DIR_ARTIFACTS)) {
  fs.mkdirSync(TARGET_DIR_ARTIFACTS, { recursive: true });
}

async function captureRemediationDetails() {
  console.log('Starting detailed remediation verification capture...');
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

  const saveBoth = async (fileName, locatorOrPage = page) => {
    const pBrain = path.join(TARGET_DIR_BRAIN, fileName);
    const pArtifacts = path.join(TARGET_DIR_ARTIFACTS, fileName);
    await locatorOrPage.screenshot({ path: pBrain });
    fs.copyFileSync(pBrain, pArtifacts);
    const stat = fs.statSync(pBrain);
    console.log(`[OK] Saved ${fileName} (${stat.size} bytes)`);
    return stat.size;
  };

  // 1. Employee Form - Tab Akses & Keamanan POS (2-column, no empty gap)
  console.log('Capturing Employee Form (Security & Access tab)...');
  await page.goto('http://localhost:5173/#employees', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const firstEmpBtn = page.locator('main table tbody tr td button').first();
  if (await firstEmpBtn.isVisible()) {
    await firstEmpBtn.click();
    await page.waitForTimeout(800);
  }
  const secTab = page.locator('button:has-text("Akses & Keamanan POS")').first();
  if (await secTab.isVisible()) {
    await secTab.click();
    await page.waitForTimeout(600);
  }
  await saveBoth('rem_01_employee_form_no_pin.png');

  // 2. Reports - Umur Hutang PBF (overdue 16-30 days column)
  console.log('Capturing Reports Module (Umur Hutang PBF with 16-30 days)...');
  await page.goto('http://localhost:5173/#reports', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.locator('main button:has-text("Umur Hutang")').click();
  await page.waitForTimeout(600);
  await saveBoth('rem_02_reports_aged_payables_16_30.png');

  // 3. Contacts - Dynamic Smart Buttons & PO History Table
  console.log('Capturing Contacts Form (Smart Buttons & Sales/Purchase tab)...');
  await page.goto('http://localhost:5173/#contacts', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const contactRowBtn = page.locator('main table tbody tr td button').first();
  if (await contactRowBtn.isVisible()) {
    await contactRowBtn.click();
    await page.waitForTimeout(800);
  }
  // Click "Sales & Purchase" tab
  const spTab = page.locator('button:has-text("Sales & Purchase")').first();
  if (await spTab.isVisible()) {
    await spTab.click();
    await page.waitForTimeout(600);
  }
  await saveBoth('rem_03_contacts_smart_buttons_po_history.png');

  // 4. Reports - Modul Laporan 50/50 Chart
  console.log('Capturing Reports Module (50/50 Chart)...');
  await page.goto('http://localhost:5173/#reports', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  // Default tab is Laba Rugi which contains the 50/50 chart
  await saveBoth('rem_04_reports_chart_50_50.png');

  // 5. Purchasing - 3-dots Action Menu in Table
  console.log('Capturing Purchasing Module (3-dots Action Menu)...');
  await page.goto('http://localhost:5173/#purchasing', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  // Find the first 3-dots button in the table and click it
  const poMoreBtn = page.locator('main table tbody tr td button[aria-label*="Opsi tindakan pesanan"]').first();
  if (await poMoreBtn.isVisible()) {
    await poMoreBtn.click();
    await page.waitForTimeout(500);
  }
  await saveBoth('rem_05_purchasing_3dots_action_menu.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // 6. Invoicing - 3-dots Action Menu in Table
  console.log('Capturing Invoicing Module (3-dots Action Menu)...');
  await page.goto('http://localhost:5173/#invoicing', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  // Find the first 3-dots button in the table and click it
  const invMoreBtn = page.locator('main table tbody tr td button[aria-label*="Opsi tindakan tagihan"]').first();
  if (await invMoreBtn.isVisible()) {
    await invMoreBtn.click();
    await page.waitForTimeout(500);
  }
  await saveBoth('rem_06_invoicing_3dots_action_menu.png');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // 7. Settings - Text-only Simpan Button
  console.log('Capturing Settings Module (Text-only Simpan button)...');
  await page.goto('http://localhost:5173/#settings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await saveBoth('rem_07_settings_text_only_save_button.png');

  // 8. Settings - Tab Metode Pembayaran ("Tambah" button)
  console.log('Capturing Settings Payment Methods ("Tambah" button)...');
  await page.locator('main button:has-text("Metode Pembayaran")').click();
  await page.waitForTimeout(600);
  await saveBoth('rem_08_payment_methods_tambah_button.png');

  // 9. Pos Orders List Tab - Receipt Modal ("Cetak" button)
  console.log('Capturing Pos Orders List Receipt Modal ("Cetak" button)...');
  await page.goto('http://localhost:5173/#pos', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  // Switch to Order tab
  await page.locator('main button:has-text("Order")').click();
  await page.waitForTimeout(800);
  // Click first 3-dots action menu in orders table
  const orderMoreBtn = page.locator('main table tbody tr td button[aria-label="Opsi tindakan order"]').first();
  if (await orderMoreBtn.isVisible()) {
    await orderMoreBtn.click();
    await page.waitForTimeout(500);
    const receiptItem = page.locator('div[role="menuitem"]:has-text("Lihat & Cetak Struk")').first();
    if (await receiptItem.isVisible()) {
      await receiptItem.click();
      await page.waitForTimeout(800);
      await saveBoth('rem_09_pos_orders_receipt_cetak_btn.png');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
  }

  // 10. Settings - Tab Backup ("Unduh" button)
  console.log('Capturing Settings Backup Tab ("Unduh" button)...');
  await page.goto('http://localhost:5173/#settings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.locator('main button:has-text("Cadangkan & Pulihkan")').click();
  await page.waitForTimeout(600);
  await saveBoth('rem_10_backup_unduh_button.png');

  await browser.close();
  console.log('All detailed remediation screenshots captured successfully!');
}

captureRemediationDetails().catch(err => {
  console.error('Error during remediation detail capture:', err);
  process.exit(1);
});

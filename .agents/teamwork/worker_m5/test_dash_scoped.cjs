const path = require('path');
const fs = require('fs');
const globalModules = path.join(process.env.APPDATA, 'npm', 'node_modules');
const { chromium } = require(path.join(globalModules, 'playwright'));

const OUTPUT_DIR = 'C:/Users/Tegar Rifa\'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac';

async function testDashScoped() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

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

  await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // 01: Dashboard POS Tab
  let p = path.join(OUTPUT_DIR, '01_dashboard_tab_pos.png');
  await page.screenshot({ path: p });
  console.log('Saved 01:', fs.statSync(p).size);

  // Click Penagihan in main
  await page.locator('main button:has-text("Penagihan")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '02_dashboard_tab_invoicing.png');
  await page.screenshot({ path: p });
  console.log('Saved 02:', fs.statSync(p).size);

  // Click Pembelian in main
  await page.locator('main button:has-text("Pembelian")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '03_dashboard_tab_purchase.png');
  await page.screenshot({ path: p });
  console.log('Saved 03:', fs.statSync(p).size);

  // Click Pemasok in main
  await page.locator('main button:has-text("Pemasok")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '04_dashboard_tab_vendors.png');
  await page.screenshot({ path: p });
  console.log('Saved 04:', fs.statSync(p).size);

  // Click Persediaan di Tangan in main
  await page.locator('main button:has-text("Persediaan di Tangan")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '05_dashboard_tab_inventory.png');
  await page.screenshot({ path: p });
  console.log('Saved 05:', fs.statSync(p).size);

  await browser.close();
  console.log('Dashboard test passed completely!');
}

testDashScoped().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

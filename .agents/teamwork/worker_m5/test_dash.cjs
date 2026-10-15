const path = require('path');
const fs = require('fs');
const globalModules = path.join(process.env.APPDATA, 'npm', 'node_modules');
const { chromium } = require(path.join(globalModules, 'playwright'));

const OUTPUT_DIR = 'C:/Users/Tegar Rifa\'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac';

async function testDashAndPos() {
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

  console.log('Navigating to dashboard...');
  await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 01: Dashboard POS
  const p01 = path.join(OUTPUT_DIR, '01_dashboard_tab_pos.png');
  await page.screenshot({ path: p01 });
  console.log('Saved 01:', fs.statSync(p01).size, 'bytes');

  // Click Invoicing tab on dashboard
  await page.click('button:has-text("Penagihan")');
  await page.waitForTimeout(500);
  const p02 = path.join(OUTPUT_DIR, '02_dashboard_tab_invoicing.png');
  await page.screenshot({ path: p02 });
  console.log('Saved 02:', fs.statSync(p02).size, 'bytes');

  // Click Purchase tab
  await page.click('button:has-text("Pembelian")');
  await page.waitForTimeout(500);
  const p03 = path.join(OUTPUT_DIR, '03_dashboard_tab_purchase.png');
  await page.screenshot({ path: p03 });
  console.log('Saved 03:', fs.statSync(p03).size, 'bytes');

  // Click Vendors tab
  await page.click('button:has-text("Pemasok")');
  await page.waitForTimeout(500);
  const p04 = path.join(OUTPUT_DIR, '04_dashboard_tab_vendors.png');
  await page.screenshot({ path: p04 });
  console.log('Saved 04:', fs.statSync(p04).size, 'bytes');

  // Click Inventory tab
  await page.click('button:has-text("Persediaan di Tangan")');
  await page.waitForTimeout(500);
  const p05 = path.join(OUTPUT_DIR, '05_dashboard_tab_inventory.png');
  await page.screenshot({ path: p05 });
  console.log('Saved 05:', fs.statSync(p05).size, 'bytes');

  await browser.close();
}

testDashAndPos().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

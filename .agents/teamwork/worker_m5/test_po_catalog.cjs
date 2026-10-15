const path = require('path');
const fs = require('fs');
const globalModules = path.join(process.env.APPDATA, 'npm', 'node_modules');
const { chromium } = require(path.join(globalModules, 'playwright'));

const OUTPUT_DIR = 'C:/Users/Tegar Rifa\'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac';

async function testPoCatalog() {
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

  console.log('Loading #purchasing...');
  await page.goto('http://localhost:5173/#purchasing', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  console.log('Clicking Buat Draf Pesanan (PO)...');
  await page.locator('main button:has-text("Buat Draf")').click();
  await page.waitForTimeout(800);

  console.log('Clicking Katalog Produk (first)...');
  await page.locator('main button:has-text("Katalog Produk")').first().click();
  await page.waitForTimeout(1000);

  const p = path.join(OUTPUT_DIR, '26_purchasing_catalog_page_view.png');
  await page.screenshot({ path: p });
  console.log('Saved 26_purchasing_catalog_page_view.png:', fs.statSync(p).size, 'bytes');

  await browser.close();
  console.log('Done testPoCatalog!');
}

testPoCatalog().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

const path = require('path');
const fs = require('fs');
const globalModules = path.join(process.env.APPDATA, 'npm', 'node_modules');
const { chromium } = require(path.join(globalModules, 'playwright'));

const OUTPUT_DIR = 'C:/Users/Tegar Rifa\'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac';

async function testPosFlow() {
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

  console.log('1. Loading #pos...');
  await page.goto('http://localhost:5173/#pos', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // If in terminal, exit to dashboard first
  const menuBtn = page.locator('button[aria-label="Menu Opsi POS"]');
  if (await menuBtn.isVisible()) {
    console.log('Inside terminal, exiting to dashboard...');
    await menuBtn.click();
    await page.waitForTimeout(300);
    await page.click('button:has-text("Kembali ke Dashboard Kasir")');
    await page.waitForTimeout(600);
  }

  // 06: POS Registers Dashboard
  let p = path.join(OUTPUT_DIR, '06_pos_dashboard_registers.png');
  await page.screenshot({ path: p });
  console.log('06 saved:', fs.statSync(p).size);

  // 07: Modal Buka Sesi (Open Tambah Kasir modal)
  const addBtn = page.locator('main button:has-text("Tambah Kasir")').first();
  await addBtn.click();
  await page.waitForTimeout(500);
  p = path.join(OUTPUT_DIR, '07_pos_modal_open_session.png');
  await page.screenshot({ path: p });
  console.log('07 saved:', fs.statSync(p).size);
  await page.locator('button:has-text("Batal")').click();
  await page.waitForTimeout(400);

  // Masuk terminal via Menu Opsi Kasir pada kartu register
  console.log('Opening card dropdown to enter terminal...');
  await page.locator('main button[aria-label="Menu Opsi Kasir"]').first().click();
  await page.waitForTimeout(400);

  // Click Lanjutkan Penjualan or Buka Sesi Baru
  const contSell = page.locator('div[role="menuitem"]:has-text("Lanjutkan Penjualan"), [role="menuitem"]:has-text("Buka Sesi Baru")').first();
  await contSell.click();
  await page.waitForTimeout(1200);

  // 08: Terminal Kosong
  p = path.join(OUTPUT_DIR, '08_pos_terminal_empty.png');
  await page.screenshot({ path: p });
  console.log('08 saved:', fs.statSync(p).size);

  // Tambah produk ke keranjang
  const prodCard = page.locator('button:has-text("Rp")').first();
  await prodCard.click();
  await page.waitForTimeout(400);

  // 09: Terminal with cart
  p = path.join(OUTPUT_DIR, '09_pos_terminal_with_cart.png');
  await page.screenshot({ path: p });
  console.log('09 saved:', fs.statSync(p).size);

  // 10: Modal Pelanggan
  await page.locator('button:has-text("Pelanggan Umum"), button:has-text("Pelanggan")').first().click();
  await page.waitForTimeout(500);
  p = path.join(OUTPUT_DIR, '10_pos_modal_customer_select.png');
  await page.screenshot({ path: p });
  console.log('10 saved:', fs.statSync(p).size);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 11: Modal Catatan
  await page.locator('button:has-text("Catatan")').first().click();
  await page.waitForTimeout(500);
  p = path.join(OUTPUT_DIR, '11_pos_modal_order_note.png');
  await page.screenshot({ path: p });
  console.log('11 saved:', fs.statSync(p).size);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 12: Modal Pembayaran
  await page.locator('button:has-text("Pembayaran")').first().click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '12_pos_modal_payment_cash.png');
  await page.screenshot({ path: p });
  console.log('12 saved:', fs.statSync(p).size);

  // 13: Animasi Motion Graphic
  await page.locator('button:has-text("Selesaikan Transaksi")').click();
  await page.waitForTimeout(500);
  p = path.join(OUTPUT_DIR, '13_pos_payment_motion_animation.png');
  await page.screenshot({ path: p });
  console.log('13 saved:', fs.statSync(p).size);

  // 14: Sukses Lunas & Struk Thermal
  await page.waitForTimeout(2200);
  p = path.join(OUTPUT_DIR, '14_pos_payment_success_receipt.png');
  await page.screenshot({ path: p });
  console.log('14 saved:', fs.statSync(p).size);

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
  console.log('15 saved:', fs.statSync(p).size);

  // 16: Tab Sesi
  await page.locator('main button:has-text("Sesi")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '16_pos_sessions_list_tab.png');
  await page.screenshot({ path: p });
  console.log('16 saved:', fs.statSync(p).size);

  // 17: Modal Tutup Sesi
  await page.locator('main button:has-text("Dashboard")').click();
  await page.waitForTimeout(600);
  await page.locator('main button[aria-label="Menu Opsi Kasir"]').first().click();
  await page.waitForTimeout(400);
  await page.locator('[role="menuitem"]:has-text("Tutup Sesi")').click();
  await page.waitForTimeout(600);
  p = path.join(OUTPUT_DIR, '17_pos_modal_close_session.png');
  await page.screenshot({ path: p });
  console.log('17 saved:', fs.statSync(p).size);
  await page.keyboard.press('Escape');

  await browser.close();
  console.log('All POS scenarios 06-17 passed completely!');
}

testPosFlow().catch(err => {
  console.error('Error in POS flow:', err);
  process.exit(1);
});

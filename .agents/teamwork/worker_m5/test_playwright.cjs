const path = require('path');
const globalModules = path.join(process.env.APPDATA, 'npm', 'node_modules');
const { chromium } = require(path.join(globalModules, 'playwright'));

async function test() {
  console.log('Launching browser...');
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  console.log('Browser launched successfully');
  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  const title = await page.title();
  console.log('Page title:', title);
  await browser.close();
  console.log('Browser closed.');
}

test().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

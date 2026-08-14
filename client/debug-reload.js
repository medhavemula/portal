import { chromium } from 'playwright';

async function debugReload() {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const page = await browser.newPage();
  page.on('console', (msg) => console.log('BROWSER LOG:', msg.text()));

  await page.setViewportSize({ width: 1280, height: 800 });

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // Select Japan & add 1 destination
  await page.click('nav button:has-text("COUNTRY")');
  await page.waitForTimeout(300);
  await page.click('div.glass-panel button:has-text("Japan")');
  await page.waitForTimeout(10800);

  // Add Shibuya
  const plusBtn = page.locator('#discover-grid button:has-text("+")').first();
  await plusBtn.click();
  await page.waitForTimeout(500);

  // Go to Journey & save
  await page.click('nav button:has-text("JOURNEY")');
  await page.waitForTimeout(1000);

  await page.click('button:has-text("SAVE JOURNEY")');
  await page.waitForTimeout(1500);

  const localValBefore = await page.evaluate(() => localStorage.getItem('portal_saved_journey'));
  console.log('localStorage before reload:', localValBefore);

  // Reload
  console.log('Reloading page...');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const localValAfter = await page.evaluate(() => localStorage.getItem('portal_saved_journey'));
  console.log('localStorage after reload:', localValAfter);

  const apiRes = await page.evaluate(async () => {
    try {
      const res = await fetch('/api/journeys/latest');
      return { status: res.status, json: await res.json() };
    } catch (e) {
      return { error: e.message };
    }
  });
  console.log('API /api/journeys/latest evaluated in browser after reload:', JSON.stringify(apiRes, null, 2));

  // Go to Journey
  await page.click('nav button:has-text("JOURNEY")');
  await page.waitForTimeout(2000);

  const count2 = await page.locator('button[title="Remove"]').count();
  console.log(`Count after reload: ${count2}`);

  await browser.close();
}

debugReload();

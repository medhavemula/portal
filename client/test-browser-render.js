import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function testRender() {
  console.log('Launching browser to capture screenshot of http://localhost:3000...');
  
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e1) {
    try {
      browser = await chromium.launch({ channel: 'chrome', headless: true });
    } catch (e2) {
      browser = await chromium.launch({ headless: true });
    }
  }

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(2000);

    const screenshotPath = path.join(__dirname, 'portal_preview.png');
    await page.screenshot({ path: screenshotPath, fullPage: false });

    const rootText = await page.evaluate(() => document.getElementById('root')?.innerText);
    const canvasExists = await page.evaluate(() => !!document.querySelector('canvas'));

    console.log('\n==========================================');
    console.log('  PORTAL SCREENSHOT CAPTURED SUCCESSFULLY ');
    console.log('==========================================');
    console.log('Saved screenshot to:', screenshotPath);
    console.log('3D WebGL Canvas Active:', canvasExists ? 'YES ✓' : 'NO ❌');
    console.log('Root Text Snippet:', rootText?.substring(0, 150).replace(/\n/g, ' '));
    console.log('==========================================\n');

  } catch (err) {
    console.error('Screenshot capture error:', err.message);
  } finally {
    await browser.close();
  }
}

testRender();

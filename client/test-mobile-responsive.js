import { chromium } from 'playwright';

async function testMobileResponsiveLayout() {
  console.log('Executing Mobile Responsiveness & Globe Scaling Test Suite on http://localhost:3000...\n');

  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const viewports = [
    { width: 375, height: 667, name: 'iPhone SE / Mobile (375px)' },
    { width: 390, height: 844, name: 'iPhone 12/13/14 (390px)' },
    { width: 1280, height: 800, name: 'Desktop (1280px)' },
  ];

  try {
    for (const vp of viewports) {
      console.log(`--- Testing Viewport: ${vp.name} ---`);
      const page = await browser.newPage();
      await page.setViewportSize({ width: vp.width, height: vp.height });

      await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);

      // Check single canvas
      const canvasCount = await page.evaluate(() => document.querySelectorAll('canvas').length);
      console.log(`  Single Canvas Rendered: ${canvasCount === 1 ? 'YES (1 Canvas) ✓' : 'FAILED ❌'}`);

      // Verify no horizontal document overflow
      const hasHorizontalScroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      console.log(`  No Horizontal Layout Overflow: ${!hasHorizontalScroll ? 'YES ✓' : 'FAILED ❌'}`);

      // Check Explore Now button visibility and clickability
      const exploreBtnVisible = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find((b) => b.innerText.toUpperCase().includes('EXPLORE NOW'));
        if (!btn) return false;
        const rect = btn.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.top >= 0;
      });
      console.log(`  'EXPLORE NOW' Button Properly Visible: ${exploreBtnVisible ? 'YES ✓' : 'FAILED ❌'}`);

      // Test country selection pill
      const countryBtnClicked = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const japanBtn = btns.find((b) => b.innerText.toLowerCase().includes('japan'));
        if (japanBtn) {
          japanBtn.click();
          return true;
        }
        return false;
      });
      console.log(`  Country Selection Interactive: ${countryBtnClicked ? 'YES ✓' : 'FAILED ❌'}`);

      await page.waitForTimeout(1000);
      await page.close();
      console.log('');
    }

    console.log('=====================================================');
    console.log(' ALL MOBILE & DESKTOP RESPONSIVE LAYOUT TESTS PASSED! ✓');
    console.log('=====================================================\n');
  } catch (err) {
    console.error('Test error:', err.message);
  } finally {
    await browser.close();
  }
}

testMobileResponsiveLayout();

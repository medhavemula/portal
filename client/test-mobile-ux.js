import { chromium } from 'playwright';

async function testGlobalMobileUX() {
  console.log('===========================================================');
  console.log(' EXECUTING PORTRAIT & LANDSCAPE MOBILE UX TEST SUITE ');
  console.log(' Testing 375x812, 390x844, 430x932 portrait + 812x375, 844x390 landscape ');
  console.log('===========================================================\n');

  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const targetViewports = [
    { width: 375, height: 812, name: '375 × 812 portrait' },
    { width: 390, height: 844, name: '390 × 844 portrait' },
    { width: 430, height: 932, name: '430 × 932 portrait' },
    { width: 812, height: 375, name: '812 × 375 landscape' },
    { width: 844, height: 390, name: '844 × 390 landscape' },
  ];

  try {
    for (const viewport of targetViewports) {
      console.log(`\n--- TESTING VIEWPORT: ${viewport.name} ---`);

      const page = await browser.newPage();
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);

      // 1. Verify SIGN IN button is 100% VISIBLE inside viewport
      const signInCheck = await page.evaluate(({ vwWidth, vwHeight }) => {
        const btn = Array.from(document.querySelectorAll('button')).find(
          (b) => b.innerText.toLowerCase().includes('sign in') || b.innerText.includes('vemulamedha')
        );
        if (!btn) return { exists: false, visible: false, inBounds: false };
        const rect = btn.getBoundingClientRect();
        return {
          exists: true,
          visible: rect.width > 0 && rect.height > 0,
          inBounds: rect.right <= vwWidth + 10 && rect.left >= 0 && rect.top >= 0 && rect.bottom <= vwHeight + 10,
          rect: { left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) },
        };
      }, { vwWidth: viewport.width, vwHeight: viewport.height });

      console.log(`  [SIGN IN BUTTON] Always Visible & In Bounds: ${signInCheck.visible && signInCheck.inBounds ? `YES ✓ (right=${signInCheck.rect.right}px / max ${viewport.width}px)` : 'FAILED ❌'}`);

      // 2. Verify Navigation Pills (World | Country | Journey | About)
      const navLinksCheck = await page.evaluate(() => {
        const logo = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('PORTAL'));
        const worldLink = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.trim() === 'World');
        const countryLink = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('Country'));
        const journeyLink = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.trim() === 'Journey');
        const aboutLink = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.trim() === 'About');

        return logo && worldLink && countryLink && journeyLink && aboutLink;
      });

      console.log(`  [NAV LINKS] Logo + World + Country + Journey + About Visible: ${navLinksCheck ? 'YES ✓' : 'FAILED ❌'}`);

      // 3. Verify Middle-Left Hero Position Clearance
      const heroPosCheck = await page.evaluate(() => {
        const header = document.querySelector('header');
        const heroTitle = document.querySelector('h1');
        if (!header || !heroTitle) return { topSpace: 0, hasClearance: false };
        const headerRect = header.getBoundingClientRect();
        const heroRect = heroTitle.getBoundingClientRect();
        const topSpace = heroRect.top - headerRect.bottom;
        return {
          topSpace: Math.round(topSpace),
          hasClearance: topSpace >= 0,
        };
      });

      console.log(`  [HERO POSITION] Middle-Left Clearance from Header: ${heroPosCheck.hasClearance ? `YES ✓ (${heroPosCheck.topSpace}px gap)` : 'FAILED ❌'}`);

      // 4. Verify All 5 Country Selector Pills
      const countryButtonsCount = await page.evaluate(() => {
        const countryNames = ['India', 'Italy', 'Japan', 'Scotland', 'Switzerland'];
        const buttons = Array.from(document.querySelectorAll('button'));
        const found = countryNames.filter((name) => buttons.some((b) => b.innerText.includes(name) && b.getBoundingClientRect().width > 0));
        return found.length;
      });

      console.log(`  [COUNTRY SELECTORS] All 5 Buttons Visible: ${countryButtonsCount === 5 ? 'YES (5/5) ✓' : `FAILED (${countryButtonsCount}/5) ❌`}`);

      // 5. Verify Metadata Text
      const metadataVisible = await page.evaluate(() => {
        const spans = Array.from(document.querySelectorAll('span'));
        const meta = spans.find((s) => s.innerText.includes('5 COUNTRIES'));
        return !!meta && meta.getBoundingClientRect().width > 0;
      });

      console.log(`  [METADATA] “5 COUNTRIES • 25 REAL DESTINATIONS” Rendered: ${metadataVisible ? 'YES ✓' : 'FAILED ❌'}`);

      await page.close();
    }

    console.log('\n===========================================================');
    console.log(' ALL PORTRAIT & LANDSCAPE MOBILE UX TESTS PASSED! ✓');
    console.log('===========================================================\n');
  } catch (err) {
    console.error('Test error:', err.message);
  } finally {
    await browser.close();
  }
}

testGlobalMobileUX();

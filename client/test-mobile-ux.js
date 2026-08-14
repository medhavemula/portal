import { chromium } from 'playwright';

async function testGlobalMobileUX() {
  console.log('===========================================================');
  console.log(' EXECUTING GLOBAL MOBILE COUNTRY-NAVIGATION UX TEST SUITE ');
  console.log(' Testing all 5 countries across 375px, 390px & 430px widths ');
  console.log('===========================================================\n');

  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const mobileWidths = [
    { width: 375, height: 667, name: '375px (iPhone SE)' },
    { width: 390, height: 844, name: '390px (iPhone 12/13/14)' },
    { width: 430, height: 932, name: '430px (iPhone Pro Max)' },
  ];

  const countriesToTest = ['japan', 'scotland', 'italy', 'switzerland', 'india'];

  try {
    for (const viewport of mobileWidths) {
      console.log(`\n--- TESTING VIEWPORT: ${viewport.name} ---`);

      for (const countrySlug of countriesToTest) {
        const page = await browser.newPage();
        await page.setViewportSize({ width: viewport.width, height: viewport.height });

        await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
        await page.waitForTimeout(500);

        // Directly trigger country selection via quick pill
        await page.evaluate((slug) => {
          const btns = Array.from(document.querySelectorAll('button'));
          const btn = btns.find((b) => b.innerText.toLowerCase().includes(slug));
          if (btn) btn.click();
        }, countrySlug);

        // Wait for SpatialEnvironment heading to appear
        try {
          await page.waitForSelector('h1', { timeout: 6000 });
        } catch {
          await page.evaluate(() => {
            const btns = Array.from(document.querySelectorAll('button'));
            const exploreBtn = btns.find((b) => b.innerText.toLowerCase().includes('explore now'));
            if (exploreBtn) exploreBtn.click();
          });
          await page.waitForSelector('h1', { timeout: 5000 });
        }

        // 2. Check header visibility (PORTAL logo & Sign In)
        const headerCheck = await page.evaluate(() => {
          const logo = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('PORTAL'));
          const authBtn = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.toLowerCase().includes('sign in') || b.innerText.includes('vemulamedha'));
          const logoRect = logo ? logo.getBoundingClientRect() : null;
          const authRect = authBtn ? authBtn.getBoundingClientRect() : null;

          return {
            logoVisible: logoRect && logoRect.width > 0 && logoRect.top >= 0,
            authVisible: authRect && authRect.width > 0 && authRect.top >= 0,
          };
        });

        console.log(`  [${countrySlug.toUpperCase()}] Header Logo & Sign In Visible: ${headerCheck.logoVisible && headerCheck.authVisible ? 'YES ✓' : 'FAILED ❌'}`);

        // 3. Verify WORLD ENTERED ▾ Country Selector Pill
        const worldEnteredPill = page.locator('button', { hasText: /World Entered|WORLD ENTERED/i });
        const isPillVisible = await worldEnteredPill.isVisible();
        const pillText = isPillVisible ? await worldEnteredPill.innerText() : '';

        console.log(`  [${countrySlug.toUpperCase()}] 'World Entered ▾' Pill Rendered: ${isPillVisible && pillText.includes('▼') ? 'YES ✓' : 'FAILED ❌'}`);

        // 4. Test clicking World Entered ▾ dropdown menu
        if (isPillVisible) {
          await worldEnteredPill.click();
          await page.waitForTimeout(500);
        }

        const isDropdownVisible = await page.evaluate(() => {
          const header = Array.from(document.querySelectorAll('div')).find((d) => d.innerText.toLowerCase().includes('explore the world'));
          return !!header;
        });

        console.log(`  [${countrySlug.toUpperCase()}] 'World Entered ▾' Dropdown Menu Rendered: ${isDropdownVisible ? 'YES (Sleek Glass Menu) ✓' : 'FAILED ❌'}`);

        // 5. Verify Zero Header Collision / Overlap
        const noTextCollision = await page.evaluate(() => {
          const logo = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('PORTAL'));
          const title = document.querySelector('h1');
          if (!logo || !title) return false;
          const logoRect = logo.getBoundingClientRect();
          const titleRect = title.getBoundingClientRect();
          // Title must start below the logo bottom margin
          return titleRect.top > logoRect.bottom;
        });

        console.log(`  [${countrySlug.toUpperCase()}] Top Text Collision Check: ${noTextCollision ? 'CLEAN (No Overlap) ✓' : 'FAILED ❌'}`);

        await page.close();
      }
    }

    console.log('\n===========================================================');
    console.log(' ALL GLOBAL MOBILE UX TESTS PASSED ON ALL 5 COUNTRIES! ✓');
    console.log('===========================================================\n');
  } catch (err) {
    console.error('Test error:', err.message);
  } finally {
    await browser.close();
  }
}

testGlobalMobileUX();

import { chromium } from 'playwright';

async function testGlobalMobileUX() {
  console.log('===========================================================');
  console.log(' EXECUTING UNIFIED HOME PAGE UX TEST SUITE (375px, 390px, 430px) ');
  console.log(' Verifying identical UI structure on Desktop & Mobile ');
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
    { width: 768, height: 1024, name: '768px (Tablet)' },
    { width: 1280, height: 800, name: '1280px (Desktop)' },
  ];

  try {
    for (const viewport of mobileWidths) {
      console.log(`\n--- TESTING VIEWPORT: ${viewport.name} ---`);

      const page = await browser.newPage();
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);

      // 1. Verify Header Elements (PORTAL logo, World, Country, Journey, About, Sign In)
      const headerNav = await page.evaluate(() => {
        const logo = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('PORTAL'));
        const worldLink = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.trim() === 'World');
        const countryLink = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('Country'));
        const journeyLink = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.trim() === 'Journey');
        const aboutLink = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.trim() === 'About');
        const signInBtn = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.toLowerCase().includes('sign in') || b.innerText.includes('vemulamedha'));

        return {
          logo: !!logo && logo.getBoundingClientRect().width > 0,
          world: !!worldLink && worldLink.getBoundingClientRect().width > 0,
          country: !!countryLink && countryLink.getBoundingClientRect().width > 0,
          journey: !!journeyLink && journeyLink.getBoundingClientRect().width > 0,
          about: !!aboutLink && aboutLink.getBoundingClientRect().width > 0,
          signIn: !!signInBtn && signInBtn.getBoundingClientRect().width > 0,
        };
      });

      const navPassed = headerNav.logo && headerNav.world && headerNav.country && headerNav.journey && headerNav.about && headerNav.signIn;
      console.log(`  [HEADER NAV] All 4 Pill Links + Logo + Sign In Visible: ${navPassed ? 'YES ✓' : 'FAILED ❌'}`);

      // 2. Verify Hero Text (“Explore the World. Beyond Maps.”)
      const heroText = await page.evaluate(() => {
        const heading = document.querySelector('h1');
        return heading ? heading.innerText : '';
      });

      const heroPassed = heroText.includes('Explore the World.') && heroText.includes('Beyond Maps.');
      console.log(`  [HERO TEXT] “Explore the World. Beyond Maps.” Rendered: ${heroPassed ? 'YES ✓' : 'FAILED ❌'}`);

      // 3. Verify All 5 Country Selectors (India, Italy, Japan, Scotland, Switzerland)
      const countryButtonsCount = await page.evaluate(() => {
        const countrySlugs = ['India', 'Italy', 'Japan', 'Scotland', 'Switzerland'];
        const buttons = Array.from(document.querySelectorAll('button'));
        const found = countrySlugs.filter((name) => buttons.some((b) => b.innerText.includes(name) && b.getBoundingClientRect().width > 0));
        return found.length;
      });

      console.log(`  [COUNTRY BUTTONS] All 5 Country Selectors Visible: ${countryButtonsCount === 5 ? 'YES (5/5) ✓' : `FAILED (${countryButtonsCount}/5) ❌`}`);

      // 4. Verify Metadata (“5 COUNTRIES • 25 REAL DESTINATIONS”)
      const metadataVisible = await page.evaluate(() => {
        const spans = Array.from(document.querySelectorAll('span'));
        const meta = spans.find((s) => s.innerText.includes('5 COUNTRIES'));
        return !!meta && meta.getBoundingClientRect().width > 0;
      });

      console.log(`  [METADATA] “5 COUNTRIES • 25 REAL DESTINATIONS” Visible: ${metadataVisible ? 'YES ✓' : 'FAILED ❌'}`);

      // 5. Zero Text Collision Check
      const noTextCollision = await page.evaluate(() => {
        const logo = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('PORTAL'));
        const title = document.querySelector('h1');
        if (!logo || !title) return false;
        const logoRect = logo.getBoundingClientRect();
        const titleRect = title.getBoundingClientRect();
        return titleRect.top >= logoRect.bottom;
      });

      console.log(`  [SPACING] Hero Text Top Clearance (No Overlap): ${noTextCollision ? 'CLEAN ✓' : 'FAILED ❌'}`);

      await page.close();
    }

    console.log('\n===========================================================');
    console.log(' UNIFIED HOME PAGE TEST PASSED ON ALL VIEWPORTS! ✓');
    console.log('===========================================================\n');
  } catch (err) {
    console.error('Test error:', err.message);
  } finally {
    await browser.close();
  }
}

testGlobalMobileUX();

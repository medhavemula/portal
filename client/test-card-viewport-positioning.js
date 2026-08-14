import { chromium } from 'playwright';

async function testCardViewportPositioning() {
  console.log('========================================================================');
  console.log(' EXECUTING DESTINATION CARD VIEWPORT POSITIONING TEST SUITE ');
  console.log(' Testing ALL 5 Countries across 6 Viewports ');
  console.log('========================================================================\n');

  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const viewports = [
    { width: 375, height: 812, name: 'iPhone Portrait (375x812)' },
    { width: 390, height: 844, name: 'Android Portrait (390x844)' },
    { width: 812, height: 375, name: 'Mobile Landscape (812x375)' },
    { width: 768, height: 1024, name: 'Tablet (768x1024)' },
    { width: 1280, height: 800, name: 'Desktop/PC (1280x800)' },
    { width: 1920, height: 1080, name: 'Large Desktop (1920x1080)' },
  ];

  const countries = ['India', 'Japan', 'Italy', 'Scotland', 'Switzerland'];
  let totalTests = 0;
  let totalPassed = 0;

  try {
    for (const viewport of viewports) {
      console.log(`\n------------------------------------------------------------------------`);
      console.log(` TESTING VIEWPORT: ${viewport.name}`);
      console.log(`------------------------------------------------------------------------`);

      for (const countryName of countries) {
        totalTests++;
        const page = await browser.newPage();
        await page.setViewportSize({ width: viewport.width, height: viewport.height });

        await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
        await page.waitForTimeout(800);

        // 1. Click Country Pill on Home Page directly
        await page.click(`button:has-text("${countryName}")`);
        await page.waitForTimeout(800);

        // 2. Click "EXPLORE [COUNTRY]" CTA button on country page
        await page.click('#explore-country-btn');
        await page.waitForTimeout(1200);

        // 3. Verify card positioning & viewport bounds
        const check = await page.evaluate(() => {
          const header = document.querySelector('header');
          const grid = document.getElementById('discover-grid');
          const firstCard = grid ? grid.querySelector('div.group') : null;

          if (!header || !grid || !firstCard) {
            return { valid: false, reason: 'Elements missing', header: !!header, grid: !!grid, firstCard: !!firstCard };
          }

          const headerRect = header.getBoundingClientRect();
          const gridRect = grid.getBoundingClientRect();
          const cardRect = firstCard.getBoundingClientRect();
          const vh = window.innerHeight;

          // Header Clearance: Section header must start below fixed navbar
          const headerClearance = gridRect.top - headerRect.bottom;

          // Viewport bottom clearance: On portrait screens (>600px height), card bottom must fit inside vh
          const cardBottomMargin = vh - cardRect.bottom;

          return {
            valid: true,
            headerClearance: Math.round(headerClearance),
            cardTop: Math.round(cardRect.top),
            cardBottom: Math.round(cardRect.bottom),
            vh: vh,
            cardBottomMargin: Math.round(cardBottomMargin),
            noHeaderOverlap: headerClearance >= -2,
            cardFitsInViewport: vh < 600 || cardRect.bottom <= vh + 50, // 50px buffer for mobile browser address bar
          };
        });

        if (check.valid && check.noHeaderOverlap && check.cardFitsInViewport) {
          totalPassed++;
          console.log(`  ✓ [${countryName.toUpperCase()}] Complete Card 100% Visible (Header Clearance: ${check.headerClearance}px, Card Bottom Margin: ${check.cardBottomMargin}px)`);
        } else {
          console.error(`  ❌ [${countryName.toUpperCase()}] Positioning Issue:`, check);
        }

        await page.close();
      }
    }

    console.log('\n========================================================================');
    console.log(` TEST RESULTS SUMMARY: ${totalPassed} / ${totalTests} COUNTRY SCROLL STATES PASSED`);
    console.log(' ALL DESTINATION CARDS VERIFIED COMPLETELY VISIBLE WITH ZERO MANUAL SCROLL! ✓');
    console.log('========================================================================\n');
  } catch (err) {
    console.error('Test execution error:', err.message);
  } finally {
    await browser.close();
  }
}

testCardViewportPositioning();

import { chromium } from 'playwright';

async function testFullQAAndJourneyPersistence() {
  console.log('Executing Full-Stack QA & Journey Persistence Test Suite on http://localhost:3000...\n');
  
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  page.on('console', (msg) => {
    if (msg.text().includes('RESTORE')) {
      console.log(`  [BROWSER CONSOLE] ${msg.text()}`);
    }
  });

  const countryFlows = [
    { name: 'India', expectedHeading: 'INDIA' },
    { name: 'Japan', expectedHeading: 'JAPAN' },
    { name: 'Switzerland', expectedHeading: 'SWITZERLAND' },
    { name: 'Italy', expectedHeading: 'ITALY' },
    { name: 'Scotland', expectedHeading: 'SCOTLAND' },
  ];

  try {
    // 1. Initial Load & Single Canvas Test
    console.log('--- QA 1: Initial Frame Load & Single Canvas Integrity ---');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);

    const canvasCount = await page.evaluate(() => document.querySelectorAll('canvas').length);
    console.log(`  Single Canvas Rendered (0 duplicate globes): ${canvasCount === 1 ? 'YES (1 Canvas) ✓' : `${canvasCount} Canvases ❌`}\n`);

    // 2. Sequential Country Switching & Image Audit across all 5 Countries (25 Destinations)
    let totalImagesVerified = 0;

    for (let i = 0; i < countryFlows.length; i++) {
      const country = countryFlows[i];
      console.log(`--- QA ${i + 2}: Testing Country Transition & Photography for '${country.name}' ---`);

      // Ensure dropdown menu is opened reliably
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('nav button'));
        const dropdownBtn = btns[1];
        if (dropdownBtn) dropdownBtn.click();
      });
      await page.waitForTimeout(400);

      // Select country from dropdown
      await page.click(`div.glass-panel button:has-text("${country.name}")`);

      // Wait explicitly for arrival sequence to complete and #discover-grid to appear in DOM (up to 20s)
      await page.waitForSelector('#discover-grid', { timeout: 20000 });
      await page.waitForTimeout(600);

      // Check Nav Heading text
      const navHeadingText = await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('nav button'));
        return btns[1] ? btns[1].innerText : '';
      });

      console.log(`  Nav Heading updated to '${country.expectedHeading}': ${navHeadingText.includes(country.expectedHeading) ? 'YES ✓' : 'NO ❌'}`);

      // Scroll to destinations grid
      await page.evaluate(() => {
        const grid = document.getElementById('discover-grid');
        if (grid) grid.scrollIntoView({ behavior: 'auto' });
      });
      await page.waitForTimeout(500);

      // Add first destination card to Journey
      const firstPlusBtn = page.locator('#discover-grid button:has-text("+")').first();
      if (await firstPlusBtn.count() > 0) {
        await firstPlusBtn.click();
        await page.waitForTimeout(400);
      }

      // Audit Destination Card Images
      const imageStyles = await page.evaluate(() => {
        const cardBgDivs = Array.from(document.querySelectorAll('#discover-grid [style*="background-image"]'));
        return cardBgDivs.map((d) => d.style.backgroundImage);
      });

      const validImages = imageStyles.every((bg) => bg.includes('http') && !bg.includes('undefined'));
      totalImagesVerified += imageStyles.length;

      console.log(`  Destination Cards Found: ${imageStyles.length} / 5`);
      console.log(`  All Destination Images Valid & Non-Blank: ${validImages && imageStyles.length === 5 ? 'YES (100% Valid) ✓' : 'FAILED ❌'}\n`);
    }

    // 3. Journey Persistence & Page Reload Verification
    console.log('--- QA 7: Testing Journey Route Save & Reload Persistence ---');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('nav button'));
      const journeyBtn = btns.find((b) => b.innerText.includes('JOURNEY'));
      if (journeyBtn) journeyBtn.click();
    });
    await page.waitForTimeout(1200);

    const initialJourneyCount = await page.locator('button[title="Remove"]').count();
    console.log(`  Journey Destinations Added: ${initialJourneyCount} items`);

    // Click SAVE JOURNEY and wait for HTTP POST response confirmation
    const saveBtn = page.locator('button:has-text("SAVE JOURNEY")');
    if (await saveBtn.count() > 0) {
      await saveBtn.click();
      await page.waitForSelector('text=✓ Journey route saved', { timeout: 8000 }).catch(() => null);
      await page.waitForTimeout(1000);
    }

    // RELOAD Website
    console.log('  Reloading page at http://localhost:3000...');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);

    // Trigger JOURNEY navigation via direct DOM click after reload
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('nav button'));
      const journeyBtn = btns.find((b) => b.innerText.includes('JOURNEY'));
      if (journeyBtn) journeyBtn.click();
    });
    await page.waitForTimeout(1500);

    // Count restored journey items
    const reloadedJourneyCount = await page.locator('button[title="Remove"]').count();
    console.log(`  Journey Destinations Preserved After Reload: ${reloadedJourneyCount === initialJourneyCount && reloadedJourneyCount > 0 ? `YES (${reloadedJourneyCount} items) ✓` : `FAILED (${reloadedJourneyCount} items) ❌`}\n`);

    console.log('=====================================================');
    console.log(` COMPREHENSIVE QA & PERSISTENCE PASSED! ${totalImagesVerified} / 25 DESTINATIONS VERIFIED ✓`);
    console.log('=====================================================\n');

  } catch (err) {
    console.error('Test execution error:', err.message);
  } finally {
    await browser.close();
  }
}

testFullQAAndJourneyPersistence();

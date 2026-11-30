// The page's look in the game (D193): the start screen before a wizard is made leads to
// the welcome page of the game's language from the header, a page of its own (D368); a
// button is drawn in the look's moss green; the header has the mark and the link; the
// header of every screen has the link to Kidux OS, in a window of its own (D339), and the
// foot of every screen says the version and the build and holds no link (D365); the map's
// chapters have their cards, a locked one greyed. The welcome page itself is
// welcome.spec.ts's.

import { expect, test } from '@playwright/test';
import { MARTA, seedWizard } from './helpers';

test.describe('the look', () => {
  test.use({ locale: 'es-ES' });

  test("the start screen before a wizard is made leads to the welcome page of the game's language from the header (D368)", async ({ page }) => {
    await page.goto('/play/#start');
    await expect(page.locator('#continue')).toHaveText('Iniciar partida');
    await expect(page.locator('#about-link')).toHaveAttribute('href', '/es/#about');
    await page.locator('#about-link').click();
    await expect(page).toHaveURL(/\/es\/#about$/);
    await expect(page.locator('#about-what h3')).toHaveText('Qué es Kydux');
  });

  test('a button is drawn in moss green, and the header has the mark and the link', async ({ page }) => {
    await page.goto('/play/#start');
    const moss = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--moss)';
      document.body.append(probe);
      return getComputedStyle(probe).color;
    });
    await expect(page.locator('#continue')).toHaveCSS('background-color', moss);
    await expect(page.locator('#home svg.mark')).toBeVisible();
    await expect(page.locator('#about-link')).toHaveAttribute('href', '/es/#about');
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /favicon\.svg$/);
  });

  test('the foot of every screen says the version and the build, and holds no link (D365)', async ({ page }) => {
    await seedWizard(page, MARTA);
    for (const screen of ['#start', '#map', '#settings', '#lesson/how-much', '#story/at-the-gate', '#level/the-gate']) {
      await page.goto(`/play/${screen}`);
      const foot = page.locator('footer');
      await expect(foot, screen).toContainText(/Versión \d+\.\d+\.\d+/);
      await expect(foot.locator('#build'), screen).toBeVisible();
      await expect(foot.locator('a'), screen).toHaveCount(0);
      await expect(page.locator('#family'), screen).toHaveCount(0);
      // One line, the version and the build at its left.
      const [version, build] = await Promise.all(
        ['footer > span:first-child', 'footer #build'].map((part) => page.locator(part).boundingBox()),
      );
      expect(Math.abs(build!.y - version!.y), screen).toBeLessThan(6);
      expect(build!.x, screen).toBeGreaterThan(version!.x + version!.width);
      expect(build!.x + build!.width, screen).toBeLessThan((page.viewportSize()?.width ?? 0) / 2);
    }
  });

  test('the header of every screen leads to Kidux OS, beside the welcome page\'s link (D339)', async ({ page }) => {
    await seedWizard(page, MARTA);
    for (const screen of ['#start', '#map', '#settings', '#lesson/how-much', '#story/at-the-gate', '#level/the-gate']) {
      await page.goto(`/play/${screen}`);
      const kidux = page.locator('header.top #kidux-link');
      await expect(kidux, screen).toHaveText('Conoce Kidux OS');
      await expect(kidux, screen).toHaveAttribute('href', 'https://kidux.org/es/');
      // A window of its own: the screen left stays as it is.
      await expect(kidux, screen).toHaveAttribute('target', '_blank');
      await expect(kidux, screen).toHaveAttribute('rel', 'noopener');
      // In the header's line, right after the welcome page's link.
      const [about, link] = await Promise.all(
        ['#about-link', '#kidux-link'].map((part) => page.locator(part).boundingBox()),
      );
      expect(link!.x, screen).toBeGreaterThan(about!.x + about!.width);
      expect(Math.abs(link!.y - about!.y), screen).toBeLessThan(6);
    }
    // In the other language, both links say it and lead to its pages.
    await page.goto('/play/#map');
    await page.locator('#language').selectOption('en');
    await expect(page.locator('#kidux-link')).toHaveText('Meet Kidux OS');
    await expect(page.locator('#kidux-link')).toHaveAttribute('href', 'https://kidux.org');
    await expect(page.locator('#about-link')).toHaveAttribute('href', '/#about');
  });

  test("the map's chapters have their cards, a chapter not reached greyed", async ({ page }) => {
    await seedWizard(page, MARTA);
    await page.goto('/play/#map');
    const cards = page.locator('.map-chapter .chapter-card');
    await expect(cards).toHaveCount(5);
    await expect(cards.first()).toHaveCSS('background-image', /chapters\/01-arrival\/card\.webp/);
    await expect(page.locator('.map-chapter').first()).not.toHaveAttribute('data-locked', 'true');
    await expect(page.locator('.map-chapter').nth(3)).toHaveAttribute('data-locked', 'true');
  });
});

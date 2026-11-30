// On a phone or a tablet the page says the game is made for a computer, from the
// first visit, which opens on the welcome page; closed there, it stays closed in the
// game for the tab, and the other way round (D370). On a computer it says nothing.

import { expect, test } from '@playwright/test';
import { ciTimes } from './support';

test.use({ locale: 'en-US' });

test('on a computer, there is no note about phones', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about-play')).toBeVisible({ timeout: ciTimes(30_000) });
  await expect(page.locator('#handheld-note')).toBeHidden();
  await page.goto('/play/#start');
  await expect(page.locator('#continue')).toBeVisible({ timeout: ciTimes(30_000) });
  await expect(page.locator('#handheld-note')).toHaveCount(0);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 412, height: 839 }, isMobile: true, hasTouch: true });

  test('a first visit says the game is made for a computer, and Got it closes it for the tab', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#about-play')).toBeVisible({ timeout: ciTimes(30_000) });
    await expect(page.locator('#handheld-note')).toBeVisible();
    await expect(page.locator('#handheld-note')).toContainText('made for a computer');
    await page.locator('#handheld-close').click();
    await expect(page.locator('#handheld-note')).toBeHidden();
    await page.reload();
    await expect(page.locator('#about-play')).toBeVisible({ timeout: ciTimes(30_000) });
    await expect(page.locator('#handheld-note')).toBeHidden();
    // Closed on the welcome page, it is closed in the game.
    await page.goto('/play/#start');
    await expect(page.locator('#continue')).toBeVisible({ timeout: ciTimes(30_000) });
    await expect(page.locator('#handheld-note')).toHaveCount(0);
  });

  test('closed in the game, it is closed on the welcome page', async ({ page }) => {
    await page.goto('/play/#start');
    await expect(page.locator('#handheld-note')).toBeVisible({ timeout: ciTimes(30_000) });
    await page.locator('#handheld-close').click();
    await expect(page.locator('#handheld-note')).toHaveCount(0);
    await page.goto('/#about');
    await expect(page.locator('#about-play')).toBeVisible({ timeout: ciTimes(30_000) });
    await expect(page.locator('#handheld-note')).toBeHidden();
  });
});

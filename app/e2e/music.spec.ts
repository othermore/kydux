// The music (D192): it waits for the first gesture on the page, then plays the
// chapter's theme; a story plays it at its loudness and a lesson lower, with the same
// voices (D210); the slider at none silences it, and the settings keep it; ?debug's
// #music lists every theme with two buttons, as a story and as a level, and the voices
// of the one playing, each to turn off and to set by hand (D203), under the theme's time
// and the slider that takes it to another moment (D312), and the movements of a theme
// told in them, each a button (D316).

import { expect, type Page, test } from '@playwright/test';
import { MARTA, seedWizard } from './helpers';
import { ciTimes } from './support';

test.use({ locale: 'en-US' });
test.beforeEach(({ page }) => seedWizard(page, MARTA));

const root = (page: Page) => page.locator('html');

test('the music starts at the first click on the start screen, with the first chapter\'s theme as a story hears it', async ({ page }) => {
  await page.goto('/play/#start');
  await expect(page.locator('#continue')).toBeVisible();
  await expect(root(page)).toHaveAttribute('data-music', 'waiting');
  await page.locator('h1, header').first().click();
  await expect(root(page)).toHaveAttribute('data-music', 'playing', { timeout: ciTimes(10_000) });
  await expect(root(page)).toHaveAttribute('data-music-theme', 'arrival');
  await expect(root(page)).toHaveAttribute('data-music-heard', 'story');
});

test('a lesson plays its chapter\'s theme lower, and a story at its loudness (D210)', async ({ page }) => {
  await page.goto('/play/#lesson/lists');
  await page.locator('h1, header').first().click();
  await expect(root(page)).toHaveAttribute('data-music', 'playing', { timeout: ciTimes(10_000) });
  await expect(root(page)).toHaveAttribute('data-music-theme', 'the-broom');
  await expect(root(page)).toHaveAttribute('data-music-heard', 'level');
  await page.goto('/play/#story/the-flying-lesson');
  await page.locator('h1, header').first().click();
  await expect(root(page)).toHaveAttribute('data-music-heard', 'story', { timeout: ciTimes(10_000) });
  await expect(root(page)).toHaveAttribute('data-music-theme', 'the-broom');
});

test('the slider at none silences the music, and the settings keep it', async ({ page }) => {
  await page.goto('/play/#settings');
  const slider = page.locator('#settings-music');
  await expect(slider).toHaveValue('3');
  await expect(page.locator('#settings-music-said')).toHaveText('3 of 5');
  await slider.fill('0');
  await expect(page.locator('#settings-music-said')).toHaveText('No music');
  await expect(root(page)).toHaveAttribute('data-music', 'off');
  await page.reload();
  await expect(page.locator('#settings-music')).toHaveValue('0');
  await page.locator('#settings-back').click();
  await page.locator('h1, header').first().click();
  await expect(root(page)).toHaveAttribute('data-music', 'off');
});

test('with ?debug, #music lists every theme, two buttons each, and plays the one chosen', async ({ page }) => {
  await page.goto('/play/?debug#music');
  const buttons = page.locator('.themes-list button');
  // Five chapters' themes and the ending's (D313), and no candidate beside one (D209).
  await expect(buttons).toHaveCount(12);
  await expect(page.locator('.themes-list button[data-theme="the-broom"]')).toHaveCount(2);
  await page.locator('.themes-list button[data-theme="the-passages"][data-heard="level"]').click();
  await expect(root(page)).toHaveAttribute('data-music-theme', 'the-passages');
  await expect(root(page)).toHaveAttribute('data-music-heard', 'level');
  await expect(root(page)).toHaveAttribute('data-music', 'playing', { timeout: ciTimes(10_000) });
});

test('a theme playing on #music shows its voices, each to turn off and to set by hand (D203)', async ({ page }) => {
  await page.goto('/play/?debug#music');
  await page.locator('.themes-list button[data-theme="the-broom"][data-heard="story"]').click();
  await expect(root(page)).toHaveAttribute('data-music', 'playing', { timeout: ciTimes(10_000) });
  await expect(page.locator('.themes-mixer li')).toHaveCount(5);
  await expect(page.locator('#themes-mix')).toHaveText('the-broom: every voice as written');
  await page.locator('.themes-mixer input[type="checkbox"][data-voice="strings"]').uncheck();
  await expect(page.locator('#themes-mix')).toHaveText('the-broom: strings off');
  await page.locator('.themes-mixer input[type="range"][data-voice="tune"]').fill('0.5');
  await expect(page.locator('#themes-mix')).toHaveText('the-broom: tune 0.50, strings off');
  await page.locator('#themes-reset').click();
  await expect(page.locator('#themes-mix')).toHaveText('the-broom: every voice as written');
  await expect(page.locator('.themes-mixer input[type="checkbox"][data-voice="strings"]')).toBeChecked();
});

test('a theme playing on #music shows its time, and its slider takes it to another moment (D312)', async ({ page }) => {
  await page.goto('/play/?debug#music');
  await page.locator('.themes-list button[data-theme="the-familiar"][data-heard="story"]').click();
  await expect(root(page)).toHaveAttribute('data-music', 'playing', { timeout: ciTimes(10_000) });
  // Forty-eight bars of three beats at 88 a minute; the theme has just started.
  const seek = page.locator('#themes-seek');
  await expect(seek).toHaveAttribute('max', '98.2');
  await expect(page.locator('#themes-time')).toHaveText(/^\d\.\d s of 98\.2 s, part a$/);
  // The slider let go at the fortieth second: the theme sounds on from there, in its
  // second part.
  await seek.fill('40');
  await expect(page.locator('#themes-time')).toHaveText(/^(39|4\d)\.\d s of 98\.2 s, part b$/);
  expect(Number(await seek.inputValue())).toBeGreaterThanOrEqual(39.8);
  // A voice set by hand stays as set in the moment the theme is taken to.
  await page.locator('.themes-mixer input[type="checkbox"][data-voice="strings"]').uncheck();
  await seek.fill('70');
  await expect(page.locator('#themes-time')).toHaveText(/^(69|7\d)\.\d s of 98\.2 s, part c$/);
  await expect(page.locator('#themes-mix')).toHaveText('the-familiar: strings off');
});

test('a theme told in movements has a button for each on #music, and the one asked for comes in on its own (D316)', async ({
  page,
}) => {
  await page.goto('/play/?debug#music');
  await page.locator('.themes-list button[data-theme="the-truth"][data-heard="story"]').click();
  await expect(root(page)).toHaveAttribute('data-music', 'playing', { timeout: ciTimes(10_000) });
  // The whole theme, every section in order: no movement told, and the slider free.
  await expect(root(page)).not.toHaveAttribute('data-music-movement');
  await expect(page.locator('#themes-time')).toHaveText(/^\d\.\d s of 198\.7 s, part alone$/);
  await expect(page.locator('#themes-seek')).toBeEnabled();
  // Five movements and the whole theme.
  const movements = page.locator('.themes-movements button');
  await expect(movements).toHaveCount(6);
  await expect(movements.nth(2)).toHaveAttribute('data-movement', 'revelation');
  // The revelation asked for: it comes in at the next bar line, with the section that
  // gathers speed, and the whole theme's slider waits.
  await movements.nth(2).click();
  await expect(root(page)).toHaveAttribute('data-music-movement', 'revelation');
  await expect(root(page)).toHaveAttribute('data-music-theme', 'the-truth');
  await expect(page.locator('#themes-time')).toHaveText(/^\d\.\d s of revelation, part rise$/);
  await expect(page.locator('#themes-seek')).toBeDisabled();
  // A voice set by hand stays as set in the movement asked for next.
  await page.locator('.themes-mixer input[type="checkbox"][data-voice="kit"]').uncheck();
  await page.locator('.themes-movements button[data-movement="love"]').click();
  await expect(root(page)).toHaveAttribute('data-music-movement', 'love');
  await expect(page.locator('#themes-time')).toHaveText(/^\d\.\d s of love, part glory$/);
  await expect(page.locator('#themes-mix')).toHaveText('the-truth: kit off');
  // The whole theme again: from its first section, the slider free.
  await page.locator('.themes-movements button[data-movement=""]').click();
  await expect(root(page)).not.toHaveAttribute('data-music-movement');
  await expect(page.locator('#themes-time')).toHaveText(/^\d\.\d s of 198\.7 s, part alone$/);
  await expect(page.locator('#themes-seek')).toBeEnabled();
});

test("with ?debug, #music plays the broom's wind six ways, and its mixer of three voices says each one changed (D243)", async ({
  page,
}) => {
  await page.goto('/play/?debug#music');
  await expect(page.locator('.themes-wind button[data-wind]')).toHaveCount(6);
  for (const voice of ['air', 'whistle', 'rest']) {
    await expect(page.locator(`.themes-wind input[type="checkbox"][data-wind-voice="${voice}"]`)).toHaveCount(1);
    await expect(page.locator(`.themes-wind input[type="range"][data-wind-voice="${voice}"]`)).toHaveCount(1);
  }
  // As written, the owner's mix: the three voices on, the air at 1.1 and the rest at 0.5.
  for (const [voice, volume] of [['air', '1.1'], ['whistle', '1'], ['rest', '0.5']] as const) {
    await expect(page.locator(`.themes-wind input[type="checkbox"][data-wind-voice="${voice}"]`)).toBeChecked();
    await expect(page.locator(`.themes-wind input[type="range"][data-wind-voice="${voice}"]`)).toHaveValue(volume);
  }
  await expect(page.locator('#wind-mix')).toHaveText("The broom's wind: every voice as written");
  await page.locator('.themes-wind button[data-wind="flight"]').click();
  await page.locator('.themes-wind input[type="checkbox"][data-wind-voice="whistle"]').uncheck();
  await expect(page.locator('#wind-mix')).toHaveText("The broom's wind: whistle off");
  await page.locator('.themes-wind input[type="range"][data-wind-voice="rest"]').fill('1');
  await expect(page.locator('#wind-mix')).toHaveText("The broom's wind: whistle off, rest 1.00");
  await page.locator('.themes-wind input[type="checkbox"][data-wind-voice="rest"]').uncheck();
  await expect(page.locator('#wind-mix')).toHaveText("The broom's wind: whistle off, rest off");
  await page.locator('#wind-reset').click();
  await expect(page.locator('#wind-mix')).toHaveText("The broom's wind: every voice as written");
});

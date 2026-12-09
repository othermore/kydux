// The two lists over the editor (D346): Tienes, what the program has, and Por encontrar,
// what is to find, read from the code half a second after the last key, over the editor
// of every level, the first too; none in a lesson's code box. A chip pressed writes its
// word in the program (D375).

import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';
import { MARTA, seedWizard, skipGuide } from './helpers';
import { ciTimes } from './support';

const SHOTS = fileURLToPath(new URL('./shots/lists/', import.meta.url));

test.use({ locale: 'es-ES', viewport: { width: 1280, height: 800 } });
test.beforeEach(({ page }) => seedWizard(page, MARTA));

async function open(page: Page, id: string): Promise<void> {
  await page.goto(`/play/#level/${id}`);
  await page.locator('#start').click();
  await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
}

const have = (page: Page) => page.locator('#have-chips .chip');
const toFind = (page: Page) => page.locator('#find-chips .chip');

test('the fallen book: wizard given, tesoro kept from the given line, nothing left to find', async ({ page }) => {
  await open(page, 'the-fallen-book');
  await expect(page.locator('#have .program-list-title')).toHaveText('Tienes');
  await expect(have(page)).toHaveCount(2);
  await expect(have(page).nth(0)).toHaveAttribute('data-name', 'wizard');
  await expect(have(page).nth(0)).toHaveClass(/given/);
  await expect(have(page).nth(1)).toHaveAttribute('data-name', 'tesoro');
  await expect(have(page).nth(1)).toHaveClass(/own/);
  await expect(have(page).nth(1)).toHaveAttribute('data-thing', 'book');
  // Por encontrar is empty, and gone with its title: Tienes takes the whole width.
  await expect(page.locator('#to-find')).toBeHidden();
  await page.locator('.workbench').screenshot({ path: `${SHOTS}the-fallen-book.png` });
});

test('the lost book: "book" to find until a line keeps it, a chip added half a second after its line', async ({
  page,
}) => {
  await open(page, 'the-lost-book');
  await expect(page.locator('#to-find .program-list-title')).toHaveText('Por encontrar');
  await expect(toFind(page)).toHaveCount(1);
  await expect(toFind(page).first()).toContainText('"book"');
  await expect(have(page)).toHaveCount(1);
  await page.locator('.workbench').screenshot({ path: `${SHOTS}the-lost-book.png` });
  // A line typed: its chip comes half a second after the last key, not before.
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('mi_libro = wizard.find_nearest("book")');
  const typedAt = Date.now();
  await expect(page.locator('#have-chips [data-name="mi_libro"]')).toBeVisible();
  expect(Date.now() - typedAt).toBeGreaterThanOrEqual(400);
  await expect(page.locator('#have-chips [data-name="mi_libro"]')).toHaveAttribute('data-thing', 'book');
  await expect(page.locator('#to-find')).toBeHidden();
  // The line deleted: the chip goes, and "book" is to find again.
  await page.keyboard.press('Shift+Home');
  await page.keyboard.press('Delete');
  await expect(page.locator('#have-chips [data-name="mi_libro"]')).toHaveCount(0);
  await expect(toFind(page)).toHaveCount(1);
});

test('a number written by hand shows its value; a row with more chips than fit scrolls to the one added', async ({
  page,
}) => {
  await open(page, 'the-reading-room');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+A');
  const names = Array.from({ length: 14 }, (_, index) => `numero_${index} = ${index}`);
  await page.keyboard.insertText(names.join('\n'));
  await expect(page.locator('#have-chips [data-name="numero_13"]')).toHaveAttribute('data-value', '13');
  const strip = page.locator('#have .chips-strip');
  await expect(strip).toHaveAttribute('data-scrolls', 'true');
  await expect(page.locator('#have .chips-scroll.before')).toHaveAttribute('aria-label', 'Ver las anteriores');
  await expect(page.locator('#have .chips-scroll.after')).toHaveAttribute('aria-label', 'Ver las siguientes');
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('ultimo = 99');
  const added = page.locator('#have-chips [data-name="ultimo"]');
  await expect(added).toBeInViewport();
  const inStrip = await added.evaluate((chip) => {
    const list = chip.closest('.chips') as HTMLElement;
    const a = chip.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    return a.left >= b.left - 1 && a.right <= b.right + 1;
  });
  expect(inStrip).toBe(true);
  await page.locator('.workbench').screenshot({ path: `${SHOTS}scrolled.png` });
});

test('a chip of Tienes writes its name in the program, and a dot after it offers its methods (D375)', async ({
  page,
}) => {
  await open(page, 'the-fallen-book');
  const lines = page.locator('.cm-line');
  // Before the child puts the cursor anywhere, the name takes a line of its own.
  await have(page).nth(1).click();
  await expect(lines.filter({ hasText: /^tesoro$/ })).toHaveCount(1);
  await expect(page.locator('#notebook')).toBeHidden();
  await expect(page.locator('.cm-content')).toBeFocused();
  await page.keyboard.type('.');
  const offered = page.locator('.cm-tooltip-autocomplete');
  await expect(offered).toBeVisible();
  await expect(offered).toContainText('reveal');
  await page.keyboard.press('Escape');
  // Where a value stands, it is written at the cursor.
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('otro = ');
  await have(page).nth(0).click();
  await expect(lines.filter({ hasText: /^otro = wizard$/ })).toHaveCount(1);
  // At the end of a line that says something whole, on a line of its own after it.
  await have(page).nth(0).click();
  await expect(lines.filter({ hasText: /^wizard$/ })).toHaveCount(1);
  await expect(page.locator('#notebook')).toBeHidden();
});

test('a chip of Por encontrar writes its search word in quotes where the cursor is (D375)', async ({ page }) => {
  await open(page, 'the-lost-book');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.press('Enter');
  // The editor closes the parenthesis; the word goes between the two.
  await page.keyboard.type('mi_libro = wizard.find_nearest(');
  await toFind(page).first().click();
  await expect(page.locator('.cm-line').filter({ hasText: /^mi_libro = wizard\.find_nearest\("book"\)$/ })).toHaveCount(1);
  await expect(page.locator('#notebook')).toBeHidden();
  await expect(page.locator('#have-chips [data-name="mi_libro"]')).toHaveAttribute('data-thing', 'book');
  await expect(page.locator('#to-find')).toBeHidden();
});

test("a chip of a function writes its call, the cursor between its parentheses (D375)", async ({ page }) => {
  await open(page, 'the-check');
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText('def volver(lejos):\n    wizard.wait()\n');
  await page.keyboard.press('ControlOrMeta+End');
  const chip = page.locator('#have-chips [data-name="volver"]');
  await expect(chip).toBeVisible();
  await chip.click();
  await page.keyboard.type('3');
  await expect(page.locator('.cm-line').filter({ hasText: /^volver\(3\)$/ })).toHaveCount(1);
});

test("the first level has the lists, wizard alone in Tienes (D375); a lesson's code box has none", async ({ page }) => {
  // The first level opens the screen's guide before its card.
  await page.goto('/play/#level/the-gate');
  await skipGuide(page);
  await page.locator('#start').click();
  await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
  await expect(page.locator('#have .program-list-title')).toHaveText('Tienes');
  await expect(have(page)).toHaveCount(1);
  await expect(have(page).first()).toHaveAttribute('data-name', 'wizard');
  await expect(page.locator('#to-find')).toBeHidden();
  // The program is empty: the name is written on its first line, and a dot offers what
  // the level teaches of the wizard.
  await have(page).first().click();
  await expect(page.locator('.cm-line').filter({ hasText: /^wizard$/ })).toHaveCount(1);
  await page.keyboard.type('.');
  await expect(page.locator('.cm-tooltip-autocomplete')).toBeVisible();
  await page.locator('.workbench').screenshot({ path: `${SHOTS}the-gate.png` });
  // The whole lesson, whose first page has a block to run (D379).
  await page.goto('/play/#lesson/a-name-for-a-value/whole');
  await expect(page.locator('.lesson-run')).toHaveCount(1);
  await expect(page.locator('#program-lists')).toHaveCount(0);
});

test('the check: its brooms to find, in Spanish', async ({ page }) => {
  await open(page, 'the-check');
  await expect(page.locator('#have-chips [data-name="escobas"]')).toHaveAttribute('data-thing', '[broom]');
  await expect(page.locator('#have-chips [data-name="escoba"]')).toHaveAttribute('data-thing', 'broom');
  await page.locator('.workbench').screenshot({ path: `${SHOTS}the-check.png` });
});

test('at 900 by 600, the search word of a chip to find is read whole', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 600 });
  await open(page, 'the-lost-book');
  const name = page.locator('#find-chips .chip-name').first();
  await expect(name).toHaveText('"book"');
  expect(await name.evaluate((word) => word.scrollWidth <= word.clientWidth)).toBe(true);
});

test('the lists at 900 by 600, in one row each', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 600 });
  await open(page, 'the-check');
  await expect(have(page).first()).toBeVisible();
  const rows = await page.locator('#program-lists').evaluate((lists) => lists.getBoundingClientRect().height);
  expect(rows).toBeLessThan(60);
  await page.locator('.workbench').screenshot({ path: `${SHOTS}the-check-900x600.png` });
});

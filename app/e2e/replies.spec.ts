// A lesson read short, and its replies when a run fails (D379 to D383): the pilot of
// chapters 1 and 2. Each test plays a new game, Marta's, in Spanish, the first guide seen
// and the later steps of the guide seen too but where a test is about them, the tips off.

import { type BrowserContext, type Browser, expect, type Page, test } from '@playwright/test';
import { doLessonTest, MARTA, readLessonsLong, TIPS_OFF } from './helpers';

const LATER = ['again', 'restart', 'timeline', 'hint', 'have', 'to_find'];

/** A new game's page, in Spanish: Marta's wizard, the first guide seen, the later steps
 * seen unless `guides` says which, and `more` of the document. */
async function newGame(
  browser: Browser,
  { guides = LATER, more = {} }: { guides?: string[]; more?: object } = {},
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ locale: 'es-ES' });
  const kept = JSON.stringify({ version: 1, wizard: MARTA, guided: true, guides, ...more });
  await context.addInitScript(
    ({ kept, tips }) => {
      if (!localStorage.getItem('kydux.games') && !localStorage.getItem('kydux.progress')) {
        localStorage.setItem('kydux.progress', kept);
      }
      localStorage.setItem(tips, '1');
    },
    { kept, tips: TIPS_OFF },
  );
  return { context, page: await context.newPage() };
}

test.describe("a lesson's short form (D379)", () => {
  test('the first lesson opens as its short form, whose block is run before the button goes on', async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await page.goto('/play/#lesson/what-a-program-is');
    // One page, titled as the lesson (D386), with no count and no Back.
    await expect(page.locator('.lesson-page h1')).toHaveText('Qué es un programa');
    await expect(page.locator('#lesson-page')).toHaveCount(0);
    await expect(page.locator('#lesson-back')).toHaveCount(0);
    await expect(page.locator('#lesson-next')).toHaveCount(0);
    await expect(page.locator('#lesson-try')).toHaveText('¡A jugar!');
    await expect(page.locator('#lesson-whole')).toHaveText('Leer la lección entera');
    await expect(page.locator('#lesson-whole')).toHaveAttribute('href', '#lesson/what-a-program-is/whole');
    await expect(page.locator('.lesson-run')).toHaveCount(1);
    // Its block asked for before the button goes on (D354).
    await page.locator('#lesson-try').click();
    await expect(page.locator('.lesson-asked')).toBeVisible();
    await expect(page).toHaveURL(/#lesson\/what-a-program-is$/);
    await doLessonTest(page);
    await page.locator('#lesson-try').click();
    await expect(page).toHaveURL(/#level\/the-gate$/);
    // The lesson is read, and no test of the whole lesson's pages is kept.
    const lesson = await page.evaluate(() => {
      const game = localStorage.getItem(`kydux.game.${localStorage.getItem('kydux.current')}`);
      return game ? (JSON.parse(game) as { lessons: Record<string, unknown> }).lessons['what-a-program-is'] : null;
    });
    expect(lesson).toEqual({ read: true });
    await context.close();
  });

  test('the whole lesson, one press away, lets the child go on without running its blocks', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await page.goto('/play/#lesson/what-a-program-is');
    await page.locator('#lesson-whole').click();
    await expect(page).toHaveURL(/#lesson\/what-a-program-is\/whole$/);
    await expect(page.locator('#lesson-page')).toHaveText('Página 1 de 3');
    await page.locator('#lesson-next').click();
    await expect(page.locator('#lesson-page')).toHaveText('Página 2 de 3');
    await page.locator('#lesson-next').click();
    await expect(page.locator('#lesson-page')).toHaveText('Página 3 de 3');
    await expect(page.locator('.lesson-run')).toHaveCount(1);
    // A reading the child chose asks for no block.
    await page.locator('#lesson-try').click();
    await expect(page).toHaveURL(/#level\/the-gate$/);
    await context.close();
  });

  test('with long lessons the same address opens the whole lesson, which asks for each block', async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await page.goto('/play/#settings');
    await page.locator('#settings-lessons').selectOption('long');
    await page.goto('/play/#lesson/what-a-program-is');
    await expect(page.locator('#lesson-page')).toHaveText('Página 1 de 3');
    await expect(page.locator('#lesson-whole')).toHaveCount(0);
    await page.locator('#lesson-next').click();
    await page.locator('#lesson-next').click();
    await expect(page.locator('#lesson-page')).toHaveText('Página 3 de 3');
    await page.locator('#lesson-try').click();
    await expect(page.locator('.lesson-asked')).toBeVisible();
    await expect(page.locator('#lesson-page')).toHaveText('Página 3 de 3');
    await doLessonTest(page);
    await page.locator('#lesson-try').click();
    await expect(page).toHaveURL(/#level\/the-gate$/);
    await context.close();
  });

  test('a game kept without a length reads short, and its settings say so', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await page.goto('/play/#lesson/words');
    await expect(page.locator('.lesson-page h1')).toHaveText('Palabras');
    await expect(page.locator('#lesson-page')).toHaveCount(0);
    await expect(page.locator('#lesson-try')).toHaveText('¡A jugar!');
    await page.goto('/play/#settings');
    await expect(page.locator('#settings-lessons')).toHaveValue('short');
    await context.close();
  });

  test('a game that reads long, seeded so, reads the whole lesson (the helper of the specs)', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await readLessonsLong(context);
    await page.goto('/play/#lesson/what-a-program-is');
    await expect(page.locator('#lesson-page')).toHaveText('Página 1 de 3');
    await context.close();
  });

  test('a lesson with no short form is read whole, and asks for its blocks, in a game that reads short (D384)', async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await page.goto('/play/#lesson/where-i-am');
    await expect(page.locator('#lesson-page')).toHaveText(/^Página 1 de \d$/);
    await expect(page.locator('#lesson-whole')).toHaveCount(0);
    while ((await page.locator('.lesson-run').count()) === 0) await page.locator('#lesson-next').click();
    await page.locator('#lesson-next, #lesson-try').first().click();
    await expect(page.locator('.lesson-asked')).toBeVisible();
    await context.close();
  });
});

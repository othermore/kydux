// A lesson's reply to a failed run in a window over the scene (D406 to D408). In a game
// that has seen the later steps of the guide, with the window let open by itself (the
// specs' key taken away): a first reply opens it, its heading saying what the run was,
// the screen dimmed but the window and the answer; it closes by its button, by Escape and
// by a click outside, and the editor takes the keys; the same failure again leaves it
// closed, and the button under the answer opens it; the third run the same way opens it
// with the lesson and the screen's help; another failure opens it with another help; a
// level not won yet lights the goals' box too; a level to fix run as given says so; another
// language draws it again, open; at 1024 by 700 the longest reply is read to its end; a run
// that nothing answers opens nothing. The pictures of each case land in shots/window/.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { type Browser, type BrowserContext, expect, type Page, test } from '@playwright/test';
import { GUIDES_OFF, MARTA, TIPS_OFF } from './helpers';
import { ciTimes } from './support';

const LATER = ['again', 'restart', 'timeline', 'hint', 'lost', 'have', 'to_find'];

/** A game of Marta's in Spanish, the first guide and the later steps seen, the tips off and
 * the window let open by itself; or a new one, which has seen nothing. */
async function game(
  browser: Browser,
  { seen = true, viewport = { width: 1280, height: 800 } }: { seen?: boolean; viewport?: { width: number; height: number } } = {},
): Promise<{ context: BrowserContext; page: Page; errors: string[] }> {
  const context = await browser.newContext({ locale: 'es-ES', viewport });
  const kept = JSON.stringify({ version: 1, wizard: MARTA, ...(seen ? { guided: true, guides: LATER } : {}) });
  await context.addInitScript(
    ({ kept, tips, guidesOff }) => {
      if (!localStorage.getItem('kydux.games') && !localStorage.getItem('kydux.progress')) {
        localStorage.setItem('kydux.progress', kept);
      }
      localStorage.setItem(tips, '1');
      localStorage.removeItem(guidesOff);
    },
    { kept, tips: TIPS_OFF, guidesOff: GUIDES_OFF },
  );
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return { context, page, errors };
}

/** A wrong program of a level, as its file under wrong/ holds it. */
function wrong(level: string, name: string): string {
  const path = fileURLToPath(new URL(`../../content/levels/${level}/wrong/${name}.py`, import.meta.url));
  return readFileSync(path, 'utf8').trimEnd();
}

/** A reply's words in Spanish, as content/ has them. */
function replyWords(lesson: string, id: string): { title: string; text: string; code?: string; after?: string } {
  const path = fileURLToPath(new URL(`../../content/lessons/${lesson}/replies.es.json`, import.meta.url));
  return (JSON.parse(readFileSync(path, 'utf8')) as { replies: Record<string, { title: string; text: string }> }).replies[
    id
  ] as { title: string; text: string };
}

/** A level opened and ready to run, at speed 4. */
async function open(page: Page, id: string): Promise<void> {
  await page.goto(`/play/#level/${id}`);
  await page.locator('#start').click({ timeout: ciTimes(60_000) });
  await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
  await page.locator('#speed').selectOption('4');
}

/** The child's code typed and run, `code` null for the program as it is, until this run's
 * answer is shown; an open window is closed first, by Escape. */
async function run(page: Page, code: string | null): Promise<void> {
  if (await page.locator('#reply-window').isVisible()) await page.keyboard.press('Escape');
  await expect(page.locator('#reply-window')).toHaveCount(0);
  if (code !== null) {
    await page.locator('.cm-content').click();
    await page.keyboard.press('ControlOrMeta+A');
    if (code === '') await page.keyboard.press('Delete');
    else await page.keyboard.insertText(code);
  }
  const card = page.locator('section.outcome');
  await card.evaluate((node) => {
    node.dataset.kind = 'before';
  });
  await page.locator('#run').click();
  await expect(card).not.toHaveAttribute('data-kind', 'before', { timeout: ciTimes(30_000) });
  await expect(card).toBeVisible({ timeout: ciTimes(30_000) });
}

/** Whether a part of the screen is lit: a ring 4 pixels round it. */
async function lit(page: Page, target: string): Promise<boolean> {
  const box = await page.locator(target).boundingBox();
  const spots = await page
    .locator('.reply-dim .guide-spot')
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()).map(({ x, y }) => ({ x, y })));
  return Boolean(box && spots.some((spot) => Math.abs(spot.x + 4 - box.x) < 2 && Math.abs(spot.y + 4 - box.y) < 2));
}

/** What a click at a point of the window falls on: the dim, the reply's window, or else. */
function hit(page: Page, x: number, y: number): Promise<string> {
  return page.evaluate(
    ([x, y]) => {
      const found = document.elementFromPoint(x, y);
      if (found?.closest('#reply-window')) return 'window';
      if (found?.closest('.reply-dim')) return 'dim';
      return found?.tagName ?? 'nothing';
    },
    [x, y] as const,
  );
}

const replyBox = (page: Page) => page.locator('#reply-window');

test.describe("a lesson's reply in its window (D406 to D408)", () => {
  test('opens by itself at a first reply, lit with the answer, and closes three ways, the editor taking the keys', async ({
    browser,
  }) => {
    const { context, page, errors } = await game(browser);
    await open(page, 'by-the-statues');
    await run(page, wrong('by-the-statues', 'one_equals'));
    const words = replyWords('true-or-false', 'two_equals');
    await expect(replyBox(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(page.locator('#reply-heading')).toHaveText('Tu programa ha fallado');
    await expect(replyBox(page)).toHaveAttribute('aria-labelledby', 'reply-heading');
    await expect(replyBox(page).locator('.reply-from')).toHaveText('De la lección «Verdadero o falso»');
    await expect(replyBox(page).locator('.reply-title')).toHaveText(words.title);
    await expect(replyBox(page).locator('.reply-code')).toHaveText(words.code ?? '');
    await expect(page.locator('#reply-close')).toBeFocused();
    // Under the code, the game's sentence alone and the button to the help.
    await expect(page.locator('section.outcome .reply-title')).toHaveCount(0);
    await expect(page.locator('section.outcome #reply-open')).toHaveText('Ver la ayuda otra vez');
    // The window and the answer lit, the goals' box not; the rest dimmed, under a layer
    // that takes the clicks.
    expect(await lit(page, '#reply-window')).toBe(true);
    expect(await lit(page, 'section.outcome')).toBe(true);
    expect(await lit(page, '.goals-slot')).toBe(false);
    const runButton = await page.locator('#run').boundingBox();
    expect(await hit(page, runButton!.x + 10, runButton!.y + 10)).toBe('dim');
    const box = await replyBox(page).boundingBox();
    expect(await hit(page, box!.x + box!.width / 2, box!.y + 20)).toBe('window');
    await page.screenshot({ path: 'e2e/shots/window/1-failed.png' });

    // By its button.
    await page.locator('#reply-close').click();
    await expect(replyBox(page)).toHaveCount(0);
    await expect(page.locator('.reply-dim')).toHaveCount(0);
    await expect(page.locator('.cm-content')).toBeFocused();
    // By Escape.
    await page.locator('#reply-open').click();
    await expect(replyBox(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(replyBox(page)).toHaveCount(0);
    await expect(page.locator('.cm-content')).toBeFocused();
    // By a click outside it, which does nothing else: Run is not pressed under it.
    await page.locator('#reply-open').click();
    await expect(replyBox(page)).toBeVisible();
    await page.mouse.click(runButton!.x + 10, runButton!.y + 10);
    await expect(replyBox(page)).toHaveCount(0);
    await expect(page.locator('section.outcome')).toHaveAttribute('data-kind', 'error');
    await expect(page.locator('.cm-content')).toBeFocused();
    await page.screenshot({ path: 'e2e/shots/window/2-card-closed.png' });
    expect(errors).toEqual([]);
    await context.close();
  });

  test('the same failure leaves it closed, the third opens it with the lesson and the screen, and another failure opens it', async ({
    browser,
  }) => {
    const { context, page, errors } = await game(browser);
    await open(page, 'by-the-statues');
    const oneEquals = wrong('by-the-statues', 'one_equals');
    await run(page, oneEquals);
    await expect(replyBox(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(replyBox(page).locator('#stuck-lesson')).toHaveCount(0);
    // The second time the same way: closed, behind the button.
    await run(page, oneEquals);
    await page.waitForTimeout(1500);
    await expect(replyBox(page)).toHaveCount(0);
    await page.locator('#reply-open').click();
    await expect(replyBox(page)).toBeVisible();
    // The third: open by itself, with the lesson and the screen's help in it.
    await run(page, oneEquals);
    await expect(replyBox(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(replyBox(page).locator('#stuck-lesson')).toHaveText('¿Repasamos la lección?');
    await expect(replyBox(page).locator('#stuck-lesson')).toHaveAttribute('href', '#lesson/if/from/by-the-statues');
    await expect(replyBox(page).locator('#stuck-screen')).toHaveText('¿Repasamos la pantalla?');
    await expect(page.locator('section.outcome #stuck-lesson')).toHaveCount(0);
    await page.screenshot({ path: 'e2e/shots/window/3-third-run.png' });
    // The screen's help opens from it, the window closed.
    await replyBox(page).locator('#stuck-screen').click();
    await expect(replyBox(page)).toHaveCount(0);
    await expect(page.locator('.guide')).toHaveAttribute('data-step', 'lost', { timeout: ciTimes(10_000) });
    await page.locator('#guide-skip').click();
    // A failure of another kind opens it, with another help.
    await run(page, wrong('by-the-statues', 'no_colon'));
    await expect(replyBox(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(replyBox(page).locator('.reply-title')).toHaveText(replyWords('if', 'colon').title);
    await expect(page.locator('#reply-heading')).toHaveText('Tu programa ha fallado');
    expect(errors).toEqual([]);
    await context.close();
  });

  test('a level not won yet says so and lights the goals; a level to fix run as given says so', async ({ browser }) => {
    const { context, page, errors } = await game(browser);
    await open(page, 'by-the-statues');
    await run(page, wrong('by-the-statues', 'the_walk_alone'));
    await expect(replyBox(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(page.locator('#reply-heading')).toHaveText('Todavía no lo has conseguido');
    expect(await lit(page, '.goals-slot')).toBe(true);
    expect(await lit(page, 'section.outcome')).toBe(true);
    // The window at the scene's foot, the goals' box whole above it.
    const goals = (await page.locator('.goals-slot').boundingBox())!;
    expect((await replyBox(page).boundingBox())!.y).toBeGreaterThanOrEqual(goals.y + goals.height);
    await page.screenshot({ path: 'e2e/shots/window/4-not-yet.png' });
    // Over the notebook, which covers the goals' box, the window lights no box.
    await page.keyboard.press('Escape');
    await page.locator('#notebook-open').click();
    await page.locator('#reply-open').click();
    await expect(replyBox(page)).toBeVisible();
    expect(await lit(page, '.goals-slot')).toBe(false);
    await page.keyboard.press('Escape');
    await page.locator('#notebook-open').click();
    await open(page, 'the-check');
    await run(page, null);
    await expect(replyBox(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(page.locator('#reply-heading')).toHaveText('Este programa hay que arreglarlo');
    expect(await lit(page, '.goals-slot')).toBe(false);
    await page.screenshot({ path: 'e2e/shots/window/5-given.png' });
    expect(errors).toEqual([]);
    await context.close();
  });

  test('another language draws it again, open', async ({ browser }) => {
    const { context, page, errors } = await game(browser);
    await open(page, 'by-the-statues');
    await run(page, wrong('by-the-statues', 'one_equals'));
    await expect(page.locator('#reply-heading')).toHaveText('Tu programa ha fallado', { timeout: ciTimes(10_000) });
    await page.locator('#language').selectOption('en');
    await expect(page.locator('#reply-heading')).toHaveText('Your program has failed');
    await expect(replyBox(page).locator('.reply-from')).toHaveText('From the lesson “True or false”');
    await expect(page.locator('#reply-close')).toHaveText('Got it');
    await expect(page.locator('.reply-dim')).toHaveCount(1);
    expect(errors).toEqual([]);
    await context.close();
  });

  test('at 1024 by 700 the longest reply opens at its top and is read to its end', async ({ browser }) => {
    const { context, page, errors } = await game(browser, { viewport: { width: 1024, height: 700 } });
    await open(page, 'the-dark-room');
    await run(page, wrong('the-dark-room', 'x_and_y_swapped'));
    await expect(replyBox(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(replyBox(page).locator('.reply-title')).toHaveText(replyWords('the-two-coordinates', 'computed').title);
    expect(await replyBox(page).evaluate((node) => node.scrollTop)).toBe(0);
    await page.screenshot({ path: 'e2e/shots/window/6-1024x700.png' });
    await replyBox(page).evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });
    const room = (await replyBox(page).boundingBox())!;
    expect(room.y).toBeGreaterThanOrEqual(0);
    expect(room.y + room.height).toBeLessThanOrEqual(700);
    for (const part of ['.reply-text', '#reply-read', '#reply-close']) {
      const box = (await page.locator(part).boundingBox())!;
      expect(box.y + box.height, part).toBeLessThanOrEqual(room.y + room.height + 1);
    }
    const last = (await replyBox(page).locator('.reply-text > *').last().boundingBox())!;
    expect(last.y).toBeGreaterThanOrEqual(room.y - 1);
    await page.screenshot({ path: 'e2e/shots/window/7-1024x700-end.png' });
    expect(errors).toEqual([]);
    await context.close();
  });

  test('a run that nothing answers opens nothing, and the card offers what a child stuck is offered', async ({ browser }) => {
    const { context, page, errors } = await game(browser);
    await open(page, 'the-corridor');
    const oneShort = 'wizard.move_down()\nwizard.move_down()\nwizard.move_down()\nwizard.move_left()';
    await run(page, oneShort);
    await run(page, oneShort);
    await page.waitForTimeout(1500);
    await expect(replyBox(page)).toHaveCount(0);
    await expect(page.locator('#reply-open')).toHaveCount(0);
    await expect(page.locator('section.outcome #stuck-lesson')).toBeVisible();
    await expect(page.locator('section.outcome #stuck-screen')).toBeVisible();
    expect(errors).toEqual([]);
    await context.close();
  });
});

test.describe('the guide comes first (D407)', () => {
  test("in a new game, the first failed run opens the guide's steps and no window; the next the same way opens it", async ({
    browser,
  }) => {
    const { context, page, errors } = await game(browser, { seen: false });
    await page.goto('/play/#level/the-gate');
    await page.locator('#guide-skip').click({ timeout: ciTimes(60_000) });
    await page.locator('#start').click();
    await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
    await page.locator('#speed').selectOption('4');
    await run(page, '');
    await expect(page.locator('.guide')).toHaveAttribute('data-step', 'again', { timeout: ciTimes(10_000) });
    await page.screenshot({ path: 'e2e/shots/window/8-guide-first.png' });
    await page.locator('#guide-skip').click();
    await page.waitForTimeout(1000);
    await expect(replyBox(page)).toHaveCount(0);
    await expect(page.locator('#reply-open')).toBeVisible();
    await page.screenshot({ path: 'e2e/shots/window/9-after-the-guide.png' });
    await run(page, '');
    await expect(replyBox(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(page.locator('.guide')).toHaveCount(0);
    expect(errors).toEqual([]);
    await context.close();
  });
});

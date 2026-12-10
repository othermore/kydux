// A lesson read short, and its replies when a run fails (D379 to D383, D389, D392 to
// D396), in every chapter of the course. Each test plays a new game, Marta's, in Spanish
// unless it says otherwise, the first guide seen and the later steps of the guide seen too but where a
// test is about them, the tips off. A reply is read in its window over the scene (D406),
// opened by the button under the answer: the key that keeps the later steps off in the
// other specs keeps the window from opening by itself too, and is set but where a test is
// about the later steps.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { type BrowserContext, type Browser, expect, type Page, test } from '@playwright/test';
import { doLessonTest, GUIDES_OFF, MARTA, readLessonsLong, shown, TIPS_OFF } from './helpers';
import { ciTimes } from './support';

const LATER = ['again', 'restart', 'timeline', 'hint', 'lost', 'have', 'to_find'];

/** A new game's page, in Spanish unless `locale` says: Marta's wizard, the first guide
 * seen, the later steps seen unless `guides` says which, and `more` of the document; the
 * specs' key set, which keeps the later steps and a reply's window from opening by
 * themselves, unless `off` is false, as a game has them; the tips off. */
async function newGame(
  browser: Browser,
  {
    guides = LATER,
    more = {},
    locale = 'es-ES',
    off = true,
  }: { guides?: string[]; more?: object; locale?: string; off?: boolean } = {},
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ locale });
  const kept = JSON.stringify({ version: 1, wizard: MARTA, guided: true, guides, ...more });
  await context.addInitScript(
    ({ kept, tips, guidesOff, off }) => {
      if (!localStorage.getItem('kydux.games') && !localStorage.getItem('kydux.progress')) {
        localStorage.setItem('kydux.progress', kept);
      }
      localStorage.setItem(tips, '1');
      if (off) localStorage.setItem(guidesOff, '1');
      else localStorage.removeItem(guidesOff);
    },
    { kept, tips: TIPS_OFF, guidesOff: GUIDES_OFF, off },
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
    // Every lesson of the course has a short form (D392): the page is served a course in
    // which where-i-am has none.
    await context.route(/\/content\/course\.json(\?|$)/, async (route) => {
      const course = (await (await route.fetch()).json()) as { shorts: string[] };
      course.shorts = course.shorts.filter((id) => id !== 'where-i-am');
      await route.fulfill({ json: course });
    });
    await page.goto('/play/#lesson/where-i-am');
    await expect(page.locator('#lesson-page')).toHaveText(/^Página 1 de \d$/);
    await expect(page.locator('#lesson-whole')).toHaveCount(0);
    while ((await page.locator('.lesson-run').count()) === 0) await page.locator('#lesson-next').click();
    await page.locator('#lesson-next, #lesson-try').first().click();
    await expect(page.locator('.lesson-asked')).toBeVisible();
    await context.close();
  });
});

/** A reply's words, in Spanish unless `lang` says, as content/ has them. */
function replyWords(
  lesson: string,
  id: string,
  lang = 'es',
): { title: string; text: string; code?: string; after?: string } {
  const path = fileURLToPath(new URL(`../../content/lessons/${lesson}/replies.${lang}.json`, import.meta.url));
  return (JSON.parse(readFileSync(path, 'utf8')) as { replies: Record<string, { title: string; text: string }> })
    .replies[id] as { title: string; text: string; code?: string; after?: string };
}

/** A level opened and ready to run, at speed 4. */
async function open(page: Page, id: string): Promise<void> {
  await page.goto(`/play/#level/${id}`);
  await page.locator('#start').click();
  await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
  await page.locator('#speed').selectOption('4');
}

/** The child's code typed and run, until this run's answer is shown; a reply's window
 * open is closed first, as Escape closes it. */
async function run(page: Page, code: string): Promise<void> {
  if (await page.locator('#reply-window').isVisible()) await page.keyboard.press('Escape');
  await expect(page.locator('#reply-window')).toHaveCount(0);
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+A');
  if (code === '') await page.keyboard.press('Delete');
  else await page.keyboard.insertText(code);
  const card = page.locator('section.outcome');
  await card.evaluate((node) => {
    node.dataset.kind = 'before';
  });
  await page.locator('#run').click();
  await expect(card).not.toHaveAttribute('data-kind', 'before', { timeout: ciTimes(30_000) });
  await expect(card).toBeVisible({ timeout: ciTimes(30_000) });
}

/** A reply's window over the scene (D406). */
const reply = (page: Page) => page.locator('#reply-window');

/** The reply's window opened by the button under the answer, where it is not open. */
async function readReply(page: Page): Promise<void> {
  if (!(await reply(page).isVisible())) await page.locator('#reply-open').click();
  await expect(reply(page)).toBeVisible();
}

test.describe("a lesson's reply, behind the answer's button (D380, D406)", () => {
  test('an empty program at the gate: the sentence and the button under the code, the reply in its window, and its page', async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-gate');
    await run(page, '# hola');
    const empty = replyWords('what-a-program-is', 'empty');
    // The game's own sentence under the code, and the button to the reply, no more.
    await expect(page.locator('.outcome-text')).toContainText('Todavía no');
    await expect(page.locator('section.outcome #reply-open')).toHaveText('Ver la ayuda otra vez');
    await expect(page.locator('section.outcome .reply-title')).toHaveCount(0);
    await expect(reply(page)).toHaveCount(0);
    // The button folds with the card.
    await expect(page.locator('section.outcome .fold')).toHaveCount(1);
    await page.locator('#outcome-fold').click();
    await expect(page.locator('#reply-open')).toBeHidden();
    await page.locator('.outcome-text').click();
    await expect(page.locator('#reply-open')).toBeVisible();
    // The reply, whole, in its window.
    await readReply(page);
    await expect(reply(page).locator('.reply-from')).toHaveText('De la lección «Qué es un programa»');
    await expect(reply(page).locator('.reply-title')).toHaveText(empty.title);
    await expect(reply(page).locator('.reply-text')).toHaveText(shown(empty.text).replace(/\{([^|}]*)\|([^}]*)\}/g, '$2'));
    await expect(reply(page).locator('.reply-code')).toHaveText(empty.code ?? '');
    // Run again: the same reply, whole again.
    await run(page, '# hola');
    await readReply(page);
    await expect(page.locator('.reply-title')).toHaveText(empty.title);
    await expect(page.locator('.reply-text')).toBeVisible();
    await expect(page.locator('.reply-code')).toBeVisible();
    // Its link opens the lesson at its page, and comes back to the level, the program kept.
    await expect(page.locator('#reply-read')).toHaveText('Leer esta parte de la lección');
    await page.locator('#reply-read').click();
    await expect(page).toHaveURL(/#lesson\/what-a-program-is\/page\/1\/from\/the-gate$/);
    await expect(page.locator('#lesson-page')).toHaveText('Página 1 de 3');
    await page.locator('#lesson-to-level').click();
    await expect(page).toHaveURL(/#level\/the-gate$/);
    await page.locator('#start').click();
    await expect(page.locator('.cm-content')).toHaveText('# hola');
    await context.close();
  });

  test('a page a reply links to is the one it names, the first where it names none', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await page.goto('/play/#lesson/a-name-for-a-value/page/4/from/the-reading-room');
    await expect(page.locator('#lesson-page')).toHaveText('Página 4 de 5');
    await expect(page.locator('#lesson-try, #lesson-to-level').first()).toBeVisible();
    await page.goto('/play/#lesson/a-name-for-a-value/page/9/from/the-reading-room');
    await expect(page.locator('#lesson-page')).toHaveText('Página 1 de 5');
    await context.close();
  });

  test("a method asked of the wizard: who has it, and the reply on whose methods, with its line after the code", async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'wennas-door');
    await run(page, 'wizard.open()');
    const whose = replyWords('each-thing-its-methods', 'whose');
    // The card says whose the method is (D378).
    await expect(page.locator('.outcome-text')).toContainText('door');
    await readReply(page);
    await expect(page.locator('.reply-from')).toHaveText('De la lección «Cada objeto, sus métodos»');
    await expect(page.locator('.reply-title')).toHaveText(whose.title);
    await expect(page.locator('.reply-code')).toHaveText(whose.code ?? '');
    await expect(page.locator('p.reply-after')).toHaveText(shown(whose.after ?? ''));
    await context.close();
  });

  test('the password: a capital, then no word at all, each its own reply', async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-password');
    await run(page, 'wizard.say("Ambrel")\nwizard.move_up(6)');
    await readReply(page);
    await expect(page.locator('.reply-title')).toHaveText(replyWords('words', 'exact').title);
    await expect(page.locator('.reply-text')).toBeVisible();
    await run(page, 'wizard.move_up(6)');
    await readReply(page);
    await expect(page.locator('.reply-title')).toHaveText(replyWords('words', 'heard').title);
    await expect(page.locator('.reply-text')).toBeVisible();
    await context.close();
  });

  test("a new game's first failed run opens the later guide and no window; the button opens it, and the same failure next opens it by itself (D407)", async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser, { guides: [], off: false });
    await open(page, 'the-gate');
    await run(page, '');
    await expect(page.locator('.guide')).toBeVisible({ timeout: ciTimes(10_000) });
    await page.locator('#guide-skip').click();
    await expect(page.locator('.guide')).toHaveCount(0);
    await page.waitForTimeout(1000);
    await expect(reply(page)).toHaveCount(0);
    await page.locator('#reply-open').click();
    await expect(reply(page).locator('.reply-title')).toHaveText(replyWords('what-a-program-is', 'empty').title);
    await run(page, '');
    await expect(reply(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await expect(page.locator('.guide')).toHaveCount(0);
    await context.close();
  });

  for (const [lang, locale, gate, corridor] of [
    ['es', 'es-ES', 'Nombre escrito solo', 'Objeto solo'],
    ['en', 'en-US', 'Name written alone', 'Object alone'],
  ] as const) {
    test(`a name written alone, in ${lang}: the first lesson's reply at the gate, the second's at the corridor (D389)`, async ({
      browser,
    }) => {
      const { context, page } = await newGame(browser, { locale });
      await open(page, 'the-gate');
      await run(page, 'wizard');
      const first = replyWords('what-a-program-is', 'alone', lang);
      await readReply(page);
      await expect(page.locator('.reply-title')).toHaveText(gate);
      expect(first.title).toBe(gate);
      await expect(page.locator('.reply-text')).toHaveText(shown(first.text).replace(/\{([^|}]*)\|([^}]*)\}/g, '$2'));
      await expect(page.locator('.reply-code')).toHaveText('wizard.move_right()');
      await open(page, 'the-corridor');
      await run(page, 'wizard.move_down()\nwizard');
      const second = replyWords('objects-and-actions', 'alone', lang);
      await readReply(page);
      await expect(page.locator('.reply-title')).toHaveText(corridor);
      expect(second.title).toBe(corridor);
      await expect(page.locator('.reply-text')).toHaveText(shown(second.text));
      await expect(page.locator('.reply-code')).toHaveText('wizard.move_down()');
      await context.close();
    });
  }
});

/** A wrong program of a level, as its file under wrong/ holds it. */
function wrong(level: string, name: string): string {
  const path = fileURLToPath(new URL(`../../content/levels/${level}/wrong/${name}.py`, import.meta.url));
  return readFileSync(path, 'utf8').trimEnd();
}

/** A sentence of the Spanish catalogue, by its key's path. */
function said(key: string): string {
  const path = fileURLToPath(new URL('../../i18n/es.json', import.meta.url));
  const catalogue = JSON.parse(readFileSync(path, 'utf8')) as unknown;
  return key.split('.').reduce((at, part) => (at as Record<string, unknown>)[part], catalogue) as string;
}

/** The level's program run as it comes, until this run's answer is shown. */
async function runAsGiven(page: Page): Promise<void> {
  const card = page.locator('section.outcome');
  await card.evaluate((node) => {
    node.dataset.kind = 'before';
  });
  await page.locator('#run').click();
  await expect(card).not.toHaveAttribute('data-kind', 'before', { timeout: ciTimes(30_000) });
  await expect(card).toBeVisible({ timeout: ciTimes(30_000) });
}

/** The reply of the run is a lesson's, by its title, and its code where it has some, read in
 * its window. */
async function replied(page: Page, lesson: string, id: string): Promise<void> {
  const words = replyWords(lesson, id);
  await readReply(page);
  await expect(page.locator('.reply-title')).toHaveText(words.title);
  if (words.code) await expect(page.locator('.reply-code')).toHaveText(words.code);
  else await expect(page.locator('.reply-code')).toHaveCount(0);
}

test.describe("every lesson's short form and replies, chapters 3 to 5 among them (D392 to D396)", () => {
  test('the-cells opens as its short form: its title, one page, its block, and the whole lesson one press away', async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await page.goto('/play/#lesson/the-cells');
    await expect(page.locator('.lesson-page h1')).toHaveText('Las casillas');
    await expect(page.locator('#lesson-page')).toHaveCount(0);
    await expect(page.locator('#lesson-next')).toHaveCount(0);
    await expect(page.locator('.lesson-page pre')).toHaveCount(1);
    await expect(page.locator('.lesson-page pre')).toHaveText('wizard.cast("orvim")');
    await expect(page.locator('.lesson-run')).toHaveCount(0);
    await expect(page.locator('#lesson-try')).toHaveText('¡A jugar!');
    await page.locator('#lesson-whole').click();
    await expect(page).toHaveURL(/#lesson\/the-cells\/whole$/);
    await expect(page.locator('#lesson-page')).toHaveText('Página 1 de 3');
    await context.close();
  });

  test('by-the-statues, one = in the condition: the reply of true-or-false, with its code', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'by-the-statues');
    await run(page, wrong('by-the-statues', 'one_equals'));
    await replied(page, 'true-or-false', 'two_equals');
    await expect(page.locator('.reply-from')).toHaveText('De la lección «Verdadero o falso»');
    await context.close();
  });

  test("the-wrong-door's program run as given: the notes' reply, whose link opens their third page", async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-wrong-door');
    await runAsGiven(page);
    await replied(page, 'notes', 'as_given');
    await page.locator('#reply-read').click();
    await expect(page).toHaveURL(/#lesson\/notes\/page\/3\/from\/the-wrong-door$/);
    await expect(page.locator('#lesson-page')).toHaveText(/^Página 3 de \d$/);
    await context.close();
  });

  test('the-dark-room, a find before kirra: light first', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-dark-room');
    await run(page, wrong('the-dark-room', 'no_kirra'));
    await replied(page, 'kirra-and-osto', 'light_first');
    await context.close();
  });

  test("the-night-walk, osto cast a cell early: osto's own sentence, and the portal's reply", async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-night-walk');
    await run(page, wrong('the-night-walk', 'osto_a_cell_early'));
    await expect(page.locator('.outcome-text')).toContainText(said('blocked.nothing_near'));
    await replied(page, 'the-portal', 'beside');
    await context.close();
  });

  test('the-tunnel-exit, stopped short twice: no reply, and the lesson and the screen offered', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-tunnel-exit');
    const short = wrong('the-tunnel-exit', 'stops_short');
    await run(page, short);
    await expect(page.locator('#reply-open')).toHaveCount(0);
    await expect(page.locator('#outcome-stuck')).toHaveCount(0);
    await run(page, short);
    await expect(page.locator('#reply-open')).toHaveCount(0);
    await expect(page.locator('#stuck-lesson')).toHaveAttribute('href', '#lesson/waiting/from/the-tunnel-exit');
    await expect(page.locator('#stuck-screen')).toBeVisible();
    await context.close();
  });

  test("wennas-door, the door called by a name of the child's own: the exact name", async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'wennas-door');
    await run(page, wrong('wennas-door', 'the_door_s_own_name'));
    await replied(page, 'each-thing-its-methods', 'its_name');
    await context.close();
  });
});

/** The corridor's program one step short, which nothing answers. */
const ONE_SHORT = 'wizard.move_down()\nwizard.move_down()\nwizard.move_down()\nwizard.move_left()';

/** The ids of what the stuck box holds, in its order. */
const offered = (page: Page) =>
  page.locator('#outcome-stuck').evaluate((box) => [...box.children].map((child) => child.id));

/** Whether a part of the screen is lit by the guide: a spot 4 pixels around it. */
async function lit(page: Page, target: string): Promise<boolean> {
  const box = await page.locator(target).boundingBox();
  const spots = await page
    .locator('.guide-spot')
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()).map(({ x, y }) => ({ x, y })));
  return Boolean(box && spots.some((spot) => Math.abs(spot.x + 4 - box.x) < 2 && Math.abs(spot.y + 4 - box.y) < 2));
}

/** The game being played, as the page saved it. */
async function savedGuides(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const game = localStorage.getItem(`kydux.game.${localStorage.getItem('kydux.current')}`);
    return game ? ((JSON.parse(game) as { guides?: string[] }).guides ?? []) : [];
  });
}

test.describe('a child stuck (D383, D385, D391)', () => {
  test('two runs that nothing answers offer the lesson and the screen, three the hint with its ring; a win ends it', async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-corridor');
    const oneShort = ONE_SHORT;
    await run(page, oneShort);
    await expect(page.locator('#reply-open')).toHaveCount(0);
    await expect(page.locator('#outcome-stuck')).toHaveCount(0);
    await run(page, oneShort);
    await expect(page.locator('#reply-open')).toHaveCount(0);
    await expect(page.locator('#stuck-lesson')).toHaveText('¿Repasamos la lección?');
    await expect(page.locator('#stuck-lesson')).toHaveAttribute('href', '#lesson/objects-and-actions/from/the-corridor');
    await expect(page.locator('#stuck-screen')).toHaveText('¿Repasamos la pantalla?');
    expect(await offered(page)).toEqual(['stuck-lesson', 'stuck-screen']);
    await expect(page.locator('#stuck-hint')).toHaveCount(0);
    await expect(page.locator('#hint')).not.toHaveClass(/nudged/);
    await run(page, oneShort);
    await expect(page.locator('#stuck-lesson')).toBeVisible();
    await expect(page.locator('#stuck-hint')).toHaveText('El botón Pista también te puede ayudar.');
    expect(await offered(page)).toEqual(['stuck-lesson', 'stuck-screen', 'stuck-hint']);
    await expect(page.locator('#hint')).toHaveClass(/nudged/);
    // The offer folds with the card.
    await page.locator('#outcome-fold').click();
    await expect(page.locator('#outcome-stuck')).toBeHidden();
    await expect(page.locator('#stuck-screen')).toBeHidden();
    await page.locator('#outcome-fold').click();
    await expect(page.locator('#outcome-stuck')).toBeVisible();
    await expect(page.locator('#stuck-screen')).toBeVisible();
    // A press on the hint takes the ring off.
    await page.locator('#hint').click();
    await expect(page.locator('#hint')).not.toHaveClass(/nudged/);
    // A run won ends it.
    await run(page, `${oneShort}\nwizard.move_left()`);
    await expect(page.locator('section.outcome')).toHaveAttribute('data-kind', 'won');
    await expect(page.locator('#outcome-stuck')).toHaveCount(0);
    const stuck = await page.evaluate(() => {
      const game = localStorage.getItem(`kydux.game.${localStorage.getItem('kydux.current')}`);
      return game ? (JSON.parse(game) as { levels: Record<string, { stuck?: unknown }> }).levels['the-corridor']?.stuck : null;
    });
    expect(stuck).toBeUndefined();
    await context.close();
  });

  test("the same reply three times offers the lesson in the reply's window, and no hint", async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-gate');
    for (let turn = 1; turn <= 3; turn += 1) {
      await run(page, '');
      await readReply(page);
      await expect(page.locator('.reply-title')).toBeVisible();
      await expect(reply(page).locator('#stuck-lesson')).toHaveCount(turn === 3 ? 1 : 0);
      await expect(page.locator('section.outcome #stuck-lesson')).toHaveCount(0);
    }
    await expect(page.locator('#stuck-hint')).toHaveCount(0);
    await context.close();
  });

  test("the screen's help: four questions, each over its part; closed, the editor has the keys, and it opens again", async ({
    browser,
  }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-corridor');
    await run(page, ONE_SHORT);
    await run(page, ONE_SHORT);
    await page.locator('#stuck-screen').click();
    const guide = page.locator('.guide');
    const steps: [string, string, string[]][] = [
      ['lost', '¿No sabes qué hacer?', ['.goals-slot', '#about']],
      ['where', '¿Tu programa falla?', ['#timeline']],
      ['which', '¿No sabes qué usar?', ['#have']],
      ['how', '¿No sabes cómo usarlo?', ['#notebook-open', '#notebook']],
    ];
    for (const [index, [step, title, parts]] of steps.entries()) {
      await expect(guide).toHaveAttribute('data-step', step, { timeout: ciTimes(10_000) });
      await expect(page.locator('#guide-title')).toHaveText(title);
      await expect(page.locator('#guide-count')).toHaveText(`${index + 1} de 4`);
      await expect(page.locator('#guide-skip')).toBeVisible();
      await expect(guide).toHaveAttribute('data-shown', String(parts.length));
      if (step === 'how') await expect(page.locator('#notebook')).toBeVisible();
      else await expect(page.locator('#notebook')).toBeHidden();
      for (const part of parts) expect(await lit(page, part)).toBe(true);
      await page.locator('#guide-next').click();
    }
    await expect(guide).toHaveCount(0);
    await expect(page.locator('#notebook')).toBeHidden();
    await expect(page.locator('.cm-content')).toBeFocused();
    // Asked again, it opens again; skipped, it closes.
    await page.locator('#stuck-screen').click();
    await expect(guide).toHaveAttribute('data-step', 'lost', { timeout: ciTimes(10_000) });
    await page.locator('#guide-skip').click();
    await expect(guide).toHaveCount(0);
    await context.close();
  });

  test("with the specs' key set, the button still opens the help", async ({ browser }) => {
    const { context, page } = await newGame(browser, { guides: ['again', 'restart', 'timeline', 'hint'], off: true });
    await open(page, 'the-corridor');
    await run(page, ONE_SHORT);
    await run(page, ONE_SHORT);
    await page.waitForTimeout(1500);
    await expect(page.locator('.guide')).toHaveCount(0);
    await page.locator('#stuck-screen').click();
    await expect(page.locator('.guide')).toHaveAttribute('data-step', 'lost', { timeout: ciTimes(10_000) });
    await expect(page.locator('#guide-count')).toHaveText('1 de 4');
    await context.close();
  });

  test("the help opened and closed in a game that had not seen the goals' step: a later second unanswered run opens no guide", async ({
    browser,
  }) => {
    const failed = ['again', 'restart', 'timeline', 'hint'];
    const { context, page } = await newGame(browser, { guides: failed, off: false });
    await open(page, 'the-corridor');
    // The same reply three times offers the lesson, and the help with it, in the reply's
    // window, which opens by itself at the third.
    for (let turn = 0; turn < 3; turn += 1) await run(page, 'wizard.move_down');
    await expect(page.locator('.guide')).toHaveCount(0);
    await expect(reply(page)).toBeVisible({ timeout: ciTimes(10_000) });
    await reply(page).locator('#stuck-screen').click();
    await expect(reply(page)).toHaveCount(0);
    await expect(page.locator('.guide')).toHaveAttribute('data-step', 'lost', { timeout: ciTimes(10_000) });
    await page.keyboard.press('Escape');
    await expect(page.locator('.guide')).toHaveCount(0);
    expect(await savedGuides(page)).toEqual([...failed, 'lost']);
    await run(page, ONE_SHORT);
    await run(page, ONE_SHORT);
    await expect(page.locator('#stuck-screen')).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(page.locator('.guide')).toHaveCount(0);
    await context.close();
  });

  test('after runs that played nothing, the help has three steps and no bar', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-corridor');
    for (let turn = 0; turn < 3; turn += 1) await run(page, 'wizard.move_down(');
    await expect(page.locator('#timeline')).toBeDisabled();
    if (await page.locator('#reply-open').isVisible()) await readReply(page);
    await page.locator('#stuck-screen').click();
    const guide = page.locator('.guide');
    for (const [index, step] of ['lost', 'which', 'how'].entries()) {
      await expect(guide).toHaveAttribute('data-step', step, { timeout: ciTimes(10_000) });
      await expect(page.locator('#guide-count')).toHaveText(`${index + 1} de 3`);
      await page.locator('#guide-next').click();
    }
    await expect(guide).toHaveCount(0);
    await context.close();
  });

  test('the help is offered in English', async ({ browser }) => {
    const { context, page } = await newGame(browser, { locale: 'en-US' });
    await open(page, 'the-corridor');
    await run(page, ONE_SHORT);
    await run(page, ONE_SHORT);
    await expect(page.locator('#stuck-screen')).toHaveText('Shall we go over the screen?');
    await page.locator('#stuck-screen').click();
    await expect(page.locator('#guide-title')).toHaveText('Not sure what to do?', { timeout: ciTimes(10_000) });
    await context.close();
  });

  test('three runs that nothing answers with every hint taken offer the lesson alone (D385)', async ({ browser }) => {
    const { context, page } = await newGame(browser);
    await open(page, 'the-corridor');
    const oneShort = 'wizard.move_down()\nwizard.move_down()\nwizard.move_down()\nwizard.move_left()';
    await run(page, oneShort);
    while (await page.locator('#hint').isEnabled()) await page.locator('#hint').click();
    await run(page, oneShort);
    await run(page, oneShort);
    await expect(page.locator('#stuck-lesson')).toBeVisible();
    await expect(page.locator('#stuck-hint')).toHaveCount(0);
    await expect(page.locator('#hint')).not.toHaveClass(/nudged/);
    await context.close();
  });
});

// The later steps of the screen's guide (D376, D377, D390): the first run of a new game
// that does not win opens a failed run's four over the screen as it stands; the second
// failed run in a row that nothing answers opens the goals and the level's card, `lost`;
// and with a failed run's seen, the first run that fails on a name the program does not
// have, or is answered with who has a member (D378), opens the two lists'. Each is seen
// once in a game, and a game begun before them never sees a failed run's nor `lost`. The
// specs keep them off with a key no setting shows: these turn them on. Screenshots of
// each step go to e2e/shots/guides/, which git ignores.

import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';
import { GUIDES_OFF, MARTA, seedWizard, skipGuide } from './helpers';
import { ciTimes } from './support';

test.use({ locale: 'en-US', viewport: { width: 1280, height: 800 } });

const SHOTS = fileURLToPath(new URL('./shots/guides/', import.meta.url));
mkdirSync(SHOTS, { recursive: true });
const FAILED = ['again', 'restart', 'timeline', 'hint'];
/** The corridor's program one step short, which nothing answers. */
const ONE_SHORT = 'wizard.move_down()\nwizard.move_down()\nwizard.move_down()\nwizard.move_left()';
type Lang = 'en' | 'es';
/** The guide's titles in a language, by step. */
const titles = (lang: Lang): Record<string, string> =>
  Object.fromEntries(
    Object.entries(
      (
        JSON.parse(
          readFileSync(fileURLToPath(new URL(`../../content/guide/text.${lang}.json`, import.meta.url)), 'utf8'),
        ) as { steps: Record<string, { title: string }> }
      ).steps,
    ).map(([key, step]) => [key, step.title]),
  );
const TITLES: Record<Lang, Record<string, string>> = { en: titles('en'), es: titles('es') };
/** The guide's buttons and count, in each language. */
const WORDS: Record<Lang, { next: string; done: string; of: string }> = {
  en: { next: 'Next', done: "Let's go!", of: 'of' },
  es: { next: 'Siguiente', done: '¡Vamos!', of: 'de' },
};
/** How many parts of the screen each later step lights. */
const SHOWN: Record<string, number> = { again: 2, restart: 2, timeline: 1, hint: 1, lost: 2, have: 1, to_find: 1 };

/** A saved game of Marta's, with the fields given, the later steps of the guide on. */
async function seedGame(page: Page, fields: Record<string, unknown> = {}): Promise<void> {
  const document = JSON.stringify({ version: 1, wizard: MARTA, ...fields });
  await page.addInitScript((kept) => {
    if (!localStorage.getItem('kydux.games') && !localStorage.getItem('kydux.progress')) {
      localStorage.setItem('kydux.progress', kept);
    }
  }, document);
  await seedWizard(page, MARTA, { guides: true });
}

/** A level opened and ready to run, at speed 4; the course's first level's first guide
 * skipped where a game has not seen it. */
async function open(page: Page, id: string): Promise<void> {
  await page.goto(`/play/#level/${id}`);
  await page.locator('#guide-skip, .start-card').first().waitFor({ state: 'visible', timeout: ciTimes(30_000) });
  if (await page.locator('#guide-skip').isVisible()) await skipGuide(page);
  await page.locator('#start').click();
  await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
  await page.locator('#speed').selectOption('4');
}

/** The child's code typed into the editor and run, until its answer is shown: the answer
 * of this run, not the one before it, which the card marks as it goes. */
async function run(page: Page, code: string): Promise<void> {
  // A lesson's reply may have opened its window by itself (D407): Escape closes it.
  if (await page.locator('#reply-window').isVisible()) await page.keyboard.press('Escape');
  await expect(page.locator('#reply-window')).toHaveCount(0);
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(code);
  const card = page.locator('section.outcome');
  await card.evaluate((node) => {
    node.dataset.kind = 'before';
  });
  await page.locator('#run').click();
  await expect(card).not.toHaveAttribute('data-kind', 'before', { timeout: ciTimes(30_000) });
  await expect(card).toBeVisible({ timeout: ciTimes(30_000) });
}

/** The guide's steps walked with Next to its last button, each checked: its title, its
 * count (none in a guide of one step), the parts it lights; and photographed. In English
 * unless `lang` says. */
async function walk(page: Page, steps: string[], shot?: string, lang: Lang = 'en'): Promise<void> {
  const guide = page.locator('.guide');
  const words = WORDS[lang];
  for (const [index, step] of steps.entries()) {
    await expect(guide).toHaveAttribute('data-step', step, { timeout: ciTimes(10_000) });
    await expect(page.locator('#guide-title')).toHaveText(TITLES[lang][step] ?? '');
    if (steps.length > 1) {
      await expect(page.locator('#guide-count')).toHaveText(`${index + 1} ${words.of} ${steps.length}`);
      await expect(page.locator('#guide-skip')).toBeVisible();
    } else {
      await expect(page.locator('#guide-count')).toBeHidden();
      await expect(page.locator('#guide-skip')).toBeHidden();
    }
    await expect(guide).toHaveAttribute('data-shown', String(SHOWN[step]));
    await expect(page.locator('.guide-spot')).toHaveCount(SHOWN[step] ?? 0);
    await expect(page.locator('#guide-next')).toHaveText(index === steps.length - 1 ? words.done : words.next);
    if (shot) await page.screenshot({ path: `${SHOTS}${shot}-${index + 1}-${step}.png` });
    await page.locator('#guide-next').click();
  }
  await expect(guide).toHaveCount(0);
  await expect(page.locator('.cm-content')).toBeFocused();
}

/** No guide opens over the answer just shown: its words are given the time to load. */
async function noGuide(page: Page): Promise<void> {
  await page.waitForTimeout(1500);
  await expect(page.locator('.guide')).toHaveCount(0);
}

/** The game being played, as the page saved it. */
async function saved(page: Page): Promise<{ guided?: boolean; guides?: string[] }> {
  return page.evaluate(() => {
    const current = localStorage.getItem('kydux.current');
    const game = current ? localStorage.getItem(`kydux.game.${current}`) : null;
    return game ? (JSON.parse(game) as { guided?: boolean; guides?: string[] }) : {};
  });
}

test("a new game's first failed run opens a failed run's four, once; nothing runs while they are up (D376)", async ({
  page,
}) => {
  await seedGame(page);
  await open(page, 'the-hidden-key');
  await run(page, 'wizard.move_left(2)');
  const guide = page.locator('.guide');
  await expect(guide).toHaveAttribute('data-step', 'again', { timeout: ciTimes(10_000) });
  await expect(page.locator('#guide-count')).toHaveText('1 of 4');
  // While the guide is up, neither the editor's key nor the page's runs the program.
  const before = await page.locator('#scene').getAttribute('data-tick');
  await page.locator('.cm-content').focus();
  await page.keyboard.press('ControlOrMeta+Enter');
  await page.keyboard.press('Alt+KeyR');
  await page.waitForTimeout(500);
  await expect(page.locator('#status')).not.toHaveAttribute('data-status', 'running');
  await expect(page.locator('.outcome')).toBeVisible();
  await expect(page.locator('#scene')).toHaveAttribute('data-tick', before ?? '');
  await page.locator('#guide-next').focus();
  await walk(page, FAILED, 'failed-run');
  expect(await saved(page)).toMatchObject({ guided: false, guides: FAILED });
  // A second failed run opens nothing.
  await run(page, 'wizard.move_left(3)');
  await noGuide(page);
});

test("a failed run that ends under the map's window or the game's own dialog opens nothing: its steps wait for the next (D376)", async ({
  page,
}) => {
  await seedGame(page);
  await open(page, 'the-hidden-key');
  const card = page.locator('section.outcome');
  /** A program that takes its time, started; `cover` puts something over the level
   * before it ends, not having won. */
  const endsUnder = async (cover: () => Promise<void>) => {
    await page.locator('#speed').selectOption('1');
    await page.locator('.cm-content').click();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.insertText('wizard.move_left(2)\nwizard.move_right(2)\nwizard.move_left(2)');
    await card.evaluate((node) => {
      node.dataset.kind = 'before';
    });
    await page.locator('#run').click();
    await expect(page.locator('#stop')).toBeEnabled({ timeout: ciTimes(30_000) });
    await cover();
    await expect(page.locator('#stop')).toBeEnabled();
    await expect(card).toHaveAttribute('data-kind', 'incomplete', { timeout: ciTimes(30_000) });
    await noGuide(page);
    expect((await saved(page)).guides).toEqual([]);
  };
  await endsUnder(async () => {
    await page.locator('#level-map').click();
    await expect(page.locator('#map-window')).toBeVisible();
  });
  await page.locator('#map-close').click();
  await expect(page.locator('#map-overlay')).toHaveCount(0);
  await noGuide(page);
  await endsUnder(async () => {
    await page.locator('#original').click();
    await expect(page.locator('#ask')).toBeVisible();
  });
  await page.locator('#ask-no').click();
  await expect(page.locator('#ask')).toHaveCount(0);
  await noGuide(page);
  // With the level in sight, the next run that does not win opens them.
  await page.locator('#speed').selectOption('4');
  await run(page, 'wizard.move_left(2)');
  await walk(page, FAILED);
});

for (const code of ['key.reveal()', 'llave.reveal()']) {
  test(`with a failed run's steps seen, ${code} opens the two lists' steps, once (D377)`, async ({ page }) => {
    await seedGame(page, { guides: FAILED });
    await open(page, 'the-hidden-key');
    await run(page, code);
    const guide = page.locator('.guide');
    await expect(guide).toHaveAttribute('data-step', 'have', { timeout: ciTimes(10_000) });
    await expect(page.locator('#guide-count')).toHaveText('1 of 2');
    await expect(page.locator('.guide-spot')).toHaveCount(1);
    const have = await page.locator('#have').boundingBox();
    const spot = await page.locator('.guide-spot').boundingBox();
    expect(Math.abs((spot?.x ?? 0) + 4 - (have?.x ?? 0))).toBeLessThan(2);
    if (code === 'key.reveal()') await page.screenshot({ path: `${SHOTS}lists-1-have.png` });
    await page.locator('#guide-next').click();
    await expect(guide).toHaveAttribute('data-step', 'to_find');
    const toFind = await page.locator('#to-find').boundingBox();
    const found = await page.locator('.guide-spot').boundingBox();
    expect(Math.abs((found?.x ?? 0) + 4 - (toFind?.x ?? 0))).toBeLessThan(2);
    if (code === 'key.reveal()') await page.screenshot({ path: `${SHOTS}lists-2-to_find.png` });
    // Skipped, both are seen.
    await page.locator('#guide-skip').click();
    await expect(guide).toHaveCount(0);
    expect((await saved(page)).guides).toEqual([...FAILED, 'have', 'to_find']);
    await run(page, code);
    await noGuide(page);
  });
}

test("where nothing is to find, the lists' first step comes alone, with no count and no Skip (D377)", async ({
  page,
}) => {
  await seedGame(page, { guides: FAILED });
  await open(page, 'the-gate');
  await run(page, 'mago.move_right()');
  await walk(page, ['have'], 'gate');
  expect((await saved(page)).guides).toEqual([...FAILED, 'have']);
});

test("a member answered with who has it opens the lists' first step, under the answer (D377, D378)", async ({
  page,
}) => {
  await seedGame(page, { guides: FAILED });
  await open(page, 'wennas-door');
  await run(page, 'wizard.open()');
  await expect(page.locator('.outcome-text')).toHaveText(
    'You tried to use open on wizard, but wizard does not have that method. That method belongs to door. (line 1)',
  );
  await walk(page, ['have'], 'wennas-door');
});

test("with what the program has seen, what is to find comes alone where it shows (D377)", async ({ page }) => {
  await seedGame(page, { guides: [...FAILED, 'have'] });
  await open(page, 'the-hidden-key');
  await run(page, 'key.reveal()');
  await walk(page, ['to_find'], 'to-find-alone');
});

test("a run that played nothing leaves the bar's step for one that did; on a name, the lists' wait for the failed run's (D376, D377)", async ({
  page,
}) => {
  await seedGame(page);
  await open(page, 'the-gate');
  await run(page, 'wizard.move_up(');
  await expect(page.locator('#timeline')).toBeDisabled();
  await walk(page, ['again', 'restart', 'hint']);
  await run(page, 'wizard.say("hola")');
  await expect(page.locator('#timeline')).toBeEnabled();
  await walk(page, ['timeline']);
  expect((await saved(page)).guides).toEqual(FAILED);
});

test("on a name, a new game's first failed run opens the failed run's steps, and the lists' at the next (D377)", async ({
  page,
}) => {
  await seedGame(page);
  await open(page, 'the-gate');
  await run(page, 'mago.move_right()');
  await walk(page, ['again', 'restart', 'hint']);
  await run(page, 'mago.move_right()');
  await walk(page, ['have']);
  expect((await saved(page)).guides).toEqual(['again', 'restart', 'hint', 'have']);
});

test("a game begun before the later steps never sees a failed run's, and sees the lists' once (D376, D377)", async ({
  page,
}) => {
  await seedGame(page, { guided: true });
  await open(page, 'the-gate');
  await run(page, 'wizard.move_up()');
  await noGuide(page);
  expect(await saved(page)).toMatchObject({ guided: true, guides: [...FAILED, 'lost'] });
  await run(page, 'mago.move_right()');
  await walk(page, ['have']);
  await run(page, 'mago.move_right()');
  await noGuide(page);
});

test('with the key the specs set, a failed run opens nothing and nothing is seen (D376)', async ({ page }) => {
  await seedWizard(page, MARTA);
  await open(page, 'the-hidden-key');
  expect(await page.evaluate((key) => localStorage.getItem(key), GUIDES_OFF)).toBe('1');
  await run(page, 'wizard.move_left(2)');
  await noGuide(page);
  expect((await saved(page)).guides).toEqual([]);
});

test.describe('a child who does not know what to do, in Spanish (D390)', () => {
  test.use({ locale: 'es-ES' });

  /** Whether a part of the screen is lit: a spot of the guide 4 pixels around it. */
  const lit = async (page: Page, target: string): Promise<boolean> => {
    const box = await page.locator(target).boundingBox();
    const spots = await page.locator('.guide-spot').evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect()).map(({ x, y, width, height }) => ({ x, y, width, height })),
    );
    return Boolean(box && spots.some((spot) => Math.abs(spot.x + 4 - box.x) < 2 && Math.abs(spot.y + 4 - box.y) < 2));
  };

  test("a new game's second failed run in a row that nothing answers opens the goals and the level's card alone, once", async ({
    page,
  }) => {
    await seedGame(page);
    await open(page, 'the-corridor');
    await run(page, ONE_SHORT);
    await walk(page, FAILED, undefined, 'es');
    await run(page, ONE_SHORT);
    const guide = page.locator('.guide');
    await expect(guide).toHaveAttribute('data-step', 'lost', { timeout: ciTimes(10_000) });
    await expect(page.locator('#guide-title')).toHaveText('¿No sabes qué hacer?');
    expect(await lit(page, '.goals-slot')).toBe(true);
    expect(await lit(page, '#about')).toBe(true);
    await walk(page, ['lost'], 'lost', 'es');
    // Closed, the card offers the lesson, as it does at that run (D383).
    await expect(page.locator('#stuck-lesson')).toBeVisible();
    expect((await saved(page)).guides).toEqual([...FAILED, 'lost']);
    await run(page, ONE_SHORT);
    await noGuide(page);
  });

  test('a second failed run that a reply answers opens nothing', async ({ page }) => {
    await seedGame(page, { guides: FAILED });
    await open(page, 'the-corridor');
    await run(page, 'wizard.move_down');
    await noGuide(page);
    await run(page, 'wizard.move_down');
    await expect(page.locator('#reply-open')).toBeVisible();
    await noGuide(page);
    expect((await saved(page)).guides).toEqual(FAILED);
  });

  test('a run with a reply between two that nothing answers begins the count again', async ({ page }) => {
    await seedGame(page, { guides: FAILED });
    await open(page, 'the-corridor');
    await run(page, ONE_SHORT);
    await run(page, 'wizard.move_down');
    await run(page, ONE_SHORT);
    await noGuide(page);
    await run(page, ONE_SHORT);
    await walk(page, ['lost'], undefined, 'es');
    expect((await saved(page)).guides).toEqual([...FAILED, 'lost']);
  });

  test('a game begun before the later steps never sees it', async ({ page }) => {
    await seedGame(page, { guided: true });
    await open(page, 'the-corridor');
    await run(page, ONE_SHORT);
    await noGuide(page);
    await run(page, ONE_SHORT);
    await expect(page.locator('#stuck-lesson')).toBeVisible();
    await noGuide(page);
    expect((await saved(page)).guides).toEqual([...FAILED, 'lost']);
  });

  test('with the key the specs set, nothing opens and it is not seen', async ({ page }) => {
    await seedWizard(page, MARTA);
    await open(page, 'the-corridor');
    await run(page, ONE_SHORT);
    await run(page, ONE_SHORT);
    await expect(page.locator('#stuck-lesson')).toBeVisible();
    await noGuide(page);
    expect((await saved(page)).guides).toEqual([]);
  });
});

test.describe('in Spanish', () => {
  test.use({ locale: 'es-ES' });

  test('a method asked of the wizard is answered with who has it (D378)', async ({ page }) => {
    await seedWizard(page, MARTA);
    await open(page, 'wennas-door');
    await run(page, 'wizard.open()');
    await expect(page.locator('.outcome-text')).toHaveText(
      'Has intentado usar open sobre wizard, pero wizard no tiene ese método. Ese método está en door. (línea 1)',
    );
    await page.screenshot({ path: `${SHOTS}answer-wennas-door.png` });
    await open(page, 'the-three-doors');
    await run(page, 'wizard.open()');
    await expect(page.locator('.outcome-text')).toHaveText(
      'Has intentado usar open sobre wizard, pero wizard no tiene ese método. Ese método está en lo que encuentres con "door". ' +
        'Primero encuéntralo y guárdalo en una variable; después, escribe esa variable seguida de un punto. (línea 1)',
    );
    await page.screenshot({ path: `${SHOTS}answer-the-three-doors.png` });
  });
});

// The whole loop as a child walks it, in each language (D39): a fresh visit,
// the wizard made, a lesson read short, its level failed once and the guide of a failed run
// (D376), a hint, the level won, the next lesson, the map and the settings. Each step is
// asserted, as in the other specs, and photographed into e2e/shots/<lang>/, which git
// ignores: the screenshots are the reviewer's eyes between the owner's own trials.

import { mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';
import { GUIDES_OFF, nextLessonPage, skipGuide, storyNext, storySaid } from './helpers';
import { ciTimes } from './support';

const SHOTS = fileURLToPath(new URL('./shots/', import.meta.url));

const WORDS = {
  en: {
    opening: 'The letter',
    lesson: 'What a program is',
    story: 'At the gate',
    greeting: 'I am Ada.',
    gate: 'The gate',
    won: 'You did it, Ada!',
    second: 'Objects and methods',
    hello: 'Hello, Ada',
    settings: 'Settings',
  },
  es: {
    opening: 'La carta',
    lesson: 'Qué es un programa',
    story: 'Ante la puerta',
    greeting: 'Yo soy Ada.',
    gate: 'La verja',
    won: '¡Lo has conseguido, Ada!',
    second: 'Objetos y métodos',
    hello: 'Hola, Ada',
    settings: 'Ajustes',
  },
} as const;

/** Sets the editor's code, as a child would by typing it. */
async function type(page: Page, code: string): Promise<void> {
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(code);
}

for (const [lang, words] of Object.entries(WORDS)) {
  test(`the whole loop, in ${lang}`, async ({ browser }) => {
    test.setTimeout(ciTimes(240_000));
    const folder = `${SHOTS}${lang}/`;
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    let step = 0;
    const shoot = async (page: Page, name: string) => {
      step += 1;
      await page.screenshot({ path: `${folder}${String(step).padStart(2, '0')}-${name}.png`, fullPage: true });
    };

    const context = await browser.newContext({
      locale: lang === 'es' ? 'es-ES' : 'en-US',
      viewport: { width: 1280, height: 720 },
    });
    // A new child's walk: the later steps of the guide open as they would for them (D376).
    await context.addInitScript((key) => localStorage.removeItem(key), GUIDES_OFF);
    const page = await context.newPage();

    // A fresh visit: the welcome page, whose Start playing opens the game on the
    // story's opening, then the creator (D61, D368, D369).
    await page.goto('/');
    await expect(page.locator('#about-play')).toBeVisible();
    await shoot(page, 'welcome');
    await page.locator('#about-play').click();
    await expect(page.locator('#story-title')).toHaveText(words.opening);
    await expect(page.locator('#scene')).toHaveAttribute('data-state', 'done');
    await shoot(page, 'opening');
    await storyNext(page, 4);
    await page.locator('#story-go-on').click();

    // The creator: a name, a girl, a look.
    await page.locator('#wizard-name').fill('Ada');
    await page.locator('#wizard-gender [data-value="girl"]').click();
    await page.locator('#wizard-looks .radio').nth(0).click();
    await shoot(page, 'creator');

    // Chapter 1 opens at the gate, where the wizard meets the friend and says their name.
    await page.locator('#wizard-done').click();
    await expect(page.locator('#story-title')).toHaveText(words.story);
    await shoot(page, 'at-the-gate');
    // The friend comes up the path, and walks to the wizard's side to speak (D74).
    await storyNext(page, 3);
    await expect(page.locator('#scene')).toHaveAttribute('data-actors', 'friend:8,21,up');
    await expect(page.locator('#scene')).toHaveAttribute('data-speaker', 'friend');
    await shoot(page, 'nuri-speaks');
    // The wizard answers by name.
    await storyNext(page);
    await expect(storySaid(page)).toContainText(words.greeting);
    // The story's last step: the friend turns to teaching.
    await storyNext(page, 5);
    await shoot(page, 'nuri-teaches');
    await page.locator('#story-go-on').click();

    // The first lesson, read short as a new game reads it (D379): its one page, the
    // whole lesson one press away.
    await expect(page.locator('.lesson-page h1')).toHaveText(words.lesson);
    await expect(page.locator('#lesson-whole')).toBeVisible();
    await shoot(page, 'lesson-short');

    // Its block run, and on: the gate. The first time, the screen's guide comes first (D68, D258): its
    // first step, then skipped; then the start card with the friend's words, the editor
    // empty (D63).
    await nextLessonPage(page);
    await expect(page.locator('.guide')).toHaveAttribute('data-step', 'scene', { timeout: ciTimes(30_000) });
    await shoot(page, 'guide');
    await skipGuide(page);
    await expect(page.locator('.start-card h3')).toHaveText(words.gate);
    await expect(page.locator('#card-intro')).toContainText('Teku');
    await shoot(page, 'start-card');
    await page.locator('#start').click();
    await expect(page.locator('.cm-content')).toHaveText('');
    await expect(page.locator('#scene')).toHaveAttribute('data-look', 'teal');
    await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
    await page.locator('#speed').selectOption('4');
    await shoot(page, 'level');

    // A wrong run: the wizard walks into the wall, and the card says why; the first failed
    // run of a new game opens the guide of a failed run over it (D376), skipped here.
    await type(page, 'wizard.move_up()');
    await page.locator('#run').click();
    await expect(page.locator('.outcome')).toBeVisible({ timeout: ciTimes(30_000) });
    await expect(page.locator('.guide')).toHaveAttribute('data-step', 'again', { timeout: ciTimes(10_000) });
    await shoot(page, 'fail-guide');
    await skipGuide(page);
    await expect(page.locator('#hint')).toBeEnabled();
    await shoot(page, 'wrong-run');

    // A hint.
    await page.locator('#hint').click();
    await expect(page.locator('.hints .hint')).toHaveCount(1);
    await shoot(page, 'hint');

    // The winning run, and the win card that names the wizard.
    await type(page, 'wizard.move_right()');
    await page.locator('#run').click();
    await expect(page.locator('.win-card h3')).toHaveText(words.won, { timeout: ciTimes(30_000) });
    // The stars are drawn in one after another: the photograph waits for the last.
    await expect(page.locator('.win-card .star').nth(2)).toHaveCSS('opacity', '1');
    await shoot(page, 'win');

    // Next: the second lesson, not a level.
    await page.locator('#next').click();
    await expect(page.locator('.lesson-page h1')).toHaveText(words.second);
    await shoot(page, 'next-lesson');

    // The map: the story, the lesson and the gate done, the second lesson open.
    await page.locator('#lesson-map').click();
    const stops = page.locator('.stop');
    // The letter, the story at the gate, the first lesson and the gate (D78).
    for (const done of [0, 1, 2, 3]) await expect(stops.nth(done)).toHaveAttribute('data-state', 'done');
    await expect(stops.nth(4)).toHaveAttribute('data-state', 'open');
    await expect(stops.nth(5)).toHaveAttribute('data-state', 'locked');
    await shoot(page, 'map');

    // The start screen greets the wizard; the settings.
    await page.locator('#map-back').click();
    await expect(page.locator('.start-screen h2')).toHaveText(words.hello);
    await shoot(page, 'start-again');
    await page.locator('#settings-link').click();
    await expect(page.locator('.settings-screen h2')).toHaveText(words.settings);
    await shoot(page, 'settings');

    await context.close();
  });
}

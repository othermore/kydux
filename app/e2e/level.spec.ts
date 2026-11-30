import { expect, test, type Page } from '@playwright/test';
import { levelText } from './helpers';
import { ciTimes } from './support';

const LONG = { en: levelText('the-long-corridor', 'en'), es: levelText('the-long-corridor', 'es') };

/** Replaces the editor's text, as typing it would, without the editor's auto-closing. */
async function setCode(page: Page, code: string): Promise<void> {
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(code);
}

async function waitReady(page: Page, timeout = ciTimes(90_000)): Promise<void> {
  await expect(page.locator('#run')).toBeEnabled({ timeout });
}

async function run(page: Page): Promise<void> {
  await page.locator('#run').click();
  await expect(page.locator('.outcome')).toBeVisible({ timeout: ciTimes(30_000) });
}

const scene = (page: Page) => page.locator('#scene');
const outcome = (page: Page) => page.locator('.outcome-text');

test.describe('in English', () => {
  test.use({ locale: 'en-US' });

  test.beforeEach(async ({ page }) => {
    await page.goto('/play/#level/the-long-corridor');
    await waitReady(page);
    await page.locator('#speed').selectOption('4');
  });

  test('the page opens on the long path, isolated, with Python ready', async ({ page }) => {
    await expect(page).toHaveURL(/#level\/the-long-corridor$/);
    await expect(page).toHaveTitle(`Kydux — ${LONG.en.title}`);
    expect(await page.evaluate(() => globalThis.crossOriginIsolated)).toBe(true);
    await expect(page.locator('#status')).toHaveText(/^Python 3\.14\.\d+ ready$/);
    await expect(scene(page)).toHaveAttribute('data-wizard', '4,25');
    await expect(page.locator('.cm-content')).toContainText(LONG.en.starting_code.trim());
    await expect(page.locator('.goal').first()).toHaveText(LONG.en.goals[0] ?? '');
  });

  test('one step right, and the mark is not reached', async ({ page }) => {
    await setCode(page, 'wizard.move_right()');
    await run(page);
    await expect(scene(page)).toHaveAttribute('data-wizard', '5,25');
    await expect(scene(page)).toHaveAttribute('data-tick', '1');
    await expect(outcome(page)).toHaveText('Not yet: 1 of 2 goals met. Try again.');
    await expect(page.locator('.goal').first()).toHaveAttribute('data-mark', 'open');
  });

  test('eight steps reach the end of the path, the goal ticked as the wizard arrives', async ({ page }) => {
    await setCode(page, 'wizard.move_right(8)');
    await page.locator('#run').click();
    await expect(page.locator('.cm-kydux-running-line')).toHaveCount(1);
    await expect(page.locator('.goal').first()).toHaveAttribute('data-mark', 'met', { timeout: ciTimes(10_000) });
    await expect(outcome(page)).toHaveText('You did it, Kydux!');
    await expect(scene(page)).toHaveAttribute('data-wizard', '12,25');
    await expect(scene(page)).toHaveAttribute('data-state', 'done');
    await expect(page.locator('.cm-kydux-running-line')).toHaveCount(0);
  });

  test("an error is said in the child's words, its line marked in the editor", async ({ page }) => {
    await setCode(page, 'wizrd.move_right(8)');
    await run(page);
    await expect(outcome(page)).toHaveText(
      'There is nothing called wizrd here. Did you mean wizard? (line 1)',
    );
    await expect(outcome(page).locator('code')).toHaveText(['wizrd', 'wizard']);
    await expect(page.locator('.cm-kydux-error-line')).toHaveCount(1);
    await page.locator('.cm-content').press('End');
    await page.keyboard.type(' ');
    await expect(page.locator('.cm-kydux-error-line')).toHaveCount(0);
  });

  test('a loop that never ends tires the wizard out', async ({ page }) => {
    await setCode(page, 'while True:\n    wizard.say("hi")');
    await run(page);
    await expect(outcome(page)).toHaveText(
      'Your program has taken more than 100 steps and the wizard is tired. Is there a loop that never ends?',
    );
    await expect(scene(page)).toHaveAttribute('data-tick', '100');
  });

  test('a loop with no action in it is stopped, and Run works again', async ({ page }) => {
    await setCode(page, 'while True:\n    pass');
    const started = Date.now();
    await run(page);
    expect(Date.now() - started).toBeLessThan(10_000);
    await expect(outcome(page)).toHaveText(
      'Your program was stopped: it ran for more than 5 seconds without doing anything.',
    );
    await waitReady(page, 30_000);
    await setCode(page, 'wizard.move_right(8)');
    await run(page);
    await expect(outcome(page)).toHaveText('You did it, Kydux!');
  });

  test('Restart puts the wizard back at the start', async ({ page }) => {
    await setCode(page, 'wizard.move_right(8)');
    await run(page);
    await page.locator('#restart').click();
    await expect(scene(page)).toHaveAttribute('data-wizard', '4,25');
    await expect(page.locator('.outcome')).toBeHidden();
    await expect(page.locator('.goal').first()).toHaveAttribute('data-mark', 'open');
  });

  test('Ctrl-Enter runs the program from the editor', async ({ page }) => {
    await setCode(page, 'wizard.move_right(8)');
    await page.keyboard.press('ControlOrMeta+Enter');
    await expect(outcome(page)).toHaveText('You did it, Kydux!', { timeout: ciTimes(30_000) });
  });
});

test('in Spanish, and switching to English keeps the code typed', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'es-ES' });
  const page = await context.newPage();
  await page.goto('/play/#level/the-long-corridor');
  await waitReady(page);
  await expect(page.locator('.level-title')).toHaveText(LONG.es.title);
  await expect(page.locator('.goal').first()).toHaveText(LONG.es.goals[0] ?? '');
  await expect(page.locator('.cm-content')).toContainText(LONG.es.starting_code.trim());
  await expect(page.locator('#run')).toHaveText('Ejecutar');

  await page.locator('#language').selectOption('en');
  await expect(page.locator('.level-title')).toHaveText(LONG.en.title);
  await expect(page.locator('.cm-content')).toContainText(LONG.en.starting_code.trim());
  await expect(page.locator('#run')).toHaveText('Run');
  await expect(page).toHaveTitle(`Kydux — ${LONG.en.title}`);

  await setCode(page, 'wizard.move_right(2)');
  await page.locator('#run').click();
  await expect(outcome(page)).toHaveText('Not yet: 1 of 2 goals met. Try again.', {
    timeout: ciTimes(30_000),
  });
  await page.locator('#language').selectOption('es');
  await expect(page.locator('.cm-content')).toHaveText('wizard.move_right(2)');
  await expect(outcome(page)).toHaveText(
    'Todavía no: 1 de 2 objetivos cumplidos. Inténtalo otra vez.',
  );
  await context.close();
});

test("the built game does not ship a level's solution or wrong answers", async ({ request }) => {
  // The preview server answers an unknown path with the welcome page, whose words speak
  // of a wizard, so what matters is that no Python comes back, not the status.
  const level = await request.get('/content/levels/the-long-corridor/level.json');
  expect(await level.json()).toMatchObject({ id: 'the-long-corridor' });
  for (const path of ['solution.py', 'wrong/too_short.py']) {
    const answer = await request.get(`/content/levels/the-long-corridor/${path}`);
    expect(await answer.text()).not.toMatch(/wizard\.\w+\(/);
  }
});

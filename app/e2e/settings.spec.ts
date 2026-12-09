import { expect, type Page, test } from '@playwright/test';

test.use({ locale: 'en-US' });

/** The level opened, its start card waited for and closed: the card lies over the
 * whole window (D228), the handle between the panes under it. */
async function openTheCorridor(page: Page, address = '/play/#level/the-long-corridor'): Promise<void> {
  await page.goto(address);
  await page.locator('#start').click();
  await expect(page.locator('.card-overlay')).toHaveCount(0);
  await expect(page.locator('.cm-editor')).toBeVisible();
}

const editorFontSize = (page: Page) =>
  page.locator('.cm-content').evaluate((node) => getComputedStyle(node).fontSize);

/** The editor's letter: its first family, its width and its size (D238). */
const editorLetter = (page: Page) =>
  page.locator('.cm-content').evaluate((node) => {
    const style = getComputedStyle(node);
    const face = (style.fontFamily.split(',')[0] ?? '').replace(/["']/g, '').trim();
    return { face, stretch: style.fontStretch, size: style.fontSize };
  });

/** Whether the page's own face of that name has loaded, the one bundled with the game. */
const loaded = (page: Page, family: string) =>
  page.evaluate(async (name) => {
    await document.fonts.ready;
    return [...document.fonts].some((face) => face.family.replace(/["']/g, '') === name && face.status === 'loaded');
  }, family);

const stageWidth = async (page: Page) => (await page.locator('.stage').boundingBox())?.width ?? 0;

test('the settings open from the gear in the header, and Back returns to the start screen', async ({ page }) => {
  await page.goto('/play/#start');
  await page.locator('#settings-link').click();
  await expect(page).toHaveURL(/#settings$/);
  await expect(page.locator('.settings-screen h2')).toHaveText('Settings');
  // The settings themselves show no gear (D293).
  await expect(page.locator('#settings-link')).toHaveCount(0);
  await page.locator('#settings-back').click();
  await expect(page.locator('#continue')).toBeVisible();
  await expect(page.locator('header.top #settings-link')).toHaveAttribute('aria-label', 'Settings');
});

test('the text size chosen shows in the editor at once, and after a reload', async ({ page }) => {
  await openTheCorridor(page);
  await expect.poll(() => editorFontSize(page)).toBe('16px');
  // A level has its own gear beside its title, and the header none (D293).
  await expect(page.locator('#settings-link')).toHaveCount(0);
  await page.locator('#level-settings').click();
  await expect(page).toHaveURL(/#settings$/);
  await page.locator('#settings-font-size').selectOption('24');
  await expect(page.locator('#settings-sample')).toHaveCSS('font-size', '24px');
  await page.locator('#settings-back').click();
  await expect(page).toHaveURL(/#level\/the-long-corridor$/);
  await expect.poll(() => editorFontSize(page)).toBe('24px');
  await page.reload();
  await expect(page.locator('.cm-editor')).toBeVisible();
  await expect.poll(() => editorFontSize(page)).toBe('24px');
});

test('the speed chosen in the settings is the level screen speed', async ({ page }) => {
  await page.goto('/play/#settings');
  await page.locator('#settings-speed').selectOption('4');
  await openTheCorridor(page);
  await expect(page.locator('#speed')).toHaveValue('4');
});

test('the handle dragged moves the panes, the share stays after a reload, and a double-click restores it', async ({
  page,
}) => {
  await openTheCorridor(page);
  const before = await stageWidth(page);
  const handle = page.locator('#split');
  const box = await handle.boundingBox();
  if (!box) throw new Error('no handle');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x - 150, y, { steps: 5 });
  await page.mouse.up();
  const after = await stageWidth(page);
  expect(after).toBeLessThan(before - 100);

  await page.reload();
  // The level opens on its start card again (D248).
  await page.locator('#start').click();
  await expect(page.locator('.cm-editor')).toBeVisible();
  await expect.poll(() => stageWidth(page)).toBeCloseTo(after, -1);

  await page.locator('#split').dblclick();
  await expect.poll(() => stageWidth(page)).toBeCloseTo(before, -1);
});

test('the handle keeps the scene between its least and its most', async ({ page }) => {
  await openTheCorridor(page);
  const handle = page.locator('#split');
  const box = await handle.boundingBox();
  if (!box) throw new Error('no handle');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(0, y, { steps: 5 });
  await page.mouse.up();
  await expect(handle).toHaveAttribute('aria-valuenow', '35');
  await handle.focus();
  await page.keyboard.press('ArrowRight');
  await expect(handle).toHaveAttribute('aria-valuenow', '40');
});

test("the lessons are read short or long, the game's own, short where nothing says long (D379)", async ({
  browser,
}) => {
  const context = await browser.newContext({ locale: 'es-ES' });
  const page = await context.newPage();
  await page.goto('/play/#settings');
  // After the language, before the speed.
  const order = await page
    .locator('.settings-list select')
    .evaluateAll((selects) => selects.map((select) => select.id));
  expect(order.slice(0, 3)).toEqual(['settings-language', 'settings-lessons', 'settings-speed']);
  await expect(page.locator('label.setting', { has: page.locator('#settings-lessons') })).toContainText('Lecciones');
  await expect(page.locator('#settings-lessons option')).toHaveText(['Cortas', 'Largas']);
  await expect(page.locator('#settings-lessons')).toHaveValue('short');
  // Under the choice, in small letters, what the length chosen does (D388).
  const note = page.locator('#settings-lessons-note');
  await expect(page.locator('#settings-lessons')).toHaveAttribute('aria-describedby', 'settings-lessons-note');
  await expect(note).toHaveText(
    'Los niveles empezarán tras una lección corta, y podrás ver las lecciones completas si te atascas.',
  );
  const under = await page.evaluate(() => {
    const row = document.querySelector('#settings-lessons')?.closest('label')?.getBoundingClientRect();
    const words = document.querySelector('#settings-lessons-note');
    const speed = document.querySelector('#settings-speed')?.closest('label')?.getBoundingClientRect();
    const box = words?.getBoundingClientRect();
    if (!row || !words || !box || !speed) return null;
    return {
      placed: box.top >= row.bottom && box.bottom <= speed.top,
      small: parseFloat(getComputedStyle(words).fontSize) < parseFloat(getComputedStyle(document.body).fontSize),
    };
  });
  expect(under).toEqual({ placed: true, small: true });
  await page.locator('#settings-lessons').selectOption('long');
  await expect(note).toHaveText('Los niveles empezarán tras una lección completa.');
  // Kept at once, in the saved game.
  await page.reload();
  await expect(page.locator('#settings-lessons')).toHaveValue('long');
  const kept = await page.evaluate(() => {
    const game = localStorage.getItem(`kydux.game.${localStorage.getItem('kydux.current')}`);
    return game ? (JSON.parse(game) as { lessonLength?: string }).lessonLength : undefined;
  });
  expect(kept).toBe('long');
  await context.close();
});

test('the settings in Spanish, and a language chosen there', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'es-ES' });
  const page = await context.newPage();
  await page.goto('/play/#settings');
  await expect(page.locator('.settings-screen h2')).toHaveText('Ajustes');
  await expect(page.locator('#settings-back')).toHaveText('Volver');
  await page.locator('#settings-language').selectOption('en');
  await expect(page.locator('.settings-screen h2')).toHaveText('Settings');
  await context.close();
});

test("the editor's sizes are 14, 16, 20 and 24, and 16 where nothing is chosen (D223, D238)", async ({ page }) => {
  await page.goto('/play/#settings');
  const sizes = await page.locator('#settings-font-size option').evaluateAll((options) =>
    options.map((option) => (option as HTMLOptionElement).value),
  );
  expect(sizes).toEqual(['14', '16', '20', '24']);
  await expect(page.locator('#settings-font-size')).toHaveValue('16');
});

test("the code is set in the bundled Inconsolata at 16, no other face is asked for, and no request leaves the page's origin (D238)", async ({
  page,
}) => {
  const asked: string[] = [];
  page.on('request', (request) => asked.push(request.url()));
  await openTheCorridor(page);
  await expect.poll(() => editorLetter(page)).toEqual({ face: 'Inconsolata', stretch: '100%', size: '16px' });
  await expect.poll(() => loaded(page, 'Inconsolata')).toBe(true);
  const origin = new URL(page.url()).origin;
  const elsewhere = asked.filter((url) => /^https?:/.test(url) && new URL(url).origin !== origin);
  expect(elsewhere).toEqual([]);
  expect(asked.filter((url) => /noto/i.test(url))).toEqual([]);
});

test('the settings offer no letter to choose, with ?debug or without (D238)', async ({ page }) => {
  for (const address of ['/play/#settings', '/play/?debug#settings']) {
    await page.goto(address);
    await expect(page.locator('#settings-font-size')).toBeVisible();
    await expect(page.locator('#settings-code-font')).toHaveCount(0);
  }
});

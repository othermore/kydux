import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type BrowserContext, expect, type Page, test } from '@playwright/test';
import { levelsNamed, mentions } from '../scripts/published.mjs';
import { GUIDES_OFF, TIPS_OFF } from './helpers';
import { ciTimes } from './support';

// The published game (D328, D329): the build served as plain files, with no header of
// the game's own, under the published host's name. The browser is told that the name
// is this machine and that its plain HTTP is a secure context, as the real host's HTTPS
// is. Nothing reaches Google or GoatCounter: every request to them is answered here and
// kept, and the test reads what the game sent. The welcome page (D370) asks about the
// cookies as the game does, over itself, and counts itself as /about; a lesson's page
// (D404) does the same and counts itself as /lessons/<id>, the index as /lessons.

const HOST = 'kydux.kidux.org';
const PORT = 4175;
const ORIGIN = `http://${HOST}:${PORT}`;
const DIST = fileURLToPath(new URL('../dist', import.meta.url));

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
};

function words(lang: 'en' | 'es'): Record<string, Record<string, string>> {
  return JSON.parse(readFileSync(fileURLToPath(new URL(`../../i18n/${lang}.json`, import.meta.url)), 'utf8'));
}

const EN = words('en');
const ES = words('es');

/** A server of plain files, as a host of static pages is: a folder's address answered
 * with its index.html, a type, a 404, no more. */
function plainServer(): Server {
  return createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url ?? '/', ORIGIN).pathname);
    const file = join(DIST, normalize(path.endsWith('/') ? `${path}index.html` : path));
    if (!file.startsWith(DIST) || !existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
      return;
    }
    response.writeHead(200, {
      'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'max-age=600',
    });
    createReadStream(file).pipe(response);
  });
}

/** What the game sent outside, by where it went. */
interface Sent {
  tag: string[];
  google: string[];
  goat: URL[];
}

/** Answers every request to the counting services here, and keeps it. */
async function catchCounting(context: BrowserContext): Promise<Sent> {
  const sent: Sent = { tag: [], google: [], goat: [] };
  await context.route(/^https:\/\/[^/]*googletagmanager\.com\//, (route) => {
    sent.tag.push(route.request().url());
    return route.fulfill({ contentType: 'text/javascript', body: '/* Google\'s tag, not loaded in this test. */' });
  });
  await context.route(/^https:\/\/[^/]*(google-analytics\.com|analytics\.google\.com)\//, (route) => {
    sent.google.push(route.request().url());
    return route.fulfill({ status: 204, body: '' });
  });
  await context.route(/^https:\/\/kidux\.goatcounter\.com\//, (route) => {
    sent.goat.push(new URL(route.request().url()));
    return route.fulfill({
      contentType: 'image/gif',
      body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'),
    });
  });
  return sent;
}

/** The entries of Google's queue, as arrays. */
function queued(page: Page): Promise<unknown[][]> {
  return page.evaluate(() => (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>)));
}

/** The events of a name in Google's queue, with what each tells. */
async function events(page: Page, name: string): Promise<Record<string, unknown>[]> {
  return (await queued(page))
    .filter((entry) => entry[0] === 'event' && entry[1] === name)
    .map((entry) => entry[2] as Record<string, unknown>);
}

const goatPaths = (sent: Sent, event = false) =>
  sent.goat.filter((url) => (url.searchParams.get('e') === 'true') === event).map((url) => url.searchParams.get('p'));

/** The cookies accepted before the page loads, as a visitor who said yes has them. */
async function acceptedBefore(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => localStorage.setItem('kydux.cookies', 'yes'));
}

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

// The browser's own start: the published name is this machine, and its plain HTTP a
// secure context. Chromium itself is started, headless: its headless shell, which the
// other specs run in, does not take the second switch. Another host's pages are opened
// as they always are.
test.use({
  channel: 'chromium',
  launchOptions: {
    args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`, `--unsafely-treat-insecure-origin-as-secure=${ORIGIN}`],
  },
});

/** The published host's storage as every spec's: the tips and the later steps of the
 * screen's guide off (D214, D376), on this host's own origin. */
const QUIET = {
  cookies: [],
  origins: [
    {
      origin: ORIGIN,
      localStorage: [
        { name: TIPS_OFF, value: '1' },
        { name: GUIDES_OFF, value: '1' },
      ],
    },
  ],
};

test.describe('on the published host, served as plain files', () => {
  test.use({
    locale: 'en-US',
    baseURL: `${ORIGIN}/`,
    storageState: QUIET,
  });

  let server: Server;
  test.beforeAll(async () => {
    server = plainServer();
    await new Promise<void>((resolve) => server.listen(PORT, '127.0.0.1', resolve));
  });
  test.afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  test('the page isolates itself, and the notice comes before the game', async ({ page, context }) => {
    const sent = await catchCounting(context);
    await page.goto('/play/');
    await expect(page.locator('#cookie-notice')).toBeVisible();
    // The service worker gave the page the headers the host does not send (D329).
    expect(await page.evaluate(() => globalThis.crossOriginIsolated)).toBe(true);
    await expect(page).toHaveTitle(EN.cookies?.page_title ?? '');
    await expect(page.locator('#cookies-title')).toHaveText(EN.cookies?.title ?? '');
    // Nothing of the game is on the page, and Google has not been asked for anything.
    await expect(page.locator('#app > *')).toHaveCount(1);
    await expect(page.locator('.story-screen')).toHaveCount(0);
    expect(sent.tag).toEqual([]);
    expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
    await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/cookies']);

    // The notice is read in the other language too.
    await page.locator('.cookie-languages [data-language="es"]').click();
    await expect(page.locator('#cookies-title')).toHaveText(ES.cookies?.title ?? '');
    await page.locator('.cookie-languages [data-language="en"]').click();

    // The notice is one line and two buttons.
    await expect(page.locator('.cookie-words p:not(.cookie-buttons)')).toHaveCount(0);
    await expect(page.locator('#cookies-accept')).toHaveText(EN.cookies?.accept ?? '');
    await expect(page.locator('#cookies-refuse')).toHaveText(EN.cookies?.refuse ?? '');

    // Refuse brings the whole of why, and asks whether the reader is sure.
    await page.locator('#cookies-refuse').click();
    await expect(page.locator('#cookies-title')).toHaveText(EN.cookies?.why_title ?? '');
    await expect(page.locator('.cookie-words')).toContainText(EN.cookies?.text ?? '');
    await expect(page.locator('.cookie-words')).toContainText(EN.cookies?.detail ?? '');
    await expect(page.locator('#cookies-sure')).toHaveText(EN.cookies?.sure ?? '');
    await expect(page.locator('#cookies-accept')).toHaveText(EN.cookies?.accept_them ?? '');
    await expect(page.locator('#cookies-accept')).toBeFocused();
    await expect(page.locator('#cookies-refuse')).toHaveText(EN.cookies?.refuse_sure ?? '');
    await expect.poll(() => goatPaths(sent, true)).toEqual(['/kydux/cookies/why']);

    // The second press is the no: the game opens, on the letter for a child who has never
    // played, and Google is never asked.
    await page.locator('#cookies-refuse').click();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
    await expect(page.locator('.story-screen')).toBeVisible();
    await expect.poll(() => goatPaths(sent, true)).toEqual(['/kydux/cookies/why', '/kydux/cookies/refused']);
    await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/cookies', '/kydux/story/the-letter']);
    expect(await page.evaluate(() => localStorage.getItem('kydux.cookies'))).toMatch(/^no@\d+$/);

    // The no is kept for now: the game opens at once the next time, and counts without
    // cookies.
    await page.reload();
    await expect(page.locator('.story-screen')).toBeVisible();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
    await page.locator('#settings-link').click();
    await expect(page.locator('.settings-screen')).toBeVisible();
    await expect.poll(() => goatPaths(sent).at(-1)).toBe('/kydux/settings');
    expect(sent.tag).toEqual([]);
    expect(sent.google).toEqual([]);
    expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
    expect(await context.cookies()).toEqual([]);

    // The settings say so, and hold the button that accepts them.
    await expect(page.locator('#settings-cookies p')).toHaveText(EN.cookies?.settings_refused ?? '');
    await expect(page.locator('#cookies-withdraw')).toHaveCount(0);
    await page.locator('#settings-cookies #cookies-accept').click();
    await expect(page.locator('#cookies-withdraw')).toBeVisible();
    await expect.poll(() => sent.tag).toHaveLength(1);
    expect(await page.evaluate(() => localStorage.getItem('kydux.cookies'))).toBe('yes');
  });

  for (const [at, other, said, otherSaid, lang] of [
    ['/', '/es/', EN, ES, 'en'],
    ['/es/', '/', ES, EN, 'es'],
  ] as const) {
    test(`the welcome page at ${at} asks about the cookies over itself, and counts itself as /about (D370)`, async ({
      page,
      context,
    }) => {
      const sent = await catchCounting(context);
      await page.goto(at);
      // The notice is in its layer, over the page as the server sent it: the page's
      // words are under it, and its title is the page's own.
      const layer = page.locator('.cookie-overlay');
      await expect(layer.locator('#cookie-notice')).toBeVisible();
      await expect(layer).toHaveAttribute('role', 'dialog');
      await expect(page.locator('#app')).toHaveAttribute('inert');
      await expect(page.locator('html')).toHaveClass(/\basking\b/);
      await expect(page.locator('#app #about-what h3')).toHaveText(said.about?.what_title ?? '');
      await expect(page).toHaveTitle(said.about?.page_title ?? '');
      await expect(page.locator('#cookies-title')).toHaveText(said.cookies?.title ?? '');
      expect(sent.tag).toEqual([]);
      expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
      await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/cookies']);

      // The notice's other language is that language's welcome page, the notice in it.
      await page.locator(`.cookie-languages a[data-language="${lang === 'en' ? 'es' : 'en'}"]`).click();
      await expect(page).toHaveURL(new RegExp(`:${PORT}${other.replace(/\//g, '\\/')}#about$`));
      await expect(page.locator('.cookie-overlay #cookies-title')).toHaveText(otherSaid.cookies?.title ?? '');
      await expect(page.locator('#app #about-what h3')).toHaveText(otherSaid.about?.what_title ?? '');
      await page.locator(`.cookie-languages a[data-language="${lang}"]`).click();
      await expect(page).toHaveURL(new RegExp(`:${PORT}${at.replace(/\//g, '\\/')}#about$`));
      await expect(page.locator('.cookie-languages button[data-language="' + lang + '"]')).toBeDisabled();

      // The notice is one line and two buttons.
      await expect(page.locator('.cookie-words p:not(.cookie-buttons)')).toHaveCount(0);
      await expect(page.locator('#cookies-accept')).toHaveText(said.cookies?.accept ?? '');
      await expect(page.locator('#cookies-refuse')).toHaveText(said.cookies?.refuse ?? '');

      // Refuse brings the whole of why, and asks whether the reader is sure.
      await page.locator('#cookies-refuse').click();
      await expect(page.locator('#cookies-title')).toHaveText(said.cookies?.why_title ?? '');
      await expect(page.locator('.cookie-words')).toContainText(said.cookies?.text ?? '');
      await expect(page.locator('.cookie-words')).toContainText(said.cookies?.detail ?? '');
      await expect(page.locator('#cookies-sure')).toHaveText(said.cookies?.sure ?? '');
      await expect(page.locator('#cookies-accept')).toHaveText(said.cookies?.accept_them ?? '');
      await expect(page.locator('#cookies-accept')).toBeFocused();
      await expect(page.locator('#cookies-refuse')).toHaveText(said.cookies?.refuse_sure ?? '');
      await expect.poll(() => goatPaths(sent, true)).toEqual(['/kydux/cookies/why']);

      // The second press is the no: the layer goes, the page takes clicks again, and it
      // is counted as /about; Google is never asked.
      await page.locator('#cookies-refuse').click();
      await expect(page.locator('.cookie-overlay')).toHaveCount(0);
      await expect(page.locator('#app')).not.toHaveAttribute('inert');
      await expect(page.locator('html')).not.toHaveClass(/\basking\b/);
      await expect.poll(() => goatPaths(sent, true)).toEqual(['/kydux/cookies/why', '/kydux/cookies/refused']);
      await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/cookies', '/kydux/cookies', '/kydux/cookies', '/kydux/about']);
      expect(await page.evaluate(() => localStorage.getItem('kydux.cookies'))).toMatch(/^no@\d+$/);

      // The no is kept: the page is counted at once the next time, without cookies.
      await page.reload();
      await expect(page.locator('#about-what h3')).toBeVisible();
      await expect(page.locator('.cookie-overlay')).toHaveCount(0);
      await expect.poll(() => goatPaths(sent).at(-1)).toBe('/kydux/about');
      expect(goatPaths(sent)).toHaveLength(5);
      expect(sent.tag).toEqual([]);
      expect(sent.google).toEqual([]);
      expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
      expect(await context.cookies()).toEqual([]);
    });
  }

  test('the notice over the welcome page in Spanish (D370)', async ({ browser }) => {
    const context = await browser.newContext({
      locale: 'es-ES',
      viewport: { width: 1280, height: 800 },
      baseURL: `${ORIGIN}/`,
      storageState: QUIET,
    });
    await catchCounting(context);
    const page = await context.newPage();
    await page.goto('/es/');
    await expect(page.locator('.cookie-overlay #cookie-notice')).toBeVisible();
    const picture = page.locator('.cookie-picture');
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    // The card whole, in the middle of the window.
    const card = await page.locator('.cookie-card').boundingBox();
    expect(card!.y).toBeGreaterThanOrEqual(0);
    expect(card!.y + card!.height).toBeLessThanOrEqual(800);
    expect(Math.abs(card!.x + card!.width / 2 - 640)).toBeLessThan(10);
    await page.screenshot({ path: 'e2e/shots/welcome-notice-es-ES.png' });
    await context.close();
  });

  test("a lesson's page asks about the cookies over itself, in its language, and counts itself as /lessons/<id> (D404)", async ({
    page,
    context,
  }) => {
    const sent = await catchCounting(context);
    await page.goto('/es/lessons/lists/');
    const layer = page.locator('.cookie-overlay');
    await expect(layer.locator('#cookie-notice')).toBeVisible();
    await expect(page.locator('#app')).toHaveAttribute('inert');
    await expect(page.locator('#app h1')).toHaveText('Las listas');
    await expect(page).toHaveTitle('Las listas — Lección de Python de Kydux');
    await expect(page.locator('#cookies-title')).toHaveText(ES.cookies?.title ?? '');
    await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/cookies']);
    // The notice's other language is the same lesson in that language.
    await page.locator('.cookie-languages a[data-language="en"]').click();
    await expect(page).toHaveURL(new RegExp(`:${PORT}/lessons/lists/$`));
    await expect(page.locator('.cookie-overlay #cookies-title')).toHaveText(EN.cookies?.title ?? '');
    await expect(page.locator('#app h1')).toHaveText('Lists');
    await page.locator('.cookie-languages a[data-language="es"]').click();
    await expect(page).toHaveURL(new RegExp(`:${PORT}/es/lessons/lists/$`));
    // Once it is answered, the page is counted as the lesson's page, in its language.
    await page.locator('#cookies-accept').click();
    await expect(layer).toHaveCount(0);
    await expect(page.locator('#app')).not.toHaveAttribute('inert');
    await expect.poll(() => sent.tag).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-LHD6DKXB9P']);
    expect(await events(page, 'page_view')).toEqual([
      { page_location: `https://${HOST}/lessons/lists`, page_title: 'lessons lists', game_language: 'es' },
    ]);
    await expect.poll(() => goatPaths(sent).at(-1)).toBe('/kydux/lessons/lists');
    // The index is counted as /lessons, the notice answered before.
    await page.goto('/lessons/');
    await expect(layer).toHaveCount(0);
    await expect.poll(() => goatPaths(sent).at(-1)).toBe('/kydux/lessons');
  });

  test("the notice over a lesson's page in Spanish (D404)", async ({ browser }) => {
    const context = await browser.newContext({
      locale: 'es-ES',
      viewport: { width: 1280, height: 800 },
      baseURL: `${ORIGIN}/`,
      storageState: QUIET,
    });
    await catchCounting(context);
    const page = await context.newPage();
    await page.goto('/es/lessons/lists/');
    await expect(page.locator('.cookie-overlay #cookie-notice')).toBeVisible();
    const picture = page.locator('.cookie-picture');
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    const teacher = page.locator('#lesson-teacher img');
    await expect.poll(() => teacher.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await page.screenshot({ path: 'e2e/shots/lesson-notice-es-ES.png' });
    await context.close();
  });

  test('a browser that answered on one page of the site is not asked on another', async ({ page, context }) => {
    await catchCounting(context);
    // Answered on the welcome page: the game its button opens asks nothing.
    await page.goto('/');
    await page.locator('#cookies-accept').click();
    await expect(page.locator('.cookie-overlay')).toHaveCount(0);
    await page.locator('#about-play').click();
    await expect(page).toHaveURL(/\/play\/#story\/the-letter$/);
    await expect(page.locator('.story-screen')).toBeVisible();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
    // Answered in the game: the welcome page asks nothing.
    await page.evaluate(() => localStorage.removeItem('kydux.cookies'));
    await page.reload();
    await expect(page.locator('#cookie-notice')).toBeVisible();
    await page.locator('#cookies-refuse').click();
    await page.locator('#cookies-refuse').click();
    await expect(page.locator('.story-screen')).toBeVisible();
    await page.goto('/#about');
    await expect(page.locator('#about-what h3')).toBeVisible();
    await expect(page.locator('.cookie-overlay')).toHaveCount(0);
    await expect(page.locator('#app')).not.toHaveAttribute('inert');
  });

  test('once accepted on the welcome page, it is counted as /about, as a screen of the game is', async ({
    page,
    context,
  }) => {
    const sent = await catchCounting(context);
    await page.goto('/es/');
    await page.locator('#cookies-accept').click();
    await expect(page.locator('.cookie-overlay')).toHaveCount(0);
    await expect.poll(() => sent.tag).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-LHD6DKXB9P']);
    const queue = await queued(page);
    expect(queue[0]).toEqual([
      'consent',
      'default',
      { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' },
    ]);
    expect(queue).toContainEqual(['config', 'G-LHD6DKXB9P', { send_page_view: false }]);
    expect(queue).toContainEqual(['set', { page_location: `https://${HOST}/about`, page_title: 'about' }]);
    expect(await events(page, 'page_view')).toEqual([
      { page_location: `https://${HOST}/about`, page_title: 'about', game_language: 'es' },
    ]);
    await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/cookies', '/kydux/about']);
    // The yes is kept: the page is counted at once the next time, Google's tag with it.
    await page.reload();
    await expect(page.locator('.cookie-overlay')).toHaveCount(0);
    await expect.poll(() => sent.tag).toHaveLength(2);
    expect(await events(page, 'page_view')).toEqual([
      { page_location: `https://${HOST}/about`, page_title: 'about', game_language: 'es' },
    ]);
  });

  test('a game opened from the welcome page sends GoatCounter no referrer', async ({ page, context }) => {
    const sent = await catchCounting(context);
    await acceptedBefore(context);
    await page.goto('/', { referer: 'https://kidux.org/' });
    await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/about']);
    expect(sent.goat[0]?.searchParams.get('r')).toBe('https://kidux.org/');
    await page.locator('#about-play').click();
    await expect(page.locator('.story-screen')).toBeVisible();
    await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/about', '/kydux/story/the-letter']);
    expect(sent.goat[1]?.searchParams.has('r')).toBe(false);
  });

  test('once accepted, the game opens and counts each screen as a page', async ({ page, context }) => {
    const sent = await catchCounting(context);
    await page.goto('/play/');
    await page.locator('#cookies-accept').click();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
    // A child who has never played is shown the letter.
    await expect(page.locator('.story-screen')).toBeVisible();
    await expect.poll(() => sent.tag).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-LHD6DKXB9P']);
    const queue = await queued(page);
    expect(queue[0]).toEqual([
      'consent',
      'default',
      { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' },
    ]);
    expect(queue).toContainEqual(['config', 'G-LHD6DKXB9P', { send_page_view: false }]);
    const letter = { page_location: `https://${HOST}/story/the-letter`, page_title: 'story the-letter' };
    expect(queue).toContainEqual(['set', letter]);
    expect(await events(page, 'page_view')).toEqual([{ ...letter, game_language: 'en' }]);
    await expect.poll(() => goatPaths(sent)).toEqual(['/kydux/cookies', '/kydux/story/the-letter']);

    await page.locator('#settings-link').click();
    await expect(page.locator('.settings-screen')).toBeVisible();
    expect((await events(page, 'page_view')).map((view) => view.page_location)).toEqual([
      `https://${HOST}/story/the-letter`,
      `https://${HOST}/settings`,
    ]);
    await expect.poll(() => goatPaths(sent).at(-1)).toBe('/kydux/settings');

    // The yes is kept: the game opens at once the next time.
    await page.reload();
    await expect(page.locator('.settings-screen')).toBeVisible();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
  });

  test('a level runs Python there, and a win is told with its seconds, runs and stars', async ({ page, context }) => {
    const sent = await catchCounting(context);
    await acceptedBefore(context);
    await page.goto('/play/#level/the-long-corridor');
    await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
    expect(await page.evaluate(() => globalThis.crossOriginIsolated)).toBe(true);
    await expect(page.locator('#status')).toHaveText(/^Python 3\.14\.\d+ ready$/);
    await page.locator('#speed').selectOption('4');
    await page.locator('.cm-content').click();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.insertText('wizard.move_right(8)');
    await page.locator('#run').click();
    await expect(page.locator('.win-card')).toBeVisible({ timeout: ciTimes(30_000) });

    expect((await events(page, 'page_view')).map((view) => view.page_location)).toEqual([
      `https://${HOST}/level/the-long-corridor`,
    ]);
    const runs = await events(page, 'program_run');
    expect(runs).toHaveLength(1);
    expect(runs[0]).toMatchObject({ level: 'the-long-corridor', runs: 1, result: 'won', game_language: 'en' });
    expect(runs[0]).not.toHaveProperty('error_kind');
    const [won, ...more] = await events(page, 'level_won');
    expect(more).toEqual([]);
    expect(won).toMatchObject({ level: 'the-long-corridor', runs: 1, hints: 0, game_language: 'en' });
    expect(won?.stars).toBeGreaterThanOrEqual(1);
    expect(typeof won?.seconds).toBe('number');
    await expect.poll(() => goatPaths(sent, true)).toEqual(['/kydux/won/the-long-corridor']);
    expect(goatPaths(sent)).toEqual(['/kydux/level/the-long-corridor']);

    // Leaving the level won tells nothing more of it.
    await page.locator('#home').click();
    await expect(page.locator('.start-screen')).toBeVisible();
    expect(await events(page, 'level_left')).toEqual([]);
  });

  test('each run is told with how it ended, and each hint read', async ({ page, context }) => {
    const sent = await catchCounting(context);
    await acceptedBefore(context);
    await page.goto('/play/#level/the-long-corridor');
    await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
    await page.locator('#speed').selectOption('4');
    const run = async (program: string) => {
      await page.locator('.cm-content').click();
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.insertText(program);
      await page.locator('#run').click();
    };

    // A program that stops short of the goal, and one Python cannot read. What the
    // child wrote is in neither.
    await run('wizard.move_right(2)');
    await expect.poll(() => events(page, 'program_run'), { timeout: ciTimes(30_000) }).toHaveLength(1);
    await run('marta = wizard.move_right(');
    await expect.poll(() => events(page, 'program_run'), { timeout: ciTimes(30_000) }).toHaveLength(2);
    const [short, unread] = await events(page, 'program_run');
    expect(short).toMatchObject({ level: 'the-long-corridor', runs: 1, result: 'incomplete', game_language: 'en' });
    expect(short).not.toHaveProperty('error_kind');
    expect(typeof short?.seconds).toBe('number');
    expect(unread).toMatchObject({ level: 'the-long-corridor', runs: 2, result: 'error', error_kind: 'unclosed' });
    expect(Object.keys(unread ?? {}).sort()).toEqual(['error_kind', 'game_language', 'level', 'result', 'runs', 'seconds']);
    expect(JSON.stringify(await queued(page))).not.toContain('marta');

    // A hint read is told with its number and the runs before it.
    await expect(page.locator('#hint')).toBeEnabled();
    await page.locator('#hint').click();
    await expect(page.locator('.hints .hint')).toHaveCount(1);
    expect(await events(page, 'hint_read')).toEqual([
      { level: 'the-long-corridor', seconds: short?.seconds, runs: 2, hints: 1, game_language: 'en' },
    ]);

    // GoatCounter is told of neither.
    expect(goatPaths(sent, true)).toEqual([]);
  });

  test("the tester's mode is not there", async ({ page, context }) => {
    await catchCounting(context);
    await acceptedBefore(context);
    // A newcomer's map keeps its locked stops closed: the mode would make each a link.
    await page.goto('/play/?debug#map');
    await expect(page.locator('.map-screen a.stop-body').first()).toBeAttached({ timeout: ciTimes(90_000) });
    expect(await page.locator('.map-screen span.stop-body').count()).toBeGreaterThan(0);
    // A level has no button for its solution.
    await page.goto('/play/?debug#level/the-long-corridor');
    await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
    await expect(page.locator('#debug-solution')).toHaveCount(0);
  });

  test('a level left without a win is told as left', async ({ page, context }) => {
    await catchCounting(context);
    await acceptedBefore(context);
    await page.goto('/play/#level/the-long-corridor');
    await expect(page.locator('#run')).toBeEnabled({ timeout: ciTimes(90_000) });
    await page.locator('#home').click();
    await expect(page.locator('.start-screen')).toBeVisible();
    const left = await events(page, 'level_left');
    expect(left).toHaveLength(1);
    expect(left[0]).toMatchObject({ level: 'the-long-corridor', runs: 0, game_language: 'en' });
  });

  test('a no is asked again after a day and a half, and a yes never', async ({ page }) => {
    const HOUR = 3600 * 1000;
    const kept = (answer: string) => page.evaluate((value) => localStorage.setItem('kydux.cookies', value), answer);
    await page.goto('/play/');
    await expect(page.locator('#cookie-notice')).toBeVisible();
    await kept(`no@${Date.now() - 35 * HOUR}`);
    await page.reload();
    await expect(page.locator('.story-screen')).toBeVisible();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
    await kept(`no@${Date.now() - 37 * HOUR}`);
    await page.reload();
    await expect(page.locator('#cookie-notice')).toBeVisible();
    await expect(page.locator('.story-screen')).toHaveCount(0);
    // A yes given long ago still holds: nothing about it says when.
    await kept('yes');
    await page.reload();
    await expect(page.locator('.story-screen')).toBeVisible();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
  });

  test('the settings take the yes back, and the counting cookies with it', async ({ page, context }) => {
    const sent = await catchCounting(context);
    await context.addCookies([{ name: '_ga', value: 'GA1.1.1.1', domain: '.kidux.org', path: '/' }]);
    await page.goto('/play/#settings');
    await page.locator('#cookies-accept').click();
    await expect(page.locator('#settings-cookies h3')).toHaveText(EN.cookies?.settings_title ?? '');
    await expect(page.locator('#settings-cookies p')).toHaveText(EN.cookies?.settings_accepted ?? '');
    expect(await page.evaluate(() => localStorage.getItem('kydux.cookies'))).toBe('yes');
    await expect.poll(() => sent.tag).toHaveLength(1);
    await page.locator('#cookies-withdraw').click();
    // The page starts again, on the settings and without Google.
    await expect(page.locator('#settings-cookies p')).toHaveText(EN.cookies?.settings_refused ?? '');
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('kydux.cookies'))).toMatch(/^no@\d+$/);
    expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
    expect(sent.tag).toHaveLength(1);
    expect((await context.cookies()).filter((cookie) => cookie.name.startsWith('_ga'))).toEqual([]);
  });
});

test("the built site's pages, the lessons' among them, say nothing of how the project is made and name no level (D400, D405)", () => {
  /** Every page of the build, by its place in it. */
  function* pages(folder: string, under = ''): Generator<string> {
    for (const name of readdirSync(join(DIST, folder)).sort()) {
      const path = `${under}${name}`;
      if (path === 'pyodide' || path === '__debug' || path === 'content' || path === 'assets') continue;
      if (statSync(join(DIST, folder, name)).isDirectory()) yield* pages(join(folder, name), `${path}/`);
      else if (name.endsWith('.html')) yield path;
    }
  }
  const all = [...pages('')];
  expect(all.filter((path) => /^(?:es\/)?lessons\/(?:[a-z0-9-]+\/)?index\.html$/.test(path))).toHaveLength(82);
  for (const path of [...all, 'sitemap.xml']) {
    const text = readFileSync(join(DIST, path), 'utf8');
    expect(mentions(path, text), path).toEqual([]);
    expect(levelsNamed(path, text), path).toEqual([]);
  }
});

test.describe('on any other host', () => {
  test.use({ locale: 'en-US' });

  test('no notice, no setting about cookies, and nothing sent outside', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).hostname !== 'localhost') outside.push(request.url());
    });
    // The welcome page, as the game, asks nothing and counts nothing.
    await page.goto('/');
    await expect(page.locator('#about-what h3')).toBeVisible();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
    await expect(page.locator('.cookie-overlay')).toHaveCount(0);
    await expect(page.locator('#app')).not.toHaveAttribute('inert');
    await page.goto('/play/');
    await expect(page.locator('.story-screen')).toBeVisible();
    await expect(page.locator('#cookie-notice')).toHaveCount(0);
    await page.locator('#settings-link').click();
    await expect(page.locator('.settings-screen')).toBeVisible();
    await expect(page.locator('#settings-cookies')).toHaveCount(0);
    expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
    expect(outside.filter((url) => !url.startsWith('data:') && !url.startsWith('blob:'))).toEqual([]);
  });
});

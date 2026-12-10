// The welcome page (D368, D369, D370): a page of plain HTML for each language, `/` in
// English and `/es/` in Spanish, read whole with JavaScript off, with a head that says
// what the game is; a first visit at the root sent to the page of its language, a child
// who has played and every address of the game sent on to /play/; Start playing opening
// the game in the page's language; the page silent, and asking for nothing of the game;
// its painting, its people (D294), for whom, its three pictures of the game in their
// order, the line under them to the lessons' index of its language (D403), and the game's
// header and foot around it (D339, D365).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';
import { MARTA, seedWizard } from './helpers';

function words(lang: 'en' | 'es'): Record<string, Record<string, string>> {
  return JSON.parse(readFileSync(fileURLToPath(new URL(`../../i18n/${lang}.json`, import.meta.url)), 'utf8'));
}

const WORDS = { en: words('en'), es: words('es') };

/** The game's own entry, as its page asks for it. */
function gameEntry(): string {
  const shell = readFileSync(fileURLToPath(new URL('../dist/play/index.html', import.meta.url)), 'utf8');
  const entry = /<script type="module" crossorigin src="([^"]+)"/.exec(shell)?.[1];
  if (!entry) throw new Error('the game shell names no entry');
  return entry;
}

const PAGES = [
  {
    lang: 'en',
    at: '/',
    locale: 'en-US',
    parts: ['The game.', 'The story.', 'The lessons.'],
    age: 'from eight years old',
  },
  {
    lang: 'es',
    at: '/es/',
    locale: 'es-ES',
    parts: ['El juego.', 'La historia.', 'Las lecciones.'],
    age: 'a partir de ocho años',
  },
] as const;

async function picturesShown(page: Page): Promise<void> {
  // The painting and the three pictures of the game, and the school's people (D294).
  await expect(page.locator('.about-screen img:not(.figure)')).toHaveCount(4);
  await expect(page.locator('.about-hero-figures .figure')).toHaveCount(3);
  await expect(page.locator('.about-section .figure')).toHaveCount(7);
  for (const people of await page.locator('.about-screen .figures').all()) {
    await expect(people).toHaveAttribute('aria-hidden', 'true');
  }
  const pictures = page.locator('.about-screen img');
  for (const picture of await pictures.all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
}

for (const { lang, at, locale, parts, age } of PAGES) {
  const said = WORDS[lang];

  test.describe(`the welcome page in ${locale}`, () => {
    test.use({ locale, viewport: { width: 1280, height: 800 } });

    test('its painting, what Kydux is, for whom, its three pictures, and Start playing to the game', async ({ page }) => {
      await page.goto(at);
      await expect(page).toHaveURL(new RegExp(`${at.replace(/\//g, '\\/')}$`));
      await expect(page.locator('#about-what h3')).toHaveText(said.about?.what_title ?? '');
      await expect(page.locator('#about-play span:visible')).toHaveText(said.about?.start ?? '');
      await expect(page.locator('#about-play-end span:visible')).toHaveText(said.about?.start ?? '');
      // How it is played: the game first, then its story, then its lessons (D193).
      await expect(page.locator('#about-how figcaption strong')).toHaveText([...parts]);
      await expect(page.locator('#about-who p')).toContainText(age);
      await picturesShown(page);
      await page.screenshot({ path: `e2e/shots/about-${locale}.png`, fullPage: true });
    });

    test('its head says what the game is, where the page is, and where the other language is', async ({ page }) => {
      await page.goto(`${at}#about`);
      const own = `https://kydux.kidux.org${at}`;
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page).toHaveTitle(said.about?.page_title ?? '');
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', said.about?.description ?? '');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', own);
      const alternates = await page
        .locator('link[rel="alternate"]')
        .evaluateAll((links) => links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]));
      expect(alternates).toEqual([
        ['en', 'https://kydux.kidux.org/'],
        ['es', 'https://kydux.kidux.org/es/'],
        ['x-default', 'https://kydux.kidux.org/'],
      ]);
      const picture = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(picture).toBe('https://kydux.kidux.org/about/share.jpg');
      const answer = await page.request.get(new URL(picture ?? '').pathname);
      expect(answer.ok()).toBe(true);
      expect(answer.headers()['content-type']).toMatch(/^image\/jpeg/);
      const game = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}');
      expect(game).toMatchObject({ '@type': 'VideoGame', inLanguage: lang, url: own });
    });
  });
}

test.describe('with JavaScript off, as a search engine may read it', () => {
  test.use({ javaScriptEnabled: false, locale: 'en-US' });

  for (const { lang, at, parts, age } of PAGES) {
    test(`${at} is read whole, in its language`, async ({ page }) => {
      const said = WORDS[lang];
      await page.goto(at);
      await expect(page).toHaveTitle(said.about?.page_title ?? '');
      await expect(page.locator('#about-what h3')).toHaveText(said.about?.what_title ?? '');
      await expect(page.locator('#about-how figcaption strong')).toHaveText([...parts]);
      await expect(page.locator('#about-who p')).toContainText(age);
      await expect(page.locator('#about-play')).toHaveAttribute('href', '/play/');
      await expect(page.locator('#about-play span:visible')).toHaveText(said.about?.start ?? '');
      // Under How it is played, the way to the lessons, which a search engine follows (D403).
      const lessons = page.locator('#about-how #about-lessons');
      await expect(lessons).toHaveText(said.about?.lessons_link ?? '');
      await lessons.click();
      await expect(page).toHaveURL(new RegExp(`${at.replace(/\//g, '\\/')}lessons\\/$`));
      await expect(page.locator('h1')).toHaveText(said.lesson_page?.index_title ?? '');
    });
  }

  test('the game says what it is, that it needs JavaScript, and what is learned in each chapter (D374)', async ({
    page,
  }) => {
    await page.goto('/play/');
    await expect(page).toHaveTitle(WORDS.en.shell?.title ?? '');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', WORDS.en.shell?.description ?? '');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://kydux.kidux.org/play/');
    await expect(page.locator('header.top h1')).toHaveText('Kydux');
    for (const { lang, at } of PAGES) {
      const said = WORDS[lang].shell ?? {};
      const part = page.locator(`#unscripted-${lang}`);
      await expect(part).toHaveAttribute('lang', lang);
      await expect(part.locator('h2')).toHaveText(said.title ?? '');
      await expect(part.locator('.needs-script')).toBeVisible();
      await expect(part.locator('.needs-script')).toHaveText(said.needs_script ?? '');
      await expect(part.locator('h3')).toHaveText(said.learned_title ?? '');
      await expect(part.locator('li')).toHaveCount(5);
      await expect(part.locator('li code').first()).toBeVisible();
      await expect(part.locator('p a')).toHaveAttribute('href', at);
    }
    await expect(page.locator('#unscripted-en li strong')).toHaveText([
      'Arrival',
      'The library',
      'The passages',
      'The broom',
      'The familiar',
    ]);
    // A language's link leads to its part, and the link of a part to the welcome page.
    await page.locator('nav.languages a[lang="es"]').click();
    await expect(page).toHaveURL(/\/play\/#unscripted-es$/);
    await page.locator('#unscripted-es p a').click();
    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator('#about-what h3')).toHaveText('Qué es Kydux');
  });
});

test('the game draws nothing of what it shows without JavaScript (D374)', async ({ page }) => {
  await seedWizard(page, MARTA);
  await page.goto('/play/');
  await expect(page.locator('.start-screen')).toBeVisible();
  await expect(page.locator('noscript')).toHaveCount(0);
  await expect(page.locator('.unscripted')).toHaveCount(0);
});

test.describe('where a visit is sent (D369)', () => {
  test('a first visit at the root goes to the page of its language, and the page asked for by its name stays', async ({
    browser,
  }) => {
    const spanish = await browser.newContext({ locale: 'es-ES' });
    const page = await spanish.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator('#about-what h3')).toHaveText('Qué es Kydux');
    // The page asked for by its name is that page, whatever the browser's language.
    await page.goto('/#about');
    await expect(page).toHaveURL(/:\d+\/#about$/);
    await expect(page.locator('#about-what h3')).toHaveText('What Kydux is');
    await spanish.close();

    const english = await browser.newContext({ locale: 'en-US' });
    const other = await english.newPage();
    await other.goto('/');
    await expect(other).toHaveURL(/:\d+\/$/);
    await expect(other.locator('#about-what h3')).toHaveText('What Kydux is');
    // The header's Español leads to the Spanish page, and the language is kept: the
    // root shows it at the next visit.
    await other.locator('nav.languages a[hreflang="es"]').click();
    await expect(other).toHaveURL(/\/es\/#about$/);
    await expect(other.locator('#about-what h3')).toHaveText('Qué es Kydux');
    await other.goto('/');
    await expect(other).toHaveURL(/\/es\/$/);
    await english.close();
  });

  test("Start playing opens the letter, in the page's language whatever the browser's", async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US' });
    const page = await context.newPage();
    await page.goto('/es/');
    await expect(page.locator('#about-play span:visible')).toHaveText('Empieza a jugar');
    await page.locator('#about-play').click();
    await expect(page).toHaveURL(/\/play\/#story\/the-letter$/);
    await expect(page.locator('#story-title')).toHaveText('La carta');
    await context.close();
  });

  test.describe('a child who has played', () => {
    test.use({ locale: 'es-ES' });

    test("goes from the root to the game's start, and reads the page asked for by its name", async ({ page }) => {
      await seedWizard(page, MARTA);
      await page.goto('/');
      await expect(page).toHaveURL(/\/play\/$/);
      await expect(page.locator('#continue')).toHaveText('Continuar partida');
      await page.goto('/es/');
      await expect(page).toHaveURL(/\/play\/$/);
      await expect(page.locator('#continue')).toHaveText('Continuar partida');
      await page.goto('/#about');
      await expect(page.locator('#about-play span:visible')).toHaveText('Play');
      await page.goto('/es/#about');
      await expect(page.locator('#about-play span:visible')).toHaveText('Jugar');
      await page.locator('#about-play').click();
      await expect(page).toHaveURL(/\/play\/$/);
      await expect(page.locator('#continue')).toHaveText('Continuar partida');
    });
  });

  test('every address of before opens its screen under /play/', async ({ page }) => {
    await seedWizard(page, MARTA);
    await page.goto('/#level/the-gate');
    await expect(page).toHaveURL(/\/play\/#level\/the-gate$/);
    await expect(page.locator('.level-screen')).toBeVisible();
    await page.goto('/es/#map');
    await expect(page).toHaveURL(/\/play\/#map$/);
    await expect(page.locator('.map-screen')).toBeVisible();
    await page.goto('/?debug#map');
    await expect(page).toHaveURL(/\/play\/\?debug#map$/);
    await expect(page.locator('.map-screen')).toBeVisible();
  });
});

test.describe('the page holds nothing of the game (D370)', () => {
  test.use({ locale: 'es-ES' });

  test('it asks for nothing of the game, makes no sound ready, and says no error', async ({ page }) => {
    const entry = gameEntry();
    const asked: string[] = [];
    const errors: string[] = [];
    page.on('request', (request) => asked.push(new URL(request.url()).pathname));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/es/');
    await expect(page.locator('#about-what h3')).toBeVisible();
    await page.locator('#about-what p').click();
    await page.keyboard.press('Space');
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(1500);
    expect(asked.filter((path) => /\/world\.zip|\/pyodide\/|\/content\//.test(path) || path === entry)).toEqual([]);
    await expect(page.locator('html')).not.toHaveAttribute('data-music');
    await expect(page.locator('html')).not.toHaveAttribute('data-audio');
    expect(errors).toEqual([]);
  });

  test('its header, its foot, its button and its own link to Kidux', async ({ page }) => {
    await page.goto('/es/');
    await expect(page.locator('#home svg.mark')).toBeVisible();
    await expect(page.locator('#home')).toHaveText('Kydux');
    const kidux = page.locator('header.top #kidux-link');
    await expect(kidux).toHaveText('Conoce Kidux OS');
    await expect(kidux).toHaveAttribute('href', 'https://kidux.org/es/');
    await expect(kidux).toHaveAttribute('target', '_blank');
    await expect(kidux).toHaveAttribute('rel', 'noopener');
    await expect(page.locator('header.top nav.languages a')).toHaveText(['English', 'Español']);
    await expect(page.locator('nav.languages a[aria-current="page"]')).toHaveText('Español');
    await expect(page.locator('#settings-link')).toHaveCount(0);
    await expect(page.locator('#about-link')).toHaveCount(0);
    // The languages stand in the header's line after the link to Kidux OS.
    const [link, english] = await Promise.all(
      ['#kidux-link', 'nav.languages a[hreflang="en"]'].map((part) => page.locator(part).boundingBox()),
    );
    expect(english!.x).toBeGreaterThan(link!.x + link!.width);
    expect(Math.abs(english!.y - link!.y)).toBeLessThan(6);
    // The foot: the version and the build, and no link (D365).
    const foot = page.locator('footer');
    await expect(foot).toContainText(/Versión \d+\.\d+\.\d+/);
    await expect(foot.locator('#build')).toBeVisible();
    await expect(foot.locator('a')).toHaveCount(0);
    // The button to play in the look's moss green.
    const moss = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--moss)';
      document.body.append(probe);
      return getComputedStyle(probe).color;
    });
    await expect(page.locator('#about-play')).toHaveCSS('background-color', moss);
    // The page's own link to Kidux opens a window of its own too.
    const own = page.locator('#about-free a');
    await expect(own).toHaveText('Conoce Kidux');
    await expect(own).toHaveAttribute('target', '_blank');
    await expect(own).toHaveAttribute('rel', 'noopener');
  });
});

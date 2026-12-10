// The lessons' pages (D401 to D404): every lesson of the course as a page of plain HTML,
// at /lessons/<id>/ in English and /es/lessons/<id>/ in Spanish, with the index at
// /lessons/ and /es/lessons/. Read with JavaScript off, as a search engine may; the
// page's words held to the game's own lesson, read page by page in a new game; its
// buttons leading to the game in the page's language; its languages leading to the same
// lesson; nothing sideways on a phone; no first script, so that nobody is sent on; and
// an address without its slash sent on, one that names no lesson not found.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { type BrowserContext, expect, type Page, test } from '@playwright/test';
import { MARTA, seedWizard, shown } from './helpers';

/** A lesson's Markdown in a language, as content/ has it. */
function markdown(id: string, lang: 'en' | 'es'): string {
  return readFileSync(fileURLToPath(new URL(`../../content/lessons/${id}/${lang}.md`, import.meta.url)), 'utf8');
}

/** The paragraphs of prose of a lesson, as a page shows them: no heading, no code, no
 * line between pages, and Markdown's marks gone. */
function prose(id: string, lang: 'en' | 'es'): string[] {
  return markdown(id, lang)
    .replace(/```[\s\S]*?```/g, '\n\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== '' && paragraph !== '---' && !paragraph.startsWith('#'))
    .map(shown);
}

/** Text with its spaces folded, to compare what two pages say. */
function folded(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** The errors a page says in its console. */
function errorsOf(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

const PAGES = [
  { lang: 'en', at: '/lessons/lists/', index: '/lessons/', title: 'Lists', label: 'Ch. 4 · Lesson 2' },
  { lang: 'es', at: '/es/lessons/lists/', index: '/es/lessons/', title: 'Las listas', label: 'Cap. 4 · Lección 2' },
] as const;

test.describe('with JavaScript off, as a search engine may read it', () => {
  test.use({ javaScriptEnabled: false, locale: 'en-US' });

  for (const { lang, at, index, title, label } of PAGES) {
    test(`${at} is the lesson whole, with its teacher and its label`, async ({ page }) => {
      await page.goto(at);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('#lesson-teacher figcaption')).toHaveText('Nuri');
      await expect(page.locator('#lesson-number')).toHaveText(label);
      const said = prose('lists', lang);
      await expect(page.locator('article.lesson-page')).toContainText(said[0] ?? '');
      await expect(page.locator('article.lesson-page')).toContainText(said.at(-1) ?? '');
      // Two blocks the game runs, each with its button to the game, and the end's.
      await expect(page.locator('p.lesson-try a')).toHaveCount(2);
      await expect(page.locator('#lesson-play')).toHaveAttribute('href', '/play/');
      await expect(page.locator('a.big-button, p.lesson-try a')).toHaveCount(3);
      for (const button of await page.locator('a.big-button, p.lesson-try a').all()) {
        await expect(button).toHaveAttribute('href', '/play/');
      }
      await expect(page.locator('.lesson-top a')).toHaveAttribute('href', index);
    });

    test(`${index} lists the 40 lessons by chapter, and leads to one`, async ({ page }) => {
      await page.goto(index);
      await expect(page.locator('.lesson-chapter')).toHaveCount(5);
      await expect(page.locator('.lesson-list li a')).toHaveCount(40);
      await page.locator('.lesson-list a', { hasText: title }).click();
      await expect(page).toHaveURL(new RegExp(`${at.replace(/\//g, '\\/')}$`));
      await expect(page.locator('h1')).toHaveText(title);
    });
  }
});

/** What a static lesson's article says, its buttons to the game left out. */
function staticWords(page: Page): Promise<string> {
  return page
    .locator('article.lesson-page')
    .evaluate((article) =>
      [...article.children]
        .filter((child) => !child.matches('p.lesson-try'))
        .map((child) => (child as HTMLElement).innerText)
        .join('\n'),
    );
}

/** What the game's lesson says on the page shown: a block it runs by its code alone, its
 * button and what it prints left out. */
function gameWords(page: Page): Promise<string> {
  return page
    .locator('.lesson-screen article.lesson-page')
    .evaluate((article) =>
      [...article.children]
        .map((child) =>
          child.matches('.lesson-run')
            ? ((child.querySelector('.cm-content') as HTMLElement | null)?.innerText ?? '')
            : (child as HTMLElement).innerText,
        )
        .join('\n'),
    );
}

/** The game's whole lesson, read page by page in a new game, in a language. */
async function readInTheGame(context: BrowserContext, id: string): Promise<string> {
  const page = await context.newPage();
  await page.goto(`/play/#lesson/${id}/whole`);
  const pages: string[] = [];
  await expect(page.locator('.lesson-screen article.lesson-page')).toBeVisible();
  for (;;) {
    pages.push(await gameWords(page));
    if ((await page.locator('#lesson-next').count()) === 0) break;
    const count = await page.locator('#lesson-page').textContent();
    await page.locator('#lesson-next').click();
    await expect(page.locator('#lesson-page')).not.toHaveText(count ?? '');
  }
  await page.close();
  return folded(pages.join('\n'));
}

test.describe('the page says what the game says', () => {
  for (const id of ['lists', 'if', 'what-it-inherits']) {
    for (const [lang, locale] of [
      ['en', 'en-US'],
      ['es', 'es-ES'],
    ] as const) {
      test(`${id} in ${lang}`, async ({ browser }) => {
        // A new game: no wizard and no familiar, as the page reads every lesson.
        const context = await browser.newContext({ locale });
        const game = await readInTheGame(context, id);
        const page = await context.newPage();
        const errors = errorsOf(page);
        await page.goto(`${lang === 'en' ? '' : `/${lang}`}/lessons/${id}/`);
        expect(folded(await staticWords(page))).toBe(game);
        expect(game.length).toBeGreaterThan(400);
        expect(errors).toEqual([]);
        await context.close();
      });
    }
  }
});

test.describe("the page's buttons and links", () => {
  test("a block's button and the end's lead to the game, which opens in the page's language", async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US' });
    const page = await context.newPage();
    const errors = errorsOf(page);
    await page.goto('/es/lessons/lists/');
    await page.locator('p.lesson-try a').first().click();
    await expect(page).toHaveURL(/\/play\/#story\/the-letter$/);
    await expect(page.locator('#story-title')).toHaveText('La carta');
    await page.goBack();
    await expect(page).toHaveURL(/\/es\/lessons\/lists\/$/);
    await page.locator('#lesson-play').click();
    await expect(page).toHaveURL(/\/play\/#story\/the-letter$/);
    await expect(page.locator('#story-title')).toHaveText('La carta');
    expect(errors).toEqual([]);
    await context.close();
  });

  test('a language in the header leads to the same lesson in it, and the index to its own', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto('/lessons/lists/');
    await expect(page.locator('nav.languages a[aria-current="page"]')).toHaveText('English');
    await page.locator('nav.languages a[hreflang="es"]').click();
    await expect(page).toHaveURL(/\/es\/lessons\/lists\/$/);
    await expect(page.locator('h1')).toHaveText('Las listas');
    await page.locator('.lesson-nav a[rel="next"]').click();
    await expect(page).toHaveURL(/\/es\/lessons\/for-each\/$/);
    await page.locator('.lesson-top a').click();
    await expect(page).toHaveURL(/\/es\/lessons\/$/);
    await page.locator('nav.languages a[hreflang="en"]').click();
    await expect(page).toHaveURL(/:\d+\/lessons\/$/);
    await expect(page.locator('h1')).toHaveText("Kydux's Python lessons");
    // The game's name leads to the welcome page of the page's language.
    await page.locator('#home').click();
    await expect(page).toHaveURL(/:\d+\/#about$/);
    expect(errors).toEqual([]);
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, locale: 'es-ES' });

  for (const at of ['/es/lessons/lists/', '/lessons/what-it-inherits/', '/es/lessons/']) {
    test(`${at} has nothing to scroll sideways`, async ({ page }) => {
      const errors = errorsOf(page);
      await page.goto(at);
      await expect(page.locator('h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('nobody is sent on from a lesson (D404)', () => {
  test.use({ locale: 'es-ES' });

  test('the page loads no first script, and a child who has played stays on it', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (request) => asked.push(new URL(request.url()).pathname));
    const errors = errorsOf(page);
    await seedWizard(page, MARTA);
    await page.goto('/es/lessons/lists/');
    await expect(page.locator('h1')).toHaveText('Las listas');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/es\/lessons\/lists\/$/);
    expect(asked).not.toContain('/first.js');
    expect(asked.filter((path) => /\/world\.zip|\/pyodide\//.test(path))).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('an address without its slash goes to the one with it, and one that names no lesson is not found', async ({
    page,
  }) => {
    await page.goto('/lessons/lists');
    await expect(page).toHaveURL(/\/lessons\/lists\/$/);
    await expect(page.locator('h1')).toHaveText('Lists');
    await page.goto('/es/lessons');
    await expect(page).toHaveURL(/\/es\/lessons\/$/);
    const answer = await page.goto('/lessons/nothing/');
    expect(answer?.status()).toBe(404);
  });
});

test('the pictures of the pages, for the reviewer', async ({ browser }) => {
  for (const [at, name, locale, viewport] of [
    ['/es/lessons/lists/', 'lesson-es-ES', 'es-ES', { width: 1280, height: 800 }],
    ['/lessons/lists/', 'lesson-en-US', 'en-US', { width: 1280, height: 800 }],
    ['/es/lessons/lists/', 'lesson-es-ES-phone', 'es-ES', { width: 390, height: 844 }],
    ['/lessons/lists/', 'lesson-en-US-phone', 'en-US', { width: 390, height: 844 }],
    ['/es/lessons/', 'lessons-es-ES', 'es-ES', { width: 1280, height: 800 }],
  ] as const) {
    const context = await browser.newContext({ locale, viewport });
    const page = await context.newPage();
    await page.goto(at);
    for (const picture of await page.locator('img').all()) {
      await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
    await page.screenshot({ path: `e2e/shots/${name}.png`, fullPage: true });
    await context.close();
  }
});

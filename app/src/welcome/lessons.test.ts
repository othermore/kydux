import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { itemNumbers } from '../../scripts/numbers.mjs';
import { levelsNamed, mentions } from '../../scripts/published.mjs';
import type { FamiliarTable } from '../content/familiar';
import { lessonAddress, lessonsAddress } from './address';
import { readCourse, webpSize } from './course';
import { cut, indexBody, indexHead, lessonBody, lessonHead, summary } from './lessons';
import { type Messages, sitemap, type WelcomePage, words } from './page';

// Every lesson of the course as a page of its own, and the lessons' index (D401 to D404):
// rendered here from the repository's content/, in every language, as the build writes
// them.

const repo = join(__dirname, '..', '..', '..');
const python = existsSync(join(repo, '.venv', 'bin', 'python')) ? join(repo, '.venv', 'bin', 'python') : 'python3';
/** The familiars' table the game reads, made by the world itself, as pack-world makes it. */
const table = JSON.parse(
  spawnSync(python, ['-m', 'kydux_world.familiars'], { cwd: join(repo, 'world'), encoding: 'utf8' }).stdout,
) as FamiliarTable;
const LANGS = ['en', 'es'];
const ORIGIN = 'https://kydux.kidux.org';
const course = readCourse(repo, LANGS, table, 'abc123');

function catalogue(lang: string): Messages {
  return JSON.parse(readFileSync(join(repo, 'i18n', `${lang}.json`), 'utf8')) as Messages;
}
const T = Object.fromEntries(LANGS.map((lang) => [lang, words(catalogue(lang))]));

function pageOf(lang: string): WelcomePage {
  return { lang, langs: LANGS, origin: ORIGIN, version: '0.4.0', build: 'abc1234 2026-12-10' };
}

/** The value of an attribute of the first tag that matches `start`. */
function attribute(markup: string, start: RegExp, name: string): string | null {
  const tag = new RegExp(`<[^>]*${start.source}[^>]*>`).exec(markup)?.[0];
  return tag ? (new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null) : null;
}

/** What a script element of a type holds. */
function script(markup: string, type: string): string {
  const found = new RegExp(`<script type="${type.replace('+', '\\+')}"[^>]*>([^<]*)</script>`).exec(markup);
  if (!found) throw new Error(`no ${type}`);
  return found[1] ?? '';
}

/** The text of an element's HTML, its tags gone and its entities read. */
function textOf(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

/** The lesson's Markdown in a language, as content/ has it. */
function markdownOf(id: string, lang: string): string {
  return readFileSync(join(repo, 'content', 'lessons', id, `${lang}.md`), 'utf8');
}

describe("the lessons' addresses (D401)", () => {
  it('puts the root language at the root and every other in its folder', () => {
    expect(lessonsAddress('en')).toBe('/lessons/');
    expect(lessonsAddress('es')).toBe('/es/lessons/');
    expect(lessonAddress('en', 'lists')).toBe('/lessons/lists/');
    expect(lessonAddress('es', 'what-it-inherits')).toBe('/es/lessons/what-it-inherits/');
  });
});

describe('the course the pages are made from', () => {
  it('is 40 lessons in five chapters, in the order of the chapters', () => {
    expect(course.chapters.map((chapter) => chapter.lessons.length)).toEqual([7, 9, 11, 8, 5]);
    expect(course.lessons.map((lesson) => lesson.id)).toEqual(course.chapters.flatMap((chapter) => chapter.lessons));
    expect(course.lessons.every((lesson) => LANGS.every((lang) => lesson.whole[lang] && lesson.short[lang]))).toBe(true);
  });

  it("numbers each lesson as the game does, by the function the packed course's numbers come from (D56)", () => {
    const folder = join(repo, 'content', 'chapters');
    const chapters = readdirSync(folder)
      .filter((name) => existsSync(join(folder, name, 'chapter.json')))
      .sort()
      .map((name) => JSON.parse(readFileSync(join(folder, name, 'chapter.json'), 'utf8')) as { items: string[] });
    const kindOf = (id: string) =>
      (JSON.parse(readFileSync(join(repo, 'content', 'levels', id, 'level.json'), 'utf8')) as { kind?: string }).kind ??
      'practice';
    const numbers = itemNumbers(chapters, kindOf);
    for (const lesson of course.lessons) {
      expect(numbers[`lesson:${lesson.id}`], lesson.id).toEqual({ kind: 'lesson', n: lesson.number, chapter: lesson.chapterNumber });
    }
  });

  it("reads a portrait's size from its file", () => {
    expect(course.portraits.nuri).toEqual({ width: 512, height: 512 });
    expect(Object.keys(course.portraits)).toEqual(expect.arrayContaining(['nuri', 'teku', 'orla', 'wenna', 'ilda']));
    expect(webpSize(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});

describe("every lesson's page, in every language (D401, D402)", () => {
  for (const lang of LANGS) {
    const t = T[lang]!;
    const page = pageOf(lang);
    for (const [at, lesson] of course.lessons.entries()) {
      it(`${lesson.id} in ${lang}`, () => {
        const said = lessonBody(page, t, course, lesson.id);
        const markdown = markdownOf(lesson.id, lang);
        const title = /^#\s+(.+)$/m.exec(markdown)?.[1]?.trim() ?? '';
        // One heading of the first rank, the lesson's title: the game's name is no heading.
        expect(said.match(/<h1[ >]/g), 'h1').toHaveLength(1);
        expect(textOf(/<h1>(.*?)<\/h1>/.exec(said)?.[1] ?? '')).toBe(title);
        expect(said).toContain('<p class="brand-name">');
        // Nothing left of the game's placeholders or of Markdown's fences.
        expect(said).not.toContain('{');
        expect(said).not.toContain('```');
        // Every block of code is on the page; each the game runs has its button to the game.
        const fences = (markdown.match(/^```/gm) ?? []).length / 2;
        const tried = (markdown.match(/^```python try/gm) ?? []).length;
        expect(said.match(/<pre[ >]/g) ?? [], 'pre').toHaveLength(fences);
        expect(said.match(/<p class="lesson-try">/g) ?? [], 'try').toHaveLength(tried);
        const plays = [...said.matchAll(/<p class="lesson-try"><a class="quiet-button" href="([^"]+)">/g)].map((found) => found[1]);
        expect(plays).toEqual(Array(tried).fill('/play/'));
        expect(said.match(/id="lesson-play"/g)).toHaveLength(1);
        expect(attribute(said, /id="lesson-play"/, 'href')).toBe('/play/');
        expect(said).not.toContain('<script');
        // The label is the game's: the chapter's number and the lesson's in it.
        const label = t('kinds.in_chapter', { chapter: lesson.chapterNumber, item: t('kinds.lesson', { n: lesson.number }) });
        expect(said).toContain(`<span id="lesson-number" class="item-number">${label}</span>`);
        // The lessons before and after it in the course.
        const before = course.lessons[at - 1];
        const after = course.lessons[at + 1];
        expect(attribute(said, /rel="prev"/, 'href')).toBe(before ? lessonAddress(lang, before.id) : null);
        expect(attribute(said, /rel="next"/, 'href')).toBe(after ? lessonAddress(lang, after.id) : null);
        // The languages lead to the same lesson in each.
        for (const other of LANGS) expect(attribute(said, new RegExp(`hreflang="${other}"`), 'href')).toBe(lessonAddress(other, lesson.id));
        // Nothing of how the project is made, and no level (D400, D405).
        const whole = `${lessonHead(page, t, course, lesson.id)}\n${said}`;
        expect(mentions(`${lessonAddress(lang, lesson.id).slice(1)}index.html`, whole)).toEqual([]);
        expect(levelsNamed(`${lessonAddress(lang, lesson.id).slice(1)}index.html`, whole)).toEqual([]);
      });
    }
  }

  it('has one link to each neighbour, and none past the ends of the course', () => {
    const first = lessonBody(pageOf('en'), T.en!, course, course.lessons[0]!.id);
    const last = lessonBody(pageOf('en'), T.en!, course, course.lessons.at(-1)!.id);
    expect(first.match(/rel="(prev|next)"/g)).toEqual(['rel="next"']);
    expect(last.match(/rel="(prev|next)"/g)).toEqual(['rel="prev"']);
  });

  it("draws the teacher's portrait with its size and the world's stamp, and the friend of a game not begun", () => {
    const said = lessonBody(pageOf('es'), T.es!, course, 'lists');
    expect(said).toContain(
      '<img class="portrait large" src="/content/art/portraits/nuri.webp?v=abc123" alt="" width="512" height="512">',
    );
    expect(said).toContain('<figcaption>Nuri</figcaption>');
  });

  it("reads the familiar's placeholders as a game with none chosen does: the table's default", () => {
    const said = lessonBody(pageOf('es'), T.es!, course, 'what-it-inherits');
    const { name, kind, color } = table.default;
    expect(said).toContain(`${name.toLowerCase()} = ${kind}(&quot;${name}&quot;, &quot;${color}&quot;)`);
    expect(said).toContain(`class ${kind}(Familiar):`);
  });

  it('writes a block the game runs as plain code, escaped, under the words and over its button', () => {
    const said = lessonBody(pageOf('es'), T.es!, course, 'lists');
    expect(said).toContain(
      '<pre><code>nombres = [&quot;Teku&quot;, &quot;Nuri&quot;, &quot;Bimo&quot;]\nprint(nombres)\nprint(len(nombres))</code></pre>' +
        '<p class="lesson-try"><a class="quiet-button" href="/play/">Para probar cómo funciona, empieza tu propia partida</a></p>',
    );
  });
});

describe("what a lesson's page says of itself to a search engine (D403)", () => {
  for (const lang of LANGS) {
    const t = T[lang]!;
    for (const lesson of course.lessons) {
      it(`${lesson.id} in ${lang}: its description`, () => {
        const said = lessonHead(pageOf(lang), t, course, lesson.id);
        const description = attribute(said, /name="description"/, 'content') ?? '';
        const text = textOf(description);
        expect(text.length).toBeGreaterThan(40);
        expect(text.length).toBeLessThanOrEqual(160);
        expect(text).not.toMatch(/[`{\n*]/);
      });
    }
  }

  it("has the title, the canonical address, every language's page and the lesson described", () => {
    const said = lessonHead(pageOf('es'), T.es!, course, 'lists');
    expect(said).toContain('<title>Las listas — Lección de Python de Kydux</title>');
    expect(attribute(said, /rel="canonical"/, 'href')).toBe(`${ORIGIN}/es/lessons/lists/`);
    const alternates = [...said.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((found) => [found[1], found[2]]);
    expect(alternates).toEqual([
      ['en', `${ORIGIN}/lessons/lists/`],
      ['es', `${ORIGIN}/es/lessons/lists/`],
      ['x-default', `${ORIGIN}/lessons/lists/`],
    ]);
    expect(attribute(said, /property="og:url"/, 'content')).toBe(`${ORIGIN}/es/lessons/lists/`);
    expect(attribute(said, /property="og:image"/, 'content')).toBe(`${ORIGIN}/about/share.jpg`);
    const described = JSON.parse(script(said, 'application/ld+json')) as Record<string, unknown>;
    expect(described).toEqual({
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: 'Las listas',
      description: textOf(attribute(said, /name="description"/, 'content') ?? ''),
      inLanguage: 'es',
      url: `${ORIGIN}/es/lessons/lists/`,
      learningResourceType: 'lesson',
      isAccessibleForFree: true,
      teaches: 'Python',
      isPartOf: `${ORIGIN}/es/`,
    });
    expect(JSON.parse(script(said, 'application/json')).title).toBe(T.es!('cookies.title'));
    expect(said).not.toContain('name="robots"');
  });

  it("takes the description from the short form's first paragraph, its choices at their first side", () => {
    const said = lessonHead(pageOf('es'), T.es!, course, 'lists');
    expect(textOf(attribute(said, /name="description"/, 'content') ?? '')).toBe(
      'Las listas sirven para guardar varios valores en orden. Se escriben entre corchetes y con comas. len dice cuántos elementos tiene la lista.',
    );
  });

  it('cuts a text at a sentence that ends past 80 characters, else at a whole word', () => {
    // Each sentence is 56 characters: two end at 112, inside the span; three at 168, past it.
    const sentence = 'One two three four five six seven eight nine ten eleven. ';
    expect(cut('Short. And done.')).toBe('Short. And done.');
    expect(cut(`${sentence}${sentence}${sentence}`)).toBe(`${sentence}${sentence}`.trim());
    const words = 'word '.repeat(60).trim();
    const cutWords = cut(words);
    expect(cutWords.length).toBeLessThanOrEqual(160);
    expect(cutWords.endsWith('word…')).toBe(true);
    // A sentence that ends before 80 characters is no place to cut.
    const early = `Early end. ${'and more words '.repeat(20)}`.trim();
    expect(cut(early).startsWith('Early end. and')).toBe(true);
    expect(cut(early).endsWith('…')).toBe(true);
  });

  it('reads the first paragraph that is neither a heading nor code, as plain text', () => {
    expect(summary('# Title\n\n```python\nx = 1\n```\n\nThe **first** words, with `find_all` and *a mark*.\n\nMore.')).toBe(
      'The first words, with find_all and a mark.',
    );
  });
});

describe("the lessons' index (D403)", () => {
  for (const lang of LANGS) {
    const t = T[lang]!;
    it(`in ${lang}, lists every lesson once, in the course's order, under its chapter`, () => {
      const said = indexBody(pageOf(lang), t, course);
      const sections = [...said.matchAll(/<section class="lesson-chapter"[^>]*>([\s\S]*?)<\/section>/g)].map((found) => found[1] ?? '');
      expect(sections).toHaveLength(5);
      sections.forEach((section, at) => {
        const chapter = course.chapters[at]!;
        expect(textOf(/<h2>(.*?)<\/h2>/.exec(section)?.[1] ?? '')).toBe(
          t('kinds.in_chapter', { chapter: chapter.number, item: chapter.titles[lang]! }),
        );
        const links = [...section.matchAll(/<li><a href="([^"]+)">/g)].map((found) => found[1]);
        expect(links).toEqual(chapter.lessons.map((id) => lessonAddress(lang, id)));
      });
      expect(said.match(/<li><a href=/g)).toHaveLength(40);
      expect(said.match(/<h1[ >]/g)).toHaveLength(1);
      expect(attribute(said, /id="lessons-play"/, 'href')).toBe('/play/');
      expect(attribute(said, new RegExp('hreflang="en"'), 'href')).toBe('/lessons/');
      expect(attribute(said, new RegExp('hreflang="es"'), 'href')).toBe('/es/lessons/');
      const whole = `${indexHead(pageOf(lang), t, course)}\n${said}`;
      expect(levelsNamed(`${lessonsAddress(lang).slice(1)}index.html`, whole)).toEqual([]);
      expect(mentions(`${lessonsAddress(lang).slice(1)}index.html`, whole)).toEqual([]);
    });

    it(`in ${lang}, its head lists the lessons for a search engine`, () => {
      const said = indexHead(pageOf(lang), t, course);
      expect(said).toContain(`<title>${t('lesson_page.index_title').replace(/'/g, '&#39;')}</title>`);
      expect(attribute(said, /rel="canonical"/, 'href')).toBe(`${ORIGIN}${lessonsAddress(lang)}`);
      const list = JSON.parse(script(said, 'application/ld+json')) as { '@type': string; itemListElement: { url: string; position: number }[] };
      expect(list['@type']).toBe('ItemList');
      expect(list.itemListElement.map((item) => item.url)).toEqual(
        course.lessons.map((lesson) => `${ORIGIN}${lessonAddress(lang, lesson.id)}`),
      );
      expect(textOf(attribute(said, /name="description"/, 'content') ?? '').length).toBeLessThanOrEqual(160);
    });
  }
});

describe('the sitemap with the lessons (D399, D403)', () => {
  const ids = course.lessons.map((lesson) => lesson.id);
  const map = sitemap(LANGS, ORIGIN, ids);
  const pages = [...map.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((found) => found[1] ?? '');
  const address = (url: string) => /<loc>([^<]+)<\/loc>/.exec(url)?.[1];

  it('names the three pages of before, the index and every lesson in each language: 85', () => {
    expect(pages).toHaveLength(85);
    expect(pages.slice(0, 3).map(address)).toEqual([`${ORIGIN}/`, `${ORIGIN}/es/`, `${ORIGIN}/play/`]);
    expect(pages.slice(3, 5).map(address)).toEqual([`${ORIGIN}/lessons/`, `${ORIGIN}/es/lessons/`]);
    expect(pages.slice(5).map(address)).toEqual(ids.flatMap((id) => [`${ORIGIN}/lessons/${id}/`, `${ORIGIN}/es/lessons/${id}/`]));
  });

  it("gives each lesson every language's page of it, and the root's as x-default", () => {
    for (const url of pages.slice(5)) {
      const id = /\/lessons\/([^/]+)\/<\/loc>/.exec(url)?.[1];
      expect([...url.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((found) => found.slice(1))).toEqual([
        ['en', `${ORIGIN}/lessons/${id}/`],
        ['es', `${ORIGIN}/es/lessons/${id}/`],
        ['x-default', `${ORIGIN}/lessons/${id}/`],
      ]);
    }
  });

  it('names no level', () => {
    expect(levelsNamed('sitemap.xml', map)).toEqual([]);
    expect(map).not.toMatch(/level/);
  });
});

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type Messages, words } from './page';
import { type Chapter, type GameShell, shellBody, shellHead } from './shell';

const LANGS = ['en', 'es'];
const ORIGIN = 'https://kydux.kidux.org';
const CHAPTERS = new URL('../../../content/chapters/', import.meta.url);

function catalogue(lang: string): Messages {
  return JSON.parse(readFileSync(new URL(`../../../i18n/${lang}.json`, import.meta.url), 'utf8')) as Messages;
}

/** The course's chapters in order, as the build reads them. */
function chapters(): Chapter[] {
  const read = (name: string, file: string) =>
    JSON.parse(readFileSync(new URL(`${name}/${file}`, CHAPTERS), 'utf8')) as { id: string; title: string };
  return readdirSync(CHAPTERS)
    .filter((name) => existsSync(new URL(`${name}/chapter.json`, CHAPTERS)))
    .sort()
    .map((name) => ({
      id: read(name, 'chapter.json').id,
      titles: Object.fromEntries(LANGS.map((lang) => [lang, read(name, `text.${lang}.json`).title])),
    }));
}

function shell(given: Partial<GameShell> = {}): GameShell {
  return { langs: LANGS, words: (lang) => words(catalogue(lang)), origin: ORIGIN, chapters: chapters(), ...given };
}

/** A catalogue's words as the page writes them between tags and in an attribute. */
function written(lang: string): (key: string) => string {
  const t = words(catalogue(lang));
  return (key) =>
    t(key).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** A language's part of the page. */
function part(markup: string, lang: string): string {
  const found = new RegExp(`<section[^>]* id="unscripted-${lang}" lang="${lang}">(.*?)</section>`, 's').exec(markup);
  if (!found) throw new Error(`no part in ${lang}`);
  return found[1] ?? '';
}

describe("the game's page as the build fills it (D374)", () => {
  it('says in its head what the page is, at its own address', () => {
    const t = written('en');
    const said = shellHead(shell());
    expect(said).toContain(`<title>${t('shell.title')}</title>`);
    expect(said).toContain(`<meta name="description" content="${t('shell.description')}">`);
    expect(said).toContain(`<link rel="canonical" href="${ORIGIN}/play/">`);
    expect(said).toContain(`<meta property="og:url" content="${ORIGIN}/play/">`);
    expect(said).toContain(`<meta property="og:image" content="${ORIGIN}/about/share.jpg">`);
    // One address for every language: it names no other page as itself in a language.
    expect(said).not.toContain('hreflang');
    expect(said).not.toContain('name="robots"');
  });

  it('holds what it shows without JavaScript in one noscript, a part for each language', () => {
    const body = shellBody(shell());
    expect(body.startsWith('<noscript>')).toBe(true);
    expect(body.endsWith('</noscript>')).toBe(true);
    expect(body.match(/<noscript>/g)).toHaveLength(1);
    expect([...body.matchAll(/<section[^>]* id="unscripted-(\w+)"/g)].map((found) => found[1])).toEqual(LANGS);
    expect([...body.matchAll(/<a href="#unscripted-(\w+)" lang="(\w+)"/g)].map((found) => found[1])).toEqual(LANGS);
    expect(body).not.toContain('<script');
  });

  for (const lang of LANGS) {
    it(`in ${lang}, says that the game needs JavaScript, where the welcome page is, and each chapter`, () => {
      const t = written(lang);
      const said = part(shellBody(shell()), lang);
      expect(said).toContain(`<h2>${t('shell.title')}</h2>`);
      expect(said).toContain(`<p>${t('shell.description')}</p>`);
      expect(said).toContain(`<p class="needs-script" role="note">${t('shell.needs_script')}</p>`);
      expect(said).toContain(`<a href="${lang === 'en' ? '/' : `/${lang}/`}">${t('about.what_title')}</a>`);
      expect(said).toContain(`<h3>${t('shell.learned_title')}</h3>`);
      const course = chapters();
      const listed = [...said.matchAll(/<li><strong>([^<]+)<\/strong> (.*?)<\/li>/g)];
      expect(listed.map((found) => found[1])).toEqual(course.map((chapter) => chapter.titles[lang]));
      expect(course.length).toBeGreaterThan(0);
      for (const found of listed) expect(found[2]).not.toContain('`');
    });
  }

  it('writes as code what a text holds between backquotes, and escapes the rest', () => {
    const t = (key: string) => (key === 'shell.learned.one' ? 'Comparing with `<` & `if`' : key);
    const body = shellBody(shell({ langs: ['en'], words: () => t, chapters: [{ id: 'one', titles: { en: 'A & B' } }] }));
    expect(body).toContain('<li><strong>A &amp; B</strong> Comparing with <code>&lt;</code> &amp; <code>if</code></li>');
  });

  it('stops at a chapter with no words or no title, rather than publish a page with a hole', () => {
    const more = [...chapters(), { id: '99-none', titles: { en: 'None', es: 'Ninguno' } }];
    expect(() => shellBody(shell({ chapters: more }))).toThrow('shell.learned.99-none');
    const untitled = [{ id: '01-arrival', titles: { en: 'Arrival' } }];
    expect(() => shellBody(shell({ chapters: untitled }))).toThrow('01-arrival');
  });
});

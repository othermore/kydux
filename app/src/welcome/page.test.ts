import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { personal } from '../i18n/personal';
import { body, firstSide, head, type Messages, robots, sitemap, type WelcomePage, words } from './page';

const LANGS = ['en', 'es'];
const ORIGIN = 'https://kydux.kidux.org';

function catalogue(lang: string): Messages {
  return JSON.parse(readFileSync(new URL(`../../../i18n/${lang}.json`, import.meta.url), 'utf8')) as Messages;
}

/** A text of a catalogue as written, before any choice is made. */
function raw(messages: Messages, key: string): string {
  let node: string | Messages | undefined = messages;
  for (const part of key.split('.')) node = typeof node === 'object' ? node[part] : undefined;
  if (typeof node !== 'string') throw new Error(`no ${key}`);
  return node;
}

function pageOf(lang: string): WelcomePage {
  return { lang, langs: LANGS, origin: ORIGIN, version: '0.2.0', build: 'abc1234 2026-11-30' };
}

/** The text as the page writes it between tags and in an attribute. */
function html(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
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

describe('the welcome page, for each language (D368)', () => {
  for (const lang of LANGS) {
    const messages = catalogue(lang);
    const t = words(messages);
    const page = pageOf(lang);
    const own = lang === 'en' ? `${ORIGIN}/` : `${ORIGIN}/${lang}/`;

    it(`in ${lang}, its head says what the game is, where the page is, and every language's page`, () => {
      const said = head(page, t);
      expect(said).toContain(`<title>${html(t('about.page_title'))}</title>`);
      expect(attribute(said, /name="description"/, 'content')).toBe(html(t('about.description')));
      expect(attribute(said, /rel="canonical"/, 'href')).toBe(own);
      const alternates = [...said.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(
        (found) => [found[1], found[2]],
      );
      expect(alternates).toEqual([
        ['en', `${ORIGIN}/`],
        ['es', `${ORIGIN}/es/`],
        ['x-default', `${ORIGIN}/`],
      ]);
      expect(attribute(said, /property="og:url"/, 'content')).toBe(own);
      expect(attribute(said, /property="og:image"/, 'content')).toBe(`${ORIGIN}/about/share.jpg`);
      expect(attribute(said, /property="og:title"/, 'content')).toBe(html(t('about.page_title')));
      expect(attribute(said, /name="twitter:card"/, 'content')).toBe('summary_large_image');
      const game = JSON.parse(script(said, 'application/ld+json')) as Record<string, unknown>;
      expect(game).toMatchObject({
        '@context': 'https://schema.org',
        '@type': 'VideoGame',
        name: 'Kydux',
        description: t('about.description'),
        url: own,
        image: `${ORIGIN}/about/share.jpg`,
        inLanguage: lang,
        isAccessibleForFree: true,
        typicalAgeRange: '8-',
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
      });
    });

    it(`in ${lang}, its body is the welcome with the game's header and foot`, () => {
      const said = body(page, t);
      for (const id of [
        'about-play',
        'about-what',
        'about-who',
        'about-how',
        'about-free',
        'about-play-end',
        'handheld-note',
        'kidux-link',
        'home',
        'build',
      ]) {
        expect(said.match(new RegExp(`\\sid="${id}"`, 'g')), id).toHaveLength(1);
      }
      // The three pictures of the game in their order, in the page's language (D193).
      expect([...said.matchAll(/src="\/about\/([a-z]+)\/([a-z]+)\.webp"/g)].map((found) => found.slice(1))).toEqual([
        [lang, 'level'],
        [lang, 'story'],
        [lang, 'lesson'],
      ]);
      // Ten of the school's people, none of them read by a screen reader (D294).
      expect(said.match(/<img class="figure( mirrored)?"/g)).toHaveLength(10);
      expect(said.match(/<div class="figures [a-z-]+" aria-hidden="true">/g)).toHaveLength(4);
      // The languages are links, the page's own marked.
      expect(attribute(said, /aria-current="page"/, 'hreflang')).toBe(lang);
      expect(said.match(/aria-current=/g)).toHaveLength(1);
      expect(attribute(said, /hreflang="en"/, 'href')).toBe('/#about');
      expect(attribute(said, /hreflang="es"/, 'href')).toBe('/es/#about');
      expect(attribute(said, /id="home"/, 'href')).toBe(lang === 'en' ? '/#about' : `/${lang}/#about`);
      // Each button to play is one link to the game with both wordings.
      for (const id of ['about-play', 'about-play-end']) {
        const button = new RegExp(`<a class="big-button" id="${id}" href="/play/">(.*?)</a>`).exec(said)?.[1];
        expect(button, id).toBe(
          `<span class="for-newcomer">${html(t('about.start'))}</span><span class="for-player">${html(t('about.play'))}</span>`,
        );
      }
      expect(said).toContain(html(t('about.what_title')));
      expect(said).toContain(`<span>${html(t('app.version', { version: '0.2.0' }))}</span>`);
      expect(said).toContain('<span id="build" class="build">abc1234 2026-11-30</span>');
      // The note for a hand-held device waits hidden for the page's script (D370).
      expect(/<p id="handheld-note"[^>]* hidden>/.test(said)).toBe(true);
      expect(attribute(said, /class="about-hero-picture"/, 'fetchpriority')).toBe('high');
      // Under How it is played, the way to the lessons' index of the page's language (D403).
      const how = /<section class="about-section" id="about-how">([\s\S]*?)<\/section>/.exec(said)?.[1] ?? '';
      expect(how).toContain(
        `<p class="about-lessons"><a id="about-lessons" href="${lang === 'en' ? '/lessons/' : `/${lang}/lessons/`}">${html(t('about.lessons_link'))}</a></p>`,
      );
    });

    it(`in ${lang}, it reads every choice for the wizard as a child with no wizard does`, () => {
      const used = new Set<string>();
      const recording: typeof t = (key, params) => {
        used.add(key);
        return t(key, params);
      };
      head(page, recording);
      body(page, recording);
      expect(used.size).toBeGreaterThan(30);
      for (const key of used) {
        const text = raw(messages, key);
        expect(firstSide(text), key).toBe(personal(text, null));
      }
    });

    it(`in ${lang}, it holds the notice's words as data, with no tag in them`, () => {
      const kept = script(head(page, t), 'application/json');
      expect(kept).not.toContain('<');
      const notice = JSON.parse(kept) as Record<string, string>;
      for (const name of ['title', 'accept', 'refuse', 'why_title', 'text', 'detail', 'sure', 'accept_them', 'refuse_sure']) {
        expect(notice[name], name).toBe(t(`cookies.${name}`));
      }
      expect(notice.picture_alt).toBe(t('about.hero_alt'));
      expect(Object.keys(notice)).toHaveLength(10);
    });
  }

  it('writes a text with < or & escaped, between tags, in an attribute and in its data', () => {
    const messages = catalogue('en');
    const about = messages.about as Messages;
    const cookies = messages.cookies as Messages;
    const t = words({
      ...messages,
      about: { ...about, what_title: 'Code & <magic>', description: 'A "game" & <b>more</b>' },
      cookies: { ...cookies, title: '</script><b>' },
    });
    const said = body(pageOf('en'), t);
    expect(said).toContain('<h3>Code &amp; &lt;magic&gt;</h3>');
    expect(said).not.toContain('<magic>');
    const top = head(pageOf('en'), t);
    expect(attribute(top, /name="description"/, 'content')).toBe('A &quot;game&quot; &amp; &lt;b&gt;more&lt;/b&gt;');
    expect(top).not.toContain('<b>');
    expect(top.match(/<\/script>/g)).toHaveLength(2);
    expect(JSON.parse(script(top, 'application/json')).title).toBe('</script><b>');
    expect(JSON.parse(script(top, 'application/ld+json')).description).toBe('A "game" & <b>more</b>');
  });

  it('stops at a key the catalogue lacks', () => {
    const messages = catalogue('es');
    const { what_title: _gone, ...about } = messages.about as Messages;
    const t = words({ ...messages, about });
    expect(() => body(pageOf('es'), t)).toThrow(/about\.what_title/);
    expect(() => words(messages)('about.nothing')).toThrow(/about\.nothing/);
  });

  it('reads a choice at its first side, and puts its parameters in', () => {
    const t = words({ a: { b: 'Eres {un mago|una maga}, {name}: {un|una} {x}.' } });
    expect(t('a.b', { name: 'Kydux' })).toBe('Eres un mago, Kydux: un {x}.');
  });
});

describe('what a search engine is told of the site (D368, D369, D399)', () => {
  it('has the sitemap name each welcome page with its alternates, and the game', () => {
    const map = sitemap(LANGS, ORIGIN);
    expect(map.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n')).toBe(true);
    expect(map).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(map).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    const pages = [...map.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((found) => found[1] ?? '');
    const address = (url: string) => /<loc>([^<]+)<\/loc>/.exec(url)?.[1];
    expect(pages.map(address)).toEqual([`${ORIGIN}/`, `${ORIGIN}/es/`, `${ORIGIN}/play/`]);
    for (const url of pages) {
      // The game is one address in every language: it names no other.
      const alternates = address(url) === `${ORIGIN}/play/` ? [] : [['en', `${ORIGIN}/`], ['es', `${ORIGIN}/es/`], ['x-default', `${ORIGIN}/`]];
      expect([...url.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((found) => found.slice(1))).toEqual(alternates);
    }
  });

  it('has robots.txt let the pages be read, keep the levels\' files unread, and name the sitemap', () => {
    expect(robots(ORIGIN)).toBe(`User-agent: *\nAllow: /\nDisallow: /content/levels/\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  });

  it('names no level in the sitemap', () => {
    expect(sitemap(['en', 'es'], ORIGIN)).not.toMatch(/level/);
  });
});

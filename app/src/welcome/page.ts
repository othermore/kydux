// The welcome page as plain HTML, one for each language (D368): what Kydux is, for whom,
// how it is played and that it is free, with the game's header and foot around it, as
// the build writes it from a language's catalogue into app/index.html (vite.config.ts,
// welcomePages). Its words are in the page a server sends, so that a search engine reads
// them, and its head says what the game is to who does not open it. Its frame, the
// header and the foot, is also the lessons' pages' (lessons.ts, D404). This module is pure:
// no DOM, nothing of the browser and nothing of the game but the mark's shapes, so that
// the build's configuration runs it in Node. Every text is escaped, and a key the
// catalogue lacks stops the build.

import { MARK_SHAPES } from '../ui/mark.ts';
import type { NoticeWords } from '../ui/notice.ts';
import { lessonAddress, lessonsAddress, ROOT_LANGUAGE, welcomeAddress } from './address.ts';

/** A language's catalogue, as i18n/<lang>.json holds it. */
export type Messages = { [key: string]: string | Messages };

/** A text of a catalogue by its key, its `{name}` parameters put in, as the game's `t`. */
export type Words = (key: string, params?: Record<string, string | number>) => string;

/** What a page is made for: its language, every language with a catalogue, the site's
 * origin, and the version and the build its foot says. */
export interface WelcomePage {
  lang: string;
  langs: readonly string[];
  origin: string;
  version: string;
  build: string;
}

/** Where a button to play leads: the game (D369). */
export const PLAY = '/play/';
/** The languages the pictures of the game were taken in; another reads the English ones. */
const PICTURED = ['en', 'es'];
const PARTS = ['level', 'story', 'lesson'] as const;
/** The tags with no end. */
const VOID = new Set(['img', 'link', 'meta']);
/** A choice for the wizard: two sides, on one line, with no brace or bar inside either
 * (D37, i18n/personal.ts). */
const CHOICE = /\{([^{}|\n]*)\|([^{}|\n]*)\}/g;

/** A text as a child with no wizard reads it: every choice at its first side. */
export function firstSide(text: string): string {
  return text.replace(CHOICE, (_whole, first: string) => first);
}

/** The words of a catalogue. A key it lacks throws: the build stops rather than publish
 * a page with a hole. */
export function words(catalogue: Messages): Words {
  return (key, params = {}) => {
    let node: string | Messages | undefined = catalogue;
    for (const part of key.split('.')) node = typeof node === 'object' ? node[part] : undefined;
    if (typeof node !== 'string') throw new Error(`The welcome page has no text for "${key}".`);
    return firstSide(node).replace(/\{(\w+)\}/g, (whole, name: string) =>
      name in params ? String(params[name]) : whole,
    );
  };
}

/** Text made safe in HTML, between tags and in an attribute's quotes. */
export function escaped(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** A text with what it writes between backquotes as code. */
export function coded(text: string): string {
  return escaped(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}

/** An element as HTML: its attributes escaped, `true` for one with no value; its
 * children HTML already. */
export function el(name: string, attributes: Record<string, string | true | undefined> = {}, children: string[] = []): string {
  const said = Object.entries(attributes)
    .filter((entry): entry is [string, string | true] => entry[1] !== undefined)
    .map(([key, value]) => (value === true ? ` ${key}` : ` ${key}="${escaped(value)}"`))
    .join('');
  return VOID.has(name) ? `<${name}${said}>` : `<${name}${said}>${children.join('')}</${name}>`;
}

/** Data in a script element, which a browser neither draws nor runs: every `<` written
 * `\u003c`, so that nothing in it ends the element. */
export function data(type: string, value: unknown, id?: string): string {
  return el('script', { type, id }, [JSON.stringify(value).replace(/</g, '\\u003c')]);
}

/** A language's welcome page, at the published host. */
function address(page: WelcomePage, lang: string): string {
  return `${page.origin}${welcomeAddress(lang)}`;
}

/** The notice's words about the cookies in the page's language, for the page's script
 * to draw the notice by (src/ui/notice.ts). */
export function noticeWords(t: Words): NoticeWords {
  return {
    title: t('cookies.title'),
    accept: t('cookies.accept'),
    refuse: t('cookies.refuse'),
    why_title: t('cookies.why_title'),
    text: t('cookies.text'),
    detail: t('cookies.detail'),
    sure: t('cookies.sure'),
    accept_them: t('cookies.accept_them'),
    refuse_sure: t('cookies.refuse_sure'),
    picture_alt: t('about.hero_alt'),
  };
}

/** What a page says of itself to who is given a link to it: its title and description,
 * its own address, and the words and the picture of a link shared. */
export function described(title: string, description: string, url: string, origin: string, t: Words): string[] {
  const picture = `${origin}/about/share.jpg`;
  const property = (name: string, content: string) => el('meta', { property: name, content });
  return [
    el('title', {}, [escaped(title)]),
    el('meta', { name: 'description', content: description }),
    el('link', { rel: 'canonical', href: url }),
    property('og:type', 'website'),
    property('og:site_name', t('app.title')),
    property('og:title', title),
    property('og:description', description),
    property('og:url', url),
    property('og:image', picture),
    property('og:image:width', '1200'),
    property('og:image:height', '630'),
    property('og:image:alt', t('about.hero_alt')),
    el('meta', { name: 'twitter:card', content: 'summary_large_image' }),
  ];
}

/** The page's head: what it says of itself (`described`), every language's address, the game
 * described for a search engine, and the notice's words as data. */
export function head(page: WelcomePage, t: Words): string {
  const description = t('about.description');
  const url = address(page, page.lang);
  return [
    ...described(t('about.page_title'), description, url, page.origin, t),
    ...page.langs.map((lang) => el('link', { rel: 'alternate', hreflang: lang, href: address(page, lang) })),
    el('link', { rel: 'alternate', hreflang: 'x-default', href: address(page, ROOT_LANGUAGE) }),
    data('application/ld+json', {
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      name: t('app.title'),
      description,
      url,
      image: `${page.origin}/about/share.jpg`,
      inLanguage: page.lang,
      gamePlatform: 'Web browser', // i18n-ignore
      isAccessibleForFree: true,
      license: 'https://www.gnu.org/licenses/gpl-3.0.html',
      typicalAgeRange: '8-',
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
    }),
    data('application/json', noticeWords(t), 'cookie-words'),
  ].join('\n    ');
}

/** The mark beside the name (ui/mark.ts), as markSvg(28) draws it. */
export function mark(): string {
  return el(
    'svg',
    { viewBox: '0 0 34 32', width: '28', height: '28', class: 'mark', 'aria-hidden': 'true' },
    MARK_SHAPES.map(([name, attributes]) => el(name, attributes)),
  );
}

/** One of the school's people painted whole (ui/decor.ts). */
function figure(who: string, mirrored: boolean): string {
  return el('img', {
    class: mirrored ? 'figure mirrored' : 'figure',
    src: `/decor/${who}.webp`,
    alt: '',
    draggable: 'false',
    'data-who': who,
  });
}

/** Some of the school's people standing together (ui/decor.ts). */
function group(name: string, people: string[], mirrored = false): string {
  return el(
    'div',
    { class: `figures ${name}`, 'aria-hidden': 'true' },
    people.map((who) => figure(who, mirrored)),
  );
}

/** A section of words on a panel, with some of the school's people at its side (D294). */
function sectionWith(id: string, words: string[], people: string[], side: 'left' | 'right'): string {
  return el('section', { class: `about-section panel with-figures figures-${side}`, id }, [
    el('div', { class: 'about-words' }, words),
    group('about-figures', people, side === 'left'),
  ]);
}

/** A button to play: one link to the game with both wordings, of which the stylesheet
 * shows one, by whether the child has played (app/public/first.js). */
function playButton(id: string, t: Words): string {
  return el('a', { class: 'big-button', id, href: PLAY }, [
    el('span', { class: 'for-newcomer' }, [escaped(t('about.start'))]),
    el('span', { class: 'for-player' }, [escaped(t('about.play'))]),
  ]);
}

/** What Kydux is, for whom, how it is played and that it is free (D193), with the
 * school's people beside it (D294). */
function aboutScreen(page: WelcomePage, t: Words): string {
  const pictured = PICTURED.includes(page.lang) ? page.lang : 'en';
  return el('div', { class: 'about-screen' }, [
    el('section', { class: 'about-hero' }, [
      el('img', {
        class: 'about-hero-picture',
        src: '/about/welcome-castle.webp',
        alt: t('about.hero_alt'),
        fetchpriority: 'high',
      }),
      group('about-hero-figures', ['ilda', 'nuri', 'teku']),
      el('div', { class: 'about-hero-words' }, [
        el('h2', {}, [escaped(t('about.hero_title'))]),
        el('p', {}, [escaped(t('about.hero_text'))]),
        playButton('about-play', t),
      ]),
    ]),
    '\n',
    sectionWith(
      'about-what',
      [el('h3', {}, [escaped(t('about.what_title'))]), el('p', {}, [escaped(t('about.what_text'))])],
      ['orla', 'bimo'],
      'right',
    ),
    '\n',
    sectionWith(
      'about-who',
      [el('h3', {}, [escaped(t('about.who_title'))]), el('p', {}, [escaped(t('about.who_text'))])],
      ['zarek', 'rinlo'],
      'left',
    ),
    '\n',
    el('section', { class: 'about-section', id: 'about-how' }, [
      el('h3', {}, [escaped(t('about.how_title'))]),
      el(
        'div',
        { class: 'about-pictures' },
        PARTS.map((part) =>
          el('figure', { class: 'about-picture panel' }, [
            el('img', { src: `/about/${pictured}/${part}.webp`, alt: t(`about.${part}_alt`), loading: 'lazy' }),
            el('figcaption', {}, [el('strong', {}, [escaped(t(`about.${part}_name`))]), ' ', escaped(t(`about.${part}_text`))]),
          ]),
        ),
      ),
      // The way to the lessons' pages (D403), for a parent and for a search engine.
      el('p', { class: 'about-lessons' }, [
        el('a', { id: 'about-lessons', href: lessonsAddress(page.lang) }, [escaped(t('about.lessons_link'))]),
      ]),
    ]),
    '\n',
    sectionWith(
      'about-free',
      [
        el('h3', {}, [escaped(t('about.free_title'))]),
        el('p', {}, [
          escaped(t('about.free_text')),
          ' ',
          el('a', { href: t('app.kidux_url'), target: '_blank', rel: 'noopener' }, [escaped(t('about.kidux_link'))]),
        ]),
      ],
      ['baro', 'wenna', 'dask'],
      'right',
    ),
    '\n',
    el('p', { class: 'about-end' }, [playButton('about-play-end', t)]),
  ]);
}

/** What a page's frame says of the page: each language's address for it, which the
 * header's languages lead to, and whether the game's name is the page's heading or the
 * page has a heading of its own. */
export interface FrameLinks {
  language: (lang: string) => string;
  brand: 'h1' | 'p';
}

/** A page of the welcome page's kind (D370, D404) in `#app`: the header with the mark,
 * the name, the link to Kidux OS and the languages, each a link to its page (D339); the
 * note for a hand-held device, hidden until the page's script shows it; `inside` in
 * `main.content`; and the foot with the version and the build, and no link (D365). The
 * name leads to the welcome page of the page's language, which its first script leaves
 * in place at `#about` (D369). The classes and ids are the game's own, so that the
 * stylesheet draws the page as it draws the game's screens. */
export function frame(page: WelcomePage, t: Words, inside: string, links: FrameLinks): string {
  const home = el('a', { href: `${welcomeAddress(page.lang)}#about`, id: 'home' }, [mark(), escaped(t('app.title'))]);
  const header = el('header', { class: 'top' }, [
    el('div', { class: 'brand' }, [
      links.brand === 'h1' ? el('h1', {}, [home]) : el('p', { class: 'brand-name' }, [home]),
      el('span', { class: 'tagline' }, [escaped(t('app.tagline'))]),
    ]),
    el('div', { class: 'top-links' }, [
      el('a', { id: 'kidux-link', href: t('app.kidux_url'), target: '_blank', rel: 'noopener' }, [
        escaped(t('app.kidux_link')),
      ]),
      el(
        'nav',
        { class: 'languages', 'aria-label': t('app.language') },
        page.langs.map((lang) =>
          el(
            'a',
            {
              href: links.language(lang),
              lang,
              hreflang: lang,
              'aria-current': lang === page.lang ? 'page' : undefined,
            },
            [escaped(t(`language.${lang}`))],
          ),
        ),
      ),
    ]),
  ]);
  const note = el('p', { id: 'handheld-note', class: 'handheld-note', role: 'note', hidden: true }, [
    el('span', {}, [escaped(t('app.handheld'))]),
    el('button', { id: 'handheld-close', type: 'button', class: 'quiet-button' }, [escaped(t('app.handheld_close'))]),
  ]);
  const foot = el('footer', {}, [
    el('span', {}, [escaped(t('app.version', { version: page.version }))]),
    el('span', { id: 'build', class: 'build' }, [escaped(page.build)]),
  ]);
  return [header, note, el('main', { class: 'content' }, [inside]), foot].join('\n');
}

/** The welcome page's body, in its frame: the game's name is its heading, and each
 * language leads to that language's welcome page. */
export function body(page: WelcomePage, t: Words): string {
  return frame(page, t, aboutScreen(page, t), { language: (lang) => `${welcomeAddress(lang)}#about`, brand: 'h1' });
}

/** What a search engine is told of the site: its pages may be read, the levels' files
 * may not, since a level is reached by playing, and where the sitemap is. */
export function robots(origin: string): string {
  return ['User-agent: *', 'Allow: /', 'Disallow: /content/levels/', `Sitemap: ${origin}/sitemap.xml`, ''].join('\n');
}

/** The pages the site puts forward: the welcome pages, each with its language's address
 * and the same alternates as its head; the game, one address for every language (D399);
 * then the lessons' index and each lesson's page, `lessons` in the course's order, each in
 * every language with its alternates (D403). */
export function sitemap(langs: readonly string[], origin: string, lessons: readonly string[] = []): string {
  const first = [ROOT_LANGUAGE, ...langs.filter((lang) => lang !== ROOT_LANGUAGE)];
  /** A page in every language, each with every language's address of it. */
  const everyLanguage = (address: (lang: string) => string) => {
    const alternates = [
      ...langs.map((lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escaped(`${origin}${address(lang)}`)}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escaped(`${origin}${address(ROOT_LANGUAGE)}`)}"/>`,
    ];
    return first.flatMap((lang) => ['  <url>', `    <loc>${escaped(`${origin}${address(lang)}`)}</loc>`, ...alternates, '  </url>']);
  };
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...everyLanguage(welcomeAddress),
    '  <url>',
    `    <loc>${escaped(`${origin}${PLAY}`)}</loc>`,
    '  </url>',
    ...(lessons.length > 0 ? everyLanguage(lessonsAddress) : []),
    ...lessons.flatMap((id) => everyLanguage((lang) => lessonAddress(lang, id))),
    '</urlset>',
    '',
  ].join('\n');
}

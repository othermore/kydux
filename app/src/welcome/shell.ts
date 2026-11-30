// The game's page, app/play/index.html, as the build fills it (D374): a head that says
// what the page is to who is given a link to it, and, for a reader whose browser does not
// run JavaScript, what the game is, that it needs JavaScript, and what a child learns in
// each chapter, in every language one after another, since the page is one address for
// them all (D369). The words are the catalogues' and the chapters' titles are the
// course's. This module is pure, as page.ts is, and the build's configuration runs it in
// Node (vite.config.ts, welcomePages).

import { ROOT_LANGUAGE, welcomeAddress } from './address.ts';
import { described, el, escaped, mark, type Words } from './page.ts';

/** A chapter of the course: its id, and its title in each language. */
export interface Chapter {
  id: string;
  titles: Record<string, string>;
}

/** What the game's page is made for: every language with a catalogue, each with its
 * words, the site's origin and the course's chapters in order. */
export interface GameShell {
  langs: readonly string[];
  words: (lang: string) => Words;
  origin: string;
  chapters: readonly Chapter[];
}

/** The languages, the root's first: the one the page's head is written in. */
function ordered(langs: readonly string[]): string[] {
  return [ROOT_LANGUAGE, ...langs.filter((lang) => lang !== ROOT_LANGUAGE)];
}

/** The id of a language's part of the page, which the page's own links lead to. */
function partId(lang: string): string {
  return `unscripted-${lang}`;
}

/** A text with what it writes between backquotes as code. */
function coded(text: string): string {
  return escaped(text).replace(/`([^`]+)`/g, '<code>$1</code>');
}

/** The page's head: what it says of itself, in the root's language. */
export function shellHead(shell: GameShell): string {
  const t = shell.words(ROOT_LANGUAGE);
  return described(t('shell.title'), t('shell.description'), `${shell.origin}/play/`, shell.origin, t).join('\n    ');
}

/** A language's part: what the game is, that it needs JavaScript, where the welcome page
 * is, and what is learned in each chapter. */
function part(shell: GameShell, lang: string): string {
  const t = shell.words(lang);
  return el('section', { class: 'about-section panel', id: partId(lang), lang }, [
    el('h2', {}, [escaped(t('shell.title'))]),
    el('p', {}, [escaped(t('shell.description'))]),
    el('p', { class: 'needs-script', role: 'note' }, [escaped(t('shell.needs_script'))]),
    el('p', {}, [el('a', { href: welcomeAddress(lang) }, [escaped(t('about.what_title'))])]),
    el('h3', {}, [escaped(t('shell.learned_title'))]),
    el(
      'ol',
      {},
      shell.chapters.map((chapter) => {
        const title = chapter.titles[lang];
        if (!title) throw new Error(`The chapter ${chapter.id} has no title in "${lang}".`);
        return el('li', {}, [el('strong', {}, [escaped(title)]), ' ', coded(t(`shell.learned.${chapter.id}`))]);
      }),
    ),
  ]);
}

/** What the page shows where JavaScript does not run, in a `noscript`: the mark and the
 * name, a link to each language's part, and the parts. A browser that runs the game
 * draws none of it. */
export function shellBody(shell: GameShell): string {
  const langs = ordered(shell.langs);
  const t = shell.words(ROOT_LANGUAGE);
  const header = el('header', { class: 'top' }, [
    el('div', { class: 'brand' }, [el('h1', {}, [el('a', { href: welcomeAddress(ROOT_LANGUAGE) }, [mark(), escaped(t('app.title'))])])]),
    el('div', { class: 'top-links' }, [
      el(
        'nav',
        { class: 'languages', 'aria-label': t('app.language') },
        langs.map((lang) => el('a', { href: `#${partId(lang)}`, lang, hreflang: lang }, [escaped(t(`language.${lang}`))])),
      ),
    ]),
  ]);
  const parts = el(
    'div',
    { class: 'about-screen unscripted' },
    langs.map((lang) => part(shell, lang)),
  );
  return el('noscript', {}, ['\n', header, '\n', el('main', { class: 'content' }, [parts]), '\n']);
}

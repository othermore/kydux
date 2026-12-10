// The script of the welcome page (D370) and of the lessons' pages (D404). Each page is
// plain HTML, written at the build for each language (welcome/page.ts, welcome/lessons.ts),
// and drawn before this runs; the script does three things, and nothing of the game: no
// catalogue, no course, no sound, nothing of Python, and no service worker. It keeps the
// language read, so that the game opens in it and the site's root shows it at the next
// visit (D369); it shows the note for a hand-held device; and on the published host it
// counts the page, the welcome page as /about, a lesson's page as /lessons/<id> and the
// index as /lessons, the notice about the cookies first where the browser holds no
// answer, over the page and in its language.

import * as analytics from './analytics/analytics';
import { answered } from './analytics/consent';
import { staticPage } from './analytics/pages';
import { published } from './analytics/site';
import * as progress from './progress/progress';
import { closed, handheld, keepClosed } from './ui/device';
import { element } from './ui/dom';
import { cookieNotice, type NoticeWords } from './ui/notice';

const root = document.documentElement;
const lang = root.lang;

// The language goes with the visitor: a button to play keeps the page's, and a link to a
// language's page keeps that one, the notice's own among them.
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link) return;
  const chosen = link.hreflang || (new URL(link.href, location.href).pathname.startsWith('/play/') ? lang : '');
  if (chosen) progress.languageStorage.setItem('', chosen);
});

// The note for a phone or a tablet, until it is closed on this page or the game's.
const note = document.querySelector<HTMLElement>('#handheld-note');
if (note && handheld() && !closed()) {
  note.hidden = false;
  note.querySelector('#handheld-close')?.addEventListener('click', () => {
    keepClosed();
    note.hidden = true;
  });
}

/** The line of the languages under the notice, from the header's links: the page's own a
 * button not to be pressed, as the game's notice draws it, and each other a link to its
 * page. */
function tongues(): HTMLElement {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('nav.languages a')];
  return element(
    'p',
    { className: 'cookie-languages' },
    links.map((link) => {
      const own = link.hreflang === lang;
      const shown = own
        ? element('button', { type: 'button', className: 'quiet-button small', lang: link.lang, disabled: true }, [
            link.textContent ?? '',
          ])
        : element('a', { className: 'quiet-button small', href: link.href, lang: link.lang, hreflang: link.hreflang }, [
            link.textContent ?? '',
          ]);
      shown.dataset.language = link.hreflang;
      return shown;
    }),
  );
}

/** The notice over the page: the page stays in the document under it, taking no click
 * and no scroll, until the notice has its answer; then the page is counted. */
function askFirst(app: HTMLElement): void {
  const words = JSON.parse(document.querySelector('#cookie-words')?.textContent ?? '{}') as NoticeWords;
  const layer = element('div', { className: 'cookie-overlay', tabIndex: -1 });
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-modal', 'true');
  layer.setAttribute('aria-labelledby', 'cookies-title');
  const notice = cookieNotice(
    () => words,
    tongues,
    () => {
      layer.remove();
      app.inert = false;
      root.classList.remove('asking');
      analytics.welcomed(lang, page);
    },
  );
  layer.append(notice.node);
  app.inert = true;
  root.classList.add('asking');
  document.body.append(layer);
  layer.focus();
}

const page = staticPage(location.pathname);
const app = document.querySelector<HTMLElement>('#app');
if (app && published() && !answered()) askFirst(app);
else analytics.welcomed(lang, page);

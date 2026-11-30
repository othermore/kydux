// The notice about cookies on the game's page (D328), drawn by ui/notice.ts in the
// game's language with a button for each language, until it has its answer; and the
// settings' words about the cookies.

import { accept, accepted, withdraw } from '../analytics/consent';
import { currentLanguage, languages, setLanguage, t } from '../i18n';
import { element } from './dom';
import { cookieNotice, type NoticeWords } from './notice';

/** The notice's words in the game's language. */
function words(): NoticeWords {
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

/** A button for each language, the game's own not to be pressed. */
function tongues(): HTMLElement {
  return element(
    'p',
    { className: 'cookie-languages' },
    languages.map((lang) => {
      const button = element(
        'button',
        { type: 'button', className: 'quiet-button small', lang, disabled: lang === currentLanguage() },
        [t(`language.${lang}`)],
      );
      button.dataset.language = lang;
      button.addEventListener('click', () => setLanguage(lang));
      return button;
    }),
  );
}

/** Shows the notice in `page` and calls `onAnswered`, once, when the cookies are
 * accepted or refused: the notice is gone by then. */
export function showCookieNotice(page: HTMLElement, onAnswered: () => void): void {
  const again = () => {
    document.title = t('cookies.page_title');
    notice.draw();
  };
  const notice = cookieNotice(words, tongues, () => {
    document.removeEventListener('kydux:language', again);
    onAnswered();
  });
  document.title = t('cookies.page_title');
  document.addEventListener('kydux:language', again);
  page.replaceChildren(notice.node);
}

/** The settings' words about the cookies: which answer this browser holds, and the
 * button that changes it. A yes taken back deletes the counting cookies; either way
 * the page starts again, so that the counting follows the answer from its first line. */
export function cookieSetting(): HTMLElement {
  const yes = accepted();
  const button = element(
    'button',
    { type: 'button', className: 'quiet-button', id: yes ? 'cookies-withdraw' : 'cookies-accept' },
    [yes ? t('cookies.withdraw') : t('cookies.accept_them')],
  );
  button.addEventListener('click', () => {
    if (yes) withdraw();
    else accept();
    location.reload();
  });
  return element('section', { className: 'settings-cookies', id: 'settings-cookies' }, [
    element('h3', {}, [t('cookies.settings_title')]),
    element('p', {}, [yes ? t('cookies.settings_accepted') : t('cookies.settings_refused')]),
    button,
  ]);
}

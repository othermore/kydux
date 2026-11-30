// The notice about cookies (D328), one piece of code wherever it is shown: on the game's
// page (ui/cookies.ts) and over the welcome page (D370). Its caller gives its words in the
// page's language and the line of the languages, and puts the node in the page.

import * as analytics from '../analytics/analytics';
import { accept, refuse } from '../analytics/consent';
import { element } from './dom';

/** The notice's words, in the language of the page it is shown on. */
export interface NoticeWords {
  title: string;
  accept: string;
  refuse: string;
  why_title: string;
  text: string;
  detail: string;
  sure: string;
  accept_them: string;
  refuse_sure: string;
  /** The castle's painting, said for who does not see it. */
  picture_alt: string;
}

/** The notice, drawn once: `words` is read at each drawing, `tongues` gives the line of
 * the languages, and `onAnswered` is called, once, when the cookies are accepted or
 * refused, the node gone from the page by then. `draw` draws it again, in the words of
 * the moment. */
export function cookieNotice(
  words: () => NoticeWords,
  tongues: () => HTMLElement,
  onAnswered: () => void,
): { node: HTMLElement; draw(): void } {
  // Whether the reader has pressed Refuse once, and reads the whole of why.
  let asked = false;
  const node = element('div', { className: 'cookie-notice', id: 'cookie-notice' });
  const close = () => {
    node.remove();
    onAnswered();
  };
  const yes = () => {
    accept();
    close();
  };
  const no = () => {
    if (asked) {
      refuse();
      analytics.goat({ path: '/cookies/refused', title: 'cookies refused' }, true);
      close();
      return;
    }
    asked = true;
    analytics.goat({ path: '/cookies/why', title: 'cookies why' }, true);
    draw();
    node.querySelector<HTMLElement>('#cookies-accept')?.focus();
  };
  function draw(): void {
    const said = words();
    const acceptButton = element('button', { type: 'button', className: 'big-button', id: 'cookies-accept' }, [
      asked ? said.accept_them : said.accept,
    ]);
    acceptButton.addEventListener('click', yes);
    const refuseButton = element('button', { type: 'button', className: 'quiet-button', id: 'cookies-refuse' }, [
      asked ? said.refuse_sure : said.refuse,
    ]);
    refuseButton.addEventListener('click', no);
    const buttons = element('p', { className: 'cookie-buttons' }, [acceptButton, refuseButton]);
    const shown = asked
      ? [
          element('h1', { id: 'cookies-title' }, [said.why_title]),
          element('p', {}, [said.text]),
          element('p', {}, [said.detail]),
          element('p', { id: 'cookies-sure', className: 'cookie-question' }, [said.sure]),
          buttons,
        ]
      : [element('h1', { id: 'cookies-title' }, [said.title]), buttons];
    node.dataset.step = asked ? 'why' : 'short';
    node.replaceChildren(
      element('section', { className: 'cookie-card panel' }, [
        element('img', {
          className: 'cookie-picture',
          src: `${import.meta.env.BASE_URL}about/welcome-castle.webp`,
          alt: said.picture_alt,
        }),
        element('div', { className: 'cookie-words' }, shown),
      ]),
      tongues(),
    );
  }
  draw();
  analytics.goat({ path: '/cookies', title: 'cookies' });
  return { node, draw };
}

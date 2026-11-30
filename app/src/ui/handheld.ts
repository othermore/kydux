// On a phone or a tablet, a note under the header says the game is made for a
// computer (ui/device.ts). It is on every screen of the game, as on the welcome page,
// until the child closes it; closed, it stays closed in that tab.

import { t } from '../i18n';
import { closed, handheld, keepClosed } from './device';
import { element } from './dom';

/** The note, with its button to close it; none on a computer, or once closed. */
export function handheldNote(): HTMLElement[] {
  if (!handheld() || closed()) return [];
  const close = element('button', { id: 'handheld-close', type: 'button', className: 'quiet-button' }, [
    t('app.handheld_close'),
  ]);
  const note = element('p', { id: 'handheld-note', className: 'handheld-note', role: 'note' }, [
    element('span', {}, [t('app.handheld')]),
    close,
  ]);
  close.addEventListener('click', () => {
    keepClosed();
    note.remove();
  });
  return [note];
}

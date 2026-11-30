// On a phone or a tablet, a note under the header says the game is made for a computer:
// the editor wants a keyboard and the scene a mouse. It is shown until it is closed, and
// closed it stays closed in that tab, on every page of the site (ui/handheld.ts). This
// module imports nothing, so that a page that holds nothing of the game takes it too
// (D370).

const CLOSED = 'kydux.handheld-closed';

/** Whether the device has no mouse or touchpad, only a finger: a phone or a
 * tablet. A laptop with a touch screen has a fine pointer too, and is not one. */
export function handheld(media: (query: string) => boolean = (query) => matchMedia(query).matches): boolean {
  return media('(pointer: coarse)') && !media('(any-pointer: fine)');
}

/** Whether the note has been closed in this tab. */
export function closed(): boolean {
  try {
    return sessionStorage.getItem(CLOSED) === 'true';
  } catch {
    return false;
  }
}

/** The note closed, for the tab. */
export function keepClosed(): void {
  try {
    sessionStorage.setItem(CLOSED, 'true');
  } catch {
    // Without storage it is closed until the page is drawn again.
  }
}

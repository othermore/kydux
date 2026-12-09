// The game's addresses: which screen an address names, and the key a screen shown is
// known by, so that a hash change to it again is ignored. A lesson has four (D71, D379):
// `#lesson/<id>`, the short form where the game reads short and the lesson has one,
// else the whole lesson; `#lesson/<id>/whole`, the whole lesson; `#lesson/<id>/from/<level>`,
// the whole lesson read again from a level, going back to it; and
// `#lesson/<id>/page/<n>/from/<level>`, the same opened at its page n, counted from 1,
// which a lesson's reply links to (D380).

import { debugging } from './engine/debugging';

export type Route =
  | { name: 'start' }
  | { name: 'map' }
  | { name: 'settings' }
  | { name: 'wizard' }
  | { name: 'music' }
  | { name: 'level'; id: string }
  | { name: 'lesson'; id: string; from?: string; whole?: true; page?: number }
  | { name: 'story'; id: string };

const LESSON = /^#lesson\/([^/]+)(?:\/(whole)|(?:\/page\/(\d+))?\/from\/(.+))?$/;

/** The screen the address names; the start screen for an address that names none. */
export function parseRoute(hash: string): Route {
  const level = /^#level\/(.+)$/.exec(hash);
  if (level) return { name: 'level', id: decodeURIComponent(level[1] ?? '') };
  const lesson = LESSON.exec(hash);
  if (lesson) {
    const [, id = '', whole, page, from] = lesson;
    return {
      name: 'lesson',
      id: decodeURIComponent(id),
      ...(whole ? { whole: true as const } : {}),
      ...(page !== undefined ? { page: Number(page) } : {}),
      ...(from !== undefined ? { from: decodeURIComponent(from) } : {}),
    };
  }
  const story = /^#story\/(.+)$/.exec(hash);
  if (story) return { name: 'story', id: decodeURIComponent(story[1] ?? '') };
  if (hash === '#map') return { name: 'map' };
  if (hash === '#settings') return { name: 'settings' };
  if (hash === '#wizard') return { name: 'wizard' };
  if (hash === '#music' && debugging()) return { name: 'music' };
  return { name: 'start' };
}

/** The key of the screen a route shows: its name, and for a level, a lesson or a story
 * its id, a lesson's way of being read with it. */
export function routeKey(route: Route): string {
  switch (route.name) {
    case 'level':
    case 'story':
      return `${route.name}/${route.id}`;
    case 'lesson':
      return [
        `lesson/${route.id}`,
        route.whole ? '/whole' : '',
        route.page !== undefined ? `/page/${route.page}` : '',
        route.from !== undefined ? `/from/${route.from}` : '',
      ].join('');
    default:
      return route.name;
  }
}

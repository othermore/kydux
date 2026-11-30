import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GamesStore } from '../progress/games';
import { defaultProgress, type Progress } from '../progress/store';

// What the welcome page does before it is drawn (app/public/first.js, D369), run as a
// browser runs it, with a location, a storage, a navigator and a document of its own. The
// saved games are written by the game's own store, so that a change in how a game is kept
// is a change this test sees.

const SCRIPT = readFileSync(new URL('../../public/first.js', import.meta.url), 'utf8');
const ORIGIN = 'https://kydux.kidux.org';
const PAGES: Record<string, string> = { en: `${ORIGIN}/`, es: `${ORIGIN}/es/`, 'x-default': `${ORIGIN}/` };

type Kept = Map<string, string>;

/** A browser's localStorage, kept in a map. */
function storage(kept: Kept = new Map()): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  return {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => {
      kept.set(key, String(value));
    },
    removeItem: (key) => {
      kept.delete(key);
    },
  };
}

/** A storage that refuses to be read, as a browser that keeps nothing for the site. */
const REFUSING = {
  getItem: () => {
    throw new Error('refused');
  },
};

interface Visit {
  /** The address asked for, from the site's root: `/`, `/es/#about`, `/?debug#map`. */
  at: string;
  /** The browser's languages, its first first. */
  languages?: string[];
  stored?: unknown;
}

/** The script run at an address: where it sent the page, if it did, and whether it said
 * the child has played. */
function visit({ at, languages = ['en-US'], stored = storage() }: Visit): { sent: string | null; played: boolean } {
  const url = new URL(at, ORIGIN);
  let sent: string | null = null;
  const location = {
    hash: url.hash,
    search: url.search,
    pathname: url.pathname,
    replace: (to: string) => {
      sent ??= to;
    },
  };
  const dataset: Record<string, string> = {};
  const alternates = Object.entries(PAGES).map(([hreflang, href]) => ({
    href,
    getAttribute: (name: string) => (name === 'hreflang' ? hreflang : null),
  }));
  const document = {
    documentElement: { dataset },
    querySelectorAll: (selector: string) => (selector === 'link[rel="alternate"][hreflang]' ? alternates : []),
  };
  const navigator = { languages, language: languages[0] ?? '' };
  new Function('location', 'localStorage', 'navigator', 'document', SCRIPT)(location, stored, navigator, document);
  return { sent, played: 'played' in dataset };
}

/** A storage holding the games given, saved by the game's own store, the last one being
 * played. */
function withGames(...games: Partial<Progress>[]): ReturnType<typeof storage> {
  const kept = storage();
  let tick = Date.parse('2026-11-30T10:00:00Z');
  const store = new GamesStore(kept, () => new Date((tick += 60_000)));
  for (const game of games) {
    store.startNew();
    store.save({ ...defaultProgress(), ...game });
  }
  return kept;
}

const MARTA = { name: 'Marta', gender: 'girl' as const, look: 'teal' };

describe('the welcome page before it is drawn (D369)', () => {
  it('sends any address of the game on to it, with its query and its address', () => {
    expect(visit({ at: '/#level/the-gate' }).sent).toBe('/play/#level/the-gate');
    expect(visit({ at: '/?debug#map' }).sent).toBe('/play/?debug#map');
    expect(visit({ at: '/es/#map' }).sent).toBe('/play/#map');
    expect(visit({ at: '/#story/the-letter', stored: withGames({ wizard: MARTA }) }).sent).toBe(
      '/play/#story/the-letter',
    );
  });

  it('shows the page asked for by its name, whoever asks', () => {
    expect(visit({ at: '/#about', languages: ['es-ES'] })).toEqual({ sent: null, played: false });
    expect(visit({ at: '/es/#about' })).toEqual({ sent: null, played: false });
    // A child who has played reads it too, and its button says Play.
    expect(visit({ at: '/#about', stored: withGames({ wizard: MARTA }) })).toEqual({ sent: null, played: true });
  });

  it("sends a child who has played on to the game's start", () => {
    expect(visit({ at: '/', stored: withGames({ wizard: MARTA }) })).toEqual({ sent: '/play/', played: true });
    expect(visit({ at: '/es/', stored: withGames({ wizard: MARTA }) }).sent).toBe('/play/');
    // A game of before the list, its one document, counts as played.
    const legacy = storage();
    legacy.setItem('kydux.progress', JSON.stringify({ version: 1, wizard: MARTA }));
    expect(visit({ at: '/', stored: legacy })).toEqual({ sent: '/play/', played: true });
    // One game with a wizard among others with none is enough.
    expect(visit({ at: '/', stored: withGames({ wizard: MARTA }, { language: 'es' }) }).sent).toBe('/play/');
  });

  it("sends the tester's mode on to the game", () => {
    expect(visit({ at: '/?debug' }).sent).toBe('/play/?debug');
    expect(visit({ at: '/es/?debug' }).sent).toBe('/play/?debug');
  });

  it("sends a first visit at the root to the page of the browser's first language that has one", () => {
    expect(visit({ at: '/', languages: ['es-ES', 'en'] })).toEqual({ sent: '/es/', played: false });
    expect(visit({ at: '/', languages: ['fr-FR', 'es-AR'] }).sent).toBe('/es/');
    expect(visit({ at: '/?utm=1', languages: ['es'] }).sent).toBe('/es/?utm=1');
    expect(visit({ at: '/index.html', languages: ['es-ES'] }).sent).toBe('/es/');
    // English is the root's own: the page stays.
    expect(visit({ at: '/', languages: ['en-US', 'es'] }).sent).toBeNull();
    expect(visit({ at: '/', languages: ['fr-FR', 'de'] }).sent).toBeNull();
  });

  it('sends a first visit at the root to the language the game was last played in, over the browser', () => {
    // The language kept as the welcome page keeps it, in a game with no wizard yet.
    expect(visit({ at: '/', languages: ['en-US'], stored: withGames({ language: 'es' }) }).sent).toBe('/es/');
    expect(visit({ at: '/', languages: ['es-ES'], stored: withGames({ language: 'en' }) }).sent).toBeNull();
    // A language with no page is the browser's choice again.
    expect(visit({ at: '/', languages: ['es-ES'], stored: withGames({ language: 'fr' }) }).sent).toBe('/es/');
  });

  it("shows a language's page asked for by its address, whatever the browser's", () => {
    expect(visit({ at: '/es/', languages: ['en-US'] }).sent).toBeNull();
    expect(visit({ at: '/es/', languages: ['en-US'], stored: withGames({ language: 'en' }) }).sent).toBeNull();
  });

  it('reads a storage that refuses, or that holds no JSON, as no game at all', () => {
    expect(visit({ at: '/', languages: ['es-ES'], stored: REFUSING })).toEqual({ sent: '/es/', played: false });
    expect(visit({ at: '/#level/the-gate', stored: REFUSING }).sent).toBe('/play/#level/the-gate');
    const broken = storage();
    broken.setItem('kydux.games', '[{"id": "g1"');
    broken.setItem('kydux.progress', 'not json');
    broken.setItem('kydux.current', 'g1');
    expect(visit({ at: '/', languages: ['en-US'], stored: broken })).toEqual({ sent: null, played: false });
    expect(visit({ at: '/', languages: ['es-ES'], stored: broken }).sent).toBe('/es/');
  });

  it('writes nothing', () => {
    const kept: Kept = new Map([['kydux.cookies', 'yes']]);
    const before = [...kept];
    visit({ at: '/', languages: ['es-ES'], stored: storage(kept) });
    visit({ at: '/#about', stored: storage(kept) });
    expect([...kept]).toEqual(before);
  });
});

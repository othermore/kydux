import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { artSettings, isRecord, levelsNamed, mentions, withoutComments } from '../../scripts/published.mjs';

// What the built site leaves out (scripts/published.mjs, D400): the records of the
// repository, the notes of a scene's art settings, the comments of a page and of a
// drawing; and what its reading finds in a file that says how the project is made.

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

describe('what the built site leaves out (D400)', () => {
  it('knows a record of the repository by its name, in any folder', () => {
    expect(isRecord('SOURCE.md')).toBe(true);
    expect(isRecord('content/music/README.md')).toBe(true);
    expect(isRecord('content/lessons/a-kind-of-thing/en.md')).toBe(false);
    expect(isRecord('content/art/scenes/the-field/art.json')).toBe(false);
  });

  it('takes the notes out of a scene\'s art settings and keeps every setting', () => {
    const settings = {
      cell: 96,
      source: 'SOURCE.md',
      rows: [{ row: 6, image: 'row-6.webp' }],
      nudges: [{ about: 'Round the top arch (D149).', cells: [[1, 2], [3, 4]], by: [0, -0.25] }],
    };
    const shipped = artSettings(JSON.stringify(settings));
    expect(JSON.parse(shipped)).toEqual({
      cell: 96,
      rows: [{ row: 6, image: 'row-6.webp' }],
      nudges: [{ cells: [[1, 2], [3, 4]], by: [0, -0.25] }],
    });
    expect(shipped.endsWith('}\n')).toBe(true);
  });

  it('takes the comments out of a page and of a drawing, with the lines they leave empty', () => {
    const page = '<head>\n    <!-- A note\n         of two lines (D1). -->\n    <meta charset="utf-8">\n  </head>\n<div id="app"><!--body--></div>\n';
    expect(withoutComments(page)).toBe('<head>\n    <meta charset="utf-8">\n  </head>\n<div id="app"></div>\n');
  });

  it('finds a decision or a document named in a text', () => {
    expect(mentions('first.js', '// before it is drawn (docs/dev/architecture.md, D369)')).toHaveLength(2);
    expect(mentions('content/art/scenes/the-field/art.json', '{"about": "Round the arch (D149)."}')).toHaveLength(1);
    expect(mentions('favicon.svg', '<svg><!-- the mark --></svg>')).toHaveLength(1);
    expect(mentions('content/art/things/SOURCE.md', 'Painted whole.')).toEqual(['a record of the repository']);
    expect(mentions('content/lessons/a-list/en.md', 'A list keeps its things in order, in D minor or not.')).toEqual([]);
    expect(mentions('index.html', '<p>Play Kydux</p>')).toEqual([]);
  });

  it('finds a decision named in a message of a script the build made small, and not a short name', () => {
    expect(mentions('assets/play-B856ed3Q.js', 'throw Error(`${t.id}: no arrangements (D210)`)')).toHaveLength(1);
    expect(mentions('assets/play-B856ed3Q.js', 'function D12(e){return D1(D210)+e}')).toEqual([]);
  });

  it('looks into text alone', () => {
    expect(mentions('decor/backdrop.webp', '(D210) docs/dev/')).toEqual([]);
  });
});

describe('the levels, which no page puts before a search engine (D405)', () => {
  it('finds a level\'s screen or its files named in a page and in the sitemap', () => {
    expect(levelsNamed('lessons/a-list/index.html', '<a href="/play/#level/the-gate">Play</a>')).toHaveLength(1);
    expect(levelsNamed('index.html', '<link rel="preload" href="/content/levels/the-gate/level.json">')).toHaveLength(1);
    expect(levelsNamed('sitemap.xml', '<loc>https://kydux.kidux.org/play/#level/the-gate</loc>')).toHaveLength(1);
  });

  it('finds none in a page that names the game, a lesson or a picture of a level', () => {
    expect(levelsNamed('index.html', '<a href="/play/">Play</a><img src="/about/en/level.webp">')).toEqual([]);
    expect(levelsNamed('lessons/index.html', '<a href="/lessons/a-list/">A list</a>')).toEqual([]);
  });

  it('reads the pages and the sitemap alone: the game\'s own script opens a level', () => {
    expect(levelsNamed('assets/play-B856ed3Q.js', 'location.hash=`#level/${e}`')).toEqual([]);
    expect(levelsNamed('content/course.json', '{"titles": {}}')).toEqual([]);
  });
});

describe('the pages\' shells', () => {
  it('hold no comment but the places the build fills', () => {
    for (const shell of ['index.html', 'play/index.html']) {
      const comments = [...read(shell).matchAll(/<!--([\s\S]*?)-->/g)].map((found) => found[1]);
      expect(comments.every((comment) => /^(?:welcome|game)-(?:head|body)$/.test(comment ?? ''))).toBe(true);
    }
  });
});

describe('the scripts the site serves as they are written', () => {
  it('are the two the build writes again without their comments', () => {
    const scripts = readdirSync(new URL('../../public/', import.meta.url)).filter((name) => /\.m?js$/.test(name));
    expect(scripts.sort()).toEqual(['first.js', 'isolate.js']);
  });
});

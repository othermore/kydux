// What the built site leaves out. Its files are read by anyone and by a search
// engine: a page's source, a script, a picture's file, a level's settings. They hold
// what the game needs and nothing of how the project is made: no comment, no record
// of where a picture comes from, no note of a setting's reason, no mention of a
// decision or of a document of the repository. pack-world.mjs leaves those out of the
// content it copies, and the build out of the files it writes (vite.config.ts), which
// then reads every file of the site and stops at a mention left. The same reading
// stops at a page that names a level: a level is reached by playing, and no page puts
// one before a search engine.

/** The records kept beside the content in the repository, which the site leaves out. */
const RECORDS = ['SOURCE.md', 'README.md'];

/** Whether a file is a record of the repository's: by its name, in any folder. */
export function isRecord(name) {
  return RECORDS.includes(name.split('/').at(-1));
}

/** A scene's art settings as the game reads them: without the notes that say why a
 * setting is what it is (`about`) and without the name of its record (`source`). */
export function artSettings(text) {
  const kept = (value) => {
    if (Array.isArray(value)) return value.map(kept);
    if (value === null || typeof value !== 'object') return value;
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key !== 'about')
        .map(([key, inner]) => [key, kept(inner)]),
    );
  };
  const { source: _record, ...settings } = kept(JSON.parse(text));
  return `${JSON.stringify(settings, null, 2)}\n`;
}

/** A page or a drawing without its comments, and without the lines they leave empty. */
export function withoutComments(markup) {
  return markup.replace(/^[ \t]*<!--[\s\S]*?-->[ \t]*\r?\n/gm, '').replace(/<!--[\s\S]*?-->/g, '');
}

/** The files the site's reading looks into: text a browser or a search engine reads. */
const READ = /\.(?:html|js|mjs|css|json|md|txt|svg|xml)$/;
/** A decision named, in a text and in a script the build has made small, where a short
 * name as `D12` is the build's own and a decision is named after a space, in a message. */
const DECISION = /\bD\d{2,3}\b|\(D\d\b/;
const DECISION_IN_A_BUNDLE = / \(D\d{1,3}\b/;
const DOCUMENT = /\bdocs\/dev\/|\barchitecture\.md\b|\bsprint-\d+\.md\b/;

/** What a file of the site says of how the project is made, each mention with the words
 * around it; nothing where it says nothing, and for a file the reading does not look
 * into. `path` is the file's place in the site, with `/` between its folders. */
export function mentions(path, text) {
  if (!READ.test(path)) return [];
  const found = [];
  const look = (pattern) => {
    const match = pattern.exec(text);
    if (match) found.push(text.slice(Math.max(0, match.index - 40), match.index + 40).replace(/\s+/g, ' ').trim());
  };
  if (path.endsWith('.html') || path.endsWith('.svg')) look(/<!--/);
  look(path.startsWith('assets/') ? DECISION_IN_A_BUNDLE : DECISION);
  look(DOCUMENT);
  if (isRecord(path)) found.push('a record of the repository');
  return found;
}

/** A level's address: its screen in the game, and the folder of its files. */
const LEVEL = /#level\/|\/content\/levels\//;

/** Where a page of the site, or its sitemap, names a level, with the words around it;
 * nothing where it names none. A level is reached by playing: no page links to one and
 * the sitemap puts none forward, so a search engine finds none. */
export function levelsNamed(path, text) {
  if (!path.endsWith('.html') && path !== 'sitemap.xml') return [];
  const match = LEVEL.exec(text);
  if (!match) return [];
  return [text.slice(Math.max(0, match.index - 40), match.index + 40).replace(/\s+/g, ' ').trim()];
}

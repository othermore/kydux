import { execFileSync } from 'node:child_process';
import type { ServerResponse } from 'node:http';
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, hostname } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type Connect, minifySync, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { isRecord, levelsNamed, mentions, withoutComments } from './scripts/published.mjs';
import { SITE } from './src/analytics/site.ts';
import type { FamiliarTable } from './src/content/familiar.ts';
import { lessonsAddress, ROOT_LANGUAGE } from './src/welcome/address.ts';
import { readCourse } from './src/welcome/course.ts';
import { indexBody, indexHead, type LessonCourse, lessonBody, lessonHead } from './src/welcome/lessons.ts';
import { body, head, type Messages, robots, sitemap, words } from './src/welcome/page.ts';
import { type Chapter, shellBody, shellHead } from './src/welcome/shell.ts';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));

// The stamp of the world the page is built with, which pack-world.mjs wrote
// before Vite starts (predev, prebuild): the page fetches world.zip by it and
// refuses a running world whose stamp is another (runtime.ts).
function worldStamp(): string {
  try {
    const path = fileURLToPath(new URL('public/world-stamp.json', import.meta.url));
    return (JSON.parse(readFileSync(path, 'utf8')) as { stamp?: string }).stamp ?? 'none';
  } catch {
    return 'none';
  }
}

// Pyodide's version, the folder its files are served from (D230): copy-pyodide.mjs
// copies them into public/pyodide/<version>/.
function pyodideVersion(): string {
  try {
    const path = fileURLToPath(new URL('node_modules/pyodide/package.json', import.meta.url));
    return (JSON.parse(readFileSync(path, 'utf8')) as { version?: string }).version ?? 'none';
  } catch {
    return 'none';
  }
}

// The page's build, said in its footer: the short git hash and the day, in the
// form `date -I` gives, at build or dev start; `local` where git is not at hand.
function buildName(): string {
  try {
    const hash = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' }).trim();
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    return `${hash} ${day}`;
  } catch {
    return 'local';
  }
}

// The welcome pages (D368): one for each language with a catalogue in i18n/, `/` in
// English and `/<lang>/` in every other, written from the catalogue into the welcome
// page's shell, app/index.html, by src/welcome/page.ts. The lessons' pages (D401): the
// index and each lesson of the course, at `/lessons/` and `/<lang>/lessons/`, written
// into the same shell without its first script, which would send a visitor on (D404), by
// src/welcome/lessons.ts. The game's own shell, app/play/index.html, is filled once, by
// src/welcome/shell.ts, with its head and with what it shows where JavaScript does not
// run, in every language (D374). The addresses in a page's head are the published host's
// on every host.
//
// Each shell states the page's Content-Security-Policy where the server sends none, the
// published game's (D329): the game's own origin, and the hosts its visits are counted
// on (D328). A server of the game's own sends the stricter policy, and the stricter of
// the two holds.
const LANGS = readdirSync(join(repoRoot, 'i18n'))
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.slice(0, -5))
  .sort();
const ORIGIN = `https://${SITE.hosts[0]}`;
const version = (JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8')) as { version: string })
  .version;

/** A language's catalogue, read at each page made: in `npm run dev` a text changed shows
 * at the next load of the page. */
function catalogue(lang: string): Messages {
  return JSON.parse(readFileSync(join(repoRoot, 'i18n', `${lang}.json`), 'utf8')) as Messages;
}

/** The shell with a language's page in it. */
function fill(shell: string, lang: string): string {
  const page = { lang, langs: LANGS, origin: ORIGIN, version, build: buildName() };
  const t = words(catalogue(lang));
  return shell
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<!--welcome-head-->', head(page, t))
    .replace('<!--welcome-body-->', body(page, t));
}

/** The world's stamp, which the game asks its content's files by: a lesson's page asks
 * its teacher's portrait by it too. */
const STAMP = worldStamp();

/** The course as the lessons' pages are made from it, with the familiars' table the pack
 * wrote before Vite starts (predev, prebuild): read at each page made on the development
 * server, so that a lesson changed shows at the next load of its page, and once at the
 * build. */
function course(): LessonCourse {
  const path = fileURLToPath(new URL('public/familiars.json', import.meta.url));
  const familiars = JSON.parse(readFileSync(path, 'utf8')) as FamiliarTable;
  return readCourse(repoRoot, LANGS, familiars, STAMP);
}

/** The welcome page's first script, which sends on who did not come to read the page
 * (D369), as the shell writes it. */
const FIRST = '<script src="/first.js"></script>';

/** The shell without its first script, for the lessons' pages, which send nobody on
 * (D404): a shell that does not write it as this stops the build, so that a change of the
 * shell cannot bring it back unseen. */
function withoutFirst(shell: string): string {
  const kept = shell.split('\n').filter((line) => line.trim() !== FIRST);
  if (kept.length === shell.split('\n').length || kept.some((line) => line.includes(FIRST))) {
    throw new Error(`The welcome page's shell has no line ${FIRST} to take out of the lessons' pages.`);
  }
  return kept.join('\n');
}

/** The shell, without its first script, with the lessons' index of a language in it, or
 * with a lesson's page where `id` names one. */
function fillLessons(shell: string, lang: string, id: string | null, lessons: LessonCourse): string {
  const page = { lang, langs: LANGS, origin: ORIGIN, version, build: buildName() };
  const t = words(catalogue(lang));
  return shell
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<!--welcome-head-->', id === null ? indexHead(page, t, lessons) : lessonHead(page, t, lessons, id))
    .replace('<!--welcome-body-->', id === null ? indexBody(page, t, lessons) : lessonBody(page, t, lessons, id));
}

/** The course's chapters in order, as pack-world.mjs reads them, each with its title in
 * every language. */
function chapters(): Chapter[] {
  const folder = join(repoRoot, 'content', 'chapters');
  const read = (name: string, file: string) =>
    JSON.parse(readFileSync(join(folder, name, file), 'utf8')) as { id?: string; title?: string };
  return readdirSync(folder)
    .filter((name) => existsSync(join(folder, name, 'chapter.json')))
    .sort()
    .map((name) => ({
      id: read(name, 'chapter.json').id ?? name,
      titles: Object.fromEntries(LANGS.map((lang) => [lang, read(name, `text.${lang}.json`).title ?? ''])),
    }));
}

/** The game's shell with its head and with what it shows without JavaScript. */
function fillGame(shell: string): string {
  const game = { langs: LANGS, words: (lang: string) => words(catalogue(lang)), origin: ORIGIN, chapters: chapters() };
  return shell.replace('<!--game-head-->', shellHead(game)).replace('<!--game-body-->', shellBody(game));
}

/** The address of the game's page. */
const GAME = /^\/play\/(?:index\.html)?$/;

/** The language of the welcome page at an address, or null where there is none. */
function languageOf(path: string): string | null {
  if (path === '/' || path === '/index.html') return ROOT_LANGUAGE;
  const match = /^\/([a-z-]+)\/(?:index\.html)?$/.exec(path);
  return match && match[1] !== ROOT_LANGUAGE && LANGS.includes(match[1]!) ? match[1]! : null;
}

/** The lessons' page at an address (D401): the index of a language, or a lesson's page
 * where `id` names one; null for an address that is no lessons' page. */
function lessonsPageOf(path: string): { lang: string; id: string | null } | null {
  const match = /^(?:\/([a-z-]+))?\/lessons\/(?:([a-z0-9][a-z0-9-]*)\/)?(?:index\.html)?$/.exec(path);
  if (!match) return null;
  const folder = match[1];
  if (folder !== undefined && (folder === ROOT_LANGUAGE || !LANGS.includes(folder))) return null;
  return { lang: folder ?? ROOT_LANGUAGE, id: match[2] ?? null };
}

/** An address of a folder asked for without its last slash, `/play`, `/es`, `/lessons` or
 * `/es/lessons/lists`, is sent on to the one with it, as the published host answers it
 * (D369). */
function slashed(request: Connect.IncomingMessage, response: ServerResponse, next: Connect.NextFunction): void {
  const [path = '', query] = (request.url ?? '').split('?');
  const folder = path.slice(1);
  const welcome = folder !== ROOT_LANGUAGE && LANGS.includes(folder);
  if (folder !== 'play' && !welcome && lessonsPageOf(`${path}/`) === null) {
    next();
    return;
  }
  response.statusCode = 301;
  response.setHeader('Location', `${path}/${query === undefined ? '' : `?${query}`}`);
  response.end();
}

/** An address of a lesson's page that names no lesson of the course is not found, as on
 * the published host: the servers' own answer to an address they do not know is the
 * welcome page. `known` says whether a lesson's page is there. */
function noLesson(known: (lang: string, id: string) => boolean): Connect.NextHandleFunction {
  return (request, response, next) => {
    const wanted = lessonsPageOf((request.url ?? '').split('?')[0] ?? '');
    if (!wanted || wanted.id === null || known(wanted.lang, wanted.id)) {
      next();
      return;
    }
    response.statusCode = 404;
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    response.end('Not found');
  };
}

function welcomePages(): Plugin {
  let shell = '';
  return {
    name: 'kydux-welcome-pages',
    configureServer(server) {
      server.middlewares.use(slashed);
      server.middlewares.use(noLesson((_lang, id) => course().lessons.some((lesson) => lesson.id === id)));
      // A welcome page of a language other than the root's, and the lessons' pages, made
      // from the shell as it is on disk when asked for.
      server.middlewares.use((request, response, next) => {
        const path = (request.url ?? '').split('?')[0] ?? '';
        const lang = languageOf(path);
        const lessons = lessonsPageOf(path);
        if ((lang === null || lang === ROOT_LANGUAGE) && lessons === null) return next();
        const raw = readFileSync(fileURLToPath(new URL('index.html', import.meta.url)), 'utf8');
        const asked = lessons
          ? server.transformIndexHtml(`${lessonsAddress(lessons.lang)}${lessons.id ? `${lessons.id}/` : ''}index.html`, withoutFirst(raw))
          : server.transformIndexHtml(`/${lang}/index.html`, raw);
        asked.then((html) => {
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          response.end(html);
        }, next);
      });
    },
    configurePreviewServer(server) {
      const site = resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use(slashed);
      server.middlewares.use(noLesson((lang, id) => existsSync(join(site, `${lessonsAddress(lang).slice(1)}${id}`, 'index.html'))));
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        if (GAME.test(context.path)) return fillGame(html);
        const lessons = lessonsPageOf(context.path);
        if (lessons) return fillLessons(html, lessons.lang, lessons.id, course());
        const lang = languageOf(context.path);
        if (lang === null) return html;
        if (lang === ROOT_LANGUAGE) shell = html; // kept, with its hashed files, for the others
        return fill(html, lang);
      },
    },
    generateBundle: {
      order: 'post', // after Vite has made the pages: the shell is known
      handler() {
        for (const lang of LANGS) {
          if (lang === ROOT_LANGUAGE) continue;
          this.emitFile({ type: 'asset', fileName: `${lang}/index.html`, source: fill(shell, lang) });
        }
        // The lessons' index and every lesson's page in each language (D401), from the
        // shell without its first script (D404).
        const lessons = course();
        const lessonShell = withoutFirst(shell);
        for (const lang of LANGS) {
          const folder = lessonsAddress(lang).slice(1);
          this.emitFile({ type: 'asset', fileName: `${folder}index.html`, source: fillLessons(lessonShell, lang, null, lessons) });
          for (const lesson of lessons.lessons) {
            this.emitFile({
              type: 'asset',
              fileName: `${folder}${lesson.id}/index.html`,
              source: fillLessons(lessonShell, lang, lesson.id, lessons),
            });
          }
        }
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots(ORIGIN) });
        const ids = lessons.lessons.map((lesson) => lesson.id);
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(LANGS, ORIGIN, ids) });
      },
    },
  };
}

/** The built site's files, each by its place in it with `/` between its folders, but
 * Pyodide's, which are another project's, the levels' solutions and the source maps,
 * which are never published (ci/publish.sh). */
function* siteFiles(folder: string, under = ''): Generator<string> {
  for (const name of readdirSync(folder).sort()) {
    const path = `${under}${name}`;
    if (path === 'pyodide' || path === '__debug' || name.endsWith('.map')) continue;
    if (statSync(join(folder, name)).isDirectory()) yield* siteFiles(join(folder, name), `${path}/`);
    else yield path;
  }
}

// The built site says nothing of how the project is made (D400, scripts/published.mjs).
// When a build is written: the records copied from public/ are taken out, the pages and
// the drawings lose their comments, and a script copied as it is written, first.js or
// isolate.js, is written again without its comments, its code as it was. Then every
// file is read, and a mention left of a decision or of a document stops the build.
function publishedSite(): Plugin {
  let site = '';
  return {
    name: 'kydux-published-site',
    apply: 'build',
    configResolved(config) {
      site = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (!existsSync(join(site, 'index.html'))) return; // a build that failed wrote none
      const left: string[] = [];
      const levels: string[] = [];
      for (const path of siteFiles(site)) {
        const file = join(site, path);
        if (isRecord(path)) {
          rmSync(file);
          continue;
        }
        if (!/\.(?:html|js|mjs|css|json|md|txt|svg|xml)$/.test(path)) continue;
        const written = readFileSync(file, 'utf8');
        let text = written;
        if (path.endsWith('.html') || path.endsWith('.svg')) text = withoutComments(written);
        else if (path.endsWith('.js') && !path.includes('/')) {
          text = minifySync(path, written, { compress: false, mangle: false }).code;
        }
        if (text !== written) writeFileSync(file, text);
        left.push(...mentions(path, text).map((mention) => `  ${path}: ${mention}`));
        levels.push(...levelsNamed(path, text).map((named) => `  ${path}: ${named}`));
      }
      if (levels.length > 0) {
        throw new Error(`a page of the built site names a level (scripts/published.mjs):\n${levels.join('\n')}`);
      }
      if (left.length > 0) {
        throw new Error(`the built site says how the project is made (scripts/published.mjs):\n${left.join('\n')}`);
      }
    },
  };
}

// HTTPS with the certificate ci/dev-cert.sh makes, when it exists: from another
// computer only HTTPS is a secure context, and only a secure context gets the
// isolation the interrupt needs. KYDUX_HTTP=1 serves plain HTTP regardless.
const tlsDir = process.env.KYDUX_TLS_DIR ?? join(homedir(), '.config', 'kydux', 'tls');
const https =
  process.env.KYDUX_HTTP !== '1' && existsSync(join(tlsDir, 'server.crt'))
    ? {
        cert: readFileSync(join(tlsDir, 'server.crt')),
        key: readFileSync(join(tlsDir, 'server.key')),
      }
    : undefined;

// The game is served cross-origin isolated wherever it runs, so that
// SharedArrayBuffer exists and a runaway program can be interrupted (D11),
// and with a Content-Security-Policy that keeps the page, and the child's code
// with it, to the game's own origin (D14, D19). The launcher sends the same.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "worker-src 'self'",
  "connect-src 'self'",
  "img-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ');

const isolation = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Content-Security-Policy': contentSecurityPolicy,
};

// The tester's button that writes a level's solution (src/ui/level.ts) asks
// /__debug/solution/<level>: a build serves the file pack-world.mjs wrote there,
// and the development server reads it from content/ as it is now.
function debugSolutions(): Plugin {
  return {
    name: 'kydux-debug-solutions',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__debug/solution/', (request, response) => {
        const id = (request.url ?? '').replace(/^\//, '').split('?')[0] ?? '';
        const path = join(repoRoot, 'content', 'levels', id, 'solution.py');
        if (!/^[a-z0-9-]+$/.test(id) || !existsSync(path)) {
          response.statusCode = 404;
          response.end();
          return;
        }
        response.setHeader('Content-Type', 'text/plain; charset=utf-8');
        response.end(readFileSync(path, 'utf8'));
      });
    },
  };
}

export default defineConfig({
  plugins: [debugSolutions(), welcomePages(), publishedSite()],
  define: {
    __WORLD_STAMP__: JSON.stringify(STAMP),
    __PYODIDE_VERSION__: JSON.stringify(pyodideVersion()),
    __BUILD__: JSON.stringify(buildName()),
  },
  server: {
    host: true,
    port: 5173,
    // Vite takes requests by an address or localhost, and by these names too,
    // so that another computer can open the game, and its hot reload, by this
    // machine's name: https://hija.local:5173.
    allowedHosts: [hostname(), `${hostname()}.local`],
    strictPort: true,
    https,
    headers: isolation,
    fs: { allow: [repoRoot] },
  },
  preview: {
    host: true,
    port: 4173,
    strictPort: true,
    https,
    headers: isolation,
  },
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    sourcemap: true,
    // Phaser is one library of about 1.4 MB that cannot be split; it is loaded
    // on its own, after the page, so the warning would only ever be about it.
    chunkSizeWarningLimit: 1600,
    // Two pages: the welcome page at the root, made into one for each language and,
    // without its first script, into the lessons' pages (welcomePages), and the game at
    // /play/ (D369).
    rollupOptions: {
      input: {
        welcome: fileURLToPath(new URL('index.html', import.meta.url)),
        play: fileURLToPath(new URL('play/index.html', import.meta.url)),
      },
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});

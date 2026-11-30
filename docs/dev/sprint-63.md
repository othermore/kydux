# Sprint 63 — A welcome page a search engine reads, and the game at /play/

Planned by the designer on 2026-11-30, on version 0.2.0
(`26b9f399`, released and published). The owner asked two
things of the welcome page: *En la página de about no debería
haber música de fondo. Y no sé si sería mejor que esa página
fuese un html estático separado, por cuestión de
posicionamiento en buscadores.* The designer proposed a static
page for each language at the site's root and the game moved
under it, and the owner said yes: *Juego a play está OK. El
silencio con lo demás.* Of the plan as proposed, the owner
set three things: *Aviso de cookies también en la bienvenida,
y analytics*; */Play se puede indexar*; and the description a
search engine shows, in the owner's own words (4). The sprint
also takes the two things that waited since the UAT of
sprints 61 and 62: the sentence of the hall's lamp, and the half second in which a run cannot be
stopped. No level, no scene, no picture of the game and no
lesson changes.

**Where it is today** (commit `26b9f399`).

- *The welcome page is a screen of the game* (`#about`,
  `app/src/ui/about.ts`, D193). The page a server gives at `/`
  is the game's shell (`app/index.html`): the title *Kydux*, no
  description, and an empty `<main>`. Every word of the welcome
  page is drawn by the game's script (its entry is 180 kB, with
  the chunks it asks for), and the two languages have one
  address: which one is read depends on the browser. A search
  engine that does not run the script reads no word of it; one
  that does reads one language, with no address to give to the
  other. The page has no `canonical`, no `hreflang`, no picture
  nor words for a link shared, and the site has no
  `robots.txt` and no `sitemap.xml`.
- *The welcome page has the game's music.* `begin()`
  (`app/src/main.ts`) listens for the first gesture on every
  screen (`listenForMusic`), and `route()` asks for the music
  of every screen but three (`playMusicFor`): on the welcome
  page, the first chapter's theme. A visitor who clicks
  anywhere on it, or presses a key, hears it.
- *A run cannot be stopped for a moment.* Between a program's
  answer and its playback's start (the level shown starting
  again, D75, some 0.3 s), the controller's state is neither
  `running` nor `playing`, so `canStop` is false
  (`app/src/ui/controller.ts`): *Stop* flickers off, and the
  map leaves the level without its question (D364).
  `e2e/map.spec.ts` ("leaving by the map while a program
  runs…") fails on it once in a while.
- *The hall's lamp.* The story of the entrance
  (`content/stories/the-entrance/text.<lang>.json`, line 10)
  says the hall has a giant chandelier, and the painting shows
  none: its lamp is one with enormous candles.

**What was tried before planning**, in a copy of the
repository, with the mechanism of 2.2 and a skeleton of the
page: the build gives `dist/index.html` (2.1 kB),
`dist/es/index.html`, `dist/play/index.html` (1.3 kB) and
`dist/robots.txt`; the welcome page's script is 0.4 kB of its
own and a chunk of 17 kB (6.7 kB gzip) shared with the game
(the saved games and the counting); the game's entry is the
180 kB it is today, asked for by `/play/` alone. `npm run dev`,
`npm run build` and `npm run preview` serve the same three
addresses. The page's policy (D329) lets in a plain script of
the site in the head and a block of data
(`application/ld+json`): no error on the console. In Chromium,
an `AudioContext` made as a page starts is `suspended`, and
stays so with no word on the console, when the page was opened
by its address; it is `running` at once when the page was
reached by a click on a link of the same site, and still so
after the page reloads itself once (the isolation's reload,
`src/isolation.ts`). Firefox is not installed on this machine:
nothing of it was tried.

The notice about the cookies was drawn as 2.5 asks, with the
stylesheet as it is and the three rules of 2.5 added, over the
welcome screen of the build of `26b9f399`, in windows of
1280 × 800, 1024 × 700 and 390 × 844, at each `data-step`:
the card stands in the middle of the page, seen dimmed under
it, and where it is taller than the window the layer scrolls.
The sizes above are of the build with no notice on the
welcome page: `ui/notice.ts` and `analytics/consent.ts`, some
6 kB of source, come to the welcome page's script or to the
chunk it shares with the game.

## 1. Decisions taken here

In full in `docs/dev/architecture.md`.

- **D368 — The welcome page is a page of plain HTML for each
  language, made at the build from the catalogues.** `/` in
  English and `/<lang>/` in every other language: the words in
  the page itself, a head that says what the game is, and the
  two languages named to each other.
- **D369 — The game is at `/play/`, and the root sends on.** A
  child who has played goes from the root to the game; every
  address of before (`/#level/…`, `/?debug#map`) is sent on to
  the same address under `/play/`. A search engine may give
  either.
- **D370 — The welcome page is silent, and holds nothing of
  the game.** No music, no sound, nothing of Python nor of the
  world fetched. It asks about the cookies as the game does,
  over itself, and counts itself as the page `/about`.
- **D371 — A run is one thing from Run to the end of what it
  shows.** It can be stopped from the click on *Run* on, the
  moment between the answer and the playback's start included.
- **D372 — The music plays from the game's first screen where
  the browser lets sound start with a page.** Elsewhere it
  waits for the first gesture, as on every screen.

The lamp's sentence is a text put right, with no decision.

## 2. What is asked

### 2.1 The site's layout (D369)

| address | what it is | file built |
|---|---|---|
| `/` | the welcome page in English | `dist/index.html` |
| `/<lang>/` | the welcome page in another language (`/es/`) | `dist/<lang>/index.html` |
| `/play/` | the game, every screen by its `#` address | `dist/play/index.html` |
| `/robots.txt`, `/sitemap.xml` | for a search engine | made by the build |
| `/first.js` | what the welcome page does before it is drawn (2.4) | `app/public/first.js` |

Vite's `base` stays `/`: `assets/`, `world.zip`, `content/`,
`pyodide/`, `about/`, `decor/`, `isolate.js` and `favicon.svg`
stay at the root, and the service worker's scope is the whole
site as it is. The language of the root is English (`en`),
the language a browser with no catalogue of its own reads
(`detectLanguage`); a language added to `i18n/` gets its page
with no code changed.

- `app/play/index.html` is `app/index.html` as it is today
  (its comment on the policy, the policy, `<title>Kydux</title>`,
  the icon, `/src/style.css`, `<main id="app"></main>`,
  `/src/main.ts`), with no line more: nothing in it keeps a
  search engine out (*/Play se puede indexar*).
- `app/index.html` is the welcome page's shell:

  ```html
  <!doctype html>
  <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <!-- the comment and the policy of the game's shell, the same -->
      <!--welcome-head-->
      <link rel="icon" type="image/svg+xml" href="/favicon.svg">
      <script src="/first.js"></script>
      <link rel="stylesheet" href="/src/style.css">
    </head>
    <body>
      <main id="app"><!--welcome-body--></main>
      <script type="module" src="/src/welcome.ts"></script>
    </body>
  </html>
  ```

- `app/vite.config.ts` builds the two pages
  (`build.rollupOptions.input`: `welcome` → `index.html`,
  `play` → `play/index.html`).
- An address without its last slash (`/play`, `/es`) is
  answered as the published host answers it, with a redirect
  to the one with it: in `npm run dev` and `npm run preview`
  the plugin of 2.2 does it.
- In the game, `route()` (`main.ts`): `if (location.hash === ''
  && newcomer()) location.replace(OPENING);`. `/play/` with no
  address opens the letter for a child who has never played,
  and the start screen for one who has.
- `ci/publish.sh` asks for `play/index.html` beside
  `index.html` before it publishes ("holds no built game").
  `rsync` takes the new files as they are. `ci/deploy.sh` and
  `deploy/nginx-kydux.conf` need nothing: a folder's address
  gives its `index.html` there.

### 2.2 The welcome page, made at the build (D368)

Three parts: a function that writes the page, a plugin that
puts it in the shell, and the page's small script (2.5).

**The renderer**, `app/src/welcome/page.ts`: pure, with no DOM
and no import but `../ui/mark.ts` (the mark's shapes) and
`./address.ts`. It is given the page's language, every
language with a catalogue, the site's origin, the version and
the build, and a function named `t` (a key and its values, as
the game's `t`) made from that language's catalogue; it gives
back the head's tags and the body's HTML as two strings. Every
text is escaped. A key the catalogue lacks throws: the build
fails rather than publish a page with a hole.

- It is called `t`, and called as `t('about.what_title')`, so
  that `tools/i18n_check.py` sees each key used. No line of
  markup needs excusing; the words of schema.org that the
  check takes for a sentence (`'Web browser'`) carry
  `// i18n-ignore`.
- A text with a choice for the wizard
  (`{un mago recién llegado|una maga recién llegada}`,
  `about.level_text`) is read at its first side, as the game
  reads it to a child with no wizard (`personal(text, null)`,
  `src/i18n/personal.ts`). The renderer does it by a line of
  its own (`/\{([^{}|\n]*)\|([^{}|\n]*)\}/g` → the first
  group): `personal.ts` imports the looks, which the build's
  configuration must not reach. `page.test.ts` holds the two
  equal for every text the page uses, in both catalogues.
- `app/src/welcome/address.ts`, with no import:
  `ROOT_LANGUAGE = 'en'` and `welcomeAddress(lang)` → `/` for
  it, `/<lang>/` for any other. The renderer, the plugin and
  the game's header (2.6) take the address from it.

**The body**, inside `<main id="app">`. The classes and ids are
the game's own, so that `style.css` draws the page as it draws
the screen today:

```
header.top
  div.brand
    h1 > a#home[href="<own address>#about"]   the mark (MARK_SHAPES, as markSvg(28)) + app.title
    span.tagline                               app.tagline
  div.top-links
    a#kidux-link[href=app.kidux_url][target=_blank][rel=noopener]   app.kidux_link
    nav.languages[aria-label=app.language]
      a[href="/#about"][lang=en][hreflang=en]         language.en
      a[href="/es/#about"][lang=es][hreflang=es]      language.es
                                 (the page's own: aria-current="page")
p#handheld-note.handheld-note[role=note][hidden]
  span                              app.handheld
  button#handheld-close.quiet-button[type=button]   app.handheld_close
main.content
  div.about-screen                  the tree of ui/about.ts, element by element
footer
  span                              app.version, with the version
  span#build.build                  the build's name
```

The head's tags end with the words of the notice about the
cookies in the page's language (2.5), as data:

```html
<script type="application/json" id="cookie-words">{"title":"…",…}</script>
```

It is a `NoticeWords` (`src/ui/notice.ts`, a type-only
import): `title`, `accept`, `refuse`, `why_title`, `text`,
`detail`, `sure`, `accept_them` and `refuse_sure`, each the
catalogue's `cookies.<name>` read by a call of its own
(`t('cookies.title')`), and `picture_alt`, which is
`about.hero_alt`. Every `<` is written `\u003c`, as in the
block of data of 2.3, which it follows. A browser draws
nothing of it and runs nothing of it, and the policy (D329)
lets it in as it lets that one.

- `div.about-screen` is what `aboutScreen()` builds today, in
  the same order and with the same classes, ids, sources and
  `alt`s: `section.about-hero` (the painting, the three
  figures `ilda`, `nuri`, `teku`, the title, the text, the
  button), `#about-what` (`orla`, `bimo`, at the right),
  `#about-who` (`zarek`, `rinlo`, at the left, mirrored),
  `#about-how` with its three pictures in the order `level`,
  `story`, `lesson` (`about/<lang>/<part>.webp`; a language
  with no pictures of its own reads the English ones),
  `#about-free` (`baro`, `wenna`, `dask`, at the right) with
  its link to Kidux (`about.kidux_link`, `app.kidux_url`, a
  window of its own), and `p.about-end` with the second
  button. A figure is `img.figure[.mirrored]` with `alt=""`,
  `draggable="false"` and `data-who`, in a
  `div.figures.<name>[aria-hidden=true]`, as `ui/decor.ts`
  makes them.
- Two differences from the screen. The painting carries
  `fetchpriority="high"` (the three pictures keep
  `loading="lazy"`). And each button is one link to the game
  with both wordings, of which the stylesheet shows one:

  ```html
  <a class="big-button" id="about-play" href="/play/">
    <span class="for-newcomer">Start playing</span><span class="for-player">Play</span>
  </a>
  ```

  (`about.start`, `about.play`; `#about-play-end` the same.)
  `first.js` says `data-played` on `<html>` for a child who
  has played (2.4), and `style.css` has:
  `html[data-played] .for-newcomer, html:not([data-played])
  .for-player { display: none; }`.
- The header has no settings and no link to itself. Its
  languages are links, not a `select`: each is an address a
  search engine follows. They stand in the header's line as
  its links do; the page's own is bold and not underlined
  (`.languages` in `style.css`: a row with the header's gap).
  They carry `#about` so that the page asked for is the page
  shown, whatever the browser's language (2.4).
- The texts read the same for every visitor: the page is one
  file.

**The plugin**, in `app/vite.config.ts`, as tried. Every module
the configuration reaches is imported with its `.ts`
(`./src/welcome/page.ts`, and inside it `../ui/mark.ts`,
`./address.ts`; `./src/analytics/site.ts` for the origin), and
`app/tsconfig.json` takes `"noEmit": true` and
`"allowImportingTsExtensions": true`: Vite loads its
configuration with Node, which asks for the extension, and
warns without it.

```ts
const LANGS = readdirSync(join(repoRoot, 'i18n'))
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.slice(0, -5))
  .sort();
const ORIGIN = `https://${SITE.hosts[0]}`;

/** The shell with a language's page in it. */
function fill(shell: string, lang: string): string {
  const page = { lang, langs: LANGS, origin: ORIGIN, version, build: buildName() };
  const t = words(catalogue(lang));
  return shell
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<!--welcome-head-->', head(page, t))
    .replace('<!--welcome-body-->', body(page, t));
}

/** The language of the welcome page at an address, or null where there is none. */
function languageOf(path: string): string | null {
  if (path === '/' || path === '/index.html') return ROOT_LANGUAGE;
  const match = /^\/([a-z-]+)\/(?:index\.html)?$/.exec(path);
  return match && match[1] !== ROOT_LANGUAGE && LANGS.includes(match[1]!) ? match[1]! : null;
}

function welcomePages(): Plugin {
  let shell = '';
  return {
    name: 'kydux-welcome-pages',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = (request.url ?? '').split('?')[0] ?? '';
        const lang = languageOf(path);
        if (lang === null || lang === ROOT_LANGUAGE) return next();
        const raw = readFileSync(fileURLToPath(new URL('index.html', import.meta.url)), 'utf8');
        server.transformIndexHtml(`/${lang}/index.html`, raw).then((html) => {
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          response.end(html);
        }, next);
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        const lang = languageOf(context.path);
        if (lang === null) return html; // the game's shell is left as it is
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
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots(ORIGIN) });
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(LANGS, ORIGIN) });
      },
    },
  };
}
```

The redirect of an address without its slash (2.1) is added to
the same plugin, for `dev` and `preview`
(`configureServer`, `configurePreviewServer`). The catalogue is
read at each page asked in `dev`: a text changed in
`i18n/<lang>.json` shows at the next load of the page, with no
restart.

### 2.3 The page's head (D368)

In the place of `<!--welcome-head-->`, for the page of a
language, in this order. `O` is the origin
(`https://kydux.kidux.org`), `A(lang)` the page's address
there (`O/`, `O/es/`).

- `<title>`: `about.page_title`, which takes new words (4).
- `<meta name="description">`: `about.description`, a new key
  (4).
- `<link rel="canonical" href="A(lang)">`.
- `<link rel="alternate" hreflang="<l>" href="A(l)">` for
  every language, the page's own included, and
  `hreflang="x-default"` with the root's address.
- Open Graph and the card: `og:type` `website`, `og:site_name`
  (`app.title`), `og:title` (the title), `og:description` (the
  description), `og:url` (`A(lang)`), `og:image`
  (`O/about/share.jpg`), `og:image:width` `1200`,
  `og:image:height` `630`, `og:image:alt` (`about.hero_alt`),
  and `<meta name="twitter:card"
  content="summary_large_image">`.
- A block of data, `<script type="application/ld+json">`, with
  every `<` written `\u003c`: `@context`
  `https://schema.org`, `@type` `VideoGame`, `name`
  (`app.title`), `description` (the description), `url`
  (`A(lang)`), `image` (the share picture), `inLanguage`
  (the language), `gamePlatform` `Web browser`,
  `isAccessibleForFree` `true`, `license`
  `https://www.gnu.org/licenses/gpl-3.0.html`,
  `typicalAgeRange` `8-`, and `offers`: an `Offer` of price
  `0`, `priceCurrency` `EUR`.

**The share picture**, `app/public/about/share.jpg`, 1200 ×
630, cut from the painting, since the places a link is shared
in do not all read WebP:

```sh
.venv/bin/python - <<'PY'
from PIL import Image
castle = Image.open('app/public/about/welcome-castle.webp').convert('RGB')
share = castle.resize((1200, 670), Image.LANCZOS).crop((0, 20, 1200, 650))
share.save('app/public/about/share.jpg', quality=85, optimize=True, progressive=True)
PY
```

It gives some 138 kB. `app/public/about/SOURCE.md` records it:
what it is cut from, the command, the painting's licence.

**`robots.txt`**: `User-agent: *`, `Allow: /`, `Sitemap:
O/sitemap.xml`. Nothing is disallowed: `/play/` may be given
too. The sitemap names the welcome pages alone, which are the
pages the site puts forward, each with its language; a search
engine reaches `/play/` by their buttons.

**`sitemap.xml`**: one `<url>` for each language's page, each
with its `<loc>` and the same `xhtml:link` alternates as the
head (the namespaces `http://www.sitemaps.org/schemas/sitemap/0.9`
and `http://www.w3.org/1999/xhtml`). `robots()` and
`sitemap()` are in `page.ts`, under its test.

### 2.4 What the welcome page does before it is drawn (D369)

`app/public/first.js`, a plain script of the site in the head,
after the alternates it reads: it runs before the first paint,
so a page that is not the one to show is never seen. It reads
the saved games as `src/progress/games.ts` keeps them and
writes nothing.

| who, at which address | what happens |
|---|---|
| any address with `#` other than `#about` (`/#level/the-gate`, `/?debug#map`, `/es/#map`) | sent on to `/play/` with the same `?` and `#` |
| `…#about` | this page, as it is |
| a child who has played (a saved game with a wizard), no `#` | sent on to `/play/` (the start screen) |
| `?debug` with no `#` | sent on to `/play/?debug` |
| a first visit at `/`, a language kept by the game or, with none, the browser's first language that has a page, other than English | sent on to that language's page (`/es/`) |
| a first visit at `/es/` | this page, whatever the browser's language |

"Sent on" is `location.replace`: *Back* does not come back to
the page left. The whole file:

```js
// What the welcome page does before it is drawn (docs/dev/architecture.md, D369): an
// address of the game is sent on to the game, a child who has played to the game's
// start, and a first visit at the site's root to the page of its language. A plain
// script in the page's head: it runs before the first paint. It reads the saved games
// as src/progress/games.ts keeps them, and writes nothing.
(function () {
  var root = document.documentElement;
  var hash = location.hash;
  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }
  function parsed(key) {
    try {
      return JSON.parse(read(key) || 'null');
    } catch (e) {
      return null;
    }
  }
  function kept(key) {
    var value = parsed(key);
    return value && typeof value === 'object' ? value : null;
  }
  // Any address of the game: sent on to it as it is.
  if (hash !== '' && hash !== '#about') {
    location.replace('/play/' + location.search + hash);
    return;
  }
  // The saved games: the single document of before, and the list.
  var legacy = kept('kydux.progress');
  var list = parsed('kydux.games');
  var games = (Array.isArray(list) ? list : [])
    .filter(function (entry) {
      return entry && typeof entry.id === 'string';
    })
    .map(function (entry) {
      return { id: entry.id, played: String(entry.played || ''), progress: kept('kydux.game.' + entry.id) };
    })
    .filter(function (game) {
      return game.progress;
    });
  var played =
    !!(legacy && legacy.wizard) ||
    games.some(function (game) {
      return game.progress.wizard;
    });
  if (played) root.dataset.played = '';
  // The welcome page asked for by its name: this page, as it is.
  if (hash === '#about') return;
  // A child who has played, and the tester's mode, go to the game.
  if (played || /(^|&)debug(=|&|$)/.test(location.search.slice(1))) {
    location.replace('/play/' + location.search);
    return;
  }
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  // The site's root, a first visit: the page of the language kept, or of the browser's.
  var pages = {};
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function (link) {
    var language = link.getAttribute('hreflang');
    // The path alone: the address names the published host on every host.
    if (language !== 'x-default') pages[language] = new URL(link.href).pathname;
  });
  games.sort(function (a, b) {
    return b.played.localeCompare(a.played);
  });
  var current = read('kydux.current');
  var game =
    games.filter(function (one) {
      return one.id === current;
    })[0] || games[0];
  var progress = game ? game.progress : legacy;
  var wanted = progress && typeof progress.language === 'string' && pages[progress.language] ? progress.language : null;
  if (!wanted) {
    var tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < tags.length && !wanted; i += 1) {
      var primary = String(tags[i]).toLowerCase().split('-')[0];
      if (pages[primary]) wanted = primary;
    }
  }
  if (wanted && pages[wanted] !== '/') location.replace(pages[wanted] + location.search);
})();
```

Tried with a browser of each kind in pretence (the cases of
the table, a storage that throws, a storage that holds no
JSON): it does what the table says. `app/src/welcome/first.test.ts`
keeps those cases: it reads the file, runs it with a
`location`, a `localStorage`, a `navigator` and a `document`
of its own, and where a case has saved games, the storage is
written by the game's own `GamesStore`, so that a change in how
a game is kept breaks the test.

A search engine's reader keeps nothing and runs the script or
not: at `/` it reads English, at `/es/` Spanish, and the
alternates tell it which is which.

### 2.5 The welcome page's script, and its silence (D370)

`app/src/welcome.ts`, with no catalogue, no course, no music
and no sound in what it imports
(`./progress/progress`, `./analytics/analytics`,
`./analytics/consent`, `./analytics/site`, `./ui/device`,
`./ui/notice`, `./ui/dom`):

- **The language goes with the visitor.** At a click on a
  button to play, the page's language is kept
  (`progress.languageStorage.setItem('', document.documentElement.lang)`),
  so the game opens in the language just read; at a click on
  a language's link, that link's language is kept, so the
  root shows it at the next visit. One listener on the
  document does it, for any `a[hreflang]` and any link to
  `/play/`: the notice's own links to the languages are kept
  by it too.
- **The note for a hand-held device.** `handheld()`, `closed()`
  and the key `kydux.handheld-closed` move from
  `src/ui/handheld.ts` to `src/ui/device.ts`, which imports
  nothing; `handheld.ts` keeps `handheldNote()` for the game
  and takes them from there. The page's script takes `hidden`
  off `#handheld-note` where the device is hand-held and the
  note was not closed, and its button hides it and keeps the
  key. Closed on either page, it is closed on the other, for
  the tab.
- **The notice about the cookies, and the page counted.**
  `if (published() && !answered())` the notice is shown, and
  `analytics.welcomed(lang)` is called once it has its answer;
  else `analytics.welcomed(lang)` at once. Both below.

Nothing else. The page makes no `AudioContext`, listens for no
gesture, registers no service worker and fetches nothing of
the game ahead: `world.zip`, `pyodide/`, `content/` and the
game's entry are asked for by `/play/`. The settings (the
letters' sizes, the look) are the game's: the page is drawn at
the stylesheet's own sizes.

**The counting** (`app/src/analytics/analytics.ts`,
`pages.ts`), said here by the code:

- `welcomed(pageLanguage: string)` is `start()` for one page:
  `if (started || !published()) return; started = true;
  language = () => pageLanguage; if (accepted()) loadGoogle();`,
  then the page counted as `{ path: '/about', title: 'about' }`,
  once, and once more at a `pageshow` that is `persisted`. What
  `e2e/published.spec.ts` holds for a screen of the game under
  each answer, it holds for the welcome page's `/about`.
- What `see(hash)` does from a page on (the level left told,
  `lastPath`, GoatCounter's hit, Google's `page_view`) becomes
  a function of its own that takes the page, and `see` and
  `welcomed` both call it.
- `start(gameLanguage)` loses `isNewcomer`, and `pageOf(hash)`
  its `newcomer`: `'about'` leaves `SCREENS`, and an address
  that names no screen is `start`. `main.ts` calls
  `analytics.start(currentLanguage)`.
- In `goat()`, the first page says where the visitor came from
  unless `document.referrer` is of the page's own origin: the
  game opened from the welcome page came from the site.
- `open()` in `main.ts` stays as it is: the game asks where
  the browser holds no answer, and a browser that answered on
  the welcome page holds one.

**The notice** (*Aviso de cookies también en la bienvenida, y
analytics*). It is the game's own, by the game's own code, so
that there is one notice:

- `app/src/ui/notice.ts`, new, imports `../analytics/analytics`,
  `../analytics/consent` and `./dom`, and nothing else. It has
  the interface `NoticeWords` (2.2) and

  ```ts
  export function cookieNotice(
    words: () => NoticeWords,
    tongues: () => HTMLElement,
    onAnswered: () => void,
  ): { node: HTMLElement; draw(): void }
  ```

  which is `showCookieNotice` as it is today but for three
  things its caller gives or does: the words (it calls
  `words()` at each `draw()` where it called `t`), the line of
  the languages (`tongues()`, the `p.cookie-languages`), and
  where the node is put. It sets no `document.title` and
  listens for no `kydux:language`. The node (`#cookie-notice`,
  its `data-step`, its card, its ids) and every other line of
  `showCookieNotice` are the ones of today, moved as they are
  and in their order; `cookieNotice` draws once before it
  gives the node back.
- `app/src/ui/cookies.ts` keeps `showCookieNotice(page,
  onAnswered)` with the signature and the result of today: it
  gives `cookieNotice` the words by `t('cookies.…')` and
  `t('about.hero_alt')`, each key by a call of its own, and
  the line of buttons it makes today (`data-language`,
  `setLanguage`); it sets `document.title` and draws again at
  `kydux:language`, until the answer; it puts the node in the
  page (`replaceChildren`). `cookieSetting()` stays as it is.
  The game's notice is the same to the eye and to
  `published.spec.ts`.
- `welcome.ts`, where the notice is due: the words are
  `JSON.parse` of `#cookie-words`. The line of the languages
  is made from the header's (`nav.languages a`): for the
  page's own language a `button.quiet-button.small[type=button]`
  that is `disabled`, as the game's notice draws it, and for
  each other an `a.quiet-button.small` with the header link's
  `href`, `lang` and `hreflang`; each carries the language's
  name as its text and `data-language`. The node goes in a
  layer over the page, appended to `<body>`:

  ```
  div.cookie-overlay[role=dialog][aria-modal=true][aria-labelledby=cookies-title][tabindex=-1]
    div#cookie-notice.cookie-notice      cookieNotice's node
  ```

  While it is there, `#app` is `inert` and `<html>` has the
  class `asking`; the layer takes the focus. At the answer the
  layer is removed, `inert` and `asking` are taken off, and
  the page is counted. The page under the layer is the page
  as the server sent it: nothing of it is taken out of the
  document, and its title is its own.
- `app/src/style.css`, after the notice's rules:

  ```css
  /* The notice about cookies over the welcome page (D370): the page stays in the
     document under it, and takes no click and no scroll until the notice has its
     answer. A notice taller than the window scrolls in the layer. */
  .cookie-overlay {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: flex;
    overflow: auto;
    background: rgb(43 37 51 / 45%);
  }

  .cookie-overlay .cookie-notice {
    margin: auto;
  }

  html.asking {
    overflow: hidden;
  }
  ```
- On any host but the published one there is no notice and no
  counting, as in the game: `published()` says so.

### 2.6 In the game: the welcome screen goes (D368)

- `app/src/ui/about.ts` is removed, with the `about` route
  (`Route`, `parseRoute`, the branch of `route()`), and
  `'about'` leaves the two `first` of `main.ts` (`show()`,
  `route()`): the start screen alone comes first (D341).
  `#about` is no address of the game: like any address that
  names no screen, it opens the start screen.
- The header's link (`#about-link`, `about.link`) leads to the
  welcome page of the game's language, in the same tab: its
  `href` is `welcomeAddress(currentLanguage()) + '#about'`
  (`/#about`, `/es/#about`).
  Leaving by it is leaving the page: the music stops with it,
  and the welcome page's button brings the child back to the
  start screen.
- The letter's still and its picture (`main.ts`, the waiting
  view of `the-letter`) keep `about/welcome-castle.webp`,
  `about/welcome-letter.webp` and `about.hero_alt`.
- The styles of the welcome page (`.about-*`, `.figure`,
  `.figures`) stay in `style.css`, which both pages read.

### 2.7 The music from the game's first screen (D372)

A child who presses *Start playing* has made their gesture on
the welcome page, and the letter is a page of its own: where
the browser lets it, the letter's music starts with it, as it
does today behind the same click.

`listenForMusic()` (`app/src/engine/music.ts`), after its
listeners are set:

```ts
// Where the browser lets sound start with the page (it was reached by a click on the
// site's own welcome page, D372), the music does: no gesture is waited for.
const ctx = audio();
if (ctx?.state === 'running') {
  unlock();
  wake(ctx);
}
```

(`unlock` is the function's own, which also takes its two
listeners away.)

- A context that is `suspended` is left as it is, and nothing
  is said of it: `data-audio` is not set, `data-music` stays
  `waiting`, and the first click or key starts the music as
  today. That is every page opened by its address, and every
  browser that keeps the sound for a gesture on the page
  itself.
- `wake(ctx)` is called so that a context nothing sounds on
  (the music at volume 0) goes to sleep by the rule of every
  sound (`settle`, `sfx.ts`).
- A gesture made on the game's own page before `begin()`
  counts the same: the context runs.
- `begin()` calls `listenForMusic()` after
  `music.setVolume(…)`, as it does.

### 2.8 A run is stopped from Run on (D371)

`app/src/ui/controller.ts`:

- A private `pending = false`. It is true in `run()` right
  after `clear()`. It is false again in both handlers of the
  run's `Promise.all`, as soon as the generation is known to
  be the run's: before `halt()`, `finish()` and `start()` in
  the first, and in the second before the test of
  `runtime.status === 'failed'`
  (`if (generation !== this.generation) return; this.pending
  = false; if (this.runtime.status === 'failed') return;`). It
  is false in `restart()` and in `destroy()`, which end a run
  by its generation.
- `canStop: this.pending || state === 'running' || state ===
  'playing'`. `canRun` stays as it is: the level shown
  starting again already holds it (`restarting`).
- `stop()`: `this.stopped = true; if (this.runtime.status ===
  'running') this.runtime.interrupt('child'); else if
  (!this.pending) this.scene?.playback.stop();`. Pressed in
  the moment between the answer and the playback's start,
  there is no playback to stop: the run's handler finds
  `stopped` and ends the run with no outcome (`stoppedBy` →
  `halt()`, D177), once the level is shown at its start.

`level.ts` needs nothing: *Stop* is enabled by `canStop`, and
the map asks its question by it (D364).

### 2.9 The hall's lamp

The owner's words: *una lámpara con enormes velas que brillan
como las estrellas*. In `content/stories/the-entrance/`, line
10 of each text, the part of the sentence that names the
chandelier becomes:

- `text.es.json`: *…bajo una lámpara con enormes velas que
  brillan como las estrellas.*
- `text.en.json`: *…under a lamp with enormous candles that
  shine like the stars.*

The rest of the sentence and of the page stays. The course
book is made again (`tools/course_book.py`,
`drafts/course-book.<lang>.md`, not in the repository). The
art's own records and tools (`content/art/scenes/the-entrance/SOURCE.md`,
`art/`, `tools/art/`), the briefs of `tools/write/` and the
comment of `e2e/chapter-2.spec.ts` name the painted piece as
they do: no child reads them.

### 2.10 The tests

**Unit (vitest).**

- `app/src/welcome/page.test.ts`: for each catalogue, the head
  has its title, description, canonical, one alternate for
  each language and `x-default`, the picture's absolute
  address, and a block of data that `JSON.parse` reads, with
  the page's language; the body has each id of the tree
  (`about-play`, `about-what`, `about-who`, `about-how`,
  `about-free`, `about-play-end`, `handheld-note`,
  `kidux-link`, `home`, `build`), the three pictures of its
  language in their order, ten figures, the language's own
  link with `aria-current`, both wordings in each button; a
  text with `<` or `&` comes out escaped; a missing key
  throws; the first side of a choice equals
  `personal(text, null)` for every text the page uses;
  `#cookie-words` is read by `JSON.parse`, holds each name of
  `NoticeWords` with the catalogue's text, and no `<`;
  `sitemap()` names each page with its alternates, and
  `robots()` the sitemap.
- `app/src/welcome/first.test.ts`: 2.4's cases.
- `app/src/analytics/pages.test.ts`: `#about` and the empty
  address are `start`; no `newcomer`.
- `app/src/ui/controller.test.ts`, in "RunController, the
  level starting again (D75)": after the runtime's answer and
  before the scene is shown again, `snapshot.canStop` is true;
  `stop()` there ends the run with no outcome, no card and no
  playback; a run not stopped plays as it does; after
  `restart()` in that moment `canStop` is false.
- `app/src/engine/music` (its test): a context that is
  `running` when `listenForMusic` is called gives the state
  `playing` for a music asked, with no gesture; a `suspended`
  one leaves `waiting`.

**Browser (Playwright).**

- *The addresses.* Every `goto('/…` of `app/e2e` moves to
  `/play/…` by one command, and then the tests that walk
  through the welcome page go back to `/` by hand
  (`loop.spec.ts` and `wizard.spec.ts`, a newcomer's first
  steps; `waiting.spec.ts`, the letter; `handheld.spec.ts`):

  ```sh
  sed -i -E "s#goto\((['\`])/#goto(\1/play/#" app/e2e/*.ts
  ```

  `gotoTesting` (`helpers.ts`) gives `/play/?debug<hash>`.
  `grep -n "goto(" app/e2e/*.ts | grep -v "/play/"` then names
  only the welcome page's tests and `published.spec.ts`'s own
  addresses.
- `app/e2e/welcome.spec.ts`, new, takes the welcome page's
  tests of `about.spec.ts` (its `picturesShown`, its two
  locales at 1280 × 800, the shots `about-<locale>.png`) and
  holds:
  - with JavaScript off (`javaScriptEnabled: false`), `/` and
    `/es/` show their title, `#about-what h3`, the three
    captions in their order, *from eight years old* / *a
    partir de ocho años*, and a button to `/play/`;
  - the head of each: `html[lang]`, the title, the
    description, the canonical, the alternates, the picture's
    address answered with a JPEG;
  - a first visit in `es-ES` at `/` is at `/es/`; in `en-US` it
    stays; in `es-ES` at `/#about` it stays, in English; the
    header's *Español* leads to `/es/#about`, and then `/`
    leads to `/es/` in an `en-US` browser (the language kept);
  - *Start playing* (read from the span in sight) opens
    `/play/#story/the-letter`, in the page's language whatever
    the browser's;
  - a child who has played (`seedWizard`): `/` and `/es/` are
    at `/play/` with *Continuar partida*; `/#about` stays, its
    button says *Jugar* and opens the start screen;
  - the addresses of before: `/#level/the-gate`,
    `/es/#map` and `/?debug#map` are at the same address under
    `/play/`;
  - the page asks for nothing of the game: no request for
    `world.zip`, `pyodide/`, `content/` nor the game's entry;
    after a click on its text and a key, `html` has neither
    `data-music` nor `data-audio`; no error on the console;
  - the header (the mark, the name, *Conoce Kidux OS* in a
    window of its own, the two languages, no `#settings-link`,
    no `#about-link`), the foot (the version and the build, no
    link, D365), the button's moss green, the page's own link
    to Kidux in a window of its own.
- `about.spec.ts` keeps "the look" for the game: the header's
  `#about-link` has `href` `/es/#about` and leads to the
  welcome page; `#about` leaves the lists of screens of the
  foot's and the header's tests; the moss green button is read
  on the start screen's; the map's cards as they are.
- `handheld.spec.ts`: on a computer, `/`'s note is hidden
  (`toBeHidden`) and `/play/#start` has none; on a phone, `/`
  shows it, *Got it* hides it, a reload keeps it hidden, and
  `/play/#start` has none either.
- `waiting.spec.ts`: "a newcomer reads the letter over the
  castle, with the music…" walks from `/` by the button, and
  holds `html[data-music="playing"]` on the letter with no
  click on the game's page; the two tests of the welcome page
  as a screen (no waiting view on it; what is fetched behind
  it waits for its pictures) hold it for the start screen
  alone, and `welcome.spec.ts` holds that the welcome page
  fetches nothing.
- `music.spec.ts`, `sound.spec.ts`: as they are, at
  `/play/…`: a page opened by its address has `data-music`
  `waiting` until a click, and no `data-audio` at its start.
- `map.spec.ts` "leaving by the map while a program runs…"
  stays as written, and is run twenty times
  (`--repeat-each=20`) before the commit of 3.2.
- `published.spec.ts`: `plainServer()` answers a folder's
  address with its `index.html` (`/`, `/es/`, `/play/`). The
  game's tests move to `/play/` (the tester's mode absent at
  `/play/?debug#map`), and where they waited for
  `.about-screen` they wait for the letter (a newcomer at
  `/play/`) or for `.start-screen`; a newcomer's first page
  counted is `/story/the-letter`. New, for the welcome page:
  - a test beside "the page isolates itself, and the notice
    comes before the game", with its steps and its
    expectations one by one, at `/` and at `/es/`: the notice
    is in `.cookie-overlay`, `#app` is `inert` under it and
    still holds `#about-what h3` with its text, and the
    document's title is the welcome page's; the notice's link
    to the other language opens that language's welcome page
    with the notice in it; at the answer the layer is gone,
    `#app` is not `inert`, and the page counted is `/about`;
  - a shot of the notice over the page in Spanish at
    1280 × 800, `e2e/shots/welcome-notice-es-ES.png`;
  - a browser that answered on the welcome page and presses
    its button to play is shown no notice at `/play/`, and one
    that answered in the game is shown none at `/`;
  - what the spec holds for a screen of the game under each
    answer, it holds for the welcome page;
  - a game opened from the welcome page sends GoatCounter no
    referrer;
  - on any other host, `/` shows no notice and sends nothing
    outside.

**The project's (pytest).** `tests/project/test_published.py`:
the policy's `meta` is the same in the two shells, and
neither holds a `meta` named `robots`; the files published
hold `index.html`, `play/index.html`, `es/index.html`,
`first.js`, `robots.txt` and `sitemap.xml`; `ci/publish.sh`
refuses a build with no `play/index.html`.
`tools/i18n_check.py` is green: `about.description` and
`about.page_title` are used by the renderer.

### 2.11 What the owner will try

On the owner's own server (`npm run dev`, port 5173), in a
browser in Spanish. Vite takes the new configuration by
itself; if `https://localhost:5173/es/` shows the page in
English, the server is started again.

1. In a private window, open `https://localhost:5173/`. The
   address becomes `/es/` and the welcome page is read in
   Spanish, as it looked before. Click on its text, press
   keys, scroll: no music, no sound.
2. Press `Ctrl+U`. The page's words are in what the server
   sent: the title *Kydux — Un juego para aprender Python*,
   the description, *Qué es Kydux* and the rest.
3. In the header, press *English*: the address is `/#about`
   and the page is in English. Press *Español*: `/es/#about`.
4. Press *Empieza a jugar*. The address is
   `/play/#story/the-letter`: the letter over the castle, with
   its music from the first page in Chrome (in Firefox, at the
   first click).
5. Read the letter, make a wizard, and reach the map. Open
   `https://localhost:5173/` again: it goes to `/play/`, the
   start screen with *Continuar partida*.
6. In the game's header, press *Qué es Kydux*: the welcome
   page, in silence, and its button says *Jugar*. Press it: the
   start screen.
7. Open `https://localhost:5173/?debug#map`, an address of
   before: it becomes `/play/?debug#map`, the map with the
   tester's mode.
8. In chapter 2, read the story *El vestíbulo*: its hall has *una lámpara
   con enormes velas que brillan como las estrellas*.
9. In *El paseo largo* (chapter 1), write
   `wizard.move_right(8)`, press *Ejecutar* and, at once, open
   the map and click another stop, several times over: the
   game asks every time, and *Parar* never goes grey while
   the program runs.

The notice about the cookies is shown by the published site
alone (`published()`): the owner's server shows none, on the
welcome page as in the game. The report brings its picture
over the welcome page (2.10), and the owner sees it in a
private window after a publication.

### 2.12 What is left out, and why

- *The notice in the welcome page's own markup.* Its words
  come to the page as data and its node is made by the
  script: what the server sends to be read is the page.
- *The game fetched ahead from the welcome page.* A visitor
  who only reads would be sent the game's first load, some
  13 MB (D11); the letter is read while the game loads (D214).
- *A screen of the game made for a search engine* (a lesson,
  a level's story, as a page of its own). `/play/` may be
  given as it is; the game's screens are a child's, in the
  order of the course, and the page written to be found is
  the welcome page.
- *A stylesheet of the welcome page's own.* It reads the
  game's (11.7 kB gzip), and the browser has it when the game
  opens.
- *The page told apart for a girl or a boy.* It is one file,
  read at the first side of a choice, as a newcomer reads it.
- *The data block's author and publisher.* Nothing says them
  in the game's own texts.
- *The music at once in every browser.* Where the browser
  keeps sound for a gesture on the page itself, the letter's
  music starts at the first click, as every screen's does.

## 3. The pieces

One commit each, `63.<n>: …`, with `ci/check.sh` and the specs
a piece touches green before it, in a copy of the repository
(the owner's server on port 5173 runs from the main tree: no
build and no world packed there). The whole `ci/check.sh --e2e`
once, in a copy, before the last commit.

### 3.1 The hall's lamp (2.9)

`content/stories/the-entrance/text.es.json`,
`content/stories/the-entrance/text.en.json`. Before the commit:
`ci/check.sh` green, `chapter-2.spec.ts` green, the course
book made again.

### 3.2 A run is stopped from Run on (D371; 2.8)

`app/src/ui/controller.ts`, `app/src/ui/controller.test.ts`.
Before the commit: `program.spec.ts`, `restart.spec.ts`,
`level.spec.ts` green, and `map.spec.ts` green twenty times
over.

### 3.3 The welcome page's renderer (D368; 2.2, 2.3)

`app/src/welcome/page.ts`, `app/src/welcome/address.ts`,
`app/src/welcome/page.test.ts`, `app/src/ui/device.ts`,
`app/src/ui/handheld.ts`, `app/src/ui/notice.ts`,
`app/src/ui/cookies.ts`, `app/public/about/share.jpg`,
`app/public/about/SOURCE.md`, `i18n/es.json`, `i18n/en.json`
(`about.description`, `about.page_title`), `app/tsconfig.json`.
Nothing is wired yet: the game is as it was. Before the
commit: `ci/check.sh` green (the catalogues' check among it),
`handheld.spec.ts`, `about.spec.ts` and `published.spec.ts`
green (the game's notice, made by `cookieNotice`, is the one
it was), and the
renderer's `div.about-screen` compared once, in the browser,
with the screen's own `outerHTML` in each language: the same
elements, classes, ids, sources and texts but for the two
buttons and the painting's `fetchpriority`. The comparison is
not kept.

### 3.4 The game at /play/, the welcome page at the root (D368, D369, D370; 2.1, 2.4, 2.5, 2.6)

`app/index.html`, `app/play/index.html`, `app/vite.config.ts`,
`app/public/first.js`, `app/src/welcome/first.test.ts`,
`app/src/welcome.ts`, `app/src/main.ts`, `app/src/ui/about.ts`
(removed), `app/src/analytics/analytics.ts`,
`app/src/analytics/pages.ts` and its test, `app/src/style.css`
(the button's two wordings, `.languages`, `.cookie-overlay`,
`html.asking`), every spec of
`app/e2e` (the addresses), `app/e2e/welcome.spec.ts`,
`about.spec.ts`, `handheld.spec.ts`, `waiting.spec.ts`,
`loop.spec.ts`, `wizard.spec.ts`, `published.spec.ts`,
`helpers.ts`, `ci/publish.sh`,
`tests/project/test_published.py`. Before the commit:
`ci/check.sh` green; `welcome.spec.ts`, `about.spec.ts`,
`handheld.spec.ts`, `waiting.spec.ts`, `loop.spec.ts`,
`wizard.spec.ts`, `start.spec.ts`, `load.spec.ts`,
`addresses.spec.ts` and `published.spec.ts` green; the two
shots `about-<locale>.png` looked at beside the published
page: the same page, with the languages as two links in the
header; the shot `welcome-notice-es-ES.png` looked at: the
card whole and in the middle, the page dimmed under it. In
`waiting.spec.ts` the letter's music is held as it
is until 3.5 (after a click).

### 3.5 The music from the first screen (D372; 2.7)

`app/src/engine/music.ts` and its test,
`app/e2e/waiting.spec.ts`. Before the commit: `music.spec.ts`,
`sound.spec.ts`, `waiting.spec.ts`, `load.spec.ts` and
`settings.spec.ts` green.

### 3.6 The documents, the whole check, the report

- `docs/dev/architecture.md`: D368 to D372 are written. The
  entries that say the welcome page is a screen of the game,
  what a first visit opens on, what comes first, what is
  counted and when the music starts say the present state:
  D61, D193, D294, D328 (the notice comes before the first
  page of the site that a browser with no answer opens, the
  welcome page or a screen of the game; the page `/about` is
  the welcome page's; no word more on the notice than it
  has), D329 (two shells with one policy), D339, D341, D365,
  the music's
  (D192), and the map of the code at the document's head
  (`about.ts`, `#about`).
- `docs/dev/dev-environment.md`: the game's addresses are
  under `/play/` (the ones with `?debug` among them), the
  welcome pages are named where the site is described, and
  "Publishing the game" says what is published. After a
  publication the owner looks at `/`, `/es/`, `/play/`,
  `/robots.txt` and `/sitemap.xml`, and at `/` in a private
  window.
  `content/music/README.md`, `app/e2e/README.md`
  (`welcome.spec.ts`; the addresses) and `docs/dev/plan.md`
  (sprint 63 and its decisions) the same.
- The whole `ci/check.sh --e2e` in a copy.
- The report in Spanish to the owner, with the two shots of
  the welcome page, the shot of the notice over it, one of
  the letter reached from it and the head of
  `dist/es/index.html` as built, and the prompt in English
  for the reviewer.

## 4. The texts, and Gemini

No Gemini work. Two texts for the page's head, which no child
reads, and the sentence of 2.9, whose Spanish is the owner's.
The description's Spanish is the owner's, word for word, and
its English follows it sentence by sentence, with the castle
named as the English catalogue names it:

| key | Spanish | English |
|---|---|---|
| `about.page_title` | Kydux — Un juego para aprender Python | Kydux — A game for learning Python |
| `about.description` | Aprende a programar mientras juegas. Ayuda a un joven mago a desentrañar los misterios del castillo de Arvelia. Kydux es un juego para niños a partir de 8 años que quieren aprender Python. | Learn to program while you play. Help a young wizard unravel the mysteries of the castle of Arvelia. Kydux is a game for children from 8 years old who want to learn Python. |

The title is the name and the tagline (`app.tagline`). Every
other text of the page is the welcome screen's, as it is.

## 5. The prompt for CLAUDE-programmer

The owner clears the programmer's context (`/clear`) before
giving it.

```
You are CLAUDE-programmer on Kydux, at /home/other/Projects/kydux.

This is sprint 63, planned by the designer on version 0.2.0,
which is released and published. The welcome page stops being a
screen of the game: it becomes a page of plain HTML for each
language, made at the build from the catalogues, at / (English)
and /es/, with a head a search engine reads (D368). The game
moves to /play/, and the root sends on a child who has played
and every address of before (D369); a search engine may give
either. The welcome page is silent and holds nothing of the
game; it shows the game's own notice about the cookies over
itself, by the game's own code, and counts itself as the page
/about (D370). The letter's music starts with its page where the
browser lets it (D372). A run can be stopped from the click on
Run on, the moment before its playback included (D371). And one
sentence of the story of the entrance is put right. No level, no
scene, no picture of the game and no lesson changes. Build on
the last commit of main as you find it.

Read first: CLAUDE.md, .claude/working-model.md,
docs/dev/README.md, docs/dev/sprint-63.md (this plan, whole: it
leaves nothing for you to design, and its mechanism was tried),
and in docs/dev/architecture.md D61, D75, D177, D192, D193,
D214, D294, D328, D329, D333, D339, D341, D364, D365 and D368
to D372. Then your memory notes kydux-sprint-62-state,
kydux-checks-per-piece, kydux-report-images-current,
kydux-no-co-authored-by, kydux-docs-present-tense,
kydux-commit-by-path-shared-tree and kydux-dev-server-build.
Then the code: app/index.html, app/vite.config.ts,
app/tsconfig.json, app/src/main.ts (chrome, route, show, begin,
open), app/src/ui/about.ts, app/src/ui/decor.ts,
app/src/ui/mark.ts, app/src/ui/handheld.ts,
app/src/isolation.ts, app/public/isolate.js,
app/src/ui/cookies.ts, app/src/ui/dom.ts, app/src/ui/ask.ts,
app/src/analytics/ (analytics.ts, consent.ts, pages.ts,
site.ts), app/src/progress/games.ts and progress.ts,
app/src/i18n/personal.ts, tools/i18n_check.py,
app/src/engine/music.ts (listenForMusic, unlock, start) and
sfx.ts (audio, wake, settle), app/src/ui/controller.ts and its
test, app/src/style.css (.about-*, .figure, header.top,
.handheld-note, .cookie-*, .ask-overlay), ci/publish.sh,
tests/project/test_published.py, and the specs
app/e2e/about.spec.ts, handheld.spec.ts, waiting.spec.ts,
published.spec.ts, music.spec.ts, sound.spec.ts, map.spec.ts
and helpers.ts.

Build the six pieces of section 3 in order, one commit each
(63.1 to 63.6), by path (git commit -m ... -- <files>), with no
Co-Authored-By line nor any other attribution. Before each
commit, ci/check.sh and the specs the piece touches are green in
a copy of the repository; the whole ci/check.sh --e2e runs once,
in a copy, before the last commit.

The rule on the notice about the cookies holds for every
document and comment you write: none says how the notice asks,
how the answer is kept or what is counted without cookies. The
plan says the notice and the counting by the code's own names,
and so do you. The notice is shown by the published host alone:
you see it in published.spec.ts and in its shot, never on a
development server.

Limits: nothing pushed, no timer, nothing published or deployed.
The owner's development server on port 5173 is never stopped,
and nothing is built nor packed in the main tree's app/ while it
runs. nginx is never touched. No Gemini work and no painting:
the share picture is cut from the painting by the plan's
command. Never run a formatter over app/.

What decides: the plan. Where the plan does not say, or where
what you find differs from what it says was tried, ask the
owner; what the owner decides differently becomes a decision
from D373 on, written in docs/dev/architecture.md.

Hand over, in Spanish to the owner: what was built piece by
piece, what differs from the plan and why, the pictures (the
welcome page in each language, the notice over it, the letter
reached from it), the head of the Spanish page as built, the
sizes of the three pages and of what the welcome page loads, the
whole check's result, and what the owner will try, in the order
of the plan's 2.11.
Then the prompt in English for the reviewer, and whether it is
a good moment to clear each agent's context.
```

# Sprint 68 — Every lesson a page a search engine reads, and a failed run's help in a window

Planned by the designer on 2026-12-10, on version 0.4.0
(`cc24f2ea`, released and published) with three commits over it:
the one of D399, D400 and D405 (the sitemap names the game's
page; the built site says nothing of how the project is made; no
page puts a level before a search engine), the READMEs', and the
one of the owner's corrections of the texts (D409, *Apply the
owner's corrections to the short lessons and replies of chapters
3 to 5*). The sprint has three parts, which share no code: the
lessons as pages (section 2), a failed run's help in a window
(section 3), and the owner's corrections of the short lessons
and the replies of chapters 3 to 5, which the designer applied
before the build.

**The lessons as pages.** The owner asked, of the sitemap: *me pregunto si podría tener sentido añadir las
lecciones al sitemap para que se puedan encontrar en google (no
los niveles, que están cerrados)*, and then gave the way:
*podríamos hacer una versión estática de las lecciones. En esa
versión el código python no es ejecutable y el botón cambia a
"para probar cómo funciona, empieza tu propia partida", que te
lleva a empezar la partida. Igualmente, el final de la lección
donde te lleva a la partida, tiene un botón similar. Pueden ser
incluso "copias estáticas" de las lecciones que se generen al
vuelo, si así es más sencillo, y en las que algunas partes estén
modificadas como te indico.* The sprint makes those pages; for
them no lesson's text, no level, no scene and no screen of the
game changes.

**A failed run's help in a window.** The owner, of the answer
under the editor: *Cuando presentamos un error del programa y un
fragmento de la lección, está todo muy apiñado abajo y los niños
no lo leen. Creo que en su lugar, estaría bien hacer algún tipo
de pop up. Poner debajo del código solo el error, y poner una
especie de ventana modal que diga "Tu programa ha fallado" y
ponga debajo el fragmento de la lección. Y podemos hacer que se
ilumine (no se oscurezca) solo la ventana modal y el error.* The
designer answered which runs it fits and what each other needs,
and the owner agreed: *Veo bien tus propuestas de ajuste para el
tema de la ventana modal. También veo bien lo de "Ver ayuda otra
vez" para no repetir la ventana, salvo que repita mucho los
fallos. Veo bien cuando sale, donde sale. Lo de la guía, la guía
tiene prioridad y lo de la ventana lo mostraremos cuando ya no
vayamos a mostrar la guía porque ya la hemos mostrado.* And of
the whole: *Todo esto va junto en un sprint, los cambios y
correcciones que te estoy dando y los textos que voy a revisar
del sprint 66.*

**The owner's corrections of the texts.** The owner read every
short form and every reply of lessons 17 to 40 (chapters 3 to
5) and corrected 54 of them. The designer applied them in the
commit named above: the Spanish as the owner wrote it, the
English following each change. The short form of
`a-kind-of-thing` and its reply `object_not_class` show the
whole shape of the level after them with another animal: the
class, the object made from it, the object called to the
circle. Three of the texts pass a
limit of words in the owner's own words and stand as dictated
(D409, `OWNERS_WORDS` in `world/tests/test_course_content.py`).
Nothing of this part is left to build: the window (section 3)
shows a reply as it is, a lesson's page takes its description
from the short form as it is (2.4), and no text of a lesson or
a reply changes while the sprint is built.

**How the sprint ends.** When it is built and reviewed, the
designer writes the owner a document of the trial, with a
picture of every part as it stands: the lessons' pages, the
window in each of its cases, and the corrected texts in the
game. Nothing is pushed and nothing is published before the
owner's yes to it; the release and the publication follow that
yes.

**Where it is today.**

- *A lesson is a screen of the game* (`#lesson/<id>`,
  `app/src/ui/lesson.ts`). Its words are Markdown, in
  `content/lessons/<id>/<lang>.md`, read by the game's script and
  drawn by marked (D33) page by page, the teacher's portrait
  beside them (D67); a block to try runs on the page, in the
  lesson's level (D142). A search engine that reads the site's
  pages reads no word of a lesson: the game's page is a shell
  (D374), and a lesson has no address of its own outside it.
- *The site has three pages*: the welcome page in each language
  (`/`, `/es/`, D368) and the game (`/play/`, D369). They are
  written at the build by the plugin `welcomePages()` of
  `app/vite.config.ts`, from the pure renderer
  `app/src/welcome/page.ts`, and the sitemap names the three
  (D399).
- *The course is 40 lessons in five chapters* (7, 9, 11, 8 and
  5), each in English and Spanish, whole and short (D379, D392).
  Every lesson but one is followed by a level; `true-or-false`
  is followed by the lesson `if`.
- *The built site is checked for what it says of the project*
  (D400, `app/scripts/published.mjs`): every text file of the
  build is read, the pages among them. The same reading stops at
  a page that names a level (D405, `levelsNamed`), and
  `robots.txt` forbids `content/levels/` alone: the lessons'
  files and the portraits stay open to a search engine.
- *A failed run is answered under the editor*, in the answer's
  card (`section.outcome`, `app/src/ui/outcome.ts`): the game's
  sentence, what the code printed, the lesson's reply whole
  (`#outcome-reply`: the lesson's name, the reply's title, its
  text, its code, a line after it and a link to the lesson's
  page, D380) and what is offered a child stuck
  (`#outcome-stuck`, D383, D391). The card folds whole by one
  button (D363, D387). Of the levels' 205 wrong programs
  (`content/levels/*/wrong/replies.json`), 183 bring a reply
  and 22 none. At 1024 by 700 the reply's end is under the
  window's edge.
- *What opens over a level at a failed run today* is the guide's
  later steps (D376, D377, D390, `showLater` in
  `app/src/ui/level.ts`): the screen dimmed with a hole for each
  part a step shows (`app/src/ui/guide.ts`). The browser tests
  keep them off with a key of the browser's storage
  (`kydux.guides-off`, set by `seedWizard`). The win card lies
  over the scene, inside its frame (`app/src/ui/cards.ts`).
- *The world says what brought a reply*: `PickedReply.by` is the
  signal (D381), and the run's `failure` is the reply's key,
  `<lesson>/<id>`, which the count of a child stuck counts run
  by run (`app/src/ui/stuck.ts`, kept in the saved game).

**What was tried before planning**, in a copy of the repository
with the site built:

- *All 40 lessons in both languages are rendered in Node* by
  marked, from the pure parts of `content/lessons.ts`
  (`readLesson`, `pageParts`) and `personal()` of
  `i18n/personal.ts`: 110,387 bytes of HTML in all, 1,380 a
  lesson on average, 3,301 the longest; the shortest are
  `things-to-carry` (417) and `waiting` (448). There are 37
  blocks to try in each language and 12 plain blocks of Python.
  No lesson holds HTML.
- *What a lesson's words ask of the reader's game*: the choices
  for a girl or a boy (`{mago|maga}`, 64 in all), and the
  familiar's placeholders in one lesson, `what-it-inherits`
  (`{familiar}`, `{familiar_var}`, `{familiar_class}`,
  `{familiar_color}`, `{familiar_source}`, `{familiar_a_kind}`).
  No lesson names the wizard, the friend or the classmate by a
  placeholder. `personal()`, `familiarWords()` and
  `draftSource()` load in Node as they are;
  `content/lessons.ts` does not (it imports the catalogue and
  the build's values), so its pure parts need a module of their
  own.
- *A page of `lists` in Spanish*, made from the built `/es/`
  page with the lesson in place of the welcome, the game's own
  lesson classes and no `first.js`: the stylesheet draws it as
  the game draws a lesson (Nuri's portrait, the words, the dark
  blocks of code, a quiet button under each block, the big
  button at the end), with no error in the console, at 1280 by
  800. At 390 by 844 the page was 416 wide: `.lesson-screen` is
  a flex item of `main.content` and does not shrink. With
  `box-sizing: border-box; width: 100%; min-width: 0` on it,
  and `box-sizing: border-box; max-width: 100%; min-height: 0`
  on its `.lesson-page`, the page is 390 wide. The end's button
  reads best on a line of its own, above the links to the
  lessons beside it.
- *Sizes*: the built Spanish welcome page is 10,198 bytes and
  the stylesheet 52,230; a lesson's page is the same frame with
  the lesson in it.
- *The D400 check*: the lessons' Markdown is in the build today
  (`content/lessons/`) and passes it; the pages hold the same
  words.

## 1. Decisions taken here

- **D401 — Every lesson is also a page of plain HTML, written at
  the build from the lesson's own files.** (2.1, 2.2)
- **D402 — On a lesson's page the code is read, not run: each
  block the game runs, and the lesson's end, lead to the game.**
  (2.3)
- **D403 — A search engine is told of the lessons.** (2.4, 2.6,
  2.7)
- **D404 — A lesson's page is a page of the welcome page's kind,
  and sends nobody on.** (2.5)
- **D406 — A lesson's reply to a failed run opens in a window
  over the scene, and the answer's card keeps the game's
  sentence.** It takes the place of what D380 says of where the
  reply is shown and of what it rules out there (*a reply that
  opens a window over the level*), and of D387, the reply
  folded with the answer. (3.1, 3.2)
- **D407 — The window opens by itself at a reply not opened yet
  and at each third run in a row that fails the same way; the
  guide comes before it, and a button under the answer opens it
  at any time.** (3.3, 3.4)
- **D408 — The window's heading says what the run was: a program
  that failed, a level not won yet, or a given program to
  fix.** (3.5)

Each is written in `docs/dev/architecture.md` by piece 68.6, as
a decision, its reasons and what it rules out.

- **D409 — A text the owner dictates stands as dictated, past a
  limit of words.** Written in the log by the designer with the
  corrections.

A decision the owner takes differently while the sprint is built
is written from D410 on.

## 2. What is asked: the lessons as pages

### 2.1 The addresses (D401)

| Address | What it is |
| --- | --- |
| `/lessons/` | The lessons' index, in English |
| `/lessons/<id>/` | A lesson, in English |
| `/es/lessons/` | The lessons' index, in Spanish |
| `/es/lessons/<id>/` | A lesson, in Spanish |

`<id>` is the lesson's id in the course (`lists`, `if`,
`what-it-inherits`), the same in every language, as in the
game's own address `#lesson/<id>`. The root language's pages
are at the root, as the welcome page's (`ROOT_LANGUAGE`,
`welcome/address.ts`); a language added later takes
`/<lang>/lessons/` with no change of code. Each page is a file
`index.html` in its folder, so every address ends in a slash;
the development server sends an address without it to the one
with it (301), as it does for `/play` and `/es`, and GitHub
Pages does the same by itself. An address that names no lesson
is not found (404).

`welcome/address.ts` gives the two addresses:
`lessonsAddress(lang)` and `lessonAddress(lang, id)`.

No level and no story has a page (2.12).

### 2.2 A lesson's page, made at the build (D401)

The page is written by a pure renderer,
`app/src/welcome/lessons.ts`, which runs in Node as
`welcome/page.ts` does: it takes plain values and gives
strings. Nothing is copied by hand and no page is kept in the
repository: the build writes the 80 pages and the two indexes
from `content/lessons/`, `content/chapters/` and the
catalogues, each time; the development server writes the page
asked for when it is asked for, so a change to a lesson's
Markdown shows on its page at the next load.

**What is read.** The whole lesson (`<lang>.md`), not its short
form: the page is for someone who comes to read. Its pages go
one under another, in order, with nothing between them: no
count of pages, no Back, no Next.

**As whom it is read.** As a game with no wizard and no familiar
reads it, by the game's own functions:

- `personal(text, null, '', friend, mate, familiar)`: with no
  wizard it takes the first side of each choice (*mago*, *un*);
  `friend` and `mate` are the names of the friend and the
  classmate of a game not yet begun (`friendOf(null)` and
  `mateOf(null)`: Nuri and Teku, named by the catalogue's
  `characters.<id>`). No lesson names the wizard, the friend or
  the classmate today; the call keeps the page right if one
  does.
- `familiar` is the familiar a game with none chosen speaks of,
  made by the calls the game makes (`speakOfTheFamiliar` in
  `main.ts`): `familiarWords(checkedFamiliar(null, table),
  table, kindWords, colourWord)`, the table's default (a fox,
  *Pimu*, red), with the kind's words and the colour's word
  read from the language's catalogue (`familiars.<Kind>.*`,
  `familiars.colors.<color>.<gender>`). It fills the
  placeholders of `what-it-inherits`, `{familiar_source}` among
  them. The table is the world's own
  (`kydux_world.familiars`), which the pack writes to
  `app/public/familiars.json` before the server or the build
  starts; the plugin reads it there.

After both, no `{` placeholder is left in any page: a test says
so for every lesson and language (2.10).

**The pure parts.** `readLesson`, `pageParts`, the types
`PagePart` and `LessonTest` and the block's pattern move to
`app/src/content/lessonparts.ts`, which imports nothing of the
game; `content/lessons.ts` exports them from there, so no other
file of the game changes.

**The page's body**, in `#app`, between the header and the foot
of 2.5, with the game's own classes so that the stylesheet draws
it as it draws the game's lesson:

```html
<main class="content">
  <div class="lesson-screen taught lesson-static">
    <div class="lesson-top">
      <span id="lesson-number" class="item-number">Cap. 4 · Lección 2</span>
      <a class="quiet-button small" href="/es/lessons/">Todas las lecciones</a>
    </div>
    <div class="lesson-body">
      <figure id="lesson-teacher" class="lesson-teacher">
        <img class="portrait large" src="/content/art/portraits/nuri.webp?v=…" alt="" width="…" height="…">
        <figcaption>Nuri</figcaption>
      </figure>
      <article class="lesson-page">
        <h1>Las listas</h1>
        … the lesson's words, page after page …
        <pre><code>nombres = ["Teku", "Nuri", "Bimo"]
print(nombres)</code></pre>
        <p class="lesson-try"><a class="quiet-button" href="/play/">Para probar cómo funciona, empieza tu propia partida</a></p>
        …
      </article>
    </div>
    <div class="lesson-end">
      <a id="lesson-play" class="big-button" href="/play/">Para practicarlo jugando, empieza tu propia partida</a>
    </div>
    <nav class="lesson-nav">
      <a class="quiet-button" rel="prev" href="/es/lessons/the-broom/">Lección anterior: La escoba</a>
      <a class="quiet-button" rel="next" href="/es/lessons/the-first-one/">Lección siguiente: …</a>
    </nav>
  </div>
</main>
```

- *The label* is the game's own: `kinds.in_chapter` with
  `kinds.lesson`, the chapter's number and the lesson's number
  in its chapter. The number is the lesson's place among the
  `lesson:` items of its chapter in
  `content/chapters/<chapter>/chapter.json`, which is where the
  game's own number comes from (`pack-world.mjs`); a unit test
  holds the two together for the whole course.
- *The teacher* is the lesson's `speaker` (`lesson.json`): the
  character itself, or for `friend` and `mate` the one
  `friendOf(null)` and `mateOf(null)` give. The portrait is the
  game's file, with the world's stamp in its address as the game
  asks for it, an empty `alt` (the name is in the caption) and
  its width and height, so that the page does not move as the
  picture comes. A lesson whose speaker has no portrait is drawn
  without the figure, as in the game.
- *The title* is the lesson's own first heading, and the page's
  one `h1`. The lesson's Markdown gives it as its first line;
  the renderer writes it once, at the top of the article. In the
  header the game's name is a `p.brand-name` on these pages,
  drawn by the rules of the header's `h1` (2.5).
- *The words* are marked's output, put in as it is, as in the
  game: the lessons hold no HTML, and a content check refuses
  it.
- *The links to the lessons beside it* follow the course's
  order across the chapters. The first lesson has no previous
  one, the last no next one; the link that has nowhere to go is
  not written.

### 2.3 The code is read, and the buttons lead to the game (D402)

- *A block the game runs* (` ```python try `, with or without
  `change`, `rename`, `rename error`) is written as plain
  `<pre><code>`, the code escaped, as the game writes a block
  where it has no level to run it in. Under it, a paragraph
  `p.lesson-try` with one link, drawn as a quiet button, to the
  game (`/play/`), with the owner's words
  (`lesson_page.try`). There are 37 of them in each language.
- *A plain block of Python* (12 in each language) is written by
  marked with the words, as in the game, and has no button: the
  game does not run it either.
- *The lesson's end* has one link, drawn as the big button, to
  the game, on a line of its own (`div.lesson-end`), with words
  of the same kind (`lesson_page.play`). It is the same for
  every lesson, the one that is followed by another lesson
  among them: in the game each leads on to play, sooner or
  later.
- *Every button leads to `/play/`*, the game's one address. The
  game does what it does for whoever arrives: its start for a
  first visit, the saved games for a child who has played. The
  page's script keeps the page's language as the welcome page's
  does (2.5), so the game opens in the language the lesson was
  read in.
- *No button opens a level and none opens the lesson in the
  game*: an address of the game inside the course is for a game
  that has reached it.

Nothing on the page runs Python: the page loads no Pyodide, no
worker, no editor and no part of the game's script.

### 2.4 The page's head (D403)

Written by `lessonHead()` with `described()` of `page.ts`, the
function the welcome page's head is written with, so the two
heads have the same tags in the same order:

- `<title>`: `lesson_page.title` with the lesson's title:
  *Las listas — Lección de Python de Kydux*.
- the description: the first paragraph of the lesson's **short
  form** (`short.<lang>.md`), which says in two or three
  sentences what the lesson teaches, as plain text. `summary()`
  makes it: the choices on their first side, the familiar's
  words as in 2.2, the Markdown's marks taken off (the code's
  backticks, the emphasis), spaces folded, and cut to 160
  characters at the end of a sentence where one ends between 80
  and 160, else at the last whole word, with *…*. The paragraph
  is the first block of text after the title: neither a
  heading nor a block of code.
- `link rel="canonical"`: the page's own address at the
  published host (`ORIGIN`).
- `link rel="alternate"` for each language's page of the same
  lesson, and `x-default` the root language's.
- Open Graph and the card as `described()` writes them for the
  welcome page, the share picture among them.
- a data block (`application/ld+json`, written by `data()`):
  a `LearningResource` with `name`, `description`,
  `inLanguage`, `url`, `learningResourceType` *lesson*,
  `isAccessibleForFree` true, `teaches` *Python*, and
  `isPartOf` the welcome page's address in the page's language.
- the notice's words as data (`cookie-words`), as in the welcome
  page's head: the page's script reads them there.
- no `robots` tag: the pages are for reading by anyone.

The index's head (2.6) is the same, with its own title and
description, and its data block an `ItemList` of the lessons in
order, each with its name and address.

### 2.5 The frame, and what the page does (D404)

A lesson's page and the index are pages of the welcome page's
kind: the welcome page's shell (`app/index.html`) with its
policy, its favicon, its stylesheet and its script
(`src/welcome.ts`), and a head and a body of their own.

- **No `first.js`.** The welcome page's first script sends a
  child who has played on to the game; on a lesson's page that
  would take a child who looked something up away from what
  they searched. The lessons' pages are written from the shell
  with the tag `<script src="/first.js"></script>` taken out;
  the build fails if the tag is not found as written, so a
  change of the shell cannot bring it back unseen. Nobody is
  sent anywhere from these pages.
- **The header and the foot are the welcome page's**, from one
  function of `page.ts` that both use (`frame(page, t, links,
  inside)` or the like; the programmer names it): the mark and
  the game's name, a link to the welcome page of the language
  (`…#about`, which the welcome page's first script leaves in
  place for a child who has played); the link to Kidux OS; the
  languages, each a link **to the same lesson** in that
  language (on the index, to that language's index), with
  `hreflang`; the note for a hand-held device; the foot with
  the version and the build. The welcome page's own HTML does
  not change by this: its unit tests and `welcome.spec.ts` hold
  it.
- **The script is the welcome page's**, with one change. It
  keeps the language on a click on a language's link or on a
  link to the game, and shows the note for a hand-held device,
  as it is. On the published host it shows the game's own
  notice about the cookies over the page, by the game's own
  code, as over the welcome page, and then counts the page: the
  welcome page as `/about`, a lesson's page as `/lessons/<id>`
  and the index as `/lessons`. A pure function of
  `analytics/pages.ts`, `staticPage(pathname)`, gives the page
  an address is counted as (the language's folder taken off;
  anything that is neither the index nor a lesson, `/about`),
  and `welcomed()` takes the page from it. The game's own
  lesson screen stays `/lesson/<id>`: the two are told apart in
  the counts by the `s`.
- **The styles.** In `app/src/style.css`, beside the lesson
  screen's rules: `.lesson-static` and its `.lesson-page` as
  tried (the opening's third point), `.lesson-try` (a margin
  under the block, the link not wider than the page, its words
  wrapping), `.lesson-end` (the button centred on its line, its
  words wrapping on a narrow window), the static `.lesson-nav`
  (the two links at the ends, wrapping one under the other on a
  narrow window), the index's list (2.6), and `.brand-name`
  with the header's `h1` rules (the selector added to them,
  nothing copied). No rule of the game's screens changes.
- **The policy** is the shell's own (D329): the page asks for
  nothing the welcome page does not ask for.

### 2.6 The lessons' index (D403)

`/lessons/` and `/es/lessons/`, in the same frame:

- an `h1` (`lesson_page.index_title`) and one paragraph under
  it (`lesson_page.index_text`);
- for each chapter, in order: an `h2` with its number and title
  (*Capítulo 4 — La escoba*, by the catalogue's own words for a
  chapter's heading where it has them; the programmer finds the
  key the map uses), the sentence of what it introduces
  (`shell.learned.<chapter id>`, its code marked as the game's
  page writes it), and an ordered list of its lessons, each a
  link to its page with the lesson's title;
- at the end, the big button to the game
  (`lesson_page.index_play`).

It lists lessons and nothing else: no level's name, no
story's.

### 2.7 The sitemap, and the way in from the welcome page (D403)

- **The sitemap** names, after the three addresses of D399, the
  index and every lesson in each language: 3 + 2 + 80 = 85
  addresses, each lesson and each index with its alternates as
  the welcome pages have theirs. `sitemap()` takes the lessons'
  ids in the course's order.
- **`robots.txt`** does not change.
- **The welcome page links to the index**: one line under *How
  it is played*, a plain link with the words of
  `about.lessons_link`, to the index of the page's language. It
  is what lets a search engine that follows links reach the
  lessons from the site's first page, and a parent see what the
  course teaches. The welcome page's unit tests and its spec
  take the line.
- **The game does not link to these pages** (2.12).

### 2.8 The plugin (`app/vite.config.ts`)

In `welcomePages()`:

- `course()`: the chapters in order with their lessons, from
  `content/chapters/*/chapter.json` (the `lesson:` items) and
  each lesson's `lesson.json`, `<lang>.md` and
  `short.<lang>.md`; and the familiars' table from
  `app/public/familiars.json` (2.2). Read at each use on the
  development server, once at the build.
- *the development server*: its middleware serves
  `/lessons/`, `/lessons/<id>/` and the same under each other
  language's folder, through `server.transformIndexHtml` over
  the shell without `first.js`, as it serves `/es/`; `slashed`
  takes the addresses without their slash; an id that is no
  lesson's goes on to the server's own 404.
- *the build*: `generateBundle` writes the 82 pages from the
  processed shell it keeps for the welcome pages, the tag of
  `first.js` taken out, and gives `sitemap()` the lessons.
- the portraits' stamp is the world's, the one the build
  defines for the game (`__WORLD_STAMP__`).

`ci/publish.sh` checks one more file before it publishes:
`dist/lessons/index.html`.

The guard of D400 reads the new pages as it reads every text
file of the build; nothing of it changes.

### 2.9 The texts

Section 5. All are of the size of a button or a label; none is
Gemini's. Two are in the owner's own words.

### 2.10 The tests

**Unit** (`app/src/welcome/lessons.test.ts`,
`app/src/content/lessonparts.test.ts` where the moved parts'
tests go, `app/src/analytics/pages.test.ts`,
`app/src/welcome/page.test.ts`):

- for every lesson of the course and every language: the page
  has one `h1`, the lesson's title; no `{` placeholder and no
  ` ``` ` is left; as many `<pre>` as the lesson has blocks; as
  many `.lesson-try` links as it has blocks the game runs;
  every button's address is `/play/`; one `#lesson-play`; no
  `<script` in the body but the data block of the head; the
  previous and the next links are the course's neighbours, and
  the first and the last lessons have one link;
- the label of every lesson equals the game's number for it
  (the packed course's `numbers`, computed by the function
  `pack-world.mjs` uses, or read from a course packed in the
  test's own folder; the programmer picks what the code
  allows);
- `summary()`: not empty, at most 160 characters, no backtick,
  no `{`, no line break, for every lesson and language; and its
  cut, on made-up paragraphs (a sentence that ends inside the
  span, one that does not, a paragraph shorter than the span);
- the head: the title, the canonical address, the alternates of
  every language and `x-default`, the data block parsed back;
- the index: every lesson once, in the course's order, under
  its chapter; five chapters;
- `sitemap()`: 85 addresses with two languages, each lesson's
  alternates right;
- `staticPage()`: `/`, `/es/`, `/lessons/`, `/es/lessons/`,
  `/lessons/lists/`, `/es/lessons/lists/`, an address without
  its slash, and one that is no page's;
- the welcome page: the line of 2.7, in each language;
- `tools/i18n_check.py` holds the new keys in both catalogues,
  as it does every key.

**The project's** (`tests/project/test_published.py`): its
made-up build takes `lessons/index.html`, and `ci/publish.sh`
refuses a build without it.

**In the browser**, a new `app/e2e/lessons.spec.ts`:

- with JavaScript off (as `welcome.spec.ts`): `/lessons/lists/`
  and `/es/lessons/lists/` show the title, the teacher's name,
  the lesson's first and last sentences and the label; the
  index shows the 40 lessons and leads to one;
- *the page says what the game says*: for `lists`, `if` and
  `what-it-inherits`, in both languages, the text of the static
  article equals the text of the game's whole lesson read page
  by page in a new game with no wizard (the game's lesson
  opened by its address, *Read the whole lesson* where the game
  shows the short form), the buttons' words and the blocks'
  own controls left out. Where a new game cannot read
  `what-it-inherits` with the default familiar as the page
  does, the programmer says so and compares the two others;
- a block's button and the end's button lead to `/play/`, and
  the game opens in the page's language (from `/es/lessons/…`,
  in Spanish, with an English browser);
- the language's link on a lesson leads to the same lesson in
  the other language;
- a window 390 wide has no sideways scroll on `lists`, on
  `what-it-inherits` (the longest blocks) and on the index;
- the page does not load `first.js`, and a browser that holds a
  saved game with a wizard stays on the page;
- `/lessons/lists` goes to `/lessons/lists/`; `/lessons/nothing/`
  is not found;
- no error in the console on any of them.

And in `published.spec.ts`, on the published host's build: the
notice over a lesson's page, in its language; after its answer
the page is counted as `/lessons/lists`; the D400 reading of the
built site passes with the pages in it.

`welcome.spec.ts` takes the new line and nothing else of it
changes.

**No level named** (D405): a lesson's page and the index link to
`/play/` and to the lessons, never to a level's screen, and the
sitemap names no level. The build's own reading stops at a page
that does (`levelsNamed`); the unit tests of the renderer ask it
of every page they render, and of the sitemap with the lessons.

### 2.11 What the owner will try

On the owner's development server (`npm run dev`, port 5173),
once the sprint is in the main tree:

1. Open `http://localhost:5173/es/lessons/`. The five chapters
   and their 40 lessons are listed. Press *Las listas*.
2. The lesson is whole on one page, with Nuri beside it. Press
   `Ctrl+U`: the lesson's words are in the page's source, with
   its title in `<title>` and a description under it.
3. Under the first block of code, press *Para probar cómo
   funciona, empieza tu propia partida*. The game opens, in
   Spanish. Go back.
4. At the end, press the big button. The game opens. Go back.
5. Press *Lección siguiente* twice, then *English* in the
   header: the same lesson, in English, at
   `/lessons/<id>/`.
6. Make the window as narrow as a phone's. Nothing is cut and
   nothing scrolls sideways.
7. Open `http://localhost:5173/es/` and find the line *Lee las
   lecciones del curso* under *Cómo se juega*.
8. Open `http://localhost:5173/sitemap.xml` only in a built
   copy: the development server does not write it. The report
   gives the built one.

The notice about the cookies and the counts are seen on the
published game alone, after a publication the owner asks for.

### 2.12 What is left out, and why

- **Levels and stories as pages.** The owner's words: the
  levels are closed. A level's page would give its goal and its
  starting code away to whoever has not reached it, and a
  story's page the story.
- **Closing a level's address in the game.** The game opens a
  level asked for by its address in a game that has not reached
  it. The owner leaves it so, as long as no such address is
  indexed or shown anywhere (*Está OK siempre y cuando esas urls
  no se indexen ni se vean en ningún sitio*), which D405 keeps:
  no page links to a level, the sitemap names none, and
  `robots.txt` forbids the levels' files.
- **Code that runs on the static page.** It would bring Pyodide
  and the lesson's level to a page whose worth is that it holds
  none of the game; the owner's design is the button.
- **Other words for a child who has played** (*sigue tu
  partida*). The page is the same for everybody, so that what a
  search engine reads is what a visitor reads; `/play/` already
  takes a player to their games.
- **The short forms as pages.** One page for a lesson; the whole
  lesson says more to a reader and to a search engine, and the
  short form gives the description.
- **Links from the game to these pages.** A lesson is read in
  the game; a link out of it would take the child from their
  game.
- **The lesson told for a girl.** The page reads the first side
  of each choice, as a game with no wizard does everywhere
  else.
- **A picture of its own for each lesson when shared.** The
  share picture is the site's.

## 3. What is asked: a failed run's help in a window

Nothing of this part was tried in a copy before planning: its
parts are the game's own (a card over the scene, the guide's
dim with its holes, the count of a child stuck), and the report
shows the window in every case of 3.8. No reply's text, no
lesson, no signal and nothing of the world changes: the world
picks the reply as it does (D381), and the page shows it
elsewhere.

### 3.1 The answer's card (D406)

Under the editor the card says what the run came to and no
more: the game's sentence (D22, D349, D378), what the code
printed, the button that loads the page again where Python
could not start, and its fold (D363). The reply is not in it.

- Where the run brings a reply whose words are found
  (`shownReply`, and the lesson's `replies.<lang>.json`), the
  card ends with one button, `#reply-open`, `reply.open`: it
  opens the window for the answer shown, whether the window
  opened by itself at this run or not. It folds with the card.
- Where the run brings no reply, the card is today's without
  the reply: what is offered a child stuck (`#outcome-stuck`
  with `#stuck-lesson`, `#stuck-screen` and `#stuck-hint`,
  D383, D391) stays in it, since a run that nothing answers has
  no window to put it in.
- `#outcome-reply` is no more. `OutcomeCard` gives the reply it
  would show and its words to who opens the window, in place of
  drawing them; the programmer picks the shape.

### 3.2 The window (D406)

A card of the level's kind (`app/src/ui/cards.ts`), over the
scene and inside its frame, as the win card: the child's code
and the answer stay in sight beside it. `#reply-window`, a
dialog named by its heading. From top to bottom:

1. the heading, `h2#reply-heading` (3.5);
2. the reply as the card draws it today, with the same classes:
   `p.reply-from` (the lesson's name, `reply.from`),
   `p.reply-title`, `div.reply-text`, `pre.reply-code` and
   `p.reply-after` where the reply has them, Markdown drawn as
   today;
3. the link to the lesson's page, `a#reply-read`, as today: it
   opens the lesson at that page and comes back to the level
   with the program kept;
4. where the count offers them (D383, D385, D391), what is
   offered a child stuck, as buttons of the window:
   `a#stuck-lesson`, `button#stuck-screen` and `p#stuck-hint`.
   `#stuck-screen` closes the window and opens the screen's
   help. The hint's button is ringed as today;
5. `button#reply-close.big-button`, `reply.close`, which takes
   the keyboard as the window opens.

The window scrolls inside the scene's frame where the reply is
taller than it, and opens at its top (D222): at 1024 by 700
every word of the longest reply is reached.

**The dim.** While the window is open the screen is dimmed as
the guide dims it (the same colour, a hole for each part), and
two parts are lit: the window and the answer's card. A run that
ends with goals unmet (3.5, *not there yet*) lights the goals'
box too (`.goals-slot`), since its answer counts them. The dim
is the guide's own drawing, shared by a function of
`ui/guide.ts`; no second way to dim is written.

**How it closes.** Its button; Escape; a click anywhere outside
the window, which does nothing else; a run started, a restart,
the level's start card, the map, leaving the level. Closed, the editor takes the
keys and the line the answer names is in sight. A link of the
window leaves the level as it does today.

**Another language** while it is open draws it again in that
language, open.

### 3.3 When it opens by itself (D407)

The level's screen remembers the key of the reply the window
opened with last (`replyKey`, `<lesson>/<id>`), in its own
memory: the saved game keeps nothing of it, and a level opened
again starts with none. A run that wins forgets it.

At a run judged that brings a reply, once the answer is shown
(the playback has played its last tick), after the count of a
child stuck and after the guide's later steps were asked:

- the window does **not** open by itself where a guide opened
  for this run or is up; where something covers the level (the
  start card, the map's window, the game's own dialog: the
  `uncovered` of `showLater`); and where the browser's key that
  keeps the later steps off is set (3.7). The button of 3.1 is
  there in every one of them;
- otherwise it opens by itself where the reply's key is not the
  one it opened with last, or where the runs in a row that
  failed on it (`Stuck.runs`, D383) are three, six, nine and so
  on: the run at which the lesson is offered, and each third
  after it;
- otherwise it stays closed: the child reads the answer under
  the code and opens the help with the button.

So a child who fails twice the same way reads the help once and
is not asked to close it twice; one who fails in a new way reads
the new help; and one who fails a third time the same way gets
the help again with the lesson and the screen's help offered in
it. A run drawn again (another language, `force`) opens
nothing.

The rule is a pure function with its unit tests, beside the
count (`ui/stuck.ts`) or in a module of its own: what it reads
is the reply's key, the key opened last, the runs counted,
whether a guide opened, whether the level is covered and
whether the key of the tests is set.

### 3.4 The guide comes first (D407)

The owner's rule: the guide has priority, and the window shows
when no guide is to be shown. The later steps a failed run
opens (D376, D377, D390) are asked before the window, as today,
and a run that opens them opens no window. The step `again`
lights the answer's card and Run as it does, and its words stay
as they are: they say nothing of a reply. At that run the
reply is behind the button; the next run that fails the same
way opens the window, since it has not opened with that reply
yet. In a game that has seen the later steps, the first run
that brings a reply opens the window.

### 3.5 The heading (D408)

A function of the outcome's kind and the reply's signal
(`PickedReply.by`), with its unit tests:

| The run | Key | Lit |
| --- | --- | --- |
| The given program of a level to fix, run as given (`by` begins `new:fix_unchanged`, D393) | `reply.given` | the window, the answer |
| Stopped by an error or by too many steps (`error`, `too_many_ticks`) | `reply.failed` | the window, the answer |
| Any other run with a reply (`incomplete`, `caught`, `interrupted`) | `reply.not_yet` | the window, the answer, the goals' box |

The first row is asked first: such a run is not the child's
program failing, whatever it ends in. *Tu programa ha fallado*
is the owner's own; a program that ran to its end with goals
unmet did not fail, and a child told so looks for an error that
is not there.

### 3.6 What does not change

The reply picked, its signals and their order (D381, D382, D389,
D392 to D395); `wrong/replies.json` and the test that runs every
wrong program; the count of a child stuck and what it offers
when (D383, D385, D391); the guide's steps and their words; the
stars and the hints; the lessons' own runs, which bring no
reply; the saved game's shape.

### 3.7 The tests

**Unit**: `ui/outcome.test.ts` (the card holds no reply; it
holds the button where a reply's words are found, and the stuck
offers only where no reply comes); the rule of 3.3, case by
case (a first reply, the same again, the third, the sixth, the
fourth; a new reply; a guide opened; the level covered; the key
set; after a win); the heading of 3.5, every kind and the fix
signal; `ui/cards` for the window's parts.

**Browser.** `seedWizard` keeps the window from opening by
itself as it keeps the later steps (`kydux.guides-off`: nothing
opens over a level at a failed run in a spec that fails runs on
purpose), and `{ guides: true }` lets both. `app/e2e/README.md`
says so.

- `replies.spec.ts`, `screens.spec.ts` and
  `later-guides.spec.ts` read the reply in the window, opened by
  the button where the key is set; whatever else reads
  `#outcome-reply` or the offers under it follows.
- A spec of the window (in `replies.spec.ts` or one of its own),
  in a game that has seen the later steps, with the window let
  open: a first reply opens it, with the heading, the lesson's
  name and the reply; the window and the answer are lit and the
  rest dimmed; it closes by its button, by Escape and by a
  click outside, and the editor takes the keys; the same
  failure again leaves it closed and the button opens it; the
  third run the same way opens it with the lesson and the
  screen's help in it, and the screen's help opens from it; a
  failure of another kind opens it; a run with goals unmet has
  its heading and the goals lit; a level to fix run as given
  has its heading; another language draws it again, open; at
  1024 by 700 the reply's last line is reached; no error in the
  console.
- In a new game: the first failed run opens the guide's steps
  and no window; the button opens it; the next run that fails
  the same way opens it by itself.
- A run that brings no reply opens nothing, and the card shows
  the offers of a child stuck as today.

### 3.8 What the owner will try

On the owner's development server, in a game that has failed a
run before (the guide's steps seen):

1. In *Junto a las estatuas*, write `=` where the program
   compares with `==`, and run. Once the wizard stops, the
   window opens over the scene: *Tu programa ha fallado*, the
   lesson's name and its help. The window and the error under
   the code are lit; the rest is dimmed. Under the code there
   is the error alone, and *Ver la ayuda otra vez*.
2. Press *Entendido*. Run again without changing anything. No
   window opens. Press *Ver la ayuda otra vez*: it opens. Close
   it with Escape.
3. Run a third time. The window opens by itself, with
   *¿Repasamos la lección?* and *¿Repasamos la pantalla?* in
   it. Press the second: the screen's help opens.
4. Put `==` back and take the colon off the `if`. Run. The
   window opens with another help.
5. Write a program that ends without reaching the goal. The
   window says *Todavía no lo has conseguido*, and the goals'
   box is lit too.
6. Open *La revisión* (chapter 2's fix) and run it as it comes.
   The window says *Este programa hay que arreglarlo*.
7. Start a new game and fail the first run of the first level.
   The guide's steps come, and no window. The answer under the
   code has *Ver la ayuda otra vez*. Fail the same way again:
   the window opens.
8. Make the window of the browser 1024 wide and 700 tall and
   repeat step 1: the whole help is read, scrolling inside the
   window if it is long.

The programmer checks each step against the levels as they are
and gives the steps that hold in the report.

### 3.9 What is left out, and why

- **A window for a run that nothing answers.** It would hold the
  game's sentence alone, which is under the code already.
- **A window for a run that wins.** The win card is that.
- **The saved game remembering the replies opened.** The rule of
  3.3 needs one key, for one visit to a level.
- **New words for the guide's step.** Its words say what a
  failed run needs and name no part that moves.
- **A reply's text changed for the window.** The replies are the
  lessons' own, 45 words at most (D380), and fit it as written.
- **The lessons' own runs.** They bring no reply.

## 4. The pieces

One commit each, `68.<n>: …`, by path. Before each,
`ci/check.sh` and the specs the piece touches are green in a
copy.

### 4.1 The pure parts and the renderer (D401, D402, D403; 2.2, 2.3, 2.4, 2.6)

`content/lessonparts.ts` with the moved parts and their tests;
`welcome/address.ts` with the two addresses;
`welcome/lessons.ts` (`lessonHead`, `lessonBody`, `indexHead`,
`indexBody`, `summary`, and the course's type it takes) with
its unit tests over the whole course; the lessons' texts of
section 5 in both catalogues. `page.ts` gives the frame both kinds of page
use. Nothing is served yet.

### 4.2 The pages built and served (D401, D403, D404; 2.1, 2.5, 2.7, 2.8)

The plugin's `course()`, the development server's middleware
and `slashed`, the build's pages without `first.js`, the
sitemap with the lessons, the welcome page's line, the styles,
`staticPage()` and `welcomed()`, `welcome.ts`, `ci/publish.sh`
and `tests/project/test_published.py`.

### 4.3 The pages' browser tests (2.10)

`app/e2e/lessons.spec.ts`, and what `published.spec.ts` and
`welcome.spec.ts` take.

### 4.4 The window and the answer's card (D406, D407, D408; 3.1 to 3.5)

The card without the reply and with its button; the window, its
dim and how it closes; the rule of when it opens by itself and
the heading, each a pure function with its unit tests; the
window's texts of section 5 in both catalogues; the styles.

### 4.5 The window's browser tests (3.7)

The helper's key and `app/e2e/README.md`; the three specs that
read the reply; the window's spec; the pictures of the report.

### 4.6 The documents, the whole check, the report

- `docs/dev/architecture.md`: D401 to D404 and D406 to D408 in
  the log, each a decision, its reasons and what it rules out;
  the layout's lines for the new files; D368's and D399's
  entries where they count the site's pages, in the present;
  and D380, D383, D387 and D391 where they say where the reply
  and the offers are shown, in the present, each naming the
  decision that holds.
- The comments at the head of `ui/outcome.ts`, `ui/guide.ts`,
  `ui/cards.ts` and `ui/level.ts`, and `README.md` and
  `README.es.md` where they describe a failed run's answer, in
  the present.
- `docs/dev/dev-environment.md`: "Publishing the game" names
  the file `ci/publish.sh` also asks for; where it lists the
  site's addresses, the lessons'.
- `app/e2e/README.md`: the new spec.
- `docs/dev/plan.md`: the sprint, as the others.
- `README.md` and `README.es.md`: one sentence where they say
  what the site holds, the same in both, if they say it.
- No document says how the notice about the cookies asks, how
  its answer is kept or what is counted without cookies; the
  plan's own words for the notice and the counting are the
  ones to use.
- The whole `ci/check.sh --e2e`, once, in a copy.

## 5. The texts, and Gemini

No Gemini work: every text is a button's, a label's or a
heading's. The owner approved them all on 2026-12-10, the
window's five and the English of `lesson_page.index_text` among
them; `lesson_page.try`, the Spanish of `lesson_page.index_text`
and `reply.failed` are the owner's own words.

**The lessons' pages.**

| Key | Spanish | English |
| --- | --- | --- |
| `lesson_page.try` | Para probar cómo funciona, empieza tu propia partida | To try how it works, start your own game |
| `lesson_page.play` | Para practicarlo jugando, empieza tu propia partida | To practise it by playing, start your own game |
| `lesson_page.title` | {title} — Lección de Python de Kydux | {title} — A Python lesson from Kydux |
| `lesson_page.all` | Todas las lecciones | All the lessons |
| `lesson_page.previous` | Lección anterior: {title} | Previous lesson: {title} |
| `lesson_page.next` | Lección siguiente: {title} | Next lesson: {title} |
| `lesson_page.index_title` | Las lecciones de Python de Kydux | Kydux's Python lessons |
| `lesson_page.index_text` | Estas son las lecciones del curso de Kydux. Aunque puedes leerlas aquí, si quieres aprender a programar, empieza una partida: en el juego, puedes probar lo que se enseña en cada lección y practicar para pasarte un nivel del castillo. | These are the lessons of Kydux's course. You can read them here, but if you want to learn to program, start a game: in the game, you can try what each lesson teaches and practise to get through a level of the castle. |
| `lesson_page.index_play` | Empieza tu propia partida | Start your own game |
| `about.lessons_link` | Lee las lecciones del curso | Read the course's lessons |

The index's description for a search engine is
`lesson_page.index_text`, cut as a lesson's is.

**The window.** `reply.from` and `reply.read` stay as they are.

| Key | Spanish | English |
| --- | --- | --- |
| `reply.failed` | Tu programa ha fallado | Your program has failed |
| `reply.not_yet` | Todavía no lo has conseguido | You are not there yet |
| `reply.given` | Este programa hay que arreglarlo | This program needs fixing |
| `reply.open` | Ver la ayuda otra vez | See the help again |
| `reply.close` | Entendido | Got it |

## 6. The prompt for CLAUDE-programmer

The owner clears the programmer's context (`/clear`) before
giving it.

```
You are CLAUDE-programmer on Kydux, at /home/other/Projects/kydux.

This is sprint 68, planned by the designer on version 0.4.0,
which is released and published, with three commits over it:
the one of D399, D400 and D405, the READMEs', and the one of the
owner's corrections of the short lessons and the replies of
chapters 3 to 5 (D409). It has two parts to build, which share
no code.

The first: every lesson of the course becomes also a page of
plain HTML, written at the build from the lesson's own files, at
/lessons/<id>/ (English) and /es/lessons/<id>/, with an index at
/lessons/ and /es/lessons/ (D401). On it the code is read, not
run: under each block the game runs there is a button to the
game, and one more at the lesson's end (D402). The page has a
head a search engine reads, the sitemap names the 82 new pages,
and the welcome page links to the index (D403). The page is of
the welcome page's kind: its shell, its stylesheet and its
script, without first.js, so nobody is sent on from it; it shows
the game's own notice about the cookies over itself, by the
game's own code, and counts itself as the page /lessons/<id>
(D404). For this part no lesson's text, no level, no scene and
no screen of the game changes.

The second: a lesson's reply to a failed run leaves the answer's
card under the editor and opens in a window over the scene, with
a heading that says what the run was, the screen dimmed but the
window and the answer; the card keeps the game's sentence and a
button that opens the window (D406, D408). The window opens by
itself at a reply it has not opened with yet and at each third
run in a row that fails the same way, never at a run that opens
the guide's steps (D407). The world, the replies and their texts
do not change.

Build on the last commit of main as you find it; if D405 or D409
is not in docs/dev/architecture.md, stop and tell the owner. The
owner's corrections are in content/ already: no text of a lesson
or of a reply is yours to change, and three of them pass a limit
of words on purpose (D409, OWNERS_WORDS in
world/tests/test_course_content.py).

Read first: CLAUDE.md, .claude/working-model.md,
docs/dev/README.md, docs/dev/sprint-68.md (this plan, whole: it
leaves little for you to design, and its mechanism was tried),
and in docs/dev/architecture.md D33, D37, D56, D67, D142, D328,
D329, D354, D368 to D370, D374, D379, D392, D399, D400 and D405
for the first part, and D22, D222, D228, D247, D258, D349, D363,
D376 to D378, D380, D381, D383, D385, D387, D390, D391 and D393
for the second. Then
your memory notes kydux-sprint-67-state, kydux-checks-per-piece,
kydux-report-images-current, kydux-no-co-authored-by,
kydux-docs-present-tense, kydux-commit-by-path-shared-tree and
kydux-dev-server-build. Then the code: app/index.html,
app/vite.config.ts (welcomePages, publishedSite),
app/scripts/published.mjs, app/scripts/pack-world.mjs (the
course's numbers), app/src/welcome/ (page.ts, shell.ts,
address.ts and their tests), app/src/welcome.ts,
app/public/first.js, app/src/content/lessons.ts and
familiar.ts, app/src/i18n/personal.ts, app/src/ui/lesson.ts and
where the game fills a lesson's familiar words,
app/src/ui/portraits.ts, app/src/analytics/analytics.ts
(welcomed) and pages.ts, app/src/style.css (.lesson-*,
header.top, .quiet-button, .big-button, .about-*),
ci/publish.sh, tests/project/test_published.py,
tools/i18n_check.py, and the specs app/e2e/welcome.spec.ts,
published.spec.ts, lesson specs and helpers.ts. For the second
part: app/src/ui/outcome.ts, cards.ts, guide.ts, stuck.ts,
fold.ts and their tests, app/src/ui/level.ts (the cards, render,
judgeStuck, showLater, the screen's help), the reply's and the
cards' styles in app/src/style.css, app/src/runtime/protocol.ts
(PickedReply), app/e2e/replies.spec.ts, screens.spec.ts,
later-guides.spec.ts and app/e2e/README.md.

Build the six pieces of section 4 in order, one commit each
(68.1 to 68.6), by path (git commit -m ... -- <files>, with git
add -- <files> first for a new file), with no Co-Authored-By
line nor any other attribution. Before each commit, ci/check.sh
and the specs the piece touches are green in a copy of the
repository; the whole ci/check.sh --e2e runs once, in a copy,
before the last commit.

Two rules hold for every file you write. The built site says
nothing of how the project is made (D400): no page, no message
and no text the pages show names a decision or a document; the
build's own check reads the new pages, and stops too at a page
that names a level (D405). And the rule on the
notice about the cookies: no document and no comment says how
the notice asks, how the answer is kept or what is counted
without cookies. The plan says the notice and the counting by
the code's own names, and so do you. The notice is shown by the
published host alone: you see it in published.spec.ts and in
its shot, never on a development server.

Limits: nothing pushed, no timer, nothing published or deployed:
the owner tries the whole sprint from a document the designer
writes after the review, and says when it is published.
The owner's development server on port 5173 is never stopped,
and nothing is built nor packed in the main tree's app/ while it
runs (Vite restarts by itself when vite.config.ts changes; that
is its own doing). nginx is never touched. No Gemini work: the
texts are the plan's section 5, as written there. Never run a
formatter over app/.

What decides: the plan. Where the plan does not say, or where
what you find differs from what it says was tried, ask the
owner; what the owner decides differently becomes a decision
from D410 on, written in docs/dev/architecture.md.

Hand over, in Spanish to the owner: what was built piece by
piece, what differs from the plan and why, the pictures of the
current commit (a lesson's page in each language at a wide
window and at a phone's, the index, the notice over a lesson's
page), the head of /es/lessons/lists/ as built, the sizes of a
lesson's page (the smallest, the largest, the 82 in all) and of
the built sitemap; for the window, a picture of each case of the
plan's 3.8 (the three headings, the third run with the offers,
the answer's card with its button and the window closed, the
guide first, the window at 1024 by 700); the whole check's
result, and what the owner will try, in the order of the plan's
2.11 and 3.8, each step checked against the levels as they are.
Then the prompt in English for the reviewer, and whether it is
a good moment to clear each agent's context.
```

# The browser tests

These tests open the built game in a headless Chromium and use it as a child
would. Each `*.spec.ts` covers one part of the game: the start screen, the
creator, a lesson, a level, the map, the settings, the screen sizes. The game
is at `/play/`, and a test opens a screen by its address there,
`/play/#level/the-gate`; the site's root is the welcome page (D368, D369).

`welcome.spec.ts` reads the welcome page in each language, with JavaScript off
too, as a search engine may: its words, its head, where a visit is sent, and
that it asks for nothing of the game and makes no sound ready (D370). It reads
the game's page with JavaScript off as well: what the game is, that it needs
JavaScript, and what is learned in each chapter, in every language (D374).

`lessons.spec.ts` reads the lessons' pages (D401 to D404): a lesson and the index
with JavaScript off, as a search engine may; the words of three lessons in both
languages, held to the game's own lesson read page by page in a new game; the
buttons, which open the game in the page's language; the languages, which lead to
the same lesson; a phone's width with nothing to scroll sideways; no first script,
so that a child who has played stays on the page; and an address without its slash,
and one that names no lesson. Its last test saves pictures of the pages in `shots/`.
`published.spec.ts` sees the notice about the cookies over a lesson's page, and the
page counted.

They run with every other check:

```sh
ci/check.sh --e2e
```

Or alone, from `app/`, once the game is built:

```sh
npm run build
npm run e2e
```

`walkthrough.spec.ts` is not one of them: it plays a whole chapter for the owner to
read, and only `npm run walkthrough -- <chapter>` runs it (`docs/dev/dev-environment.md`).

## The loop and its screenshots

`loop.spec.ts` walks the whole game once in each language. It opens the site
fresh on the welcome page, starts playing into the story's opening, makes a
wizard, reads the story page at the
gate and the first lesson, short as a new game reads it (D379), sees the first
step of the screen's guide, fails
the gate once, sees the first step of the guide of a failed run and skips it,
asks for a hint, wins, goes on to the next lesson, and opens the map and the
settings. It walks as a new child does, so it turns the later steps of the
guide on (below).

At each step it saves a screenshot. They are for a person to look at: the
test already checks what each step shows. They land in `shots/`, one folder
per language, numbered in the order they were taken:

```
app/e2e/shots/en/01-welcome.png
app/e2e/shots/en/02-opening.png
...
app/e2e/shots/es/18-settings.png
```

Git ignores the folder. Each run of the loop replaces it, so the shots are
always of the code that was just tested.

`published.spec.ts` plays the game as it is published (D328, D329): the
built files served plain, with no header of the game's, under the name
`kydux.kidux.org`, which the browser is told to find on this machine. It
checks that the page isolates itself, the notice about the cookies and its
two answers, on the game's page and over the welcome page, what is counted,
and that the tester's mode is not there (D335). It answers Google's and GoatCounter's
addresses itself, so nothing leaves the machine. It runs in the full
Chromium (`channel: 'chromium'`), since the headless shell does not take a
plain `http` address under a name for a secure one.

`helpers.ts` is not a test. It gives a test a wizard before the game loads,
for the tests of what comes after the creator.

A game reads its lessons short where nothing says long (D379): every lesson opens as
its short form at its own address (D392). A spec that reads such a lesson whole
there calls `readLessonsLong` from `helpers.ts`, which makes the game it loads read long;
`lesson.spec.ts` does it for each of its tests. `replies.spec.ts` plays new games in
Spanish, and in English where a test says so: the short form and the whole lesson, the
lengths, a lesson's reply behind the answer's button and read in its window, with its link
to the lesson's page (D380, D406), the reply to a name written alone (D389), the replies
of chapters 3 to 5, a level to fix run as given and osto's own sentence (D392 to D396),
the lesson and the screen's help offered to a child stuck, the help's questions, and then
the hint (D383, D385, D391). `walkthrough.spec.ts` plays the game as a new game is, short.

While a screen loads, a child who has begun reads tips, and a slow load holds the
screen for a tip's ten seconds (D214). So the tips are off in every page a spec
opens: `playwright.config.ts` sets the key `kydux.tips-off` in the browser's
storage, and `seedWizard` sets it too, for a context a spec makes itself.
`waiting.spec.ts` alone turns them on, with `seedWizard(page, wizard, { tips:
true })` and an empty `storageState`.

The screen's guide has later steps, which a failed run opens in a game that
has not seen them (D376, D377, D390). The specs fail runs on purpose, so these steps
are off in every page a spec opens too: `playwright.config.ts` sets the key
`kydux.guides-off` in the browser's storage, and `seedWizard` sets it, unless
it is called with `{ guides: true }`. The first guide does not read the key, and
nor does the screen's help, which a child asks for (D391).

The same key keeps a lesson's reply's window from opening by itself (D407): a spec
that fails runs on purpose would find the screen dimmed under a window at each new
reply. A spec that reads a reply opens its window with the button under the answer,
*See the help again*, and closes it with Escape before it runs again.
`reply-window.spec.ts` takes the key away and checks the window in each of its cases:
a first reply opens it, with its heading, lit with the answer and the rest dimmed; it
closes by its button, by Escape and by a click outside it, which does nothing else;
the same failure again leaves it closed, and the third opens it with the lesson and the
screen's help; another failure opens it; a level not won yet lights the goals too; a
level to fix run as given says so; another language draws it again, open; at 1024 by
700 the longest reply is read to its end; a run that nothing answers opens nothing; and
in a new game the guide comes first. It saves a screenshot of each case in
`shots/window/`.
`later-guides.spec.ts` turns them on and checks each: the four steps of a new
game's first failed run, the goals' step at its second failed run in a row that
nothing answers, the two lists' steps at a name that does not exist, a game
begun before them, and the answer that says who has a method. It saves
a screenshot of each step in `shots/guides/`. `loop.spec.ts` turns them on
for its walk. `guide.spec.ts` walks the first guide's five steps.

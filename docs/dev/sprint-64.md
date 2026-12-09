# Sprint 64 — The guide tells later what a child needs later, and an answer says whose a method is

Planned 2026-12-01 on `main` at `0ec6c570` (version 0.3.0, published). The owner asked
for it in three parts:

- *la primera vez que un niño que está jugando (en una partida nueva, en partidas ya
  creadas no debemos hacerlo) y falla (es decir, ejecuta y no logra los objetivos)
  debería mostrarse un tutorial indicando varias cosas: que la próxima vez que presione
  ejecutar, se resetea el nivel y empieza desde el principio, así que puede corregir su
  código para lograr el objetivo; que también puede resetearlo con "reiniciar" o volver
  al código original con Original. Y que tiene el slider para ver toda la ejecución de
  su programa paso a paso y saber dónde ha habido problemas. Se puede hacer como un
  tutorial igual que el que se hace al principio enseñando los elementos de la pantalla.
  Y si estos elementos se enseñan en ese tutorial inicial, los quitamos de ahí. Así
  reducimos la cantidad de información al principio y damos la información más
  proactivamente.*
- *la primera vez que un niño intenta usar un objeto que no existe, se le lanza un
  tutorial explicando la zona de lo que tienes y lo que no tienes pero puedes encontrar.
  Así antes de eso no se cuenta y reducimos la cantidad de información inicial.* And,
  the same day: *si lo que ponen no se llama key sino cualquier nombre (porque las
  variables pueden tener cualquier nombre) también hay que avisar de lo que se tiene y
  lo que se puede buscar.*
- *el error que se diga cuando un niño intenta usar un método sobre un objeto y ese
  objeto no tiene ese método, si ese método es un método válido de otro objeto, el
  mensaje debe decir "has intentado usar XX sobre YY, pero YY no tiene ese método. Ese
  método está en A, B, C" (donde A, B, y C son cosas que tienes o que puedes tener).*

**Where it is today**

- The screen's guide (D68, `app/src/ui/guide.ts`) is one list of nine steps,
  `GUIDE_STEPS`: `scene`, `goals`, `editor`, `lists` (D375), `run` (which lights *Run* and
  *Restart* and tells both), `notebook`, `hint`, `about`, `method`. The course's first
  level opens it once, the first time (`Progress.guided`, D258), and that level's card
  plays it again (D248). `openGuide(root, text, hooks)` walks `GUIDE_STEPS`, a constant of
  the module; `app/src/main.ts` gives `loadGuide` to the first level alone;
  `tools/i18n_check.py` (`check_guide`) holds `content/guide/text.<lang>.json` to
  `GUIDE_STEPS`, in order.
- Nothing tells a child what a failed run leaves them with: that *Run* starts the level
  again, what *Restart* and *Original* (D351) are for, that the bar under the scene
  shows the run step by step. The two lists over the editor (D346, D375) are told in the
  first guide, before the child has written a word.
- A member an object lacks is answered by the world (`world/kydux_world/explain.py`) as
  `unknown_action {object, name, suggestion?}` for an object of the game (*`wizard` no
  tiene ningún método llamado `opn`.*), with the object's own name in the world
  (`_k_child_name`: `key` for a key the child kept as `k`), and as `no_attribute {name}`
  for any other value (a list, a number), with no object. Two members have answers of
  their own, asked of the wizard alone (D349, part 2): `reveal` (`reveal_of_wizard`,
  `reveal_of_wizard_kept`) and `open` (`open_of_wizard`, which says *es un método de la
  puerta* in a level with no door too).
- The page knows what a program has and what it can find: `heldObjects`, `keptObjects`,
  `roleOf`, `allows` (`app/src/ui/notebook.ts`), `readVariables` and `searchWord`
  (`app/src/editor/variables.ts`), and the table of every role's members
  (`ApiTable`, `loadApiTable`). The lists over the editor are drawn from them.

**What was tried before planning**

- The later guides, on the owner's development server with the guide's own code and the
  final Spanish words, at `the-hidden-key` after a failed run: the four steps of a
  failed run and the two of a name that does not exist. The step of what the program
  has lights the box *Tienes* alone: lit with the answer's card, its arrow crossed the
  editor.
- The world's answers of today, run by hand: any name that does not exist (`llave`,
  `mi_cosa`, `puerta`, `mago`, `pasos`, `wizzard`) is `unknown_name`; a search word
  (`key.reveal()`) is `search_word` or `search_word_kept`. `xs = wizard.find_all("broom")`
  and `xs.reveal()`, `pasos = 3` and `pasos.move_up()`, and `"hola".open()` are
  `no_attribute` with the name alone; `k = wizard.find_nearest("key")` and `k.open()` is
  `unknown_action` with object `key`; `for x in xs: x.move_up()` gives object `broom_1`.
- Who has a member, computed in the page on real levels with the functions named above:

  | level | the program writes | in *Tienes* | lists | in *Por encontrar* |
  | --- | --- | --- | --- | --- |
  | `the-gate` | `wizard.open()` | | | |
  | `the-hidden-key` | `wizard.reveal()` | `door` | | `key` |
  | `the-hidden-key` | `k = wizard.find_nearest("key")`, `wizard.reveal()` | `door`, `k` | | |
  | `the-hidden-key` | …, `k.open()` | `door` | | |
  | `the-hidden-key` | …, `k.pick_up()`, `k.move_up()` | `wizard` | | |
  | `the-hidden-key` | …, `k.locked` | | | |
  | `the-fallen-book` | `treasure = wizard.find_nearest("book")`, `wizard.reveal(treasure)` | `treasure` | | |
  | `wennas-door` | `wizard.open()` | `door` | | |
  | `wennas-door` | `door.move_up(2)` | `wizard` | | |
  | `the-three-doors` | `wizard.open()` | | | `door` |
  | `the-three-doors` | `ds = wizard.find_all("door")`, `wizard.open()` | | `ds` | |
  | `the-brooms-in-the-straw` | `bs = wizard.find_all("broom")`, `wizard.untie()` | | `bs` | |
  | `the-nearest-broom` | `b = wizard.find_nearest("broom")`, `wizard.untie()` | `b` | | |
  | `the-opening-hole` | `wizard.open()` | `hole` (an attribute there) | | |
  | `past-the-teacher` | `dask.move_up()` | `wizard` | | |
  | `past-the-teacher` | `dask.say("hola")`, `wizard.can_see(dask)` | | | |

  A member's sort is the owner's: `open` is a method of a door and an attribute of a
  hole.
- Which failed runs the bar can show: at `the-hidden-key`, `key.reveal()` alone, and at
  `the-gate` a line with a parenthesis left open or `x = 1`, leave the bar disabled
  (nothing was played); `wizard.move_left(2)`, or a step before the failing line, leave
  it to drag. A first failed run is often one of the first sort.
- The specs: most open a level on an empty browser and fail a run (`hints`, `timeline`,
  `level`, `loop`, …). The tips are kept out of them by a key of the browser no setting
  shows (`TIPS_OFF`, D214), set for every page in `app/playwright.config.ts`.
- Gemini wrote the six later steps and the shortened `run` from the brief
  `tools/write/briefs/sprint-64-the-later-guides.md`; the designer corrected two (section 4).

## 1. Decisions taken here

In full in `docs/dev/architecture.md`.

- **D376 — The guide tells at a first failed run what a failed run needs, in a new game
  alone.** The first guide keeps seven steps. The first run of a new game that does not
  win opens four more over the screen as it stands: trying again, *Restart* and
  *Original*, the bar of the run, *Hint*. A game begun before them never sees them.
- **D377 — The two lists are told at the first name that does not exist, in every game.**
  A run that fails on a name the program does not have, whatever the name, or that is
  answered with who has a member (D378), opens the step of *Tienes* and, where the level
  shows it, the step of *Por encontrar*: once in a game, one begun before as a new one.
  They come after the steps of D376: when both are due the failed run's open, and these
  wait for the next run that fails so.
- **D378 — A member asked of an object that lacks it is answered with who has it.** When
  something the program has, or can find, has a member by that name, the answer is the
  owner's sentence: what was tried on what, and where that method is. It takes the place
  of the answers of `reveal` and `open` asked of the wizard (D349, part 2).

## 2. What is asked

### 2.1 The saved game keeps the later steps seen

`app/src/progress/store.ts`:

- `export const LATER_KEYS = ['again', 'restart', 'timeline', 'hint', 'have', 'to_find'] as const`
  and `export type LaterStep = (typeof LATER_KEYS)[number]`.
- `Progress.guides: LaterStep[]`: the later steps of the screen's guide this game has
  seen (D376, D377). `defaultProgress()` gives `guides: []`.
- `readProgress`: when the document holds a list under `guides`, the `LATER_KEYS` it
  names, in `LATER_KEYS`' order (anything else in it is dropped); when it holds none,
  the four of a failed run (`again`, `restart`, `timeline`, `hint`) if `guided === true`,
  and none otherwise. So a game that saw the first guide before this sprint never opens
  the failed run's steps, and sees `have` and `to_find` once, as a new game does; a new
  game is written with `guides: []` from its first save, and a game made but not yet at
  its first level counts as new. `PROGRESS_VERSION` stays.

`app/src/progress/progress.ts`: `laterSeen(): readonly LaterStep[]` and
`markLaterSeen(keys: readonly LaterStep[])`, which adds the keys the game lacks, as
`markGuided` is written.

### 2.2 The guide takes its steps

`app/src/ui/guide.ts`:

- `openGuide(root, text, steps, hooks)`: `steps: readonly GuideStep[]` takes the place
  of the module's constant in `place`, `show` and the *Next* button. A guide of one step
  shows no count (`#guide-count` hidden) and no *Skip* (`#guide-skip` hidden): its one
  button closes it. Nothing else of its look changes.
- `export const FIRST_STEPS: readonly GuideStep[]`, the first guide:

  | key | targets |
  | --- | --- |
  | `scene` | `#scene` |
  | `goals` | `.goals-slot` |
  | `editor` | `.editor` |
  | `run` | `#run` |
  | `notebook` | `#notebook-open`, `#notebook` |
  | `about` | `#about` |
  | `method` | none |

- `export const LATER_STEPS: readonly { key: LaterStep; targets: readonly string[] }[]`,
  in `LATER_KEYS`' order:

  | key | targets | shown only while |
  | --- | --- | --- |
  | `again` | `section.outcome`, `#run` | |
  | `restart` | `#restart`, `#original` | |
  | `timeline` | `#timeline` | the run can be looked at (`snapshot.canSeek`) |
  | `hint` | `#hint` | *Hint* is shown and enabled |
  | `have` | `#have` | |
  | `to_find` | `#to-find` | *Por encontrar* is shown (`#to-find` not hidden) |

- `export const NAME_KINDS = ['unknown_name', 'search_word', 'search_word_kept']`: the
  explanations of a name the program does not have.
- A pure function, under `guide.test.ts`:

  ```ts
  export interface LaterState {
    /** The run failed on a name the program does not have, or its answer says who has a member (D378). */
    name: boolean;
    seen: readonly LaterStep[];
    canSeek: boolean;
    hint: boolean;
    toFind: boolean;
  }
  export function laterStepsDue(state: LaterState): GuideStep[]
  ```

  The failed run's steps first: `again`, `restart`, `timeline` with `canSeek`, `hint` with
  `hint`, those not in `seen`; if any is left, they are the answer. Otherwise the lists':
  when `name`, `have` and, with `toFind`, `to_find`, those not in `seen`. An empty list
  when nothing is due. A step left out by its condition stays unseen and comes at a later
  failed run, alone if it is the last.
- `export const GUIDES_OFF = 'kydux.guides-off'` and `laterGuidesOff`, read once as the
  page opens, as `TIPS_OFF` is in `ui/waiting.ts` (D214): while the browser keeps `'1'`
  under that key no later guide opens and nothing is marked seen. It is for the specs,
  and no setting shows it. The first guide does not read it.

`tools/i18n_check.py`, `check_guide`: the steps of `content/guide/text.<lang>.json` are
`FIRST_STEPS`' keys followed by `LATER_STEPS`' keys, in order, read from `guide.ts` as
`GUIDE_STEPS` is read today; its messages and its docstring name both.

`app/src/main.ts`: every level is given `loadGuide: () => loadGuideText(currentLanguage())`,
and the level's parts gain `first: boolean`, true for the course's first level (the test
that decides `loadGuide` today).

### 2.3 The first guide, of seven steps

`app/src/ui/level.ts`: the first guide opens as today, where `parts.first` holds in the
place of `parts.loadGuide` (the opening of the level, and *Show me the screen* on the
card, D248): `showGuide` is given `FIRST_STEPS`, opens the notebook for its step, marks
`guided` at its close and goes on to the card. *Show me the screen* plays the first
guide alone; no button plays a later step again.

The words: `content/guide/text.es.json` and `text.en.json` are replaced by the two files
of section 4. `lists` leaves them; `run` is its first sentence alone, under a title that
names *Run* alone; `hint` keeps its words and stands among the later steps.

### 2.4 The later guides

`app/src/ui/level.ts`, in `render`, at the end of the block that shows a new outcome
(after `renderHints()` has shown *Hint* and `shownOutcome` is set), when all of these
hold:

- the outcome is new and not forced (`!force`), and its kind is `incomplete`,
  `too_many_ticks`, `interrupted`, `caught` or `error`: a run that ended and did not
  win. `won`, `way_won` and `failed` (Python did not start) open nothing, and a run the
  child stopped has no outcome;
- no guide is open (`!guiding`), no card is over the window
  (`shownCard?.open && shownCard.over === 'window'`), the screen is not destroyed, and
  `laterGuidesOff` is false;
- `laterStepsDue` gives at least one step, for `name`: the outcome is an error whose
  explanation's kind is one of `NAME_KINDS`, or whose answer is the owner's sentence of
  2.6 (the card's `elsewhere` answered for its `object` and `name`); `seen`: `progress.laterSeen()`; `canSeek`:
  `snapshot.canSeek`; `hint`: `!hint.hidden && !hint.disabled`; `toFind`: the section
  `#to-find` is in the page and not hidden.

Then the guide opens with those steps, through the same `showGuide` (made to take the
steps and what to do at its close): `guiding` is true from that moment, so *Run* and its
key do nothing and the goals' fold waits (D258); the notebook is not touched; words that
cannot be read open nothing and mark nothing. At its close, by *Next* on its last step,
*Skip* or Escape, `progress.markLaterSeen` takes the keys of the steps it was opened
with, and the editor takes the keys (`editor.focus()`).

The condition is asked once for each outcome, when it is first shown: a guide not opened
then (a card over the window) waits for the next failed run. Nothing of it is in a
lesson's code box, which has no such parts.

So, in a new game:

- the first failed run, whatever it failed on, opens *Try again*, *Restart and Original*,
  *Your program, step by step* and *The Hint button*, `1 of 4`; when that run played
  nothing (a line that cannot be read, a name wrong on the first line), the three
  others, and the bar's step comes alone at the first failed run that can be looked at;
- with those seen, the first failed run on a name the program does not have, or
  answered with who has a member, opens *What you have* in chapter 1, where *Por
  encontrar* is not shown, and *What you have* and *What to find* from `the-fallen-book`
  on; a game that saw the first in chapter 1 sees *What to find* alone at its first such
  run where the list shows.

In a game begun before this sprint, a failed run opens nothing, and the first run that
fails on a name or is answered with who has a member opens the lists' steps, as above.

### 2.5 The world says the name the program wrote

`world/kydux_world/explain.py`:

- The reading of the failing line that `_asked_index` does (the last frame of the
  child's code in the traceback, its line stripped of `for … in`, `if`, `elif`, `while`,
  `return` and the final colon, parsed, with the frame's names) becomes a helper both
  use, which gives the tree and the names, or None.
- `_written_receiver(error, code) -> str | None`: in that tree, the first `ast.Attribute`
  whose `attr` is `error.name` and whose value is an `ast.Name` naming, in the frame's
  names, the very object that failed (`names.get(id) is error.obj`); its `id`. None when
  the line cannot be read or writes no such name (`wizard.find_nearest("key").open()`,
  `"hola".open()`).
- `unknown_action`: `object` is the name the line wrote, and the object's own name
  (`_k_child_name`) when the helper gives none. `suggestion` as today.
- The generic `no_attribute` (the last `AttributeError` branch) gains `object` when the
  helper gives a name; `name` as today. The familiar's `NoAttribute` and
  `no_such_method` (D271) are untouched.
- `OTHERS_METHODS`, `_others_method` and the kinds `reveal_of_wizard`,
  `reveal_of_wizard_kept` and `open_of_wizard` leave the world: those lines are
  `unknown_action` of `wizard`. `first_kept`, `FINDS`, `_search_word`, the kinds
  `search_word` and `search_word_kept`, and the advice (`advice.py`) stay.

`world/tests/`: in `test_answers.py` the three tests of the kinds that leave hold the new
answers (`wennas-door` with `wrong/open_of_the_wizard.py`:
`unknown_action {object: "wizard", name: "open"}`; `the-fallen-book` with
`wrong/reveal_of_the_wizard.py` and with `wizard.reveal("book")`: the same of `reveal`).
New tests of the receiver, at `the-hidden-key` and `the-brooms-in-the-straw`:
`k = wizard.find_nearest("key")` then `k.open()` gives object `k`;
`wizard.find_nearest("key").open()` gives `key`; `for x in xs:` with `x.move_up()` gives
`x`; `xs.reveal()` and `pasos = 3` with `pasos.move_up()` give `no_attribute` with
`object` (`xs`, `pasos`); `"hola".open()` gives `no_attribute` with no `object`; a
receiver inside an `if` and a `while` line. Every other test that held a thing's own name
as the object of `unknown_action` follows the name written. The `wrong/` programs of the
levels stay as they are.

### 2.6 The page says whose the member is

A new module, `app/src/ui/elsewhere.ts`, pure, under `elsewhere.test.ts`:

```ts
/** Who has a member the program asked of an object that lacks it (D378). */
export interface Elsewhere {
  kind: 'action' | 'attribute';
  /** Names in *Tienes*: what the level gives, then the program's variables, as written. */
  have: string[];
  /** Variables that keep a list whose elements have it. */
  lists: string[];
  /** Kinds in *Por encontrar* whose things have it. */
  toFind: string[];
}
export function membersElsewhere(
  level: LevelJson, table: ApiTable, program: ProgramLists, receiver: string, name: string,
): Elsewhere | null
```

- A role has the member when it is not `position` and `allows(level.api, table, role, name)`.
- `have`: `heldObjects(level, table)` then `keptObjects(level, table, program)`, those
  whose role has it, the receiver left out by its name.
- `lists`: `program.declared` of sort `variable` with `thing` and `list`, whose
  `roleOf(thing, table)` has it. The receiver is not left out: a list is not its
  elements (`bs.untie()` is answered *each element of `bs`*).
- `toFind`: `program.toFind`, the kinds whose `roleOf(kind, table)` has it.
- The member's sort is read for each owner in its role's members (`table.roles[role]`,
  and `thing`'s for a thing's role that lacks it). When any owner has it as an action,
  `kind` is `action` and the three lists keep the owners that have it as an action;
  otherwise `kind` is `attribute`.
- Null when the three lists are empty.

`app/src/ui/outcome.ts`:

- `outcomeCard(different, own, elsewhere?)` and `outcomeText(outcome, different?, own?, elsewhere?)`,
  with `elsewhere: (object: string, name: string) => Elsewhere | null`, handed down to
  the error's case of `outcomeWords`.
- There, for an explanation of kind `unknown_action` or `no_attribute` whose params hold
  `object` and `name` as strings, when `elsewhere` is given and answers: the sentence is
  `error.method_elsewhere` or `error.attribute_elsewhere` (by `kind`), with `{name}`,
  `{object}` and `{owners}`, in the place of `explanationText`'s, with no suggestion
  after it; then, when `have` and `lists` are both empty, a space and
  `error.find_it_first`; then `error.line` as today. Otherwise the answer is today's.
- `{owners}`: the owners in the order `have`, `lists`, `toFind`; a name of `have` as
  `` `name` ``, a list as `error.owner_each` with `{list}`, a kind as `error.owner_found`
  with `{word}`: `searchWord(kind)`, the word in its quotes; joined by
  `new Intl.ListFormat(currentLanguage(), { type: 'conjunction' })`.
- The cases `reveal_of_wizard_kept`, `reveal_of_wizard` and `open_of_wizard` leave
  `explanationText`; their three keys leave `i18n/en.json` and `i18n/es.json`.

`app/src/ui/level.ts`: the screen keeps the code of the last run (`ranCode`, set in
`runCode`) and makes its card with
`(object, name) => membersElsewhere(loaded.level, parts.table, readVariables(ranCode ?? editor.getDoc(), loaded.level), object, name)`.
The answer is said again in the language of the moment at `relabel`, as every answer is.
A lesson's code box (`lessonrun.ts`) gives no `elsewhere`: its answers are today's.

A run answered so is one of those that open the lists' steps (2.4): its owners are the
names of those two boxes.

What a child reads, in Spanish:

| level, program | answer |
| --- | --- |
| `wennas-door`, `wizard.open()` | Has intentado usar `open` sobre `wizard`, pero `wizard` no tiene ese método. Ese método está en `door`. (línea 1) |
| `the-fallen-book`, `wrong/reveal_of_the_wizard.py` | Has intentado usar `reveal` sobre `wizard`, pero `wizard` no tiene ese método. Ese método está en `treasure`. (línea 2) |
| `the-hidden-key`, `wizard.reveal()` | Has intentado usar `reveal` sobre `wizard`, pero `wizard` no tiene ese método. Ese método está en `door` y lo que encuentres con `"key"`. (línea 1) |
| `the-three-doors`, `wizard.open()` | Has intentado usar `open` sobre `wizard`, pero `wizard` no tiene ese método. Ese método está en lo que encuentres con `"door"`. Primero encuéntralo y guárdalo en una variable; después, escribe esa variable delante del punto. (línea 1) |
| `the-brooms-in-the-straw`, `bs = wizard.find_all("broom")`, `bs.untie()` | Has intentado usar `untie` sobre `bs`, pero `bs` no tiene ese método. Ese método está en cada elemento de `bs`. (línea 2) |
| `the-hidden-key`, `k = wizard.find_nearest("key")`, `k.move_up()` | Has intentado usar `move_up` sobre `k`, pero `k` no tiene ese método. Ese método está en `wizard`. (línea 2) |
| `the-opening-hole`, `wizard.open` | Has intentado leer `open` de `wizard`, pero `wizard` no tiene ese atributo. Ese atributo está en `hole`. (línea 1) |
| `the-gate`, `wizard.open()` | `wizard` no tiene ningún método llamado `open`. (línea 1) |
| any level, `wizard.opn()` | today's, with its *¿Querías decir…?* where there is one |

### 2.7 The tests

- `app/src/progress/store.test.ts`: `guides` read from a document without it and
  `guided: true` (the four of a failed run), without it and not guided (none), with a list (kept, in
  `LATER_KEYS`' order, an unknown string and a non-string dropped), with something that
  is no list (as absent); `defaultProgress()` has none; and, through `progress` as that
  file's tests use it, `markLaterSeen` adds a key once and `laterSeen` reads it back.
- `app/src/ui/guide.test.ts`: `LATER_STEPS`' keys are `LATER_KEYS`; `laterStepsDue` for
  a first failed run (four), the same on a name (the same four), one that played nothing
  (three, then `timeline` alone; on a name, three, then `have`), and, with the four
  seen, a name in chapter 1 (`have`), a name where the list shows (`have`, `to_find`), a
  name with `have` seen and the list shown (`to_find` alone), a run with no name (none),
  everything seen (none).
- `app/src/ui/elsewhere.test.ts`: the rows of the table of "What was tried before
  planning", on the levels' own `level.json` and the table as `notebook.test.ts` has
  it; the receiver left out of `have`; a list as its own receiver; `position` never an
  owner; the hole's `open` an attribute, a door's a method.
- `app/src/ui/outcome.test.ts`: the test of *whose method reveal and open are* gives way
  to the sentences of 2.6 in both languages (owners of each sort, one, two and three
  joined, `find_it_first` only with nothing in `have` and `lists`, the attribute's
  sentence, the line after); with no `elsewhere`, and with one that answers null,
  today's words and suggestion.
- `app/e2e/helpers.ts`: `GUIDES_OFF`; `seedWizard`'s options gain `guides = false`, which
  sets the key or removes it as `tips` does its own. `app/playwright.config.ts` adds
  `{ name: GUIDES_OFF, value: '1' }` to the `localStorage` of `storageState`, with its
  comment. So every spec of today runs with the later guides off, as it was written.
- `app/e2e/guide.spec.ts`: `STEPS` of seven, `SHOWN = { notebook: 2, method: 0 }`,
  `n of 7`; the `lists` step's check and its shot leave.
- A new `app/e2e/later-guides.spec.ts`, English, each test on a game seeded with
  `seedWizard(page, MARTA, { guides: true })` unless it says otherwise:
  1. `the-hidden-key`, `wizard.move_left(2)`: the guide opens over the answer, `1 of 4`,
     steps `again` (two parts lit), `restart` (two), `timeline` (one), `hint` (one), each
     with its title; while it is open the editor's key for *Run* changes nothing; closed
     by its last button, the saved game holds the four in `guides` and `guided` as it
     was; a second failed run opens nothing. A shot of each step in
     `e2e/shots/guides/`.
  2. A game seeded with `guides: ['again', 'restart', 'timeline', 'hint']`, at
     `the-hidden-key`, `key.reveal()`, then `llave.reveal()` in a game of its own: each
     opens `have` then `to_find`, `1 of 2`, lighting `#have` and `#to-find`; skipped, both
     are kept as seen; the same run again opens nothing. Shots.
  3. The same seed at `the-gate`, `mago.move_right()`: `have` alone, with no count and no
     *Skip*. And at `wennas-door`, `wizard.open()`: `have` alone, under the sentence of
     2.6.
  4. A game seeded with `guides: ['again', 'restart', 'timeline', 'hint', 'have']` at
     `the-hidden-key`, `key.reveal()`: `to_find` alone.
  5. A new game at `the-gate`, `wizard.move_up(`: three steps (`again`, `restart`,
     `hint`), `1 of 3`; then `wizard.say("hola")`: `timeline` alone. In a game of its
     own, `mago.move_right()`: the same three, and no `have`; the same run again:
     `have` alone.
  6. A game begun before: seeded `{ version: 1, wizard, guided: true }` with the key
     removed, at `the-gate`: `wizard.move_up()` opens nothing, and the document read back
     by the page has the four; then `mago.move_right()` opens `have` alone, and the same
     run again opens nothing.
  7. With the key set (the config's state), a new game's failed run opens nothing and
     `guides` stays empty.
  8. `wennas-door`, `wizard.open()`, and `the-three-doors`, `wizard.open()`, in Spanish:
     the sentences of 2.6.
- `app/e2e/chapter-2.spec.ts` (the rows of `open_of_the_wizard.py` and
  `reveal_of_the_wizard.py`): the sentences of 2.6.
- `app/e2e/loop.spec.ts` removes the key, so that the walk is a new child's: after the
  wrong run at the gate the guide's first step (`again`) is shot (`fail-guide`) and the
  guide skipped, before the hint; any later guide the walk meets is skipped the same
  way.

### 2.8 What the owner will try

On the development server, `https://localhost:5173/play/`.

1. Start a new game from the start screen. The steps below need a game made after this
   sprint.
2. At the gate, the first guide has seven steps. It says nothing of *Reiniciar*, of
   *Pista* or of the lists.
3. Write `wizard.move_up()` and press *Ejecutar*. The run fails, and a guide of four
   steps opens: trying again, *Reiniciar* and *Original*, the bar, *Pista*.
4. Fail again. No guide opens.
5. Write `mago.move_right()` and run. One step opens, on the box *Tienes*. Run it again:
   nothing opens.
6. In chapter 2, at *La llave escondida*, write `llave.reveal()` and run. One step
   opens, on *Por encontrar*.
7. There, write `wizard.reveal()`. The answer says that `reveal` is in `door` and in
   what is found with `"key"`.
8. Start another new game, and make its first run `mago.move_right()`. The guide of the
   failed run opens, not the one of *Tienes*; run it again, and the step of *Tienes*
   opens.
9. Open a game made before today and fail a run with `wizard.move_up()`. No guide opens.
   Then run `mago.move_right()`: the step of *Tienes* opens, once. In a game that has
   not seen it, `wizard.open()` at *La puerta de Wenna* opens that step too, under the
   answer that says whose `open` is.

### 2.9 What is left out, and why

- **A familiar's missing method or attribute** (`no_such_method`, a familiar's
  `no_attribute`, D271): chapter 5 answers them in the lesson's own words.
- **A lesson's code box**: it has no lists and no saved game's level.
- **A receiver that is no plain name** (`wizard.find_all("broom").untie()` on a list): the
  answer has no name to say for it, and stays today's.
- **The wizard's position** (`wizard.x`): `position` is never an owner; the answer of
  `position` is D22's.
- **The tips** (D357): the tip of the two lists keeps its stop; a tip shows while a
  screen loads, never at an outcome.
- **A button that plays a later step again**: each is about a moment, and the tips and
  the lessons keep saying the same.

## 3. The pieces

One commit each, `64.<n>: …`, with `ci/check.sh` and the specs a piece touches green
before it, in a copy of the repository (the owner's server on port 5173 runs from the
main tree: no build and no world packed there). The whole `ci/check.sh --e2e` once, in a
copy, before the last commit.

1. **64.1 — The world says the name the program wrote** (2.5). `world/kydux_world/explain.py`,
   `world/tests/`. The page's cases and catalogue keys of the three kinds stay until
   64.2. Before the commit: `ci/check.sh`; by hand, the nine programs of 2.5 through
   `run_code`.
2. **64.2 — The answer says whose the member is** (2.6). `app/src/ui/elsewhere.ts` and its
   test, `outcome.ts` and its test, `level.ts`, `i18n/en.json`, `i18n/es.json` (the six
   keys of section 4 in, the three out), `app/e2e/chapter-2.spec.ts`. Before the commit:
   `ci/check.sh`, `chapter-2.spec.ts`, `level.spec.ts`.
3. **64.3 — The saved game keeps the later steps seen** (2.1) and the key of 2.2 for the
   specs: `store.ts`, `progress.ts`, their tests; `GUIDES_OFF` and `laterGuidesOff` in
   `guide.ts`; `app/e2e/helpers.ts`, `app/playwright.config.ts`. Before the commit:
   `ci/check.sh`, `start.spec.ts`, `map.spec.ts`.
4. **64.4 — The guide takes its steps, and the first guide has seven** (2.2, 2.3).
   `guide.ts`, `guide.test.ts`, `level.ts`, `main.ts`, `tools/i18n_check.py`,
   `content/guide/text.en.json` and `text.es.json` copied from
   `drafts/sprint-64-final/content/guide/`, `app/e2e/guide.spec.ts`. Before the commit:
   `ci/check.sh`, `guide.spec.ts`, `cards.spec.ts`, `lists.spec.ts`, `lesson.spec.ts`.
5. **64.5 — The later guides** (2.4). `level.ts`, `app/e2e/later-guides.spec.ts`,
   `app/e2e/loop.spec.ts`. Before the commit: `ci/check.sh`, the two specs,
   `hints.spec.ts`, `timeline.spec.ts`.
6. **64.6 — The documents, and the whole check.** In `docs/dev/architecture.md`, D68,
   D248, D349 and D375 say the present (the first guide's seven steps and the later
   ones; what the card plays again; part 2 of D349 as D378; the lists told by D377), and
   D376 to D378 name what was built where it differs in a name. `docs/dev/plan.md`,
   `docs/dev/dev-environment.md` (the sentence on the guide), `app/e2e/README.md` (the
   loop's steps, the new spec, the key). The whole `ci/check.sh --e2e` in a copy. The
   report in Spanish with pictures of this commit alone (the seven steps of the first
   guide, each later step, three answers of 2.6), and the prompt in English for the
   reviewer.

## 4. The texts, and Gemini

The guide's steps are Gemini's, from `tools/write/briefs/sprint-64-the-later-guides.md`,
read and corrected by the designer: the two files are
`drafts/sprint-64-final/content/guide/text.es.json` and `text.en.json`, to be copied as
they are (64.4). `scene`, `goals`, `editor`, `notebook`, `about`, `method` and `hint` are
today's words, character for character; `run` is today's first sentence. Two were
corrected: `have`, which said that a name not in the box does not exist (`print` and
`range` are not in it), says what the program has, and does not say what the run failed
on, which the answer above it says; `to_find` lost one exclamation.

| key | Spanish | English |
| --- | --- | --- |
| `run` | **El botón Ejecutar.** El botón *Ejecutar* hace que {el mago\|la maga} haga lo que dice el programa. | **The Run button.** The *Run* button makes the wizard do what the program says. |
| `again` | **Intentarlo de nuevo.** El programa aún no ha alcanzado los objetivos, ¡y eso le pasa a todo el mundo que escribe programas! El juego dice aquí lo que pasó. Cambia tu programa y pulsa *Ejecutar* de nuevo: cada vez que se pulsa, el nivel empieza desde el principio y el programa se ejecuta entero, desde su primera línea. | **Try again.** The program has not reached the goals yet, and that happens to everyone who writes programs! The game says here what happened. Change your program and press *Run* again: every time it is pressed, the level starts from the beginning and the program runs whole, from its first line. |
| `restart` | **Reiniciar y Original.** *Reiniciar* vuelve a poner el nivel como estaba al principio sin ejecutar nada, y deja tu programa tal como lo escribiste. *Original* recupera el programa con el que empezó el nivel y borra lo que has escrito, ¡pero pregunta antes de borrar! | **Restart and Original.** *Restart* puts the level back as it was at the start without running anything, and leaves the program exactly as you wrote it. *Original* brings back the program the level began with, erasing what you have written, but it asks before it erases! |
| `timeline` | **El programa, paso a paso.** Arrastrar esta barra muestra todo lo que hizo el programa, paso a paso, hacia delante y hacia atrás. ¡Úsala para encontrar el momento en el que pasó algo que no querías! | **Your program, step by step.** Dragging this bar shows everything the program did, step by step, forwards and backwards. Use it to find the moment where something happened that you did not want! |
| `hint` | **El botón Pista.** Después de un intento que no funcionó, el botón *Pista* te da una ayuda. Una pista cuesta una de las estrellas del nivel. | **The Hint button.** After a run that did not work, the *Hint* button gives you a clue. A clue costs one of the level's stars. |
| `have` | **Lo que tienes.** Esta caja muestra lo que tu programa tiene ahora mismo, cada cosa con su nombre: lo que no está aquí, tu programa todavía no lo tiene. Al hacer clic en un nombre, se escribe en tu programa. Escribe un punto después, y el editor te muestra lo que puede hacer, para elegir. | **What you have.** This box shows what your program has right now, each thing with its name: what is not here, your program does not have yet. Clicking a name writes it in your program. Type a dot after it, and the editor shows you what it can do, to choose from. |
| `to_find` | **Por encontrar.** Aquí está lo que el nivel tiene para que encuentres, que tu programa aún no tiene. Cada cosa muestra su palabra entre comillas, y al hacer clic en una, se escribe en tu programa. Encuéntrala con esa palabra y guárdala en una variable con un nombre que elijas; a partir de entonces estará en *Tienes* con ese nombre, y tu programa podrá usarla. | **What to find.** Here is what the level holds for you to find, that your program does not have yet. Each one shows its word in quotes, and clicking one writes it in your program. Find it with that word and keep it in a variable with a name you choose; from then on it is in *You have* under that name, and your program can use it. |

The answer's sentences are the designer's, too small to brief; the first is the owner's
own, and the closing one is the sentence of `error.reveal_of_wizard`, which the owner
corrected on 2026-11-25. They go in `i18n/en.json` and `i18n/es.json`, under `error`:

| key | Spanish | English |
| --- | --- | --- |
| `method_elsewhere` | Has intentado usar \`{name}\` sobre \`{object}\`, pero \`{object}\` no tiene ese método. Ese método está en {owners}. | You tried to use \`{name}\` on \`{object}\`, but \`{object}\` does not have that method. That method belongs to {owners}. |
| `attribute_elsewhere` | Has intentado leer \`{name}\` de \`{object}\`, pero \`{object}\` no tiene ese atributo. Ese atributo está en {owners}. | You tried to read \`{name}\` from \`{object}\`, but \`{object}\` does not have that attribute. That attribute belongs to {owners}. |
| `owner_each` | cada elemento de \`{list}\` | each element of \`{list}\` |
| `owner_found` | lo que encuentres con \`{word}\` | what you find with \`{word}\` |
| `find_it_first` | Primero encuéntralo y guárdalo en una variable; después, escribe esa variable delante del punto. | First find it and keep it in a variable; then write that variable before the dot. |

The keys that leave `error`: `reveal_of_wizard_kept`, `reveal_of_wizard`, `open_of_wizard`.

## 5. The prompt for CLAUDE-programmer

The owner clears the programmer's context (`/clear`) before giving it.

```
You are CLAUDE-programmer of Kydux (/home/other/Projects/kydux). Build sprint 64.

What the sprint is: the screen's guide tells later what a child needs later. The first
guide keeps seven steps; the first failed run of a new game opens the steps of trying
again, Restart and Original, the bar of the run and Hint, which a game begun before
never sees; after them, in every game, the first name a program does not have, or the
first member answered with who has it, opens the steps of the two lists, once. And a
member asked of an object that lacks it is answered with who has it, among what the
program has and what it can find.

Build on the last commit of main as you find it.

Read first: CLAUDE.md, .claude/working-model.md, docs/dev/README.md,
docs/dev/sprint-64.md (this plan, whole: it leaves nothing for you to design, and its
section 3 is the order of the work), and in docs/dev/architecture.md D376, D377 and
D378, with D22, D68, D214, D248, D258, D346, D349, D351 and D375, which they stand on.
Then your memory notes kydux-sprint-63-state, kydux-checks-per-piece,
kydux-report-images-current, kydux-no-co-authored-by, kydux-docs-present-tense,
kydux-commit-by-path-shared-tree and kydux-dev-server-build. Then the code:
world/kydux_world/explain.py and world/tests/test_answers.py; app/src/ui/guide.ts,
level.ts, outcome.ts and notebook.ts; app/src/editor/variables.ts;
app/src/progress/store.ts and progress.ts; app/src/main.ts (where loadGuide is given);
tools/i18n_check.py (check_guide); app/e2e/helpers.ts, guide.spec.ts and
playwright.config.ts.

Build the 6 pieces of section 3 in order, one commit each (64.1 to 64.6), by path
(git commit -m ... -- <files>), with no Co-Authored-By line nor any other attribution.
The guide's words are written: copy drafts/sprint-64-final/content/guide/text.es.json
and text.en.json as they are; the answer's sentences are in the plan's section 4.

Limits: nothing is pushed, no timer is set, nothing is published or deployed. The
owner's server on port 5173 is never stopped, and nothing is built or packed in the main
tree's app/ while it runs: ci/check.sh and the specs run in a copy of the repository,
and the whole ci/check.sh --e2e runs once, in a copy, before the last commit. nginx is
never touched. Never run a formatter over app/. No look of the game changes but what
the plan names.

What decides: the plan. Where the plan does not say, or where the code contradicts it,
stop and ask the owner; what the owner decides differently becomes a decision from D379
on, written in docs/dev/architecture.md.

Hand over in Spanish: what was built, piece by piece with its commit; the pictures of
the last commit alone (the first guide's seven steps, each later step, three answers
that say whose a method is), by their full paths; what the owner can try (the plan's
2.8); what was left and why. Then the prompt in English for CLAUDE-designer to review
the sprint, and whether to clear each agent's context before it.
```

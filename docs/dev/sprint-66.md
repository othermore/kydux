# Sprint 66 — A name written alone, a first guide of five steps, and the screen's help

Planned 2026-12-02 on `main` at `01b36b59` (sprint 65 built, reviewed and tried by the
owner; sprints 64 and 65 not released). The owner tried the pilot of sprint 65 and
accepted it (*Por lo demás todo está bien*), with three things asked of the game:

- *Hagamos un caso para cuando el niño escribe un objeto sin método (wizard, por
  ejemplo), explicar que wizard es un objeto y para que la instrucción haga algo, debes
  poner detrás un punto y el método que quieres ejecutar... o un texto más o menos
  similar.*
- *El tutorial inicial también se podría acortar más. Podríamos quitar objetivos y
  tarjeta de nivel, y decirlos al segundo fallo (que no sea un fallo concreto) en plan
  "¿no sabes lo que hacer?" Revisa el panel de objetivos y la tarjeta del nivel, e
  indicamos donde se puede pinchar para verlos.*
- *Y además en el error general de cuando se atasca tras muchos intentos, podríamos
  tener un mecanismo para, además de poder repasar la lección, poder ver las cosas
  fundamentales otra vez (el tutorial: no sabes que hacer -> objetivos y panel, tu
  programa falla -> slider para ver donde, no sabes que usar -> lo que tienes, no sabes
  cómo usarlo -> cuaderno).*

And on who builds them: *estas cosas puedes hacerlas tú o mandarlas al programador junto
con el sprint siguiente que era la otra prueba que íbamos a hacer antes de implementar
todos los capítulos.* This sprint is these three things. The other trial, the start
cards made shorter in chapters 1 and 2, is texts alone: the designer briefs them, the
owner corrects them on a document, and they enter `content/` with no code (2.8).

**Where it is today**

- **A name alone.** A line that is only `wizard` is Python that runs and does nothing.
  The run ends with *todavía no* and no reply: none of the nine checks of
  `world/kydux_world/replies.py` (D382) sees it, and no lesson answers it.
- **The first guide.** `FIRST_STEPS` of `app/src/ui/guide.ts` has seven steps: `scene`,
  `goals`, `editor`, `run`, `notebook`, `about`, `method`. The later steps,
  `LATER_STEPS`, are `again`, `restart`, `timeline`, `hint` (a new game's first failed
  run, D376) and `have`, `to_find` (the first name the program does not have, D377);
  `laterStepsDue` picks them, `app/src/ui/level.ts` (`showLater`) opens them, and
  `progress.laterSeen()` keeps the ones seen (`LATER_KEYS` of
  `app/src/progress/store.ts`).
- **A child stuck.** `app/src/ui/stuck.ts` counts what the last failed runs of a level
  failed on; `judgeStuck` of `level.ts` asks `stuckOffer` and hands the answer's card
  (`app/src/ui/outcome.ts`, `offer`) the lesson's address after two failed runs in a row
  that nothing answers or three on the same thing, and the hint's sentence after three
  that nothing answers (D383, D385). The box is `#outcome-stuck`, with `a#stuck-lesson`
  and `p#stuck-hint`.

## 1. Decisions taken here

Written whole in `docs/dev/architecture.md`; in short:

- **D389 — A name written alone is told apart, and its lesson answers it.** A tenth
  check, `bare_object`, asked second: a statement that is only a name the level gives,
  in a run that ended on no error. Two replies named `alone`: the first lesson's, in its
  own level and in its words; the second lesson's, from its level to the course's end,
  in the owner's words.
- **D390 — The first guide is five steps, and the goals and the level's card are told to
  a child who does not know what to do.** `goals` and `about` leave `FIRST_STEPS`; one
  later step, `lost`, lights the goals box and `?`, and opens once in a game, at the
  second failed run in a row that nothing answers.
- **D391 — A child stuck is offered the screen's help too: four questions.** Under the
  lesson's link, *¿Repasamos la pantalla?* opens `HELP_STEPS`: `lost`, `where`, `which`,
  `how`, each titled with the question a child stuck may be asking.

The next free decision is D392.

## 2. What is asked

### 2.1 The tenth check, `bare_object` (D389)

In `world/kydux_world/replies.py`, `checks()` gains the check, appended right after
`empty_program` and before `spell_said`:

- It holds when `error is None`, the program's tree could be read, and some statement of
  the tree, at any depth (`ast.walk`), is an `ast.Expr` whose value is an `ast.Name`
  whose `id` is in `given` and not in `bound`, where `given` is `{"wizard",
  *level.ids()}` and `bound` is `_bound(tree)`, the two sets the check `bare_word`
  already makes: they are made once and both checks read them.
- Its name is `bare_object`, so its signal is `new:bare_object`.
- It reads the tree alone: no line's text, no event of the run.

What it does not hold for: `wizard.move_down` with no parentheses (an attribute, which
`error:not_called` answers); a name the program made, written alone (`pasos = 3` and
then `pasos`); a name the level does not give and the program did not make (it is an
error, which the explanations answer); a run that ended on any error, whatever its
line.

The module's docstring and the function's say ten checks and name this one in its
place; `world/tests/test_replies.py` does too.

### 2.2 The two replies `alone`

- `content/lessons/what-a-program-is/lesson.json` gains, last in `replies`:
  `{"id": "alone", "when": ["new:bare_object"], "page": 2}`. With no `*`, it holds in the
  lesson's own level, the gate.
- `content/lessons/objects-and-actions/lesson.json` gains, last in `replies`:
  `{"id": "alone", "when": ["new:bare_object*"], "page": 2}`. With the `*`, it holds from
  the corridor to the course's end.
- The four files `replies.es.json` and `replies.en.json` of the two lessons are copied
  from `drafts/sprint-66-final/content/lessons/<id>/`: each is the file of today with
  `alone` added last, with its code (`wizard.move_right()` in the first,
  `wizard.move_down()` in the second).
- Two wrong programs, each told in its level's `wrong/replies.json`:
  - `content/levels/the-gate/wrong/name_alone.py`, the one line `wizard`:
    `"name_alone": "what-a-program-is/alone"`.
  - `content/levels/the-corridor/wrong/name_alone.py`, the two lines
    `wizard.move_down()` and `wizard`: `"name_alone": "objects-and-actions/alone"`.

The order of D381 stands: `new` is read first, so a program with a name alone that also
walks into a wall is answered with `alone`, and with the wall's reply once the line is
mended.

### 2.3 The first guide's five steps, and the step `lost` (D390)

In `app/src/ui/guide.ts`:

- `FIRST_STEPS` is `scene`, `editor`, `run`, `notebook`, `method`, each with the targets
  it has today.
- `LATER_STEPS` gains `{ key: 'lost', targets: ['.goals-slot', '#about'] }` after `hint`
  and before `have`.
- `LaterState` gains `lost: boolean`: the run shown failed on nothing the game answers,
  and it is the second such run in a row or a later one.
- `laterStepsDue`: the failed run's steps are the four of today, picked as today, and
  then `lost` where `state.lost` holds and it is not seen. Where any of the five is due
  they are returned, in that order; the lists' steps are picked as today where none is.

In `app/src/progress/store.ts`: `LATER_KEYS` is `again`, `restart`, `timeline`, `hint`,
`lost`, `have`, `to_find`, and `FAILED_RUN_KEYS` has `lost` too, so a game that saw the
first guide and keeps no list has seen it. A game that keeps a list without `lost` (one
played since sprint 64) sees the step once, as a new game does.

In `app/src/ui/stuck.ts`, a pure function beside `stuckOffer`:

```ts
/** Whether a run shows a child who does not know what to do (D390): it failed on
 * nothing the game answers, and it is the second such run in a row or a later one. */
export function lostAt(stuck: Stuck | undefined, failure: string | null | undefined): boolean {
  return failure === 'none' && stuck?.on === 'none' && stuck.runs >= 2;
}
```

In `app/src/ui/level.ts`: `judgeStuck` already has the run's `failure` and the count
after it; it keeps `lostAt(stuck, failure)` for the run it judged (false for a run that
won, and for a run it does not judge), and `showLater`, which `render` calls right
after it for the same snapshot, gives it to `laterStepsDue` as `lost`. Nothing is
counted twice: `showLater` reads what `judgeStuck` kept and never asks `stuckAfter`.
The rest of `showLater` stands as it is: the kinds of run, the guide not opened while
another is up or over what covers the level, the specs' key, the steps marked seen at
the close, the editor's focus and `seeGoals()`.

What follows from it, and is wanted:

- At a new game's second failed run in a row that nothing answers, the guide opens with
  `lost` alone, so with no count and no *Skip*, or after `timeline` or `hint` where one
  of them is still to be seen. The card under it offers the lesson at that same run
  (D383), and the screen's help (2.4).
- A run with a reply, a run answered by the game's own sentence for an error, and a run
  the child stopped do not open it: their `failure` is not `'none'`.
- A level whose lessons do not reply (chapters 3 to 5) counts nothing, so `lost` does
  not open there. It comes with those chapters' replies.
- The guide does not open the goals box: it lights `.goals-slot` as it stands, open or
  folded to its heading (D227).

`content/guide/text.es.json` and `text.en.json` are copied whole from
`drafts/sprint-66-final/content/guide/`. Their steps, in order: `scene`, `editor`, `run`,
`notebook`, `method`, `again`, `restart`, `timeline`, `hint`, `lost`, `have`, `to_find`,
`where`, `which`, `how`. `goals` and `about` are not there; every step kept has the words
it has on `main`.

`tools/i18n_check.py` (`check_guide`) holds the files to the keys of `FIRST_STEPS`, then
`LATER_STEPS`, then those of `HELP_STEPS` (2.4) that are not already listed, in that
order; its docstring and its finding name the three lists.

### 2.4 The screen's help (D391)

In `app/src/ui/guide.ts`, a third list and what picks from it:

```ts
/** The screen's help (D391), asked for by a child stuck: four questions, each with the
 * part of the screen that answers it. */
export const HELP_STEPS: readonly GuideStep[] = [
  { key: 'lost', targets: ['.goals-slot', '#about'] },
  { key: 'where', targets: ['#timeline'] },
  { key: 'which', targets: ['#have', '#to-find'] },
  // The button that opens the notebook, and its panel, opened for the step.
  { key: 'how', targets: ['#notebook-open', '#notebook'] },
];

/** The help's steps at a run: the bar's is told only while the run can be looked at. */
export function helpSteps(canSeek: boolean): GuideStep[] {
  return HELP_STEPS.filter((step) => step.key !== 'where' || canSeek);
}
```

`lost` has one set of targets: `LATER_STEPS` and `HELP_STEPS` do not write it twice (one
constant, or the later list's entry read from the help's). A step's key need not be a
`LaterStep`: `GuideStep.key` and the guide's words are read by key as today.

In `app/src/ui/outcome.ts`, the stuck box gains a button between the lesson's link and
the hint's sentence:

- `button#stuck-screen`, `type="button"`, with the text `t('stuck.screen')`. It is drawn
  wherever `a#stuck-lesson` is drawn and never without it: the offer is one, and
  `stuckOffer` does not change.
- It looks as the lesson's link looks: the same colour, underline and size, no border
  and no background, with the focus ring a button of the game has. The two stand side
  by side in `.outcome-stuck`, which wraps them under each other where the card is
  narrow, as it wraps the hint's sentence today.
- Its click calls what the level's screen gave the card for it (a callback among the
  card's parts, or a function of the offer: the programmer's choice). It folds with the
  card as the box does (D387).

In `app/src/ui/level.ts`, the click opens the help with `showGuide`:

- Its steps are `helpSteps(controller.snapshot.canSeek)`.
- The notebook opens for `how` as it opens for `notebook`, and closes after it if the
  guide opened it: `showGuide`'s `onStep` treats the two keys alike.
- Closed, however it closes: `progress.markLaterSeen(['lost'])`, `editor.focus()` and
  `seeGoals()`.
- It does not open while a guide is up (`showGuide` returns). It does not read
  `laterGuidesOff`: the child asked for it.
- It opens as many times as the button is pressed; the help has its count and *Skip*
  (three or four steps).

`which` lights `#have`, and `#to-find` where the level shows it: the guide leaves out a
target that is hidden, as it does today.

### 2.5 The texts of the screen

One key in `i18n/es.json` and `i18n/en.json`, beside `stuck.lesson`:

| key | es | en |
| --- | --- | --- |
| `stuck.screen` | ¿Repasamos la pantalla? | Shall we go over the screen? |

The guide's words and the replies' are content (section 4).

### 2.6 The tests

**World, `world/tests/test_replies.py`** (the heading says ten checks):

- `wizard` alone, in the gate: `checks` gives `bare_object`; the answer is
  `what-a-program-is/alone`.
- `wizard.move_down()` and then `wizard`, in the corridor: the answer is
  `objects-and-actions/alone`.
- A level of chapter 2 run with a program that ends on no error and has a line that is
  only `wizard`: `objects-and-actions/alone`. The same with the line inside a `for` or
  an `if`, in a level played after those are taught.
- A level that gives a name of its own (`Level.ids()` not empty), with that name alone
  on a line: `bare_object`.
- Not `bare_object`: the empty program (which stays `empty_program`); `wizard.move_down`
  with no parentheses; `pasos = 3` and then `pasos`; `wizard` on one line and a method
  the wizard does not have on the next (the answer is the error's,
  `objects-and-actions/notebook`).
- `bare_object` comes second in what `checks` returns, after `empty_program` and before
  every other check, in a program that holds for it and for a later check (a spell's
  name said with `say`, and a line that is only `wizard`).
- The test that every wrong program brings what its `wrong/replies.json` says covers the
  two new ones.

**Unit tests of the page:**

- `app/src/ui/guide.test.ts`: `FIRST_STEPS` is the five keys; `laterStepsDue` returns
  `lost` alone where the four are seen and `state.lost` holds; nothing where `lost` is
  seen; `timeline` and then `lost` where the bar's step is still to be seen and can be
  told; no `lost` where `state.lost` is false; the lists' steps as today where none of
  the five is due. `helpSteps(true)` is the four keys and `helpSteps(false)` leaves out
  `where`.
- `app/src/ui/stuck.test.ts`: `lostAt` is true for `{on: 'none', runs: 2}` and `3` with
  the failure `'none'`; false at one run, for a count on a reply, for a failure that is
  a reply's or `own:…`, for `null` (a run stopped) and with no count.
- `app/src/progress/store.test.ts`: `LATER_KEYS` in its order; a guided game with no
  list has seen `lost`; a game whose list lacks `lost` has not.
- `app/src/ui/outcome.test.ts`: an offer draws `#stuck-screen` after `#stuck-lesson` and
  before `#stuck-hint`; its click calls what the card was given; no offer, no button.

**Specs, in Spanish unless said:**

- `app/e2e/guide.spec.ts`: the first guide walks `scene`, `editor`, `run`, `notebook`,
  `method`, with the count of five; no step lights `.goals-slot` or `#about` alone.
- `app/e2e/later-guides.spec.ts`:
  - a new game in the corridor, the program one step short run twice: the first run
    opens the failed run's steps as today; the second opens `lost` alone, titled *¿No
    sabes qué hacer?*, with `.goals-slot` and `#about` lit (`data-shown` is 2), no count
    and no *Skip*; closed, the card shows `#stuck-lesson` and `#stuck-screen`; a third
    run opens no guide;
  - a second failed run that a reply answers (a method with no parentheses, twice) opens
    no `lost`;
  - an unanswered run, then a run with a reply, then an unanswered run: no `lost` (the
    count began again), and it opens at the next unanswered run;
  - a game begun before the later steps (guided, no list) never sees `lost`;
  - with the specs' key, nothing opens and `lost` is not seen.
- `app/e2e/replies.spec.ts`:
  - the gate, `wizard` alone: the reply titled *Nombre escrito solo*, with its code; in
    English, *Name written alone*;
  - the corridor, `wizard.move_down()` and `wizard`: *Objeto solo*; in English, *Object
    alone*;
  - a child stuck: `#stuck-screen` reads *¿Repasamos la pantalla?* (*Shall we go over the
    screen?* in English), stands between the lesson's link and the hint's sentence, and
    is hidden with the card folded;
  - its click opens the guide at `lost`, with the count of four; *Next* walks *¿Tu
    programa falla?* (the bar lit), *¿No sabes qué usar?* (`#have` lit) and *¿No sabes
    cómo usarlo?* (the notebook open and lit); closed, the notebook is as it was, the
    editor has the keys, and the button opens it again;
  - with the specs' key set, the button still opens the help; opened and closed in a
    game that had not seen `lost`, a later second unanswered run opens no guide;
  - after a run that played nothing (Python could not read it three times, which offers
    the lesson with `canSeek` false), the help has three steps and no `where`.

**The i18n check:** its own tests, where `check_guide` has any, hold the three lists.

**The whole check:** `ci/check.sh --e2e` once, in a copy, before the last commit.

### 2.7 What the owner will try

1. A new game: the guide before the gate has five steps, and none is about the goals or
   the button `?`.
2. At the gate, the program `wizard` alone: the answer's card says *Nombre escrito solo*
   and shows `wizard.move_right()`.
3. At the corridor, a line that is only `wizard`: *Objeto solo*.
4. At the corridor, a program one step short, run twice: at the second run the guide
   asks *¿No sabes qué hacer?* over the goals and `?`, and the card offers *¿Repasamos la
   lección?* and *¿Repasamos la pantalla?*.
5. *¿Repasamos la pantalla?*: the four questions, each over its part; pressed again, it
   opens again.
6. The owner's own game, played since sprint 64: it sees *¿No sabes qué hacer?* once,
   as a new game does.

### 2.8 What is left out, and why

- **The start cards made shorter in chapters 1 and 2.** They are the second trial the
  owner asked for before every chapter has both. They are texts alone, the `intro` of
  each level's `text.<lang>.json`: CLAUDE-designer briefs them, the owner corrects them
  on a document, and they are committed by the designer. No piece of this sprint
  touches a level's text.
- **The help where the lessons do not reply.** Chapters 3 to 5 count no failed run, so
  they offer neither the lesson nor the help; both come with their replies.
- **The help from anywhere else on the screen**: a button of its own, or the settings.
  The owner asked for it where the child is found stuck.
- **A check for `wizard.` with nothing after the dot.** Python cannot read it, and
  `objects-and-actions/shape` answers it in the corridor.
- **The four readings of `replies.py` noted at the review of sprint 65** (a search
  word's name kept in a variable of the same name, and its like): they are mended with
  chapters 3 to 5.

## 3. The pieces

One commit each, in this order.

- **66.1 — A name written alone.** 2.1 and 2.2: the check, the two lessons' `lesson.json`
  and reply files, the two wrong programs, the world's tests and the replies' two specs
  of a name alone. Checks: `ci/check.sh` and `replies.spec.ts`, in a copy.
- **66.2 — The first guide of five steps, and `lost`.** 2.3, and from 2.4 the list
  `HELP_STEPS` with `helpSteps` and their unit tests, so that the guide's files, copied
  whole here, pass the i18n check. Checks: `ci/check.sh`, `guide.spec.ts` and
  `later-guides.spec.ts`, in a copy.
- **66.3 — The screen's help offered.** The rest of 2.4, and 2.5. Checks: `ci/check.sh`
  and `replies.spec.ts`, in a copy.
- **66.4 — The documents, and the whole check.** `app/e2e/README.md` where it tells the
  guides and the specs' key; the comments at the head of `guide.ts`, `stuck.ts` and
  `outcome.ts`; `docs/dev/course.md` and the two `README`s only where they tell the
  guide's steps or the stuck offer. `docs/dev/architecture.md` and `docs/dev/plan.md`
  already say it. Then `ci/check.sh --e2e` whole, in a copy.

## 4. The texts, and Gemini

The words are written: Gemini's, from the brief
`tools/write/briefs/sprint-66-the-help-steps-and-a-name-alone.md`, corrected by the
designer and read by the owner. They are in `drafts/sprint-66-final/content/`, six files,
copied as they are:

- `guide/text.es.json`, `guide/text.en.json`: the guide's fifteen steps (2.3).
- `lessons/what-a-program-is/replies.es.json`, `replies.en.json`: `alone` added.
- `lessons/objects-and-actions/replies.es.json`, `replies.en.json`: `alone` added.

A word of them that reads wrong on the screen is told to the owner in the hand-over, not
changed.

## 5. The prompt for CLAUDE-programmer

The owner gives it once the six texts are read and this plan is committed, and clears
the programmer's context (`/clear`) before it.

```
You are CLAUDE-programmer of Kydux (/home/other/Projects/kydux). Build sprint 66.

What the sprint is: three things the owner asked after trying sprint 65. One: a line
that is only a name the level gives (wizard) is told apart by a tenth check of the
world, bare_object, and answered by a reply named alone, of the first lesson in its own
level and of the second from its level on. Two: the first guide has five steps; the
goals and the level's card are one later step, lost, which opens once in a game at the
second failed run in a row that nothing answers. Three: where the answer's card offers
the lesson to a child stuck, it offers the screen's help too, a button that opens four
steps of the guide, each titled with a question (lost, where, which, how).

Build on the last commit of main as you find it.

Read first: CLAUDE.md, .claude/working-model.md, docs/dev/README.md,
docs/dev/sprint-66.md (this plan, whole: it leaves nothing for you to design, and its
section 3 is the order of the work), and in docs/dev/architecture.md D389, D390 and
D391, with D68, D227, D258, D376, D377, D381, D382, D383, D385 and D387, which they
stand on. Then your memory notes kydux-sprint-65-state, kydux-checks-per-piece,
kydux-report-images-current, kydux-no-co-authored-by, kydux-docs-present-tense,
kydux-commit-by-path-shared-tree and kydux-dev-server-build. Then the code:
world/kydux_world/replies.py (checks, _bound, signals, choose) and
world/tests/test_replies.py; content/lessons/what-a-program-is/ and
objects-and-actions/ (lesson.json, replies.*.json); content/levels/the-gate/wrong/ and
the-corridor/wrong/; content/guide/; app/src/ui/guide.ts, stuck.ts, outcome.ts and
level.ts (showGuide, showFirstGuide, render, judgeStuck, showLater, seeGoals);
app/src/progress/store.ts; tools/i18n_check.py (check_guide); app/e2e/helpers.ts,
guide.spec.ts, later-guides.spec.ts and replies.spec.ts, and the unit tests beside the
modules.

Build the 4 pieces of section 3 in order, one commit each (66.1 to 66.4), by path
(git commit -m ... -- <files>), with no Co-Authored-By line nor any other attribution.
The words are written: copy the six files of drafts/sprint-66-final/content/ (the
guide's two, and replies.es.json and replies.en.json of what-a-program-is and of
objects-and-actions) as they are; the one text of the screen is the table of the
plan's 2.5.

Limits: nothing is pushed, no timer is set, nothing is published or deployed. The
owner's server on port 5173 is never stopped, and nothing is built or packed in the main
tree's app/ while it runs: ci/check.sh and the specs run in a copy of the repository,
and the whole ci/check.sh --e2e runs once, in a copy, before the last commit. nginx is
never touched. Never run a formatter over app/. No look of the game changes but what
the plan names, and no page of a lesson and no text of a level changes.

What decides: the plan. Where the plan does not say, or where the code contradicts it,
stop and ask the owner; what the owner decides differently becomes a decision from D392
on, written in docs/dev/architecture.md.

Hand over in Spanish: what was built, piece by piece with its commit; the pictures of
the last commit alone (the first guide's count of five, the reply to a name alone at the
gate and at the corridor, the step lost over the goals and the button ?, the stuck box
with its two offers, each of the help's four steps), by their full paths; what the owner
can try (the plan's 2.7); what was left and why. Then the prompt in English for
CLAUDE-designer to review the sprint, and whether to clear each agent's context before
it.
```

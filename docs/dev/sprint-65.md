# Sprint 65 — A lesson is read short, and replies when a run fails (pilot: chapters 1 and 2)

Planned 2026-12-01 on `main` at `2a382f73` (sprint 64 built and reviewed; version
0.3.0 published). The owner asked for a design first: *hacer una propuesta de diseño
para reducir mucho las lecciones y los textos explicativos, y, en su lugar, dar esas
lecciones de forma reactiva cuando un niño falle al intentar algo.* The proposal was
written, discussed and accepted the same day (*Vale! Creo que está muy bien. Vamos a
implementarlo*), with these words on how it is built:

- *Se podría considerar que saltarse las lecciones es el "Fast track" y que sea un
  parámetro de configuración, por defecto activado? Así se puede volver al modo estandar
  en que se muestra la lección entera antes (aunque las tarjetas sigan saliendo después
  con las ayudas).* And then: *1/ en la partida 2/ Lecciones cortas / largas está bien
  3/ Pasan al modo rápido.*
- *Piloto, hago una prueba, y luego continuamos.*
- *Quien escribe los textos: gemini con tu encargo. Tu pones los conceptos, gemini el
  estilo.*
- *Las 11 comprobaciones nuevas: OK a las 7 primeras y luego lo demás. Respuesta abierta
  y luego plegada, y gratis: OK a todo.*
- On the texts of the levels: *lo de tarjeta más corta lo veo bien. Lo de los
  comentarios / pasos lo quitaría, creo que complica. Dejamos los comentarios como
  están (como mucho, revisamos por si podemos acortar algo alguno).* And on the order:
  *después del piloto, si todo va bien, hacemos segundo piloto de esto, y lo pruebo y
  si va bien ya implementamos todo de las dos cosas.*
- On the texts, which the owner read and corrected in a document of their own, and on
  when a reply comes: the reply for a line Python cannot read holds in its own level
  alone (*Esto no vale para todos los casos (por ejemplo errores de sintaxis donde las
  instrucciones no son llamadas a métodos de objetos)*); the notes' reply comes *Solo
  en los niveles que tengan comentarios*; the reply for a spell that does nothing
  *debería ser diferente según el hechizo que se espere*; the game's word *también
  debería decirlo si el niño intenta algo como mi_hallazgo =
  wizard.find_nearest("mi_hallazgo")*; the line on `wizard.reveal(tesoro)` *solo lo
  pondría si es justo lo que ha intentado*; and a thing found and left is told apart
  from a thing never looked for (*Solo diría esto si se ha encontrado algo y lo que se
  ha encontrado tiene un objetivo que requiera cogerlo. Si no, no lo decimos.*).

This sprint is the first pilot: the sixteen lessons of chapters 1 and 2, and their
nineteen levels. It changes no text of a level.

**Where it is today**

- A lesson (D33, `content/lessons/<id>/`) is `lesson.json` and `<lang>.md`: one to five
  pages read one after another before the level, each with a block the child must run
  before going on (D354). The sixteen lessons of chapters 1 and 2 hold 47 pages. A child
  reads every page before every level, whether the level's mistake would be theirs or
  not.
- A failed run is answered by the outcome's card (`app/src/ui/outcome.ts`,
  `section.outcome`): the game's own sentence for the error or for what stopped the
  wizard (`world/kydux_world/explain.py`, the `blocked` reasons), an advice line for two
  mistakes of a first variable (`advice.py`, D349), and who has a member an object lacks
  (D378). Nothing in it comes from the lesson. The level's *Lección* button
  (`#level-lesson`) opens the whole lesson again (D71).
- Many failed runs get no sentence at all: a program that ends with the goals unmet
  says *todavía no*, whatever it did. An empty program, a spell said instead of cast, a
  word with a capital letter, a spell cast where it does nothing and a door that waits
  for its word are not told apart from any other run. A line that gives a name and
  cannot be read is a syntax error like any other; a find asked a word the game does
  not have gives nothing, and the error comes on the line after it. Nothing keeps what
  a program's finds gave, so a thing found and left is the same unmet goal as a thing
  never looked for.
- The settings (`Settings` in `app/src/progress/store.ts`) are the machine's:
  `chooseGame` gives a chosen game the settings of the game played before it. The saved
  game (`Progress`) keeps, of a lesson, `read` and the pages `tested`.

**What was tried before planning**

- The proposal's generator (a draft, local) holds the whole design as data: for each of
  the course's forty lessons, the short form, the replies, and the signals each reply
  answers; and it runs the course's 177 wrong programs (`content/levels/*/wrong/*.py`)
  in the world and applies the rule of 2.4 to each. Over the whole course, 166 runs get
  a reply and 11 get none.
- For the pilot alone: the 61 wrong programs of chapters 1 and 2 get 50 replies and 11
  none (the table of 2.9); the 11 are programs that are well written and count the
  cells wrong, which no rule can read, and which the stuck rule of D383 answers.
  Thirteen wrong programs were written for the replies that no wrong program of today
  brings, and for the things the owner asked to tell apart (a line without its dot, a
  search for a made-up word, a key never looked for). A draft, local, reads the list
  of 2.1 and the table of 2.9, runs the 74 programs in the world with the rule of 2.4
  and the checks of 2.5, and compares: 63 bring the reply the table gives, 11 bring
  none, and each of the pilot's 40 replies is brought by one program at least.
- With the pilot's replies alone, the replies kept to the course's end answered wrongly
  in chapters 3 to 5, where the levels' own lessons have none to go before them. So a
  level takes replies only when a lesson of its own holds some (D380): the pilot ends
  where chapter 2 ends.
- The two checks the world must make were read in its code and run:
  `the-sealed-door/from_afar` casts *zelim* with an effect that does nothing (an
  `Effect` with neither `then` nor `after`); `the-password/from_afar` and
  `the-way-in/never_said` bump a closed door that holds no seal and has a word it has
  not heard, while `the-way-in/said_only` bumps a sealed door, which is another reply's.
  `the-way-in/word_first` says the word while the seal holds, lifts the seal and bumps
  the door, which has not heard it: the run holds an `unheard` event, and the reply
  is the seal's (2.5).
- What Python says of a line that gives a name and cannot be read, in
  `the-reading-room`: `my key = 2`, `2steps = 2`, `steps = = 2`, `steps = 2 3`,
  `steps =`, `my-steps = 2` and `steps = 2)` all end on an error of kind `syntax` on
  their own line; `if steps = 2:` is `syntax` too, and its first word tells it apart;
  `steps == 2` is `unknown_name`, and `x = "a` and `wizard.move_left(steps = 2` are
  `unclosed`. `wizard move_down()` in `the-corridor` is `syntax`, on a line with no
  `=`.
- A find asked a word the game does not have: `my_find =
  wizard.find_nearest("my_find")` and then `my_find.reveal()` in `the-lost-book` end
  on `no_attribute` on the second line, and so does the same with `"libro"`. Nothing
  in the result says what the find was asked.
- Which wrong programs find the thing their goal asks and leave it:
  `the-lost-book/never_picked_up` and `the-moving-key/not_picked_up` do, and
  `the-hidden-key/no_key` makes no find at all. The goal unmet is the same in the
  three.

## 1. Decisions taken here

Written in full in `docs/dev/architecture.md`:

- **D379 — A lesson has a short form, and a game reads its lessons short or long.** The
  short form is one page, `short.<lang>.md`, read before the level in place of the
  lesson; the whole lesson is one press away. The length is the game's own, *Lecciones:
  cortas / largas* in the settings, short in a new game and in a game begun before.
- **D380 — A lesson replies to a failed run, in the answer's card.** A reply is a title
  and a text of 45 words at most, with code or without, shown under the game's own
  sentence with the lesson's name and a link to the lesson's page; one a run, open the
  first time it comes in a level and folded after, at no cost in stars. A reply with
  code may say one line after it. A level takes replies only when a lesson of its own
  holds some.
- **D381 — A reply answers a signal of the run, and the signals are asked in one
  order.** What stopped the program first, then what the wizard could not do, then the
  goals unmet and the bumps, the level's own lesson before the lessons kept from
  before, and the program left as given last.
- **D382 — Nine things a program does are told apart for a reply, and the world keeps
  what the program's finds gave.** An empty program, a spell said, a word with other
  capitals, a word without quotes, a line that gives a name and cannot be read, a find
  asked a word that is no kind of thing, a spell cast where it does nothing, a door
  that waits for its word, the program left as given. From what the finds gave, a
  thing found and left is told apart from a thing never looked for.
- **D383 — A child stuck is offered the lesson, and then the hint.**

## 2. What is asked

Two words name the two new things everywhere in the code and the documents: a lesson's
**short form** (the proposal's *ficha*) and a lesson's **reply** (the proposal's
*respuesta*). *Answer* stays the outcome's card (D363), and *card* the start card and
the outcome's.

### 2.1 The content: a lesson's short form and its replies

A lesson's directory holds, beside `lesson.json` and `<lang>.md`:

- `short.<lang>.md`, the short form: the line `# <title>`, the lesson's own title
  character for character, and one page with no `---`: 80 words at most outside its
  code, and at most one fenced block. A block fenced `python try` (or with D354's other
  words) is run on the page as a lesson's is; a block fenced `python` alone is shown.
  A comment of a block that is shown may hold a wizard's choice (D37), as the block of
  `notes` does: the wizard's words are put in the whole page, its blocks among them.
- `replies.<lang>.json`, the replies' words:
  `{"replies": {"<id>": {"title": "…", "text": "…", "code": "…", "after": "…"}}}`;
  `code` is optional, and so is `after`, one line said under the code, which a reply
  has only with `code`. A title is 8 words at most, a text 45 words at most and one
  paragraph of Markdown (backquotes, asterisks, the wizard's choices of D37), an
  `after` 15 words at most and one line of the same Markdown.
- In `lesson.json`, `"replies"`: the lesson's replies in the order they are asked, each
  `{"id": "<id>", "when": ["<family>:<value>", …], "page": <n>}`. `id` is
  `[a-z][a-z0-9_]*`, one of a kind in its lesson; `when` holds one signal or more
  (2.4), each with a `*` at its end or without; `page` is the page of the whole lesson
  the reply's link opens, counted from 1.

The sixteen lessons of chapters 1 and 2 take the three. Their `replies` are these, to
write in each `lesson.json` as they stand, in this order:

- `what-a-program-is`: `empty`, page 1: `new:empty_program*` · `exact`, page 2:
  `bump:wall`
- `objects-and-actions`: `parens`, page 2: `error:not_called*` · `notebook`, page 2:
  `error:unknown_action*` · `shape`, page 2: `error:syntax`, `error:unknown_name*`
- `notes`: `level_notes`, page 3: `late:given_unchanged.notes*`
- `how-much`: `fewer_lines`, page 1: `goal:lines_under` · `count`, page 2:
  `goal:no_bumps` · `own_arguments`, page 2: `error:arguments*`
- `words`: `exact`, page 1: `new:word_capitals*` · `quotes`, page 2: `new:bare_word*`,
  `error:unclosed*` · `heard`, page 2: `blocked:password*`, `new:door_wants_word*`
- `things-to-carry`: `beside`, page 1: `blocked:nothing*`, `blocked:too_high*`
- `your-first-spell`: `cast_not_say`, page 1: `new:spell_said*` · `where`, page 2:
  `new:cast_nothing.zelim*` · `sealed`, page 2: `blocked:sealed*`, `noted:unheard*`,
  `goal:open`
- `the-right-place`: `place`, page 2: `blocked:no_bed` · `free`, page 2:
  `blocked:bed_taken`, `blocked:not_my_dormitory`
- `a-name-for-a-value`: `once`, page 5: `goal:move_by_variable` · `same_name`, page 4:
  `error:unknown_name*` · `naming`, page 4: `new:unreadable_assignment*`
- `each-thing-its-methods`: `whose`, page 3: `error:method_elsewhere*`,
  `error:attribute_elsewhere*` · `beside`, page 2: `blocked:far*` · `ask`, page 2:
  `goal:open`
- `finding-things`: `keep`, page 2: `advice:found_not_kept*` · `game_word`, page 3:
  `new:find_unknown_word*`, `error:search_word*`, `error:search_word_kept*`,
  `advice:variable_not_own*` · `its_methods`, page 4: `error:method_elsewhere` ·
  `reveal_it`, page 4: `goal:uses` · `not_carried`, page 1: `goal:collect.found*`
- `giving-things`: `new_program`, page 1: `error:unknown_name`, `error:search_word`,
  `error:search_word_kept` · `in_hands`, page 2: `error:arguments` · `beside`, page 3:
  `blocked:nobody*`
- `keys-and-doors`: `locked`, page 1: `blocked:locked*` · `hidden`, page 2:
  `goal:collect`
- `the-distance`: `changes`, page 4: `blocked:nothing`
- `counting-with-names`: `order`, page 2: `error:arguments` · `rest`, page 3:
  `blocked:far`
- `fendra`: `reach`, page 2: `blocked:out_of_reach*`, `blocked:nothing_near*` · `high`,
  page 1: `blocked:too_high` · `hands`, page 2: `blocked:not_carried*`

The words of the short forms and of the replies are written (section 4): the
programmer copies the files and writes none.

`app/scripts/pack-world.mjs` packs the two new files with the lesson's others, and
`course.json` gains `replies`: for each lesson that holds some, its `replies` as
`lesson.json` says them, `{"<lesson>": [{"id", "when", "page"}, …]}`; and `shorts`, the
ids of the lessons that have a short form. `Course` in `app/src/content/course.ts`
says both.

### 2.2 The game reads its lessons short or long

- `Progress` (`app/src/progress/store.ts`) gains `lessonLength: 'short' | 'long'`. A new
  game has `'short'`. `readProgress` reads `'long'` when the document says `'long'` and
  `'short'` for anything else, so a game begun before reads short; the version does not
  change (D31). `progress.ts` gains `lessonLength()` and `setLessonLength(value)`.
  `chooseGame` leaves it alone: it is the game's, not the machine's.
- The settings' screen (`app/src/ui/settings.ts`) gains one choice, after the language
  and before the speed, made with `choice(…)`: id `settings-lessons`, label
  `settings.lessons`, the options `settings.lessons_short` and `settings.lessons_long`,
  the value of the game played, kept at once by `setLessonLength`.
- The length changes two things and no other: which page `#lesson/<id>` shows (2.3),
  and whether a lesson read whole asks for its blocks. The replies and the stuck rule
  are the same in both.

### 2.3 The short form on the lesson's screen

The addresses of a lesson (`parseRoute` in `app/src/main.ts`; the `Route` of a lesson
gains `whole?: true` and `page?: number`, and the key `route()` compares holds both):

| Address | What it shows |
| --- | --- |
| `#lesson/<id>` | The short form, when the game reads short and the lesson has one; otherwise the whole lesson, as today. |
| `#lesson/<id>/whole` | The whole lesson, going on to the level as today. |
| `#lesson/<id>/from/<level>` | The whole lesson, going back to the level, as today (D71). |
| `#lesson/<id>/page/<n>/from/<level>` | The whole lesson opened at its page `n` (the first page when `n` is none of its pages), going back to the level. |

`loadLesson` (`app/src/content/lessons.ts`) reads `short.<lang>.md` when
`course.shorts` names the lesson, with the fallback language as for the lesson, and
gives it as `Lesson.short?: string`, its `# title` line taken off and the wizard's words
put in (D37).

The short form is the lesson's screen (`lessonScreen`, `app/src/ui/lesson.ts`) given
one page, with the same top (number, portrait of who teaches, map), and:

- its page is `lesson.short`, drawn by `pageParts` as a lesson's page is, its block run
  by the same runner;
- no page counter (`#lesson-page` is not drawn) and no *Atrás*;
- under the page, a quiet link `#lesson-whole`, `lesson.whole`, to
  `#lesson/<id>/whole`;
- the forward button is `#lesson-try` with `lesson.play`; it does what the last page's
  button does today (`tryIt`: the lesson is marked read, the game goes on to the
  level);
- a `python try` block is asked for before the button goes on, with the page's own
  sentence when it has not been run (D354), on a first reading alone
  (`lessons[id].read` not yet true, no `?debug`); nothing is kept in `tested`.

A lesson read whole asks for its blocks (D354) only when the game reads long, the
lesson is not yet read, and it is not read again from a level: in a game that reads
short, the whole lesson is a reading the child chose, and every page lets them go on.
Everything else of the whole lesson is as it is.

The map, the course's *next* and the start screen go on giving `#lesson/<id>`; the
level's *Lección* button and the stuck offer give `#lesson/<id>/from/<level>`; a
reply's link gives the address with the page.

### 2.4 The world picks the reply

**What the level carries.** Before the world reads a level, the page writes in it
(`app/src/main.ts`, where `api`, `spells` and the familiar are written) the key
`replies`, when one of the level's own lessons is in `course.replies`:

```json
{
  "given": "<the level's starting code, in the language shown>",
  "own": ["<lesson>", …],
  "lessons": [{"lesson": "<id>", "replies": [{"id": "…", "when": ["…"], "page": 1}]}, …]
}
```

`own` are the level's own lessons: the last lesson before the level in the course, and
the lessons right before that one with no level between them (a story between two does
not part them). `lessons` are every lesson before the level that holds replies, in the
course's order, the own ones among them. `given` is `text.starting_code`; the level's
screen writes it again when the language changes. A level whose own lessons hold no
reply is given no `replies`, and nothing of this section happens in it. A `level.json`
of `content/` never holds the key.

`Level` (`world/kydux_world/level.py`) reads the optional `replies` and checks its
shape (`LevelError` otherwise); a level with ways gives it to every way.

**The module.** `world/kydux_world/replies.py` holds the signals, the order and the
choice; `run.py` calls it once the run has ended, and `RunResult` gains three optional
fields, written by `to_dict` only when set:

- `reply`: `{"lesson", "id", "page", "by"}`, the reply picked; `by` is the signal that
  brought it, `family:value`;
- `reply_elsewhere`: the same, for the reply that answers a member another object has
  (below);
- `failure`: what the run failed on, a string: `"<lesson>/<id>"` with a reply,
  `"own:<family>:<value>"` when the game's own sentence is the answer, `"none"` when
  nothing answers.

They are set for a run of a level that carries `replies` and ended `incomplete`,
`error`, `too_many_ticks` or `caught`; a run that won or was interrupted has none. In a
level played in ways (D51), they are those of the way shown.

**The signals of a run**, each `family:value`, in this order:

1. `new:<check>` for each of the checks of 2.5 that holds, in 2.5's order, but
   `given_unchanged`; for `cast_nothing`, the check, a dot and the spell
   (`new:cast_nothing.zelim`), once for each spell so cast, in the run's order.
2. `error:<kind>`, the kind of the error's explanation, or `error:other` for an error
   with none; left out when a `told` event of the run has that kind as its key.
3. For each `told` event's key, once, in the run's order: `told:<key>` when the key is
   the error's kind or the reason of a `blocked` event (the word stopped the wizard),
   and `word:<key>` otherwise.
4. `blocked:<reason>`, for the first `blocked` event whose reason is no `told` key.
5. `noted:<kind>` for each kind of event among `unheard`, `wrong_way`, `puzzled`,
   `spark` and `held` the run has, in the alphabet's order.
6. `status:<status>` for `too_many_ticks` and `caught`.
7. `advice:<kind>` for each advice of the run (`advice.py`).
8. `goal:<kind>` for each goal unmet that is no bonus, once a value, in the goals'
   order; `goal:collect.found` in place of `goal:collect` for a `collect` goal one of
   whose things a find of the run gave (below).
9. `bump:<by>` for each `bump` event, once each: its `by`, or its `kind` where it has
   no `by`.
10. `late:given_unchanged.notes` when that check holds and the given program has a
    comment, `late:given_unchanged.plain` when it holds and the given program has none.

A value with a dot in it is a value like any other: a reply's `when` names it whole,
and nothing reads its halves.

**What the world keeps of a find.** `World` gains `finds`: for each call of
`find_nearest`, `find_all` and `find_item` of the run, in the run's order, the method,
what it was asked, and the things and actors it gave back (none, one, or the list's);
a find that ends in an error keeps nothing.
It is no event: nothing of it is in the result, and nothing of it reaches the page. A
find gave a thing of a `collect` goal when one of the things it gave back is the thing
the goal names (`id`), or is of the kind the goal asks (`of`). So a thing found and
left (`goal:collect.found`) is told apart from a thing never looked for
(`goal:collect`), and 2.5's sixth check reads what the finds were asked.

**Where a reply holds.** A reply answers a signal when its `when` holds it. Written
with a `*`, the signal holds in the levels of the reply's lesson and in every level
after them; without, in the levels of its lesson alone (the lesson is one of the
level's `own`). Looking a signal up goes through the own lessons first, in their order,
each lesson's replies in theirs; then through the lessons before them, the nearest
first, their starred signals alone.

**The choice**, the first that holds:

1. In the signals' order, each signal of the families `new`, `error` and `told`: the
   reply that answers it is the run's reply. When none of them has a reply and there is
   an `error` or a `told` among them, the run has no reply and
   `failure` is `own:` with the first of them: the game's own sentence is the answer,
   and nothing more is looked for.
2. Each signal of `blocked`, `word`, `noted`, `status` and `advice`, in the signals'
   order, looked up in the own lessons and the ones before (`word:<key>` is looked up
   as `told:<key>`).
3. Each signal of `goal` and `bump`, looked up in the own lessons alone.
4. The same signals, looked up in the lessons before.
5. The `late` signal, in the own lessons and the ones before.
6. Otherwise no reply, and `failure` is `none`.

**A member another object has.** `reply_elsewhere` is set when the error's kind is
`unknown_action` or `no_attribute` and no `new` signal brought the run's reply: the
reply that answers `error:method_elsewhere` (for `unknown_action`) or
`error:attribute_elsewhere` (for `no_attribute`), looked up as any signal is. The page
shows it in place of `reply` when it answers the error with who has the member
(`answeredElsewhere(…) !== null`, D378), and then the run's failure is that reply's
`<lesson>/<id>`. A check that brought the reply stays: it says more exactly what went
wrong. A find asked `"my_find"` gives nothing, the line after it asks `reveal` of
nothing, and the reply is the game's word, not whose `reveal` is.

### 2.5 The nine checks

Asked in this order. The first four read the program with `ast`, as `advice.py` does,
and hold nothing for a program that does not parse; a *word* is the first argument of a
call of `.say(…)` or `.cast(…)`, whoever it is asked of.

1. `empty_program`: the program has no statement (it is empty, or comments alone).
2. `spell_said`: a word said (`.say`) is a string that names a spell of the game (a key
   of the world's `SPELLS`).
3. `word_capitals`: a word, a string, is none of the level's words (its `spells`, its
   `words` and its doors' passwords) and equals one of them but for its capitals.
4. `bare_word`: a word is a bare name that the program binds nowhere (no assignment, no
   `for`, no parameter) and the level does not give it.
5. `unreadable_assignment`: the run ended on an error whose explanation's kind is
   `syntax`, and the error's line, as the child wrote it, holds an `=` before any `(`,
   any quote (`"` or `'`) and any `#`, and does not begin with one of the words `if`,
   `elif`, `while`, `for`, `def`, `class` and `return`. It holds for a name Python
   cannot read (`my steps = 2`, `2steps = 2`) and for a line that gives a name and is
   badly made (`steps = = 2`); it does not hold for `wizard move_down()`, nor for an
   `if` with one `=`. It is the one check that reads the text of a line: a program
   that does not parse has no tree to read.
6. `find_unknown_word`: a find of the run (`World.finds`, 2.4) was asked a string that
   is no kind of thing and no kind of actor of the game (`THING_KINDS` and
   `ACTOR_KINDS` of `level.py`): a word the child made up, the variable's own name
   (`wizard.find_nearest("my_find")`), the word in the child's language (`"libro"`). A
   kind of the game that the level does not hold is not this check, nor is a find
   asked something that is no string.
7. `cast_nothing`: the run cast a spell whose effect did nothing: an `Effect` with
   neither `then` nor `after`, not refused. The `cast` event's data gains
   `"nothing": true` for such a cast, and nothing else of the event changes. Its
   signal names the spell (2.4): a reply answers one spell, with that spell's name and
   what it needs.
8. `door_wants_word`: the wizard bumped a closed door that holds no seal and has a word
   it has not heard, in a run with no `unheard` event: a word said while the seal held
   is the seal's reply. The `bump` event's data gains `"wants": "word"` for such a
   bump, whatever else the run holds.
9. `given_unchanged`: the program's lines of code, its comments taken out by `tokenize`
   and its empty lines dropped, are the given program's, compared with the spaces at
   each line's end taken off. It never holds for an empty program, nor where either
   program does not tokenize. Its signal says whether the given program holds a
   comment (a `COMMENT` of `tokenize`), `late:given_unchanged.notes`, or none,
   `late:given_unchanged.plain`: the reply that says to read the comments comes only
   where there are comments to read.

No picture and no sound hang on the two new keys of the events: the scene reads
neither.

### 2.6 The reply in the answer's card

`reply`, `reply_elsewhere` and `failure` travel from the worker's result to the level's
screen as `advice` does. The words come from `lessons/<lesson>/replies.<lang>.json`,
fetched when first needed and kept (`loadReplies` in `app/src/content/lessons.ts`, with
the fallback language and the wizard's words, D37, in the text and in `after`); the
lesson's name is
`course.titles`' for the language.

`outcomeCard` (`app/src/ui/outcome.ts`) draws, under `p.outcome-text` and what the
program printed, a box `div.outcome-reply` (`#outcome-reply`), for a failed run with a
reply:

- `p.reply-from`: `reply.from` with the lesson's title (*De la lección «…»*);
- `p.reply-title`: the reply's title;
- `div.reply-text`: its text, Markdown drawn as a lesson's page draws it;
- `pre.reply-code`: its code, when it has some, as a lesson's plain block;
- `p.reply-after`: its `after`, when it has one, Markdown drawn as the text's;
- `a#reply-read`: `reply.read`, to `#lesson/<lesson>/page/<page>/from/<level>`;
- its fold, `foldButton('reply-fold', …)` with `reply.fold` and `reply.unfold`: folded,
  the box is `reply-from` and the title on one line, and a click on it unfolds it, as
  the card's own fold does (D363).

The card's own first words are the game's sentence, as today; with the card folded,
the box is not shown. The box has the look of a lesson's page set in the card: the
programmer draws it with the card's own colours and a line at its left, with no new
picture. A card with no reply is as it is today, to the pixel.

**Open, then folded.** `LevelProgress` gains `replies?: string[]`, the replies the level
has shown, each `<lesson>/<id>`. In `render` of `app/src/ui/level.ts`, where an outcome
is judged once (`!force && snapshot.outcome`): a reply not in the list comes unfolded
and is written in it; one in the list comes folded. A redraw (`force`, another
language) keeps the fold the box has. The reply costs nothing: no star, no hint.

**With sprint 64's guides.** A later guide step (D376, D377) opens over the card as it
does; the reply is in the card when the guide closes. Nothing is done for it.

Leaving by the reply's link keeps the program, as *Lección* does, and *Volver al nivel*
comes back to it.

### 2.7 The stuck offer

`LevelProgress` gains `stuck?: { on: string; runs: number }`: what the last failed run
failed on, and how many runs in a row have failed on it. At each run judged
(`render`, once an outcome):

- a run that failed with a `failure`: `runs` is one more when `on` is that failure, and
  `{on: failure, runs: 1}` otherwise;
- a run won: `stuck` is taken off; an interrupted run changes nothing.

The card then draws, under the reply's box, `div.outcome-stuck` (`#outcome-stuck`):

- when `on` is `none` and `runs` is 2 or more, or `runs` is 3 or more whatever `on` is:
  `a#stuck-lesson`, `stuck.lesson`, to the level's lesson (`parts.lesson`,
  `#lesson/<id>/from/<level>`);
- when `on` is `none` and `runs` is 3 or more: also `p#stuck-hint`, `stuck.hint`, and
  the *Pista* button (`#hint`) takes the class `nudged` until it is pressed or the next
  run starts: a ring that beats three times (`@keyframes hint-nudge` in
  `app/src/style.css`, 1.2 s each), and a still ring where the system asks for less
  motion.

A level with no lesson before it draws no offer. The offer is a part of the card and
folds with it.

### 2.8 The texts of the screen

In `i18n/es.json` and `i18n/en.json` (section 4 gives the owner's review of them):

| Key | Spanish | English |
| --- | --- | --- |
| `settings.lessons` | Lecciones | Lessons |
| `settings.lessons_short` | Cortas | Short |
| `settings.lessons_long` | Largas | Long |
| `lesson.play` | ¡A jugar! | Let's play! |
| `lesson.whole` | Leer la lección entera | Read the whole lesson |
| `reply.from` | De la lección «{lesson}» | From the lesson “{lesson}” |
| `reply.read` | Leer esta parte de la lección | Read this part of the lesson |
| `reply.fold` | Plegar la explicación | Fold the explanation |
| `reply.unfold` | Desplegar la explicación | Unfold the explanation |
| `stuck.lesson` | ¿Repasamos la lección? | Shall we go over the lesson again? |
| `stuck.hint` | El botón *Pista* también te puede ayudar. | The *Hint* button can help you too. |

### 2.9 The tests

**The wrong programs say their reply.** Each of the nineteen levels of chapters 1 and 2
gains `wrong/replies.json`: for each of its wrong programs, by its name without `.py`,
the reply the run must bring: `"<lesson>/<id>"`, `null` for a run with none, or
`{"elsewhere": "<lesson>/<id>"}` for a member another object has. A new
`world/tests/test_replies.py` runs every wrong program of a level that has the file,
the level built as the page gives it to the world (`api` and `spells` known so far, and
`replies` made from the course and the lessons' `lesson.json` by a helper of the tests
that follows 2.4's words), and holds `reply` (or `reply_elsewhere`) to the file; a
wrong program the file does not name, and a name with no program, fail. `wrong/` is
not packed, so nothing of it reaches the game.

The file of each level, the thirteen new programs among them (marked *new*):

- `the-gate`: `nothing_yet` → `what-a-program-is/empty` · `the_wrong_way`, `up` →
  `what-a-program-is/exact`
- `the-corridor`: `left_first`, `one_short`, `only_down` → `null` · *new*
  `no_parentheses` → `objects-and-actions/parens` · *new* `misspelt` →
  `objects-and-actions/notebook` · *new* `no_object`, *new* `no_dot` →
  `objects-and-actions/shape`
- `the-dark-note`: `as_given` → `notes/level_notes` · `left_only`, `stops_short` →
  `null`
- `the-long-corridor`: `in_three_lines` → `how-much/fewer_lines` · `into_friend`,
  `the_wrong_way`, `too_short` → `null` · *new* `two_numbers` →
  `how-much/own_arguments`
- `the-stairs`: `as_given`, `one_stretch_short`, `up_first` → `how-much/count`
- `the-password`: `by_hand`, `from_afar` → `words/heard` · `with_a_capital` →
  `words/exact` · *new* `no_quotes` → `words/quotes`
- `the-wand`: `never_came_back` → `null` · `never_walked`, `too_early` →
  `things-to-carry/beside`
- `the-sealed-door`: `by_hand` → `your-first-spell/sealed` · `from_afar` →
  `your-first-spell/where` · `said_not_cast` → `your-first-spell/cast_not_say`
- `the-way-in`: `never_said` → `words/heard` · `said_only`, `word_first` →
  `your-first-spell/sealed` · `with_a_capital` → `words/exact`
- `your-bed`: `a_taken_bed`, `the_other_dormitory` → `the-right-place/free` ·
  `in_the_common_room`, `not_beside` → `the-right-place/place`
- `the-reading-room`: `numbers_by_hand` → `a-name-for-a-value/once` · `one_step_short`,
  `the_other_gap` → `null` · *new* `another_name` → `a-name-for-a-value/same_name` ·
  *new* `two_words` → `a-name-for-a-value/naming`
- `wennas-door`: `door_closed` → `each-thing-its-methods/ask` · `from_afar` →
  `each-thing-its-methods/beside` · `open_of_the_wizard` →
  `{"elsewhere": "each-thing-its-methods/whose"}`
- `the-fallen-book`: `never_lit` → `finding-things/reveal_it` ·
  `reveal_of_the_wizard` → `{"elsewhere": "finding-things/its_methods"}` ·
  `search_word` → `finding-things/game_word` · *new* `not_kept` →
  `finding-things/keep`
- `the-lost-book`: `from_afar`, `through_the_bookcase` → `things-to-carry/beside` ·
  `kept_as_book` → `finding-things/game_word` · `never_picked_up` →
  `finding-things/not_carried` · *new* `made_up_word` → `finding-things/game_word`
- `the-book-returned`: `found_on_the_map` → `giving-things/in_hands` · `from_afar` →
  `giving-things/beside` · `no_name_asked_for` → `giving-things/new_program`
- `the-hidden-key`: `from_afar` → `each-thing-its-methods/beside` · `never_picked_up`,
  `no_key` → `keys-and-doors/locked` · *new* `key_left_behind` →
  `finding-things/not_carried` · *new* `never_looked_for` → `keys-and-doors/hidden`
- `the-moving-key`: `as_given`, `steps_typed` → `the-distance/changes` ·
  `not_picked_up` → `finding-things/not_carried`
- `eldras-door`: `five_after_the_key`, `opened_from_afar` → `counting-with-names/rest`
  · `the_wrong_way_round` → `counting-with-names/order`
- `eldras-room`: `cast_from_the_aisle` → `fendra/reach` · `given_from_the_doorway` →
  `giving-things/beside` · `picked_up_by_hand` → `fendra/high` · *new*
  `never_picked_up` → `fendra/hands`

The thirteen new wrong programs, each in its level's `wrong/`:

```python
# the-corridor/wrong/no_parentheses.py
wizard.move_down
wizard.move_down
wizard.move_down
wizard.move_left
wizard.move_left
```

```python
# the-corridor/wrong/misspelt.py
wizard.move_down()
wizard.move_down()
wizard.move_down()
wizard.move_lefft()
wizard.move_left()
```

```python
# the-corridor/wrong/no_object.py
move_down()
move_down()
move_down()
move_left()
move_left()
```

```python
# the-corridor/wrong/no_dot.py
wizard move_down()
wizard.move_down()
wizard.move_down()
wizard.move_left()
wizard.move_left()
```

```python
# the-long-corridor/wrong/two_numbers.py
wizard.move_right(4, 4)
```

```python
# the-password/wrong/no_quotes.py
wizard.say(ambrel)
wizard.move_up(6)
```

```python
# the-reading-room/wrong/another_name.py
steps = 2
wizard.move_left(step)
wizard.move_up(step)
wizard.move_right(step)
```

```python
# the-reading-room/wrong/two_words.py
my steps = 2
wizard.move_left(my steps)
wizard.move_up(my steps)
wizard.move_right(my steps)
```

```python
# the-fallen-book/wrong/not_kept.py
wizard.find_nearest("book")
wizard.move_left(4)
wizard.pick_up()
```

```python
# the-lost-book/wrong/made_up_word.py
my_find = wizard.find_nearest("my_find")
my_find.reveal()
```

```python
# the-hidden-key/wrong/never_looked_for.py
wizard.move_down(2)
wizard.move_left(8)
wizard.move_right(8)
wizard.move_up(2)
```

```python
# the-hidden-key/wrong/key_left_behind.py
my_key = wizard.find_nearest("key")
my_key.reveal()
wizard.move_down(2)
wizard.move_left(8)
wizard.move_right(8)
wizard.move_up(2)
```

```python
# eldras-room/wrong/never_picked_up.py
other_book = wizard.find_nearest("book")
other_book.reveal()
wizard.move_up()
wizard.cast("fendra", other_book)
wizard.move_down()
wizard.give(other_book)
```

The files hold the code alone, without the comment line that names them here. With
them every one of the pilot's 40 replies is brought by a wrong program; a test holds
that: each reply of a lesson is brought by a wrong program of the course.

**The rest of the world's tests** (`test_replies.py`, and `test_course_content.py` for
the content):

- the signals and the choice, case by case of 2.4, on small levels made in the test:
  the order of the families, own before kept, a starred signal after its lesson and an
  unstarred one not, `own:` for an error with no reply, `none`;
- each of the nine checks, holding and not: among them a spell cast (not said), a word
  spelt right, a name the program assigns, a spell that acts, a sealed door bumped, a
  door bumped after its word was said to its seal, a program that differs from the
  given one by a comment alone (unchanged) and by one number (changed), a given
  program with a comment (`notes`) and one with none (`plain`);
- `unreadable_assignment`: `my steps = 2`, `2steps = 2` and `steps = = 2` hold;
  `wizard move_down()`, `if steps = 2:`, `wizard.move_left(steps = 2` and a program
  whose error is on another line than its assignment do not;
- `find_unknown_word`: a made-up word, the variable's own name and `"libro"` hold; a
  kind of the game the level does not hold, and a bare name, do not;
- what the finds gave: a `collect` goal unmet is `goal:collect.found` when a find gave
  its thing (by `id`, and `of` a kind), and `goal:collect` when no find was made or a
  find gave another thing; `World.finds` is in no event and in no result;
- `reply_elsewhere`: set for a member another object has, and not set when a `new`
  signal brought the run's reply;
- a level without `replies` gives a result with none of the three fields, and every
  run of the course's solutions and wrong programs is otherwise what it is today (the
  two new keys of the events aside);
- a lesson's `replies`: ids one of a kind, `when` of the ten families (`new`, `error`,
  `told`, `blocked`, `noted`, `status`, `advice`, `goal`, `bump`, `late`), `page` a
  page of the lesson; `replies.<lang>.json` holds those ids and no other, in every
  language; the sizes of 2.1, and `after` only where there is `code`;
  `short.<lang>.md` in every language or in none, its title the lesson's, one page,
  one block at most, the same fence in every language, no HTML;
- no solution in a short form or a reply: none of their blocks holds, as lines one
  after another, the whole solution of a level of its lesson (comments and empty lines
  aside). A level solved by one line is not asked: `the-gate` is solved by
  `wizard.move_right()`, the first lesson's own block;
- the blocks of a short form run in the level after it and need only the concepts
  taught up to its lesson, as a lesson's blocks do (the tests there are for `<lang>.md`
  take `short.<lang>.md` too);
- no `level.json` of `content/` holds `replies`.

`tools/i18n_check.py`: `player_texts` reads the language of `short.<lang>.md` rightly
and takes the strings of `replies.<lang>.json`, so that the wizard's choices are checked
in both (D37).

**The app's unit tests** (`*.test.ts` beside each file): `readProgress` for
`lessonLength` (absent, `'long'`, anything else), `replies` and `stuck` of a level
(kept when well made, dropped otherwise); `parseRoute` for the four addresses; the
level's `replies` made from a course (own lessons, a story between two lessons, a level
with none); the stuck rule as a pure function (`none` twice, `none` three times, the
same reply three times, a win, an interrupted run).

**The browser's specs.** A new `app/e2e/replies.spec.ts`, on a new game with the later
guides marked seen but where it tests them together:

1. the first lesson opens as its short form: one page, *¡A jugar!*, no page counter;
   its block must be run before the button goes on; *Leer la lección entera* opens the
   three pages, which let the child go on without running;
2. with *Lecciones: largas*, the same address opens the three pages and asks for each
   block; a game kept without `lessonLength` reads short;
3. `the-gate`, an empty program run: the card holds the game's sentence and the reply
   *what-a-program-is/empty*, unfolded, with the lesson's name; run again, the reply is
   folded, and a click unfolds it; its link opens the lesson at page 1, and *Volver al
   nivel* comes back with the program kept;
4. `the-corridor`, `one_short` run twice: no reply, and `#stuck-lesson` at the second
   run; at the third, `#stuck-hint` and `#hint.nudged`; a press on *Pista* takes the
   ring off; a won run takes the offer off;
5. `wennas-door`, `wizard.open()`: the card says whose the method is (D378) and the
   reply is *each-thing-its-methods/whose*, with its line after the code
   (`p.reply-after`);
6. `the-password`, `wizard.say("Ambrel")`: *words/exact*; then `wizard.move_up(6)`
   alone: *words/heard*, unfolded, a second reply in the same level;
7. a new game's first failed run: the later guide opens (D376), and the reply is in
   the card when it closes;
8. a level of chapter 3, a failed run: the card as today, no `#outcome-reply`, no
   `#outcome-stuck`.

The specs there are: one that reads a lesson whole sets the game long by a helper in
`app/e2e/helpers.ts`; the walkthrough plays the game as a new game is, short. A
picture kept in `app/e2e/shots` that changes is made again.

### 2.10 What the owner will try

On the owner's development server, with a new game unless said.

1. The letter, the wizard, the gate's story. The first lesson is one page: read it, run
   its block, *¡A jugar!*. Then *Leer la lección entera* from the same page.
2. `the-gate`: run with the editor empty; read the reply; run again and see it folded;
   follow *Leer esta parte de la lección* and come back.
3. `the-corridor`: write a program one step short, run it twice, then a third time.
4. `the-password`: say the word with a capital; then walk without saying it.
5. `the-sealed-door`: `wizard.say("zelim")`; then cast it from where the level starts.
6. In *Ajustes*, *Lecciones: largas*; open the next lesson; set it back.
7. With `?debug`, chapter 2: `the-reading-room` with `mis pasos = 2`; `wennas-door`
   with `wizard.open()`; `the-fallen-book` with `wizard.find_nearest("book")` on a line
   alone; `the-lost-book` with `mi_hallazgo = wizard.find_nearest("mi_hallazgo")`;
   `the-hidden-key` walking to the key without looking for it, and then finding it
   and leaving it; `eldras-room` casting from the aisle.
8. A game begun before: its next lesson is short, and its settings say *Cortas*.
9. Any level of chapter 3: a failed run is answered as today.

### 2.11 What is left out, and why

- **Chapters 3 to 5.** Their 24 lessons get their short forms and their replies when
  the owner has tried the pilot.
- **The reply for a given program with no comment.** `late:given_unchanged.plain` is
  told apart and tested, and no lesson answers it: every program a level of the pilot
  gives has comments. Its reply comes with chapters 3 to 5, from the owner's words:
  *este programa no funciona, arréglalo y ejecútalo*, or *a este programa le faltan
  cosas, añade lo que falta y ejecútalo*.
- **The other spells' replies.** `your-first-spell/where` answers *zelim* alone. Each
  spell that can be cast with no effect gets a reply of its own with its chapter,
  with its name and what it needs (*ajústalo a lo correcto de cada hechizo (nombre y
  condiciones)*). In the pilot, *fendra* cast out of reach is refused, and
  `fendra/reach` answers it.
- **Every text of a level.** The start cards get shorter in a second pilot, after this
  one, which the owner tries; the starting programs' comments stay as they are, read
  again at most for one that can be shorter. The help *Los pasos* of the proposal is
  not built: the owner ruled it out (*creo que complica*).
- **The four other checks of the proposal** (an attribute called, one `=` in a
  condition, a direction without quotes, a function never called): they answer
  mistakes of chapters 3 to 5 and come with them.
- **Counting.** Nothing is counted of a reply shown or a lesson's length chosen.
- **The lessons themselves.** No page of a lesson changes; the short form is beside
  it.

## 3. The pieces

Each piece is one commit, `65.<n>: <subject>`, made by path, with `ci/check.sh` and the
specs the piece touches green before it, run in a copy of the repository.

1. **65.1 — The world tells nine things apart and picks a lesson's reply.**
   `replies.py`, the two keys of the events, `World.finds`, `Level.replies`, the three
   fields of `RunResult`; the `replies` of the sixteen `lesson.json`; the thirteen
   wrong programs and the nineteen `wrong/replies.json`; `test_replies.py` and the
   content tests that need no words (2.9).
2. **65.2 — Give the lessons of chapters 1 and 2 their short forms and their replies'
   words.** The files of section 4 copied; `pack-world.mjs`, `course.json`,
   `course.ts`; the content tests on words; `tools/i18n_check.py`.
3. **65.3 — Keep in the game whether its lessons are read short or long.** 2.2, with
   2.8's three settings' texts.
4. **65.4 — Show a lesson's short form before its level.** 2.3, with `lesson.play` and
   `lesson.whole`; the specs 1 and 2, and the specs there are set right.
5. **65.5 — Show the lesson's reply in the answer's card.** 2.4's page side and 2.6;
   the specs 3, 5, 6, 7 and 8.
6. **65.6 — Offer the lesson, and then the hint, to a child stuck.** 2.7; the spec 4.
7. **65.7 — Say in the documents the short form, the replies and the stuck offer.**
   `docs/dev/course.md` (a lesson's files, the replies' table of the pilot),
   `docs/dev/plan.md` (the sprint done, the two pilots' order), `README.md` and
   `README.es.md` where they tell the settings and the lessons, `app/e2e/README.md`.
   Before it, the whole `ci/check.sh --e2e` once, in a copy of the repository. Then the
   report in Spanish with the pictures of the last commit alone (a short form, the
   settings, a reply unfolded and folded, the stuck offer with the hint's ring), and
   the prompt for the reviewer.

## 4. The texts, and Gemini

- **The short forms and the replies** are Gemini's, from the two briefs
  `tools/write/briefs/sprint-65-short-lessons-and-replies-chapter-1.md` and
  `…-chapter-2.md`: a brief gives, for each lesson of its chapter, what its short form
  must say and its block of code, and, for each of its replies, the mistake it answers,
  what it must say and its code; Gemini gives the words, in Spanish and in English.
  They were read and corrected by CLAUDE-designer, then corrected by the owner in
  Spanish on a document of their own (2026-12-01), and the English follows the
  Spanish: the files hold the owner's words. The final files are in
  `drafts/sprint-65-final/content/lessons/<id>/` (`short.es.md`, `short.en.md`,
  `replies.es.json`, `replies.en.json`, for each of the sixteen): piece 65.2 copies
  them into `content/lessons/<id>/` as they are. A word of them that a test refuses is
  the owner's to change: stop and ask.
- **The screen's eleven texts** (2.8) are too small to brief; the owner read them in
  the same document and left them as they are.

## 5. The prompt for CLAUDE-programmer

The owner gives it once sprint 64 is reviewed and this plan is committed, and clears
the programmer's context (`/clear`) before it. The texts of section 4 are final.

```
You are CLAUDE-programmer of Kydux (/home/other/Projects/kydux). Build sprint 65.

What the sprint is: a pilot, in the sixteen lessons and nineteen levels of chapters 1
and 2, of lessons that are read short and reply when a run fails. Before a level the
child reads the lesson's short form, one page, with the whole lesson one press away; a
game keeps whether its lessons are read short or long (Settings, short by default).
When a run fails, the world reads what the run did, in one order, and picks at most one
reply of a lesson, which the answer's card shows under the game's own sentence, open
the first time and folded after. Nine things a program does are told apart for it, and
the world keeps what the program's finds were asked and gave. A child who fails twice
with no reply is offered the lesson, and at the third time the hint.

Build on the last commit of main as you find it.

Read first: CLAUDE.md, .claude/working-model.md, docs/dev/README.md,
docs/dev/sprint-65.md (this plan, whole: it leaves nothing for you to design, and its
section 3 is the order of the work), and in docs/dev/architecture.md D379 to D383, with
D31, D33, D37, D51, D71, D349, D354, D363, D376, D377 and D378, which they stand on.
Then your memory notes kydux-sprint-64-state, kydux-checks-per-piece,
kydux-report-images-current, kydux-no-co-authored-by, kydux-docs-present-tense,
kydux-commit-by-path-shared-tree and kydux-dev-server-build. Then the code:
world/kydux_world/run.py, advice.py, explain.py, level.py (from_dict, the kinds of
thing and of actor), world.py (cast, the spells' effects, the bump, the three finds),
goals.py (the collect goal) and things.py (a door's word and seal);
world/tests/test_answers.py, test_levels_content.py and test_course_content.py;
app/scripts/pack-world.mjs; app/src/content/course.ts and lessons.ts; app/src/main.ts
(parseRoute, route, showLesson, the level's show, lessonBefore); app/src/ui/lesson.ts,
lessontest.ts, level.ts (render, showLater), outcome.ts, fold.ts and settings.ts;
app/src/progress/store.ts and progress.ts; app/src/runtime/protocol.ts and worker.ts;
tools/i18n_check.py; app/e2e/helpers.ts, lesson.spec.ts and later-guides.spec.ts.

Build the 7 pieces of section 3 in order, one commit each (65.1 to 65.7), by path
(git commit -m ... -- <files>), with no Co-Authored-By line nor any other attribution.
The words are written: copy drafts/sprint-65-final/content/lessons/<id>/ (short.es.md,
short.en.md, replies.es.json, replies.en.json, sixteen lessons) as they are; the
screen's texts are the table of the plan's 2.8.

Limits: nothing is pushed, no timer is set, nothing is published or deployed. The
owner's server on port 5173 is never stopped, and nothing is built or packed in the main
tree's app/ while it runs: ci/check.sh and the specs run in a copy of the repository,
and the whole ci/check.sh --e2e runs once, in a copy, before the last commit. nginx is
never touched. Never run a formatter over app/. No look of the game changes but what
the plan names, and no page of a lesson and no text of a level changes.

What decides: the plan. Where the plan does not say, or where the code contradicts it,
stop and ask the owner; what the owner decides differently becomes a decision from D384
on, written in docs/dev/architecture.md.

Hand over in Spanish: what was built, piece by piece with its commit; the pictures of
the last commit alone (a short form, the settings, a reply unfolded and folded, the
stuck offer with the hint's ring), by their full paths; what the owner can try (the
plan's 2.10); what was left and why. Then the prompt in English for CLAUDE-designer to
review the sprint, and whether to clear each agent's context before it.
```

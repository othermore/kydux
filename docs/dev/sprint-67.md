# Sprint 67 — Every lesson read short, with its replies, and every start card in forty words

Planned 2026-12-02 on `main` at `a1f70a05` (sprints 65 and 66 built, reviewed and tried
by the owner; the start cards of chapters 1 and 2 shortened; sprints 64 to 66 not
released). The two pilots are done and the owner asks for the rest of the course: *hemos
hecho el piloto de dos capítulos, hay que terminar todos con la misma lógica*, and *se
tienen que hacer los dos cambios: lecciones cortas y tarjetas más cortas*. This sprint
brings both to chapters 3 to 5, with what the pilots left for them: the checks of the
mistakes those chapters hold, the readings of `replies.py` noted at the review of sprint
65, and a size for a start card that a test holds.

**Where it is today**

- **The lessons.** The 16 lessons of chapters 1 and 2 have a short form and 42 replies
  between them. The 24 lessons of chapters 3 to 5 have neither: a game that reads short
  reads them whole and is asked for their blocks (D384).
- **The levels.** A level takes replies only when a lesson of its own holds some (D380),
  so the 29 levels of chapters 3 to 5 take none: a failed run there is answered by the
  game's own sentence alone, no failed run is counted, and neither the lesson, the
  screen's help (D391) nor the step `lost` (D390) is offered.
- **The checks.** `world/kydux_world/replies.py` tells ten things apart (D382, D389).
  None is a mistake of chapters 3 to 5: an attribute called, one `=` in a condition, a
  direction without quotes, an `else` badly made, a function never called or called with
  another count of arguments, a find in the dark.
- **The wrong programs.** The course has 192, and the 19 levels of chapters 1 and 2 say
  in `wrong/replies.json` what each of theirs brings.
- **The readings noted at the review of sprint 65.** `error:unknown_name*` brings
  `objects-and-actions/shape` from the corridor to the door of chapter 2, whatever the
  name is: a variable used before its line, an object's name misspelt and a method
  written without its object get the same words. A level's given program run as given is
  the last signal asked (D381), so in a level to fix the reply is the one of whatever
  the given program fails on, and *the-moving-key* answers its given program with
  `the-distance/changes`.
- **The spells.** `blocked:nothing_near` is osto's refusal alone (`_osto` of
  `world.py`), and its sentence, `blocked.nothing_near` of the catalogues, tells of a
  spell that brings things. `fendra/reach` answers it, starred, though fendra is refused
  with `out_of_reach`.
- **The answer's room.** D363 keeps five lines of code in sight under the hints and the
  answer, and the hints' box is what gives way; a reply under the answer gives way to
  nothing. At 1024×700 the corridor's empty program, answered with its reply, scrolls
  the editor's column by 40 px, and no spec measures it: the specs of the room run
  *the-check*, which takes no replies.
- **The start cards.** The cards of chapters 1 and 2 are 40 words or fewer in each
  language, and no test holds it. Of the 29 cards of chapters 3 to 5, 22 are longer in
  one language at least, the longest 117 words.

**What was tried before planning**

- The whole design was written as data and assembled in a copy of the repository: the
  replies of the 24 lessons, the six lessons of the pilot that change, twelve new checks
  in `replies.py`, thirteen new wrong programs, a `wrong/replies.json` for every level,
  the texts and the cards. A draft, local, runs the course's 205 wrong programs in the
  world, in both languages, and compares each with its level's file: every one brings
  what the file says, each of the course's 101 replies is brought by one program at
  least, and the levels of the pilot bring what they bring today but
  `the-moving-key/as_given` and the two new programs (2.5).
- In that copy, the world's tests but the replies' pass whole (3131), the project's and
  the tools' pass (582), and `tools/i18n_check.py` finds the two languages in step. Of
  the replies' tests, 622 pass and 6 fail, each for a reason 2.5 names.
- The twelve checks alone, with today's content: the replies' tests pass but the three
  of a find asked a word that is no kind, whose signals gain `new:empty_variable`. No
  run of the pilot changes its reply by the checks alone, which is why they are a piece
  of their own (67.1).
- Which spells can be cast and do nothing: *zelim* and *kirra* alone. *osto* is refused
  with `nothing_near`, *orvim* with `no_map`, *drevo* with `no_broom` and `no_landing`,
  *minka* with `already_here` and `already_living`, *fendra* with `out_of_reach`. So a
  reply to `new:cast_nothing.<spell>` exists for those two, and the other spells are
  answered by their refusal.
- The readings mended, each run in the world: `book = find_nearest("book")` brings
  `objects-and-actions/shape`; `puerta.open()` at Wenna's door brings
  `each-thing-its-methods/its_name`; `wizard.move_right(steps)` a line before
  `steps = 3` brings `a-name-for-a-value/before_its_line`; `wizard.move_right(ocho)` at
  the corridor brings no reply and the game's own sentence, and in the reading room
  `a-name-for-a-value/same_name`; `my_key = wizard find_nearest("key")` and
  `steps = 2 pasos` bring `a-name-for-a-value/naming`, as today.
- The texts: Gemini's drafts from five briefs, corrected, and checked by a draft, local,
  against the design and the sizes of D379 and D380 (48 short forms, 118 replies' words
  in the two languages, no problem); the cards against 40 words with each of the
  wizard's choices, none over in the whole course.
- The page's unit tests in that copy: 769 pass, and the one that reads osto's sentence
  is red until it reads the new one (2.5); the types check.
- The browser's suite, whole, in that copy with three workers: of its 748 specs 692
  pass, 40 are skipped and 16 are red. Four are red by the content, as expected: the two
  of `chapter-3.spec.ts` and the two of `replies.spec.ts` that 2.6 names. Six measure a
  movement frame by frame (`glide.spec.ts`, `chapter-4.spec.ts`, `levels.spec.ts`), fail
  under the load of three workers on a machine that draws by software, and pass run
  alone. Six are of `screens.spec.ts`, and are a finding: they measure the room the code
  keeps (D363, D366) in *the-check* with its program run as given, whose answer brings
  `notes/level_notes` with the sprint. **An answer with its reply is taller than the
  room a low window leaves it.** With no hint taken, the editor's column scrolls by 76
  px at 1024×700, 101 px at 900×600 and 5 px at 1280×720 in *the-check*, and by 77, 93
  and 60 px under *the-race*'s reply with code; with three hints taken, by 148 px at
  1024×700 and 29 px at 1366×768. At 1366×768 with no hint, and at 1920×1080, nothing
  scrolls. In every one the code keeps its five lines, the page is the window's height
  and the card does not scroll inside itself: it is D363's last resort, the column that
  scrolls inside the level. With the three changes 2.6 gives `screens.spec.ts`, tried in
  the copy, its 25 specs pass.

## 1. Decisions taken here

Written in full in `docs/dev/architecture.md`:

- **D392 — Every lesson has a short form and its replies, and every level takes
  replies.** The pilot's two things are the whole course's: 40 lessons, 101 replies, 48
  levels that say what each wrong program brings. The stuck offer, the screen's help and
  the step `lost` come to every level with them.
- **D393 — In a level to fix, the given program run as given is answered first.** A
  check asked before every other, `fix_unchanged`, with two replies of `notes`: the one
  that sends to the comments where the given program has some, and one that says the
  program is to be fixed where it has none.
- **D394 — The mistakes of chapters 3 to 5 are told apart.** Seven checks: an attribute
  called, one `=` in a condition, a direction without quotes, an `else` badly made, a
  function never called, a function of the program called with another count of
  arguments, a find in the dark. A check reads a line's text only where the program does
  not parse.
- **D395 — A name that does not exist is told apart by how it is written, and so is a
  variable that holds nothing.** Four checks: a variable used before the line that gives
  it, a method written without its object, an object's name the program does not have,
  and nothing asked for an attribute or a method. `objects-and-actions/shape` answers
  the second and the third; no reply answers a name that is none of them, and the game's
  own sentence stands.
- **D396 — A spell that does nothing or is refused is answered in that spell's own
  words.** *kirra* cast in a lit room has its reply; osto's refusal has a sentence that
  tells of the hole, and its reply; `fendra/reach` answers fendra's own refusal alone.
- **D397 — A start card is 40 words or fewer in each language.** With each of the
  wizard's choices, held by a test over every level. A card tells the story and what is
  asked; the lesson's idea, the steps and the numbers are the lesson's and the
  comments'.
- **D398 — In English, `()` are *parentheses*, `[]` *square brackets* and `{}` *curly
  braces*.** The owner's words on this plan's question. Every English text of the course
  says them so on `main`, the whole lessons too, and the sprint's texts with them.

## 2. What is asked

No code of the page changes: the short form, the reply in the answer's card, the stuck
offer and the help are those of sprints 65 and 66, and they reach chapters 3 to 5
because their lessons gain replies. The work is content, twelve checks of the world,
tests and specs.

### 2.1 The content: every lesson's short form and replies

**The 24 lessons of chapters 3 to 5.** Each gains four files, copied from
`drafts/sprint-67-final/content/lessons/<id>/` (section 4): `short.es.md`,
`short.en.md`, `replies.es.json` and `replies.en.json`. And its `lesson.json` gains the
key `replies`, in the order written here, each reply with its `id`, its `when` and its
`page` (a signal with a `*` holds in every later level, D381):

- `the-cells`: `count`, page 2: `goal:reach`
- `where-i-am`: `no_parens`, page 2: `new:attribute_called*` · `from_here`, page 3:
  `goal:reach`
- `waiting`: `how_long`, page 1: `status:caught`
- `true-or-false`: `two_equals`, page 2: `new:single_equals*` · `quoted`, page 1:
  `new:bare_direction*`
- `if`: `indent`, page 3: `error:indentation*` · `colon`, page 2: `error:missing_colon*`
  · `look_first`, page 2: `status:caught`
- `else`: `shape`, page 2: `new:else_shape*` · `ask_the_door`, page 3: `blocked:locked`
- `repeat`: `same_lines`, page 2: `goal:lines_under` · `turns`, page 2: `goal:reach`
- `while`: `not_a_count`, page 1: `status:caught*` · `never_ends`, page 2:
  `status:too_many_ticks*`
- `kirra-and-osto`: `dark_only`, page 1: `new:cast_nothing.kirra*` · `light_first`, page
  1: `new:find_in_the_dark*` · `no_spell_needed`, page 2: `blocked:unknown_spell` ·
  `fell`, page 2: `bump:hole`
- `the-two-coordinates`: `computed`, page 2: `blocked:nothing`
- `the-portal`: `beside`, page 2: `blocked:nothing_near*` · `forever`, page 1:
  `status:too_many_ticks` · `hold`, page 2: `goal:cast`, `bump:hole`
- `the-broom`: `where`, page 2: `blocked:too_far`
- `lists`: `how_many`, page 2: `goal:say`, `error:arguments` · `index`, page 3:
  `error:index_range`
- `for-each`: `walk_to_each`, page 1: `blocked:too_far*` · `as_many_turns`, page 2:
  `error:index_range*`
- `checking-each`: `look_first`, page 1: `error:no_knot*`
- `less-or-greater`: `no_negative`, page 3: `error:arguments` · `from_positions`, page
  2: `blocked:too_far`
- `drevo`: `fly_over`, page 1: `blocked:no_walk*`
- `an-action-of-your-own`: `call_it`, page 1: `new:def_never_called*` · `wrong_way`,
  page 2: `noted:wrong_way*` · `wherever`, page 2: `goal:lines_under`,
  `goal:through_in_order`
- `arguments-of-your-own`: `count_args`, page 1: `new:function_arguments*` ·
  `for_every_pair`, page 1: `goal:before`
- `a-kind-of-thing`: `six_kinds`, page 4: `told:spark*` · `is_a_familiar`, page 5:
  `told:not_a_familiar*` · `object_not_class`, page 5: `error:arguments`
- `what-it-knows`: `colours`, page 4: `told:pale_colour*`, `told:pale_grey*` ·
  `before_minka`, page 2: `goal:trial`
- `born-complete`: `self_first`, page 2: `error:missing_self*` · `as_many`, page 3:
  `error:object_arguments*` · `in_order`, page 3: `told:pale_colour` · `kept_in_self`,
  page 2: `goal:trial` · `one_line`, page 1: `goal:noted`
- `what-it-inherits`: `call_first`, page 3: `blocked:not_here` · `lead_it_out`, page 3:
  `goal:familiar_at`, `goal:born`
- `what-it-does`: `inside_the_class`, page 2: `error:no_such_method*` · `its_data`, page
  3: `error:object_arguments` · `x_then_y`, page 4: `bump:wall` · `pieces_positions`,
  page 3: `blocked:nothing` · `seen_from_the_room`, page 3: `goal:collect` ·
  `bring_back`, page 4: `goal:collect.found`

How they fall, which the tests of 2.5 hold:

- **The same signal, by more than one lesson.** A signal without a star is its lesson's
  levels' alone, so `goal:reach` is answered by `the-cells/count`,
  `where-i-am/from_here` and `repeat/turns`, each in its own level; `error:arguments` by
  `lists/how_many`, `less-or-greater/no_negative` and
  `a-kind-of-thing/object_not_class`; `blocked:nothing` by
  `the-two-coordinates/computed` and `what-it-does/pieces_positions`; `goal:trial` by
  `what-it-knows/before_minka` and `born-complete/kept_in_self`.
- **A run caught.** `waiting/how_long` in *the-tunnel-exit* and `if/look_first` in
  *by-the-statues* answer it in their own levels; from *past-the-teacher* on,
  `while/not_a_count` does, starred.
- **Too far.** `blocked:too_far` is `the-broom/where` in its level,
  `for-each/walk_to_each` from *the-brooms-on-the-wall* on, and
  `less-or-greater/from_positions` in the two levels of its lesson, an own lesson coming
  before a kept one.
- **A colour that is no colour.** `what-it-knows/colours` answers `told:pale_colour` and
  `told:pale_grey` to the course's end; in the two levels of `born-complete`, `in_order`
  answers `told:pale_colour` first: the data given the other way round make the name a
  colour.
- **A short form's block.** It is the brief's, fenced to try where it runs in the level
  after it and shown where it does not (`what-it-knows`, whose block ends on the error
  the lesson is about). `the-cells`' short form names `{friend}` and `what-it-inherits`'
  block `{familiar_var}`: the page puts the wizard's words in a short form as in a
  lesson.

**Six lessons of the pilot change**, in `lesson.json`; the four that gain a reply take
their two `replies.<lang>.json` whole from
`drafts/sprint-67-final/content/lessons/<id>/`, the new reply last:

- `notes`: `level_notes` answers `new:fix_unchanged.notes*` and
  `late:given_unchanged.notes*`; a new reply, `as_given`, page 3:
  `new:fix_unchanged.plain*` (D393).
- `objects-and-actions`: `shape` answers `error:syntax`, `new:action_alone*` and
  `new:unknown_object*`, and `error:unknown_name*` no more (D395).
- `a-name-for-a-value`: a new reply, `before_its_line`, page 2:
  `new:used_before_given*`.
- `each-thing-its-methods`: a new reply, `its_name`, page 2: `new:unknown_object*`. From
  Wenna's door on it comes before `objects-and-actions/shape`, the nearest lesson before
  a level being asked first.
- `finding-things`: a new reply, `found_nothing`, page 1: `new:empty_variable*`.
- `fendra`: `reach` answers `blocked:out_of_reach*` alone (D396).

With them the course holds 101 replies: the pilot's 42, these 4 and the 55 of chapters 3
to 5.

### 2.2 The twelve new checks

`checks` of `world/kydux_world/replies.py` asks 22 things, in this order; the ten of
today keep their rule and their place among themselves. The validated module is
`drafts/sprint-67-prep/prototype/replies.py`, a reference to read, not to copy: its
docstrings say ten checks, and `ruff format` changes one expression of it.

1. *New.* `fix_unchanged`: the level's `kind` is `fix`, it carries `replies`, and the
   program is the given one by the rule of `given_unchanged` (D382). Its signal is
   `new:fix_unchanged.notes` where the given program holds a comment and
   `new:fix_unchanged.plain` where it holds none. It is asked before the program is
   parsed.
2. `empty_program`.
3. `bare_object`.
4. `spell_said`.
5. `word_capitals`.
6. `bare_word`.
7. *New.* `bare_direction`: a side of a comparison (`ast.Compare`: its `left` or one of
   its `comparators`) is a bare name among `up`, `down`, `left` and `right` that the
   program binds nowhere and the level does not give.
8. *New.* `def_never_called`: the run ended on no error, and a function defined at the
   program's top level (`ast.FunctionDef` in the module's body) is the name of no call
   in the program (an `ast.Call` whose `func` is that `ast.Name`). A method of a class
   is not asked.
9. `unreadable_assignment`.
10. *New.* `single_equals`: the error's kind is `syntax`, the error's line as written
    begins with `if`, `elif` or `while`, and, its strings and its comment taken out,
    holds an `=` that is no part of `==`, `!=`, `<=` or `>=`.
11. *New.* `else_shape`: the error's kind is `syntax` or `missing_colon`, and the
    error's line as written begins with `else`.
12. *New.* `attribute_called`: the error is a `TypeError` whose message says the object
    is not callable, and a call written on the error's line (or over it) is of an
    attribute the game gives: a member of `api.table()` of kind `attribute`.
13. *New.* `function_arguments`: the error is a `TypeError` whose message says that a
    function is missing positional arguments or takes another count than it was given,
    and that function is defined at the program's top level. A method of the game called
    with another count is `error:arguments`, and a class's `__init__` is
    `error:object_arguments`, as today.
14. *New.* For an error of kind `unknown_name`, one of three at most, asked in this
    order. `used_before_given`: the program gives the name a value (an assignment, a
    `for`, a parameter, a `def` or a `class`) and the first line that does is after the
    error's. `action_alone`: the name is a member of the game (`api.MEMBERS`, `api.OWN`)
    or a method of a class of the program, and a call on the error's line is of that
    bare name. `unknown_object`: the program binds the name nowhere, and on the error's
    line the name is asked for an attribute or a method (`ast.Attribute` whose `value`
    is that name).
15. `find_unknown_word`.
16. `cast_nothing`.
17. *New.* `find_in_the_dark`: the level is dark, the room is not lit when the run ends
    (`World.lit`), and a find of the run gave nothing.
18. *New.* `empty_variable`: the run ended on an error whose message begins
    `'NoneType' object has no attribute`: nothing was asked for an attribute or a
    method.
19. `door_wants_word`.

And last of all the signals, as today, `late:given_unchanged.<notes|plain>`, which holds
in a level to fix too.

Checks 9 to 14 are asked only of a run that ended on an error, and 10 to 14 only where
the error names a line of the program. The rule of D394 holds for all:
`unreadable_assignment`, `single_equals` and `else_shape` read the error's line as the
child wrote it, the program having no tree; every other check reads the tree, the error
or the world. No event and no result gains a key.

The signals are the checks' names (`new:<check>`), and their place among the families is
D381's. Three orders matter, and the tests hold them: `fix_unchanged` before every other
check, so that *the-check*'s given program, which ends on a broom with no knot, is
answered by `notes/level_notes`; `find_unknown_word` before `empty_variable`, so that a
find asked a word that is no kind keeps `finding-things/game_word`; `find_in_the_dark`
before `empty_variable`, so that a find made before *kirra* is answered by
`kirra-and-osto/light_first`.

### 2.3 Osto's sentence

`blocked.nothing_near` says, in `i18n/es.json`, *No hay ningún agujero a mi lado para
que el hechizo lo mantenga cerrado.*, and in `i18n/en.json`, *There is no hole beside me
for the spell to hold shut.* The words are in
`drafts/sprint-67-final/content/sentences/nothing-near.<lang>.json`;
`app/src/engine/words.test.ts` holds the English one. Nothing else of the catalogues
changes.

### 2.4 The start cards

The cards of 22 levels are copied from
`drafts/sprint-67-final/content/levels/<id>/text.es.json` and `text.en.json`, 44 files,
each the level's whole text with `intro` alone other than today's (the Spanish cards of
`orlas-orders` and `out-of-the-circle` are within the size and stay as they are):
`the-doors-corridor`, `the-dark-tunnel`, `the-tunnel-exit`, `by-the-statues`,
`left-or-right`, `the-three-doors`, `past-the-teacher`, `the-dark-room`,
`the-night-walk`, `the-broom-at-your-feet`, `the-brooms-on-the-wall`, `the-check`,
`the-nearest-broom`, `the-brooms-in-the-straw`, `the-rings`, `the-race`, `the-rematch`,
`the-name-and-the-colour`, `one-line-in-the-book`, `the-slate`, `out-of-the-circle` and
`orlas-orders`. `levels/start-cards.<lang>.json` there is the designer's list and is not
copied. The starting programs, their comments, the hints and every other text of a level
stay.

A test of `world/tests/test_course_content.py` holds the size (D397): for every level of
the course and each language, the `intro` with the wizard's words put in (`for_wizard`
of `world/tests/wizard_words.py`), for a boy and for a girl, is 40 words or fewer, a
word being what `str.split` gives.

The new cards write no spell's word in italics but *the-night-walk*'s, which says *osto*
once.

### 2.5 The world's tests

**Every level says what its wrong programs bring.** The 29 levels of chapters 3 to 5
gain `wrong/replies.json`, and three of the pilot's change. The files of chapters 3 to
5, the new programs marked:

- `the-doors-corridor`: `a_cell_short`, `stops_short`, `up_first` → `the-cells/count`
- `the-dark-tunnel`: `a_cell_short`, `never_up`, `right_first` → `where-i-am/from_here`
  · *new* `position_called` → `where-i-am/no_parens`
- `the-tunnel-exit`: `stops_short` → `null` · `the_walk_alone`, `waits_one` →
  `waiting/how_long`
- `by-the-statues`: `down_two_always`, `the_condition_on_down`, `the_walk_alone` →
  `if/look_first` · *new* `no_colon` → `if/colon` · *new* `one_equals` →
  `true-or-false/two_equals` · `the_body_not_moved_in` → `if/indent` · *new*
  `up_without_quotes` → `true-or-false/quoted`
- `left-or-right`: *new* `else_with_a_condition` → `else/shape` · `open_from_afar` →
  `each-thing-its-methods/beside` · `the_branches_swapped`, `the_left_door_always`,
  `the_right_door_always` → `else/ask_the_door`
- `the-wrong-door`: `one_branch_swapped` → `else/ask_the_door` ·
  `opened_before_the_walk` → `each-thing-its-methods/beside` · `the_given_program` →
  `notes/as_given`
- `the-three-doors`: `stops_at_the_third` → `repeat/turns` · `the_body_not_moved_in` →
  `if/indent` · `the_given_program` → `repeat/same_lines` · `three_cells_a_time` →
  `each-thing-its-methods/beside`
- `past-the-teacher`: `the_loop_on_left`, `the_walk_alone`, `waits_four`, `waits_one` →
  `while/not_a_count` · *new* `waits_for_a_look_that_never_comes` → `while/never_ends`
- `the-opening-hole`: `osto_at_once` → `kirra-and-osto/no_spell_needed` ·
  `the_walk_alone`, `waits_three` → `kirra-and-osto/fell`
- `the-dark-room`: *new* `kirra_twice` → `kirra-and-osto/dark_only` · `no_kirra` →
  `kirra-and-osto/light_first` · `no_pick_up` → `keys-and-doors/locked` ·
  `opened_from_afar` → `each-thing-its-methods/beside` · `the_counts_typed`,
  `x_and_y_swapped` → `the-two-coordinates/computed`
- `the-night-walk`: `no_wait_for_dask`, `waits_three_for_dask` → `while/not_a_count` ·
  `no_wait_for_the_hole` → `the-portal/hold` · `open_before_the_key` →
  `keys-and-doors/locked` · *new* `osto_a_cell_early` → `the-portal/beside` ·
  `waits_for_the_hole` → `the-portal/forever`
- `the-broom-at-your-feet`: `a_key_looked_for` → `finding-things/found_nothing` ·
  `found_from_the_wall` → `the-broom/where` · `the_untie_alone` →
  `finding-things/game_word`
- `the-shed`: `a_number_typed`, `the_list_said`, `the_walk_to_the_wall` →
  `lists/how_many` · *new* `the_sixth_of_five` → `lists/index`
- `the-brooms-on-the-wall`: `a_step_for_each`, `the_list_from_the_middle`,
  `the_list_made_at_the_door` → `for-each/walk_to_each` · `the_steps_written_out` →
  `for-each/as_many_turns`
- `the-check`: `the_given_program` → `notes/level_notes` · `the_if_turned_round` →
  `checking-each/look_first` · `the_knots_written_out` → `for-each/as_many_turns` ·
  `the_untie_before_the_walk` → `for-each/walk_to_each`
- `the-nearest-broom`: `always_left_and_up`, `always_up`, `the_comparison_turned_round`
  → `less-or-greater/no_negative` · `the_untie_before_the_walk` →
  `less-or-greater/from_positions`
- `the-brooms-in-the-straw`: `left_and_down_only`, `only_sideways_compared`,
  `the_comparison_turned_round`, `the_untie_before_the_walk` →
  `less-or-greater/no_negative` · `the_steps_written_out` →
  `less-or-greater/from_positions`
- `the-first-flight`: `landed_on_the_water`, `short_of_the_stone` → `null` ·
  `the_word_said_not_cast` → `your-first-spell/cast_not_say` · `walked_into_the_water` →
  `drevo/fly_over`
- `the-rings`: `a_loop_round_the_pair`, `the_given_program` →
  `an-action-of-your-own/wherever` · `defined_and_never_called` →
  `an-action-of-your-own/call_it` · `the_pair_upside_down` →
  `an-action-of-your-own/wrong_way` · `turned_inside_the_ring` → `null`
- `the-race`: `eighteen_lines`, `the_arguments_turned_round`, `two_pairs_skipped` →
  `arguments-of-your-own/for_every_pair` · *new* `one_number_only` →
  `arguments-of-your-own/count_args` · `the_pair_upside_down` →
  `an-action-of-your-own/wrong_way`
- `the-rematch`: `only_the_first_move` → `an-action-of-your-own/call_it` ·
  `the_race_s_program` → `notes/level_notes` · `two_pairs_missed` →
  `arguments-of-your-own/for_every_pair`
- `the-circle`: `a_dragon` → `a-kind-of-thing/six_kinds` · `a_method_of_its_own`,
  `go_to_before_its_level` → `null` · *new* `minka_alone`, `the_class_called` →
  `a-kind-of-thing/object_not_class` · `no_parent` → `a-kind-of-thing/is_a_familiar`
- `the-name-and-the-colour`: `a_blue_fox`, `a_grey_hare` → `what-it-knows/colours` ·
  `a_name_of_two_words`, `its_age` → `null` · `named_after_the_cast`, `no_name` →
  `what-it-knows/before_minka`
- `one-line-in-the-book`: `no_self` → `born-complete/self_first` · `one_datum` →
  `born-complete/as_many` · `the_attributes_outside_the_class` →
  `born-complete/one_line` · `the_data_the_other_way_round` → `born-complete/in_order`
- `the-slate`: `as_given` → `notes/as_given` · `called_before_made` →
  `a-name-for-a-value/before_its_line` · `self_added_only`, `the_name_kept_only` →
  `born-complete/kept_in_self`
- `out-of-the-circle`: `a_blue_fox` → `what-it-knows/colours` · `a_cell_short`,
  `the_starting_code`, `up_first` → `what-it-inherits/lead_it_out` ·
  `moved_before_it_is_called` → `what-it-inherits/call_first`
- `orlas-orders`: `a_go_to_with_no_data` → `what-it-does/its_data` · `another_kind`,
  `init_changed` → `null` · `no_go_to` → `what-it-does/inside_the_class` ·
  `the_row_first` → `what-it-does/x_then_y`
- `the-small-passage`: `a_corner_a_cell_short`, `straight_to_the_room` →
  `what-it-does/x_then_y` · `the_first_corner_only` → `null`
- `the-forgotten-room`: `found_from_the_corridor` → `what-it-does/seen_from_the_room` ·
  `no_minka`, `no_pick_up` → `what-it-does/bring_back` · `the_pieces_as_numbers` →
  `what-it-does/pieces_positions`

Of the pilot's: `the-corridor` gains `the_object_misspelt` →
`objects-and-actions/shape`; `wennas-door` gains `the_door_s_own_name` →
`each-thing-its-methods/its_name`; `the-moving-key` says `as_given` →
`notes/level_notes`.

Eleven of these runs bring no reply. Three are well written and count wrong, and the
stuck offer answers them: `the-tunnel-exit/stops_short`,
`the-first-flight/short_of_the_stone` and `the-small-passage/the_first_corner_only`.
Eight end on a word of the game that says what to do, and are left to it (2.8):
`the-first-flight/landed_on_the_water`, `the-rings/turned_inside_the_ring`,
`the-circle/a_method_of_its_own` and `go_to_before_its_level`,
`the-name-and-the-colour/a_name_of_two_words` and `its_age`, `orlas-orders/another_kind`
and `init_changed`.

The thirteen new wrong programs, each in its level's `wrong/`:

```python
# the-corridor/wrong/the_object_misspelt.py
wizzard.move_down()
wizard.move_down()
wizard.move_down()
wizard.move_left()
wizard.move_left()

# wennas-door/wrong/the_door_s_own_name.py
wennas_door.open()
wizard.move_up(2)

# the-dark-tunnel/wrong/position_called.py
print(wizard.position())
wizard.move_up()
wizard.move_right(5)

# by-the-statues/wrong/no_colon.py
if dask.facing == "up"
    wizard.move_down(2)
wizard.move_right(4)
wizard.move_down(2)

# by-the-statues/wrong/one_equals.py
if dask.facing = "up":
    wizard.move_down(2)
wizard.move_right(4)
wizard.move_down(2)

# by-the-statues/wrong/up_without_quotes.py
if dask.facing == up:
    wizard.move_down(2)
wizard.move_right(4)
wizard.move_down(2)

# left-or-right/wrong/else_with_a_condition.py
if left_door.locked:
    wizard.move_down(2)
    wizard.move_right(3)
    right_door.open()
    wizard.move_down(3)
    wizard.move_right(3)
else right_door.locked:
    wizard.move_down(2)
    wizard.move_left(3)
    left_door.open()
    wizard.move_down(3)
    wizard.move_right(9)

# past-the-teacher/wrong/waits_for_a_look_that_never_comes.py
wizard.move_down(4)
while dask.facing != "up":
    wizard.wait()
wizard.move_down(7)

# the-dark-room/wrong/kirra_twice.py
wizard.cast("kirra")
wizard.cast("kirra")
my_key = wizard.find_nearest("key")
print(my_key.position)

# the-night-walk/wrong/osto_a_cell_early.py
wizard.move_down()
wizard.pick_up()
wizard.move_down()
door.open()
wizard.move_down()
wizard.cast("osto")
wizard.move_down(4)
while dask.facing == "right":
    wizard.wait()
wizard.move_down(4)

# the-shed/wrong/the_sixth_of_five.py
brooms = wizard.find_all("broom")
print(brooms[5])
wizard.say(len(brooms))

# the-race/wrong/one_number_only.py
def two_rings(to_second, to_next):
    wizard.move_up(2)
    wizard.move_right(to_second)
    wizard.move_down(2)
    wizard.move_right(to_next)

wizard.cast("drevo")
wizard.move_right(1)
two_rings(2)
two_rings(3)
two_rings(2)
two_rings(3)

# the-circle/wrong/minka_alone.py
class Fox(Familiar):
    pass

pimu = Fox()
wizard.cast("minka")
```

The files hold the code alone, without the comment line that names them here.

**`world/tests/test_replies.py`, what changes:**

- The levels that say their wrong programs' replies are every level of the course
  (`test_the_levels_of_chapters_1_and_2_say_their_wrong_programs_replies` takes that
  name and that list), and every level of the course is given replies
  (`test_a_level_after_chapter_2_is_given_no_replies` is that test). The helpers'
  `always`, which gave replies to a level whose lessons held none, goes.
- The helper that makes a level's `replies` gives `given` as the page does, with the
  wizard's words put in: `for_wizard(text["starting_code"], "boy", lang=lang)`.
  *the-slate*'s given program names the familiar.
- `test_a_wrong_program_brings_the_reply_its_level_says` runs each program in each
  language. A wrong program that is its level's given program (the English given
  program's lines of code) is run in the other language as that language's given
  program: a given program's names are translated (`brooms`, `escobas`), and the child
  who runs it as given runs their own language's.
- `test_a_find_asked_a_word_that_is_no_kind_is_told_apart`: the signals are
  `new:find_unknown_word` and then `new:empty_variable`.
- Each reply of every lesson is brought by a wrong program of the course, as today: 101.

**`world/tests/test_replies.py`, the new checks**, holding and not:

- `fix_unchanged`: *the-wrong-door*'s given program gives `fix_unchanged.plain`, first
  of what `checks` returns, and the answer `notes/as_given`; *the-check*'s gives
  `fix_unchanged.notes` and the answer `notes/level_notes`, not
  `checking-each/look_first`; *the-three-doors*' given program, a level to improve,
  gives no `fix_unchanged`, and `late:given_unchanged.plain` is its last signal; a given
  program of a level to fix with one number changed gives none.
- `bare_direction`: `if dask.facing == up:` holds; `up = "up"` before it, `== "up"`, and
  `wizard.move_up()` do not.
- `def_never_called`: a function defined and never called, in a run with no error,
  holds; a function called, a method of a class, and a run that ended on an error do
  not.
- `single_equals`: `if dask.facing = "up":` and `while x = 1:` hold; an `if` with no
  colon, `steps = = 2`, and `if x == "a=b":` with another mistake on the line do not.
- `else_shape`: `else right_door.locked:` and an `else` with no colon hold; an `else`
  moved in too far is `error:indentation` and does not.
- `attribute_called`: `wizard.position()` and `left_door.locked()` hold;
  `print(wizard.position)` and a call of a name the program gave a number do not.
- `function_arguments`: `two_rings(2)` for a function of two holds, and so does one
  argument too many; `wizard.move_up(1, 2)` is `error:arguments` and a class's
  `__init__` given another count is `error:object_arguments`.
- The three of a name: `wizard.move_right(steps)` a line before `steps = 3` is
  `used_before_given`; `move_down()` and `book = find_nearest("book")` are
  `action_alone`; `wizzard.move_down()` and `puerta.open()` are `unknown_object`;
  `wizard.move_right(ocho)` is none of them, and at the corridor the run's `failure` is
  `own:error:unknown_name`; an unknown function called, `g()`, is none of them.
- `empty_variable`: a find that gives nothing and then `.position` asked of it holds;
  with the find asked a word that is no kind, `find_unknown_word` comes before it.
- `find_in_the_dark`: in *the-dark-room*, a find before *kirra* holds, and comes before
  `empty_variable`; the same find after *kirra* does not, nor a find that gives nothing
  in a level that is not dark.
- The order: `checks` returns the 22 in the order of 2.2 for programs that hold for two
  at once (the three orders 2.2 names).

**`world/tests/test_course_content.py`:** every lesson of the course has
`short.<lang>.md` and `replies.<lang>.json` in every language, and a `replies` in
`lesson.json`; every start card is within the size (2.4). The tests that are there
already hold the new texts' sizes and form.

**`app/src/engine/words.test.ts`:** the sentence of 2.3.

### 2.6 The browser's specs

A spec keeps testing what it tested: where the sprint's content changes what a spec
reads, the spec is given what it read, and its expectation stays. The whole suite was
run with the sprint's content in a copy (*What was tried before planning*), and these
are the specs it turns red, and what each takes; the six that measure a movement and
fail under that run's load take nothing.

**With the cards (67.2):**

- `chapter-3.spec.ts`, *a spell's word shows in italics, with no asterisk (D140)*: it
  opens *the-night-walk*, whose card says *osto*, the one card of the course that keeps
  a spell's word in italics.
- `cards.spec.ts` reads no card's words and holds as it is.

**With the lessons (67.3):**

- `chapter-3.spec.ts`, *the first lesson's last button leads to the level, where the
  map's word opens the plan*: it turns the pages of *the-cells* whole, so its game reads
  long: `readLessonsLong` before the page opens.
- `replies.spec.ts`, its first comment: the mechanism is the whole course's.
- `replies.spec.ts`, *a lesson with no short form is read whole, and asks for its
  blocks, in a game that reads short (D384)*: no lesson of the course comes without a
  short form, so the spec serves the page a course that has one: `content/course.json`
  is routed, and answered with `where-i-am` taken out of its `shorts`. The rule stays
  held.
- `replies.spec.ts`, *a level of chapter 3 answers a failed run with no reply and no
  offer*: its rule is gone (D392), and the spec goes; the new ones below take its place.
- A spec that opens a lesson of chapters 3 to 5 at its own address and reads it whole,
  and is red for that alone, seeds `readLessonsLong` as `lesson.spec.ts` does; the run
  found none but the one of `chapter-3.spec.ts`.

**With a reply in every level (67.3):**

- `screens.spec.ts`, the four specs of *the code stays in sight under the hints and the
  answer (D363)* that run *the-check*'s program as it comes (*at W×H, in the-check, an
  answer and three hints* at its three sizes, *with the code at its largest letter, 24
  px, at 1024×700* and *the hints and the answer fold to one line each, and what is new
  unfolds*): they measure the room of the hints and of an answer that names a line, and
  the given program's answer brings a reply with the sprint. They run a program whose
  answer names line 8 and brings no reply: the given program with `escoba.untie(1)` for
  its last line, which Python refuses in its own words (`error:other`, answered by no
  lesson). Their measures stay as they are.
- `screens.spec.ts`, *at 1280×800 with the eight lines in sight, the editor does not
  move* (D366): it needs the given program's run, and at 1280×800 the answer with its
  reply leaves the editor under eight lines, so the editor moves to the line of the
  error, as D366 asks. Its window is 1280×900, where the eight lines stay in sight over
  the answer and its reply. The other spec of D366 holds as it is.
- `screens.spec.ts`, a new spec, *at 1024×700, in the-check, the given program's answer
  with its reply*: the editor keeps five lines, the page is the window's height, the
  card does not scroll inside itself, the editor's column scrolls, and scrolled to its
  end it shows the reply's link whole. It holds what a low window does with a reply
  today (D363: *the editor's column scrolls inside the level*); whether a reply takes
  less room there is left out, and the owner's to say (2.8).

**New specs**, in `replies.spec.ts`, each a new game in Spanish, the words expected read
from `content/` as the specs there do, and a wrong program read from its level's
`wrong/`:

1. *the-cells* opens as its short form: its title, one page, its block, and the whole
   lesson one press away.
2. *by-the-statues*, `one_equals`: the reply is `true-or-false/two_equals`, with its
   code.
3. *the-wrong-door*, the given program run as given: the reply is `notes/as_given`, and
   its link opens page 3 of `notes`.
4. *the-dark-room*, `no_kirra`: the reply is `kirra-and-osto/light_first`.
5. *the-night-walk*, `osto_a_cell_early`: the card says the catalogue's
   `blocked.nothing_near`, and the reply is `the-portal/beside`.
6. *the-tunnel-exit*, `stops_short` run twice: no reply, and the card offers
   `#stuck-lesson`, which leads to `waiting`, and `#stuck-screen`.
7. *wennas-door*, `the_door_s_own_name`: the reply is `each-thing-its-methods/its_name`.

No more than these: the world's tests hold every reply of every level (2.5), and the
browser's hold that the page shows them in the three chapters.

**The pictures of the report**, of the last commit alone, taken by the specs: a short
form of each of the three chapters; a reply in the answer's card in each, one with code;
*the-wrong-door*'s given program answered; osto's sentence with its reply; the stuck
offer in a level of chapter 3; *the-check*'s given program answered at 1024×700, as the
new spec of `screens.spec.ts` leaves it; three of the new cards, one a chapter.

**The whole check:** `ci/check.sh --e2e` once, in a copy, before the last commit (it
took 73 minutes at sprint 66). Before it, each piece runs `ci/check.sh` and the specs it
touches.

### 2.7 What the owner will try

On the owner's development server, in Spanish, with a new game or their own; a level is
opened by its address or from the map.

1. Any lesson of chapters 3 to 5 opens as one short page, the whole lesson one press
   away; *the-cells* first.
2. *the-dark-tunnel*, `print(wizard.position())`: *Sin paréntesis*.
3. *by-the-statues*: `if dask.facing = "up":` brings *Dos signos de igual*;
   `if dask.facing == up:`, *Cadenas entre comillas*; the `if` with no colon, *Los dos
   puntos*.
4. *left-or-right*, `else right_door.locked:`: *La forma del else*.
5. *the-wrong-door*, the program run as given: *Arregla el programa*. *the-check*, the
   same: *Lee los comentarios*.
6. *past-the-teacher*, `while dask.facing != "up":` with a wait inside: *Bucle sin fin*.
7. *the-dark-room*: a find before *kirra* brings *Ilumina primero*; *kirra* cast twice,
   *Solo en la oscuridad*.
8. *the-night-walk*, *osto* cast a cell before the hole: the game says *No hay ningún
   agujero a mi lado para que el hechizo lo mantenga cerrado.* and the reply is *Justo
   al lado*.
9. *the-shed*, `print(brooms[5])`: *El número del elemento*.
10. *the-rings*, the function defined and never called: *Hay que llamarla*. *the-race*,
    `two_rings(2)`: *Cuenta los argumentos*.
11. *the-circle*, `wizard.cast("minka")` with no object: *Llama al objeto*.
    *one-line-in-the-book*, `__init__` with no `self`: *El primer argumento*.
12. Chapter 2, Wenna's door, `wennas_door.open()`: *El nombre exacto*. The reading room,
    `wizard.move_right(steps)` a line before `steps` is given: *Defínela primero*.
13. A level of chapter 3 failed twice by a count that no reply answers
    (*the-tunnel-exit*, the walk a cell short): the card offers the lesson and the
    screen's help, as in chapters 1 and 2.
14. The start cards of chapters 3 to 5: each within 40 words, the story and what is
    asked.
15. A low window, 1024×700 or a browser made that small: *the-check* run as given. The
    code keeps five lines, the answer's card runs under the window's foot, and the
    editor's column scrolls to the reply's end. It is what a reply does there today, in
    the corridor too; the owner sees it here and says then what is done with it (2.8).
16. The texts. The owner reads them at this trial, on the screen and in
    `drafts/textos-sprint-67.es.md`, which holds every one of them in Spanish and a
    place for each correction; the designer applies the corrections after it.

### 2.8 What is left out, and why

- **A reply to `late:given_unchanged.plain`.** It would answer a program to improve,
  with no comments, run as given; the two there are (*the-three-doors*, *the-rings*) are
  answered by `goal:lines_under`, which says what the level asks.
- **A reply to a spell cast where it does nothing, for the spells that are refused.**
  *osto*, *orvim*, *drevo*, *minka* and *fendra* never do nothing: each is refused with
  a sentence of its own (D396).
- **A reply to the eight runs that end on a word of the game** (2.5). Each of those
  words names what is wrong and what to write: a landing on water, a turn inside a ring,
  a method or an attribute a first-year's familiar does not have, a name of two words, a
  class or a kind changed. A lesson's words under them would say it twice.
- **The whole lessons.** Their pages stay as they are. The English ones say
  *parentheses* for `()`, as the short forms and the replies do (D398).
- **The page's code.** The length setting, the answer's card, the stuck rule and the
  help are as sprints 65 and 66 left them.
- **More room for a reply in a low window.** Under 1366×768 an answer with its reply is
  taller than the room D363 leaves it, and the editor's column scrolls to the reply's
  end (*What was tried before planning*). The sprint brings that to every level and
  mends none of it: how a reply gives way there, as the hints' list does (D346) or
  another way, touches D363 and D387, which are the owner's own words, and is theirs to
  choose once they have seen it at the trial (2.7, 15). It is page code, apart from this
  sprint's content, and a spec of 2.6 holds what the page does meanwhile.
- **The release.** Sprints 64 to 67 are released and published when the owner asks for
  that.

## 3. The pieces

Each piece is one commit, `67.<n>: <subject>`, made by path, with `ci/check.sh` and the
specs the piece touches green before it, run in a copy of the repository.

- **67.1 — The twelve checks.** 2.2: `replies.py` with its docstrings, and in
  `test_replies.py` the new checks' tests and the three finds' signals. A test on a
  level of chapters 3 to 5 gives it replies through the helper's `always`, which stays
  until 67.3. No content changes, and no run of the course changes its reply. Checks:
  `ci/check.sh`.
- **67.2 — The start cards.** 2.4: the 44 files, the test of the size, and the specs
  that read a card's words (2.6). Checks: `ci/check.sh`, and `cards.spec.ts` and
  `chapter-3.spec.ts`.
- **67.3 — Every lesson's short form and replies, and every level's table.** 2.1, 2.3
  and the rest of 2.5 and 2.6: the 96 files of the 24 lessons and their `lesson.json`,
  the six lessons of the pilot, osto's sentence in both catalogues and its unit test,
  the 13 wrong programs, the 29 new `wrong/replies.json` and the 3 that change, the
  world's tests, and the specs. It is one commit because the test that every reply is
  brought by a wrong program holds only with all of it: `notes/as_given`,
  `finding-things/found_nothing` and `a-name-for-a-value/before_its_line` are brought by
  levels of chapters 3 to 5 alone. Checks: `ci/check.sh`, and the specs 2.6 names.
- **67.4 — The documents, and the whole check.** `docs/dev/course.md`, *A lesson read
  short, and its replies*: every lesson holds the two things, every level takes replies,
  the table holds the 101 replies with their signals, and the 22 checks are named where
  the ten are; `app/e2e/README.md` where it tells of `readLessonsLong`; the comments
  that speak of a pilot or of ten checks (`replies.py`, `test_replies.py`,
  `replies.spec.ts`, `app/src/ui/lesson.ts`). `docs/dev/architecture.md` and
  `docs/dev/plan.md` already say it. Then `ci/check.sh --e2e` whole, once, in a copy.

## 4. The texts, and Gemini

The words are written: Gemini's, from five briefs under `tools/write/briefs/`
(`sprint-67-short-lessons-and-replies-chapter-3.md`, `-chapter-4.md` and
`-chapter-5.md`, `sprint-67-four-replies-of-chapters-1-2-and-ostos-sentence.md` and
`sprint-67-shorter-start-cards-chapters-3-5.md`), and corrected by the designer. The
owner reads them at the sprint's trial (2.7, 16), not before the build. They are in
`drafts/sprint-67-final/content/`, and are copied as they are:

- `lessons/<id>/short.es.md`, `short.en.md`, `replies.es.json`, `replies.en.json` for
  the 24 lessons of chapters 3 to 5: 96 files.
- `lessons/<id>/replies.es.json`, `replies.en.json` for `notes`, `a-name-for-a-value`,
  `each-thing-its-methods` and `finding-things`: 8 files, each the lesson's whole file
  with its new reply last.
- `levels/<id>/text.es.json`, `text.en.json` for the 22 levels of 2.4: 44 files, each
  the level's whole file, which differs from `main`'s by its `intro` alone.
- `sentences/nothing-near.es.json`, `nothing-near.en.json`: the sentence of 2.3, to
  write in the catalogues.

The programmer writes none of the child's words. A word of them that a test refuses, or
that reads wrong on the screen, is the owner's to change: the first stops the piece and
is asked; the second is told in the hand-over.

## 5. The prompt for CLAUDE-programmer

The owner gives it once this plan is committed, and clears the programmer's context
(`/clear`) before it.

```
You are CLAUDE-programmer of Kydux (/home/other/Projects/kydux). Build sprint 67.

What the sprint is: the two pilots of chapters 1 and 2 brought to the whole course. One:
each of the 24 lessons of chapters 3 to 5 gains a short form and its replies, and each
of their 29 levels a wrong/replies.json, so that a failed run there is answered by a
lesson, counted, and offered the lesson and the screen's help. For that the world tells
twelve more things apart (a level to fix run as given, an attribute called, one = in a
condition, a direction without quotes, an else badly made, a function never called or
called with another count, a name that does not exist read three ways, a variable that
holds nothing, a find in the dark), six lessons of the pilot change, osto's refusal says
its own sentence, and thirteen wrong programs are added. Two: 22 start cards of chapters
3 to 5 are made 40 words or fewer, and a test holds that size for every level. No code
of the page changes.

Build on the last commit of main as you find it.

Read first: CLAUDE.md, .claude/working-model.md, docs/dev/README.md,
docs/dev/sprint-67.md (this plan, whole: it leaves nothing for you to design, and its
section 3 is the order of the work), and in docs/dev/architecture.md D392 to D398, with
D22, D37, D349, D354 and D378 to D391, which they stand on. Then your memory notes
kydux-sprint-66-state, kydux-checks-per-piece, kydux-report-images-current,
kydux-no-co-authored-by, kydux-docs-present-tense, kydux-commit-by-path-shared-tree and
kydux-dev-server-build. Then the code: world/kydux_world/replies.py whole and
world/tests/test_replies.py (its helpers, and the tests the plan's 2.5 names);
world/tests/test_course_content.py and world/tests/wizard_words.py;
content/lessons/notes/ and one more lesson of the pilot (lesson.json, short.*.md,
replies.*.json) and a level's wrong/replies.json; app/e2e/helpers.ts (readLessonsLong),
replies.spec.ts and the specs the plan's 2.6 names; docs/dev/course.md, "A lesson read
short, and its replies".

The design is validated and kept for you to read, local and not in git:
drafts/sprint-67-prep/prototype/ holds design.py (every reply's signals and page, the
six lessons of the pilot that change, the thirteen wrong programs), design_table.py
(every level's wrong/replies.json), replies.py (the module with the twelve checks, which
passed the tests the plan tells of: write yours from the plan's 2.2 with it beside you,
with docstrings that say what the module holds, and let ruff format it), test_replies.py
(the helper's one change) and check.py with runlevel.py (the draft that ran the 205
programs). The plan decides where they differ.

Build the 4 pieces of section 3 in order, one commit each (67.1 to 67.4), by path (git
commit -m ... -- <files>), with no Co-Authored-By line nor any other attribution. The
words are written: copy the files of drafts/sprint-67-final/content/ the plan's section
4 lists as they are (96 files of the 24 lessons, 8 reply files of four lessons of the
pilot, 44 level texts), and write the two sentences of sentences/nothing-near.*.json in
the catalogues. You write none of the child's words.

Limits: nothing is pushed, no timer is set, nothing is published or deployed. The
owner's server on port 5173 is never stopped, and nothing is built or packed in the main
tree's app/: ci/check.sh and the specs run in a copy of the repository whose app/ is a
directory of its own, never a link to the main tree's (check it with pwd -P before a
build), and the whole ci/check.sh --e2e runs once, in a copy, before the last commit.
nginx is never touched. Never run a formatter over app/. No code under app/src changes
but the one unit test and the comments the plan names, no page of a whole lesson
changes, and of a level's text only the start card. In a low window an answer with its
reply runs under the window's foot and the editor's column scrolls (the plan's 2.6 and
2.8): it is left as it is, for the owner to decide, and you mend none of it.

What decides: the plan. Where the plan does not say, or where the code contradicts it,
stop and ask the owner; what the owner decides differently becomes a decision from D399
on, written in docs/dev/architecture.md. A word of the texts that a test refuses is the
owner's to change: stop and ask.

Hand over in Spanish: what was built, piece by piece with its commit; the pictures of
the last commit alone (a short form of chapter 3, one of chapter 4 and one of chapter 5;
a reply in the answer's card in each of the three chapters, one of them with code;
the-wrong-door's given program answered; osto's sentence with its reply; the stuck offer
in a level of chapter 3; the-check's given program answered at 1024×700; three of the
new cards, one a chapter), by their full paths; what the owner can try (the plan's 2.7);
what was left and why. Then the prompt in English for CLAUDE-designer to review the
sprint, and whether to clear each agent's context before it.
```

# Kydux — the course

The whole course, lesson by lesson, from the first instruction to the
challenges. It follows the owner's rules (plan, phase 5) and D41: one idea
per lesson; the idea's theory first, in a page or two a child of eight
understands, then how the game says it, then *Try it* into the first level
that practises it; each level needs only what the course has taught up to
it (D40); conditions come before loops, each alone, and a loop with a
condition only once both are known. The story is `story.md`'s.

Chapters 1 to 3 are given in full and are built, each in its scene (D65):
its levels are parts of one place, each starting where the one before it
ended, with the friend who teaches standing by (D66). Chapters 4 and 5 are
given with the world features each needs, its scenes, its stories (D62,
D74) and its fix, improve and challenge levels (D56); each is built in its
own sprint. Every text the child reads is drafted by Gemini from a brief
(D55).

An id is a slug (D44).

## How a level earns its idea

An idea is taught where the level cannot be solved without it, and the
level shows why. Rule given by the owner on 2026-10-26, from chapter 2's
design:

- **A variable holds a value the program cannot know when it is written,
  or uses more than once.** A key that lies in a different place each
  time the level is played (D51) asks for `steps = key.distance_to(wizard)`,
  and the same `steps` walks there and back. The first variable a child
  writes holds a number its walk uses three times, and the level asks for
  a move by a variable (D343). Giving a name to a number used once, as in
  `steps = 3` for one `move_right(3)`, is forced, and is never the way a
  variable is introduced.
- **A method that gives something back is taught on something the wizard
  cannot see.** `find_nearest` earns its place when the key lies hidden
  behind a bookcase and `reveal` shows its outline; on a thing in plain
  sight the child would walk to it and never see why the method exists.
  One short practice on a book in sight comes first, with the line that
  finds it written, for the method called on a variable alone (D343).
- **A method with a precondition is taught by a level that breaks it,
  or by the hint of the level that needs it.** A door opened from across
  the room is refused, and the hint says a door listens only to who
  stands beside it.
- **The level's story is the reason.** The key is hidden because it fell
  years ago; it moves because someone moves it; the door is far because
  the program is old. The idea and the story agree, so the child remembers
  both.
- **A lesson teaches one idea, and its practice needs that idea alone.**
  A lesson that would teach two ideas is two lessons, each with its
  practice: a variable, then a method of another object, then finding a
  thing and revealing it, then giving it (D342). Rule given by the owner
  on 2026-10-29, when the lost book's practice asked for three ideas at
  once.
- **A practice's starting code guides the child in comments**, one a
  step, in the child's words, naming the method of each step and never
  writing the program; the child writes the line under each comment
  (the owner, 2026-10-29). A practice whose one new thing is a later
  line may come with the line before it written (D343).
- **What is to be found is found by the program, and kept in a variable
  with a name that is not its search word.** A key, a book or a broom is
  no variable until the program finds it and keeps it (D344); the texts,
  the starting codes and the solutions never keep a find in a variable
  named as its kind, `book`, `key`, `broom`, in either language, so that
  the word in quotes and the variable are two things to the child, and
  the first level with no line written asks for a name of the child's own
  (D345). Rule given by the owner on 2026-11-25.
- **A page with code is passed by trying it.** On a first reading, a
  lesson's page with code to try is left once its block has been run, and
  where the page asks for a change or another name, once that has been
  run (D354). Rule given by the owner on 2026-11-25.
- **Two things are never hidden in the same place**, and a figure that
  appears in a story has a reason to be there that the story says (the
  owner, 2026-10-29).
- **A number the child cannot see is taught with a way to see it.** The
  grid's cells are taught with the naughty child's map, whose spell opens
  the scene's plan with every cell numbered (D134); the child counts the
  cells between two named ones before any program asks `position`, then
  reads the wizard's own cell, then a thing's. Rule given by the owner on
  2026-10-29.
- **A question a program asks is one the world answers before the harm.**
  `dask.facing` says which way he looks while there is still time to wait;
  when `dask.can_see(wizard)` is true the wizard is already caught, so no
  level is won by asking it, and it is taught in none (D139). Rule given by
  the owner on 2026-11-05.
- **A loop that waits is forced by ways no fixed number wins.** A level
  that teaches waiting with `while` is played in ways that start the world
  apart, so that no number of waits written in the code wins them all, and
  a test holds it (D137). Rule given by the owner on 2026-11-05.
- **One idea a level, where the ideas come close together.** The crossing
  teaches `wait` alone, then `if` alone, and the two doors `if` and `else`, each
  with its lesson right before it (D146). What a level asks follows from what
  the child sees, never from how many starts a teacher happens to have. Rule
  given by the owner on 2026-11-07.
- **The words speak as a friend does (D141).** The thing first, then the word
  for it, then an example with numbers. A program looks at an attribute and sees
  where it stands; it never asks. A metaphor stands only where its idea is first
  explained, with its programming word beside it; after that the programming word,
  recalled once in parentheses at most. So *a name for a value* is said in the one
  lesson that first explains a variable and *variable* everywhere after it, and
  *method* from chapter 1's second lesson on (D350). The game's doing is shown, not told. An outro
  tells what the three see next. Every page that shows code lets the child run it
  (D142). Rule given by the owner on 2026-11-07.

- **A function is taught where a loop cannot serve.** The same lines come
  again with something different between them, so that a `for` cannot repeat
  them and the function is called from several places; its arguments are
  taught where the same move comes in different lengths, so that a function
  without them cannot serve either. A `def` whose only reason is a lines goal a
  `for` would meet is never the way a function is introduced (D190). Rule given
  by the owner on 2026-11-10.
- **A race is won by a count the child sees.** Ilda reads each program before
  the start, a tick a line, and every ring missed costs five ticks before the
  finish, so that a shorter program takes off sooner and the child sees why it
  won or lost: the start band shows the lines read, and the card the count
  (D189). Rule given by the owner on 2026-11-10.

- **A limit is met as a stumble in the story.** What the first year does not
  allow, a kind no first-year describes, a colour not the kind's own, an
  attribute or a method more, is met where the child tries it, told by Orla in
  the story's words with the line and the name it is about, never as a list read
  beforehand and never as a red error of Python's (D261). A lesson's block is
  plain Python, where the limits do not hold. Rule given by the owner on
  2026-11-17.
- **A choice that cannot be undone is rehearsed before it is made.** The
  familiar leaves the circle once and for good: the world plays the program
  through first, and only a program that meets every goal is shown as the birth,
  Orla saying so without asking; any other is shown stopping at the circle's
  edge, with footprints of light where the familiar would have gone, so that the
  child can change the description and try again (D268). Rule given by the owner
  on 2026-11-17.

Each later chapter's design is checked against this before its texts are
briefed: every lesson names the level that needs it, and what in that
level would fail without the idea.

## A lesson read short, and its replies

A lesson's directory holds `lesson.json` (what it teaches, who teaches it) and its
pages, `<lang>.md` (D33). Every lesson of the course holds two more things in every
language (D379, D380, D392):

- `short.<lang>.md`, its short form: the line `# <title>`, the lesson's own title, and one
  page of 80 words at most outside its code, with one block at most, run on the page when
  it is fenced to try (D354). It says what the level after it cannot be started without:
  the idea in a sentence or two and how it is written. A game that reads its lessons
  short, as a new game does, shows it before the level, the whole lesson one press away;
  a game that reads them long shows the whole lesson, its blocks tried.
- `replies.<lang>.json`, the words of its replies: a title of 8 words at most, a text of
  45 at most in one paragraph, code or none, and one line after the code where the code
  alone would leave the child without the next thing to do.

A text the owner dictated holds more words than its limit where the owner's words need
them; the world's check names each one (D409).

`lesson.json`'s `replies` names each reply, the signals of a run it answers, and the page
of the whole lesson its link opens (D381). A signal with a `*` holds in the lesson's
levels and every level after them; without, in the lesson's levels alone. A failed run
brings one reply at most, picked by the world; the answer's card keeps the game's own
sentence, and the reply opens whole in a window over the scene (D406), by itself at a
reply not opened yet and at each third run in a row on the same one, the guide's steps
first (D407), its heading saying what the run was (D408). Every level takes
replies, its own lessons holding some, and every wrong program of a level says in
`wrong/replies.json` the reply it brings, or `null` where it brings none: a program well
written that walks or counts wrong, which the offer to a child stuck answers, or a run
that ends on a word of the game that already says what to write (D392).

The signals are read by the world from the run alone (`kydux_world.replies`). The family
`new` holds the world's checks of what a program does that the game's own sentence does
not say how to mend (D382, D389, D393 to D395), asked in this order: `fix_unchanged`, a
level to fix run as given; from the program's tree, `empty_program`, `bare_object`,
`spell_said`, `word_capitals`, `bare_word`, `bare_direction` and `def_never_called`; from
the error, `unreadable_assignment`, `single_equals` and `else_shape`, read on its line as
written, then `attribute_called`, `function_arguments`, and for a name that does not
exist one of `used_before_given`, `action_alone` and `unknown_object`; from the world,
`find_unknown_word`, `cast_nothing.<spell>`, `find_in_the_dark`, `empty_variable` and
`door_wants_word`. The program left as given in a level of another kind,
`late:given_unchanged`, is the last signal of all.

| Lesson | Reply | Page | Signals |
| --- | --- | --- | --- |
| `what-a-program-is` | `empty` | 1 | `new:empty_program*` |
| `what-a-program-is` | `exact` | 2 | `bump:wall` |
| `what-a-program-is` | `alone` | 2 | `new:bare_object` |
| `objects-and-actions` | `parens` | 2 | `error:not_called*` |
| `objects-and-actions` | `notebook` | 2 | `error:unknown_action*` |
| `objects-and-actions` | `shape` | 2 | `error:syntax`, `new:action_alone*`, `new:unknown_object*` |
| `objects-and-actions` | `alone` | 2 | `new:bare_object*` |
| `notes` | `level_notes` | 3 | `new:fix_unchanged.notes*`, `late:given_unchanged.notes*` |
| `notes` | `as_given` | 3 | `new:fix_unchanged.plain*` |
| `how-much` | `fewer_lines` | 1 | `goal:lines_under` |
| `how-much` | `count` | 2 | `goal:no_bumps` |
| `how-much` | `own_arguments` | 2 | `error:arguments*` |
| `words` | `exact` | 1 | `new:word_capitals*` |
| `words` | `quotes` | 2 | `new:bare_word*`, `error:unclosed*` |
| `words` | `heard` | 2 | `blocked:password*`, `new:door_wants_word*` |
| `things-to-carry` | `beside` | 1 | `blocked:nothing*`, `blocked:too_high*` |
| `your-first-spell` | `cast_not_say` | 1 | `new:spell_said*` |
| `your-first-spell` | `where` | 2 | `new:cast_nothing.zelim*` |
| `your-first-spell` | `sealed` | 2 | `blocked:sealed*`, `noted:unheard*`, `goal:open` |
| `the-right-place` | `place` | 2 | `blocked:no_bed` |
| `the-right-place` | `free` | 2 | `blocked:bed_taken`, `blocked:not_my_dormitory` |
| `a-name-for-a-value` | `once` | 5 | `goal:move_by_variable` |
| `a-name-for-a-value` | `same_name` | 4 | `error:unknown_name*` |
| `a-name-for-a-value` | `naming` | 4 | `new:unreadable_assignment*` |
| `a-name-for-a-value` | `before_its_line` | 2 | `new:used_before_given*` |
| `each-thing-its-methods` | `whose` | 3 | `error:method_elsewhere*`, `error:attribute_elsewhere*` |
| `each-thing-its-methods` | `beside` | 2 | `blocked:far*` |
| `each-thing-its-methods` | `ask` | 2 | `goal:open` |
| `each-thing-its-methods` | `its_name` | 2 | `new:unknown_object*` |
| `finding-things` | `keep` | 2 | `advice:found_not_kept*` |
| `finding-things` | `game_word` | 3 | `new:find_unknown_word*`, `error:search_word*`, `error:search_word_kept*`, `advice:variable_not_own*` |
| `finding-things` | `its_methods` | 4 | `error:method_elsewhere` |
| `finding-things` | `reveal_it` | 4 | `goal:uses` |
| `finding-things` | `not_carried` | 1 | `goal:collect.found*` |
| `finding-things` | `found_nothing` | 1 | `new:empty_variable*` |
| `giving-things` | `new_program` | 1 | `error:unknown_name`, `error:search_word`, `error:search_word_kept` |
| `giving-things` | `in_hands` | 2 | `error:arguments` |
| `giving-things` | `beside` | 3 | `blocked:nobody*` |
| `keys-and-doors` | `locked` | 1 | `blocked:locked*` |
| `keys-and-doors` | `hidden` | 2 | `goal:collect` |
| `the-distance` | `changes` | 4 | `blocked:nothing` |
| `counting-with-names` | `order` | 2 | `error:arguments` |
| `counting-with-names` | `rest` | 3 | `blocked:far` |
| `fendra` | `reach` | 2 | `blocked:out_of_reach*` |
| `fendra` | `high` | 1 | `blocked:too_high` |
| `fendra` | `hands` | 2 | `blocked:not_carried*` |
| `the-cells` | `count` | 2 | `goal:reach` |
| `where-i-am` | `no_parens` | 2 | `new:attribute_called*` |
| `where-i-am` | `from_here` | 3 | `goal:reach` |
| `waiting` | `how_long` | 1 | `status:caught` |
| `true-or-false` | `two_equals` | 2 | `new:single_equals*` |
| `true-or-false` | `quoted` | 1 | `new:bare_direction*` |
| `if` | `indent` | 3 | `error:indentation*` |
| `if` | `colon` | 2 | `error:missing_colon*` |
| `if` | `look_first` | 2 | `status:caught` |
| `else` | `shape` | 2 | `new:else_shape*` |
| `else` | `ask_the_door` | 3 | `blocked:locked` |
| `repeat` | `same_lines` | 2 | `goal:lines_under` |
| `repeat` | `turns` | 2 | `goal:reach` |
| `while` | `not_a_count` | 1 | `status:caught*` |
| `while` | `never_ends` | 2 | `status:too_many_ticks*` |
| `kirra-and-osto` | `dark_only` | 1 | `new:cast_nothing.kirra*` |
| `kirra-and-osto` | `light_first` | 1 | `new:find_in_the_dark*` |
| `kirra-and-osto` | `no_spell_needed` | 2 | `blocked:unknown_spell` |
| `kirra-and-osto` | `fell` | 2 | `bump:hole` |
| `the-two-coordinates` | `computed` | 2 | `blocked:nothing` |
| `the-portal` | `beside` | 2 | `blocked:nothing_near*` |
| `the-portal` | `forever` | 1 | `status:too_many_ticks` |
| `the-portal` | `hold` | 2 | `goal:cast`, `bump:hole` |
| `the-broom` | `where` | 2 | `blocked:too_far` |
| `lists` | `how_many` | 2 | `goal:say`, `error:arguments` |
| `lists` | `index` | 3 | `error:index_range` |
| `for-each` | `walk_to_each` | 1 | `blocked:too_far*` |
| `for-each` | `as_many_turns` | 2 | `error:index_range*` |
| `checking-each` | `look_first` | 1 | `error:no_knot*` |
| `less-or-greater` | `no_negative` | 3 | `error:arguments` |
| `less-or-greater` | `from_positions` | 2 | `blocked:too_far` |
| `drevo` | `fly_over` | 1 | `blocked:no_walk*` |
| `an-action-of-your-own` | `call_it` | 1 | `new:def_never_called*` |
| `an-action-of-your-own` | `wrong_way` | 2 | `noted:wrong_way*` |
| `an-action-of-your-own` | `wherever` | 2 | `goal:lines_under`, `goal:through_in_order` |
| `arguments-of-your-own` | `count_args` | 1 | `new:function_arguments*` |
| `arguments-of-your-own` | `for_every_pair` | 1 | `goal:before` |
| `a-kind-of-thing` | `six_kinds` | 4 | `told:spark*` |
| `a-kind-of-thing` | `is_a_familiar` | 5 | `told:not_a_familiar*` |
| `a-kind-of-thing` | `object_not_class` | 5 | `error:arguments` |
| `what-it-knows` | `colours` | 4 | `told:pale_colour*`, `told:pale_grey*` |
| `what-it-knows` | `before_minka` | 2 | `goal:trial` |
| `born-complete` | `self_first` | 2 | `error:missing_self*` |
| `born-complete` | `as_many` | 3 | `error:object_arguments*` |
| `born-complete` | `in_order` | 3 | `told:pale_colour` |
| `born-complete` | `kept_in_self` | 2 | `goal:trial` |
| `born-complete` | `one_line` | 1 | `goal:noted` |
| `what-it-inherits` | `call_first` | 3 | `blocked:not_here` |
| `what-it-inherits` | `lead_it_out` | 3 | `goal:familiar_at`, `goal:born` |
| `what-it-does` | `inside_the_class` | 2 | `error:no_such_method*` |
| `what-it-does` | `its_data` | 3 | `error:object_arguments` |
| `what-it-does` | `x_then_y` | 4 | `bump:wall` |
| `what-it-does` | `pieces_positions` | 3 | `blocked:nothing` |
| `what-it-does` | `seen_from_the_room` | 3 | `goal:collect` |
| `what-it-does` | `bring_back` | 4 | `goal:collect.found` |

A child whose runs fail twice in a row with nothing to answer them, or three times on the
same thing, is offered the lesson again and the screen's help, four questions over the
parts of the screen that answer them (D391), and at the third run nothing answers, the
hint (D383, D385). The second such run with nothing to answer it is also when a game that
has not seen them is told the goals and the level's card, once (D390).

## Chapter 1 — Arrival (`01-arrival`)

It opens with the game's opening, `story:the-letter`: the letter of
admission, held before the painting of the castle (D257), the castle
itself (D251), the journey, the shut gate at dusk (D61, D78). The chapter is
the game's tutorial, taught at the gate and on the road up by the friend
of the other gender, Nuri for a boy wizard and Teku for a girl wizard
(D77), in the friend's voice; the friend lends the wizard a spare wand. The ideas: a program, an action or
method of an object, a comment, an argument, a string, a thing to carry,
a spell, each named by the easy word and the proper one together (D59).

Its scene, `the-field`, painted (D76): the open countryside before the
school at dusk, with trees, rocks, a little fence pen and a grassy rise
with steps; the school's great gate in the middle of its wall; past it, a
path between trees and rocks, the wand on a flat stone beside it, a gate
sealed by a rune, and at the top the castle, whose great door is sealed
and also listens for the school's word. The gate stays shut until the
password opens it and stays open after; the wand is picked up once, in
*The wand*, and carried from then on.

| Item | Kind | The idea, or what it practises | API or concept it unlocks |
| --- | --- | --- | --- |
| `story:the-letter` | Story 1 | The letter of admission that came weeks before, told in the past and held before the painted castle, its words written by hand on it (D257); the castle, this very one (D251); the journey, told as the wizard walks up to the gate; the shut gate; then the creator. | |
| `story:at-the-gate` | Story 2 | The shut gate; the friend arrives up the path, the camera going down to them and up with them (D327), and offers to teach; the method: try, watch, try again. | |
| `lesson:what-a-program-is` | Lesson 1 | A program is a list of instructions, run from the top down; your program tells your wizard, you, what to do; the round mark is where the wizard must get to. | `wizard.move_right` |
| `level:the-gate` | Practice 1 | One instruction, to the mark before the gate. Its code starts empty. | |
| `lesson:objects-and-actions` | Lesson 2 | An instruction can be an action; an action needs someone to do it; characters and things are objects; an action is a method; the dot and the parentheses; the notebook. | `wizard.move_left`, `move_up`, `move_down` |
| `level:the-corridor` | Practice 2 | A sequence, down the path and left onto the meadow's grass. Its code starts empty: comments are taught after it. | |
| `lesson:notes` | Lesson 3 | A note in a program, a comment, is for a person, and the computer skips it; programs may come with notes saying what to do. | `concept:comments` |
| `level:the-dark-note` | Fix 1 | *Fixing the program*: the friend's program with one wrong move, its first, which walks into the grassy bank; its note says one move is wrong. | |
| `lesson:how-much` | Lesson 4 | *How far we move*: the number in the parentheses, an argument, says how many steps to take. | `concept:arguments` |
| `level:the-long-corridor` | Practice 3 | Across the meadow to the fence pen: a number in the parentheses, in one or two lines. Bonus: in one line. | |
| `level:the-stairs` | Improve 1 | *Back to the gate*: the friend's program walks back to the gate but bumps into it, to make clean (`no_bumps`). Bonus: fewer than 3 lines. | |
| `lesson:words` | Lesson 5 | Words in quotes, a string; `say` takes what to say as its argument, as a move takes how much. Two pages and no *Try it* (D174). | `wizard.say`, `concept:strings` |
| `level:the-password` | Practice 4 | Back at the gate: its word, said beside it, and through, up the path; the code's comment gives the word. | |
| `lesson:things-to-carry` | Lesson 6 | Things are objects with names; the wizard picks up what is on its tile or beside it, and says which when there are several (D58). Two pages and no *Try it* (D174). | `wizard.pick_up` |
| `level:the-wand` | Practice 5 | Past the gate: the friend's spare wand on the flat stone off the path, lent, picked up from beside the stone. | |
| `lesson:your-first-spell` | Lesson 7 | A spell's effect depends on where the wizard stands and what is near, and may be nothing; `cast` is the wand's action; `zelim`. Two pages and no *Try it* (D174). | `wizard.cast` |
| `level:the-sealed-door` | Practice 6 | The wand carried, the sealed gate's rune broken from beside it. | |
| `level:the-way-in` | Practice 7 | The chapter together: the castle's door, sealed and keyed by the school's word, opened with both, and the mark on its threshold, whole once the door is open (D172). The hall's cell beyond is forbidden: a longer walk stops on the threshold and the wizard says why, *No entres todavía: quédate en el umbral, pasada la puerta* (D171). Bonus: fewer than 5 lines. | |
| `story:up-to-the-castle` | Story 3 | At the castle's open door; the friend sums up what was learned; the wand is only lent, and a school wand waits at the wand bank; Ilda waits inside. | |

## Chapter 2 — The library (`02-the-library`)

Inside the castle at night, Ilda receives the first-years in the entrance
hall and takes them to their dormitory; there the wizard meets the
dormitory mate, the friend of their own gender, and sleeps. In the
morning both go to the library for a school wand, the mate having none
and the wizard only the friend's spare; Wenna, the librarian, opens her
door to them and teaches on the way, and Eldra, a ghost, has lost her
books. The ideas, each where its level needs it (*How a level earns its
idea*, above), one a lesson (D342): a name for a value, a variable, on a
number used three times; a method is its object's, a door's `open`; a
method that gives something back, the thing found kept in a variable and
made to glow, then on a thing the wizard cannot see; giving; a door and
its key; a number the program cannot know when it is written, the steps
to a key that is never twice in the same place, kept in a variable and
used twice; a spell that reaches. What the child is asked to find is no
variable until the program finds it and keeps it (D344), and from the
reading room on two lists over the editor show what the program has and
what is to find (D346). The wizard carries the friend's lent wand
throughout.

Its scenes (D84): `the-entrance`, the hall at night, for a story;
`the-dormitory`, the common room between the girls' dormitory on the left
and the boys' on the right, the wizard's always the right-hand one, the
other's arch refusing the wizard; and `the-library`: the reading room
and Wenna's door, the bookcases, the wide hall with Eldra's nook and the
door to the top aisle, the top aisle under the high shelves with Eldra's
little room at its left end and the wand bank at its right, and a vault
that stays locked.

| Item | Kind | The idea, or what it practises | API or concept it unlocks |
| --- | --- | --- | --- |
| `story:the-entrance` | Story 1 | Ilda welcomes the first-years in the entrance hall and takes them to their dormitory. | |
| `story:the-first-night` | Story 2 | The common room; Ilda says good night to the two before her, who may meet another classmate, and goes out by the door as the friend goes to the other dormitory; the mate, waiting in the wizard's, says their name and asks the wizard's, and goes to bed. | |
| `lesson:the-right-place` | Lesson 1 | Taught by the mate: an action may need the right place; `wizard.sleep()` only beside the trunk at a free bed's foot. Two pages and no *Try it*: sleeping where no bed is teaches nothing, and its last button goes on to the level (D173). | `wizard.sleep` |
| `level:your-bed` | Practice 1 | In one's own dormitory, between the first two beds: a step to the free bed's trunk, and asleep; the other dormitory's doorway refuses the wizard. Bonus: no bumps. | |
| `story:the-morning` | Story 3 | The mate needs a wand, and the wizard's is lent: out of the door to the library, together. | |
| `story:at-the-library` | Story 4 | Wenna receives them and walks to the shut door into the main library, which she leaves closed: they will open it themselves, after two lessons. | |
| `lesson:a-name-for-a-value` | Lesson 2 | Five pages in plain Python, with no wizard (D170), each passed by trying it (D354): `print` shows a value, a number, a sum or a string; a variable is a name for a value, the same variable printed and used; two variables added into a third; a variable's name is the programmer's to choose, and a name the program has not written is an error. | `concept:print`, `concept:variables`, `concept:arithmetic` |
| `level:the-reading-room` | Practice 2 | *Between the tables*: round the tables to Wenna's door, two cells left, two up, two right, the one way there is. A move by a variable is required (D343). Bonus: one number written in the whole program. | |
| `lesson:each-thing-its-methods` | Lesson 3 | Every method so far was the wizard's; each object has its own: the door is an object the program keeps in the variable `door`, and `door.open()` is the door's, from beside it; `wizard.open()` does not work. Three pages and no *Try it* (D174). | `door.open` |
| `level:wennas-door` | Practice 3 | Beside Wenna's door: opened with its own method, and through it. | |
| `lesson:finding-things` | Lesson 4 | A method can give something back: `find_nearest` gives the nearest thing of a kind, named by a word in quotes; what it gives is kept in a variable with a name of one's own, and `reveal` is that thing's method, which makes it glow where it lies, through whatever hides it (D110). Five pages; the page that keeps the find is passed by running it with another name for the variable (D354). | `wizard.find_nearest`, `thing.reveal` |
| `level:the-fallen-book` | Practice 4 | A book fallen in the hall, in sight: the starting code holds the line that finds it and keeps it (D343); made to glow by the variable, walked to and picked up. Wenna keeps it. | |
| `level:the-lost-book` | Practice 5 | Eldra's book, by the pile of books in the corner, half behind it (1,13): found, kept in a variable the child names (D345), made to glow, picked up from the hall's end just above it; the starting code guides each step in comments, with no line written. Bonus: made to glow with `reveal`. | |
| `lesson:giving-things` | Lesson 5 | Each level is a new program, so a variable of the last one is gone: `find_item` gives the thing of a kind the wizard carries, as `find_nearest` gives the nearest on the map; a thing kept in a variable is given to whoever stands beside the wizard with `give`. Three pages and no *Try it* (D174). | `wizard.find_item`, `wizard.give` |
| `level:the-book-returned` | Practice 6 | The book in hand from the start, at the hall's left end above the pile: asked for with `find_item`, carried along the hall to its other end and given to Eldra; the starting code guides each step in comments. Bonus: in fewer than 5 lines. | |
| `lesson:keys-and-doors` | Lesson 6 | A locked door opens with its `open`, the method of lesson 3, once its key is carried; a thing the wizard cannot see is found all the same, and `reveal` shows it. Two pages and no *Try it* (D174). | |
| `level:the-hidden-key` | Practice 7 | The centre door's key lies under the front bookcase, out of sight: found, revealed, picked up from the aisle beside it, the door opened; when the key lights, the mate says where it is and the way in between the two bookcases (D355); the starting code guides each step in comments. Bonus: found with `find_nearest`. | |
| `lesson:the-distance` | Lesson 7 | The found key's `distance_to(wizard)` is a number the program cannot know when it is written: kept in a variable and used twice; a level played in several ways, which one program must win (D51). | `thing.distance_to` |
| `level:the-moving-key` | Fix 1 | Eldra's room key lies two to five cells away, in four ways; Wenna's program from yesterday walks four: repaired with `distance_to` kept in a variable, it ends with the key in hand. Bonus: no number written. | |
| `lesson:counting-with-names` | Lesson 8 | *Counting with variables*. A number made from a variable: `5 - steps`, `steps + 2`, kept in a variable or written in the parentheses; `print` shows it (D133). | |
| `level:eldras-door` | Improve 1 | The level played again from the start, the repaired program given whole: the key, then the rest of the five cells to the door, `rest = 5 - steps`, open it, and stand before it. The key lies two to five cells away. Bonus: in fewer than 8 ticks, which only the subtraction earns. | |
| `lesson:fendra` | Lesson 9 | A spell that reaches: `wizard.cast("fendra", book)` draws the thing it is told, in a straight line three tiles away at most, to the wizard's tile; a spell moves things, and the hands carry them: the thing is picked up once it has come down. Two pages and no *Try it* (D174). | (the spell `fendra`) |
| `level:eldras-room` | Practice 8 | The chapter together: Eldra's other lost book on the bookcase in her little room, among many standing like it, too high for hands: found, revealed, drawn down with *fendra* from the room's doorway, which the spell's line does not pass (D129), picked up, given to her in the aisle; the starting code guides each step in comments. Bonus: revealed with `reveal`. | |
| `story:the-wand-bank` | Story 5 | Eldra's thanks; the school wands; the friend comes out from behind the shelves, there for a book, having known the wizard's voice; the wizard introduces the mate; the spare wand given back; the chapter summed up; at dusk, the rumour of the passages. | |

The world features chapter 2 needs: shelves and bookcases, tiles the
wizard cannot walk on but can see across (D46); `fendra`, which pulls the
thing it is told, in sight, to the wizard's tile (D47); Eldra as an actor who
stands, and `wizard.give` with a `give` goal (D48); the wand carried from
a level's start (D49); a level in several ways (D51); scenes and a friend
(D65, D66); a bed and `wizard.sleep`, and the tiles the wizard may not
step on (D84); a thing drawn where the level says, hidden and revealed
(D85); `distance_to` (D86).

## Chapter 3 — The passages (`03-passages`)

At night, with the friend and the mate, through the passages where Dask
patrols. The chapter opens with the naughty child's map, found folded in the
library book: an old map of the castle, drawn years ago by a pupil who
slipped out at night, with every floor in numbered cells and a spell word in
its corner, `orvim`, which with the map carried opens a window over the scene
with the scene's plan, the scene itself drawn in ink with its people as themselves
and every cell's numbers under the pointer, and pauses the run until it is closed
(D134, D143). With it the child learns the grid: a system of coordinates, a cell's
two numbers, x from the left and y from the top, both from 0; then, in a dark tunnel
where nothing is seen, meets what an object knows about itself, an attribute, reads
the wizard's own cell, `wizard.position`, and hears
that a thing knows its cell too. The ideas after it, one a level: waiting;
attributes that hold a word, comparing, an expression; choosing with `if`, then with
`else`, a condition; repeating with `for` and `while`, a loop; two spells. The walks are short and straight, with little in the way: the levels'
difficulty is in the counting, the conditions and the waits (owner,
2026-10-29). The wizard carries the school wand and the map throughout.

Its scenes (D136) are seven, each one part of the castle's inside at night
with its roof lifted off, twenty by fifteen cells, one a level or a pair of
levels: `the-tunnel`, a corridor of closed doors that turns up to the arch of
a dark tunnel (D135, D145); `the-crossing`, where the tunnel comes out, a corridor
three cells high with its statues, the corridor Dask walks across it, and the
corridor three cells wide that goes down beside the statues; `the-two-doors`, a room with two doors in its bottom wall;
`the-three-doors`, a straight corridor closed by three doors alike;
`the-long-round`, Dask's long corridor crossed by the way down;
`the-storeroom`, a corridor with a hole that opens in its floor, the dark storeroom and
the crack in its wall; and `the-way-down`, laid out on the grid before it is
painted (D102). The next scene starts where the last ended, the arch out of
one being the arch into the next.

| Item | Kind | The idea, or what it practises | API or concept it unlocks |
| --- | --- | --- | --- |
| `story:after-dark` | Story 1 | Night in the dormitory: a knock; the friend at the common room's door with the naughty child's map, found in a book about the castle, handed to the wizard; why the friend was looking; the passages, Dask, the rumours; consult the map at every step; the three go out. | |
| `lesson:the-cells` | Lesson 1 | The map works with a system of coordinates: a cell is named by two numbers, x from the left and y from the top, both from 0; those numbers say how many steps lie between two cells; the map's word, `orvim`, cast with the wand, opens the plan of the place. Three pages and no *Try it*: the spell is cast in the level (D174). | (the spell `orvim`) |
| `level:the-doors-corridor` | Practice 1 | No mark on the floor: the plan names the tunnel's mouth, and two straight moves walk there; the figures fade as they enter. Bonus: the map opened with its spell. | |
| `lesson:where-i-am` | Lesson 2 | An attribute: what an object knows about itself, read without parentheses, `wizard.items`, `door.locked`. Nothing is seen in the dark tunnel, and the wizard still knows its own cell: `wizard.position`, x and y; `print` shows it, in a block to try; a thing knows its cell too, the found key's `position`; the program sees what the map does not show. Four pages. | `wizard.items`, `door.locked`, `wizard.position`, `thing.position` |
| `level:the-dark-tunnel` | Practice 2 | Played unseen, from a cell the child has not seen (D152): open the map to find the exit, print the position, count the steps and walk there; nothing is seen to move. Bonus: `position` looked at. | |
| `lesson:waiting` | Lesson 3 | Waiting: `wizard.wait()` lets a tick go by while everything else moves, `wizard.wait(2)` two. One page and no *Try it* (D174). | `wizard.wait` |
| `level:the-tunnel-exit` | Practice 3 | `wait` alone (D146): Dask comes up the crossing from the same place every time, looking up; wait two ticks for him to go by, then walk to the first statue. | |
| `lesson:true-or-false` | Lesson 4 | Five pages, each with code to run: attributes that hold a word, `dask.facing`, `wizard.facing`; comparing with `==`, `True` and `False`; comparing attributes, and an attribute with a literal; `not` says the opposite; a program to change (D139). | `teacher.facing`, `wizard.facing`, `concept:equal`, `concept:not` |
| `lesson:if` | Lesson 5 | A condition: `if` runs its lines, moved in by four spaces, only when its expression is true; its block prints *Looking up* only while Dask looks up, and the wizard's cell always, `print` given two values (D174). Three pages: the third tells the keys that move a line in, Enter after the colon, Tab that puts four spaces and the delete key that takes them away, with a block where Tab moves its last line inside the `if` and the delete key brings it out (D250). | `concept:if` |
| `level:by-the-statues` | Practice 4 | `if` alone (D146), played two ways: Dask stands in the middle of the gallery, between the first two statues, looking up or down; from the row above him, go down two to pass below him, behind the low wall, when he looks up, or cross straight along the top row, behind him and the statues; then down to the mark at the top of the corridor that goes down. Bonus: ending right on the mark, with a second `if`. | |
| `lesson:else` | Lesson 6 | `else`: the lines to run when the condition is false; its block prints which door we take. | `concept:else` |
| `level:left-or-right` | Practice 5 | Played two ways: one of two doors is locked, and no key is anywhere. `if` and `else` with `locked`. | |
| `level:the-wrong-door` | Fix 1 | The same room another night, played two ways: the friend's program has its `if` and `else` lines the wrong way round. | |
| `lesson:repeat` | Lesson 7 | A loop: `for step in range(3):` repeats its lines; the same three lines three times are a loop. | `concept:for_range` |
| `level:the-three-doors` | Improve 1 | Three doors alike across a corridor: the friend's program opens them in nine lines; a `for` in fewer than 5. | |
| `story:beyond-the-doors` | Story 2 | Through the three doors; the stones older here; the friend proud of the loop; Dask's steps below, looking this way a long while; how do we cross if we do not know how long he looks? | |
| `lesson:while` | Lesson 8 | `while` repeats its lines as long as its expression is true; a `while` that never ends is stopped by the tick limit. Two pages and no *Try it* (D174). | `concept:while` |
| `level:past-the-teacher` | Practice 6 | Played three ways, Dask a third of his round apart (D137): wait while he faces right, then cross his corridor; no fixed number of waits wins all three. | |
| `lesson:kirra-and-osto` | Lesson 9 | *Light and traps*: `kirra` lights a dark room; a hole that opens in the floor, a magic trap or a dark portal, is open and closed in turn: `hole.open` and `hole.closed` say which, the one the other's opposite, so `while hole.open:` and `while not hole.closed:` are one wait (D167). No spell for the hole: `osto` comes once the `while` is practised (D178). Two pages and no *Try it* (D174). | `hole.open`, `hole.closed` (and the spell `kirra`) |
| `level:the-opening-hole` | Practice 7 | *The hole that opens*, played four ways, the hole opening every three, four, five and seven ticks, so that no fixed wait a child finds by trial crosses in all of them (the first is 29): wait `while not hole.closed` (or `while hole.open`), then cross, into the storeroom still dark (D162). It knows no spell for the hole: `osto` is refused as unknown, and the `while` is the only way (D178). Bonus: the code looks at `closed`. | |
| `lesson:the-two-coordinates` | Lesson 10 | A position's two numbers are its attributes, `position.x` and `position.y`; the steps between two cells are their differences, kept in two variables (D153); its block keeps the wizard's position in a variable and prints its two numbers (D174). | `position.x`, `position.y` |
| `level:the-dark-room` | Practice 8 | A dark room (D52), played three ways with the key on three cells, right of and not above the wizard (D153): `kirra`, the key found, the steps computed from the two numbers, walked, picked up, the door opened from the cell above it, counted the same way. Bonus: `x` used. | |
| `story:the-voices` | Story 3 | The room lit; the crack in its right wall; a cold voice from the stone and an older pupil's: tomorrow's brooms; we stop it ourselves, and first, back to bed unseen. | |
| `lesson:the-portal` | Lesson 11 | *The portal that never closes*: the hole on the way home is a dark portal that never closes on its own, so no wait ends it; *osto*, cast with the wand from a cell beside it, holds the floor shut over it for a while, its crack of light showing it held, and the steps across land. Two pages and no *Try it* (D174, D178). | (the spell `osto`) |
| `level:the-night-walk` | Practice 9 | The chapter together, played three ways: a key and its door, a hole across the corridor's two cells that never closes on its own (`"period": 0`), held shut with *osto* from the cell above it, a goal of its own (D167, D178), and Dask on his last corridor. Bonus: no bumps. | |
| `story:caught` | Story 4 | Dask steps out of the dark, and lets them go, this once; the chapter's ideas summed up; the secret the three share. | |

The world features chapter 3 needs: the naughty child's map, a thing carried,
and `orvim`, which works in any level where the map is carried, needed or not,
opens the plan window and pauses the run (D134, D143, D151); a `reach` goal whose mark is not shown, and one met on the way (D146);
a dark tunnel that hides every figure in it, on the scene and on the plan, and
changes nothing in the world (D135, D145); a lesson's page that runs its code in the
level after it and tells how far the wizard walked, never its cell (D142, D180); doors of two cells (D150), each state of them Gemini's (D148); the cells where the figures walk (D149); a position's two numbers (D153); a teacher who may start anywhere on its patrol, and a level
played in several ways, which the same program must win in all of them (D51,
D137); dark rooms whose things are hidden until lit (D52); a hole that opens in the floor, on one cell or two,
held closed by `osto` (D53, D167), and one that never closes on its own, crossed only with `osto`
(D178); a goal met by a spell cast, not by the word `cast` (D176); lesson blocks that try an idea
of the language, never the wizard (D174); `find_nearest("door")`; scenes and a friend (D65,
D66); and `teacher.can_see` taught in no level of chapters 1 to 3 (D139).

## Chapter 4 — The broom (`04-the-broom`)

By morning, outdoors, the first chapter in daylight since the arrival: the shed where
the class's brooms are kept, the lake's edge, the long ring field and the race
course behind the castle. The three go down before breakfast to undo what the voice
in the walls asked an older pupil to do to the brooms; then Ilda gives the flying
lesson, Zarek boasts, the wizard races him twice, and an older pupil is seen
muttering by the gate. The ideas, one a lesson, each where its level cannot be won
without it: a list, because the brooms are many, some hung on the wall and some
lying in the straw, and their number changes from one way to another; a loop over a
list, because the same is done to each broom and no fixed number of turns wins
every way; an `if` inside the loop,
because untying a broom with no knot is an error; flying, because water is not
walked on; an action of the child's own, a function, because the same two rings
come three times with a different manoeuvre between them, which a loop cannot
repeat; and its arguments, because in the race the move is the same and each
stretch is of another length. The wizard carries the school wand throughout, and
the broom from the first flight on.

Its scenes are four, each by morning with its margins the grounds (lawn, hedges,
trees, the lake, the castle's wall), never sky: `the-broom-shed`, the shed with
its roof lifted off, its inside three rows of boards between the bench and the
hay; `the-lake-edge`, an arm of the lake from top to bottom, a jetty, and the white
stone on the far bank; and two wide ones, forty-two cells by eighteen, which the
camera follows: `the-ring-field`, the long training lawn with a clump of trees and a
pond, and `the-race-course`, the chalk course between its start and its finish.
The brooms and the rings are drawn by the game from a sprite of their kind, where
each level says (D182).

| Item | Kind | The idea, or what it practises | API or concept it unlocks |
| --- | --- | --- | --- |
| `story:the-morning-after` | Story 1 | The dormitory by morning: what the three heard through the crack, and why they tell no one; down to the shed before breakfast, the camera framing the whole shed as they walk in (D199); the shed in disorder, four brooms hung on the rack's pegs and three lying on the bare boards, in sight (D202); the black knotted thread found on a broom by the door; the friend sends the wizard to take the knot off the broom at their feet. The story changes scene, from the dormitory to the shed. | |
| `lesson:the-broom` | Lesson 1 | *The broom and its knot*: a broom is an object; `broom.knotted` says whether the black thread is tied in it, `broom.untie()` takes it off, standing on the broom or under it where it hangs (D195); `find_nearest("broom")` finds it, as it found a key. Page 2: what you find depends on where you stand, by the wall the hung brooms, in the straw the fallen ones (D196). No block (D174). | `broom.untie` |
| `level:the-broom-at-your-feet` | Practice 1 | One broom at the wizard's feet, by the door: find it with `find_nearest`, untie it (D197); two more lie in sight on the boards, not asked for (D202). Bonus: `find_nearest` used. | |
| `lesson:lists` | Lesson 2 | The friend's question, how many are there and how to find them; a list in square brackets, `print` shows it whole, `len` says how many it holds; `wizard.find_all("broom")` gives every broom found from where you stand, nearest first. Page 3, *One of the list*: `nombres[0]` the first, counting from 0 as the cells do, and asking past its end an error the game tells, *the list hasn't that many* (D198). Two blocks: a list and its length; its first and its last. | `wizard.find_all`, `concept:lists`, `concept:len` |
| `level:the-shed` | Practice 2 | How many brooms lie on the floor? From where the wizard stands, `find_all` finds the brooms lying on the floor, those in sight on the boards and those it uncovers under the straw, on other cells and in other numbers each time (D202); the hung ones are seen at once and are not counted, and a step up to the row under the pegs is stopped with the owner's words (D205). The list printed, its length said. A number typed wins one arrangement; a list said is refused; a walk to the wall is stopped and its count is wrong. Bonus: `print` used. | |
| `lesson:for-each` | Lesson 3 | `for broom in brooms:` runs its lines once for each element of a list, `broom` the next each turn; page 2, `for i in range(len(brooms)):` with `brooms[i]`, the index counting the turns, and when each way is handy (D198). Two pages, each with its block. | `concept:for_each` |
| `level:the-brooms-on-the-wall` | Practice 3 | Three, four or five knotted brooms hung on pegs with gaps between them, on other pegs each time, and two knotted lying on the boards, left for later: up to the row under the pegs and to its right end, then for each broom of the list, nearest first, its `distance_to` (a hung broom as far as the cell under it, D206), that many steps left, and the broom untied. Its goal counts the hung brooms only (`untied` with `zone`, D202); no cell to end on. A step for each broom stops at a gap; a list made in the middle comes from both sides; a list made at the door holds the two on the boards; the steps written out win one arrangement. Bonus: `for` used. | |
| `lesson:checking-each` | Lesson 4 | *An if inside the loop*: an `if` inside a `for`, its lines moved in by eight spaces, so that each turn does one thing or another by the value of that turn. One page; its block prints which name of a list is a cat. It comes right after the wall's brooms, before the comparisons (D217). | `broom.knotted` |
| `level:the-check` | Fix 1 | The wall's own brooms, on the pegs the wall's level hangs in the same arrangement, and still a knot on some of them (D217): the wall's program, given whole, walks from the row's right end by the distance and stops at the first broom with no knot, *this broom has no knot*; untie only `if broom.knotted:`. The two brooms on the boards lie where they lay, for later. Goals: no hung broom knotted, and the run ends with no error; no cell to end on. The card opens with the owner's words. Bonus: `knotted` used. | |
| `lesson:less-or-greater` | Lesson 5 | *Smaller or greater*: `<` and `>` answer `True` or `False`, the sign open towards the greater number, `4 < 4` `False`; `x` grows to the right and `y` downwards, so a smaller `x` is to the left and a smaller `y` higher up; a move takes 0 steps or more, so the program compares first and takes the smaller from the greater, with `if` and `else` (D212). Three pages, each with its block. No `<=`, `>=`, `!=` or `abs`. | `concept:less_greater` |
| `level:the-nearest-broom` | Practice 4 | One broom of the floor, the nearest, found with `find_nearest` from the floor's middle, on the bare boards and on any side, the others farther under the straw (D217): two `if` and `else` with `<`, one for the `x` and one for the `y`, choose the side to walk to, the greater number less the smaller for the steps, and the broom untied; no loop. The starting code is the owner's comments, one for each instruction, the indentation of each block left ready (D218). A walk always left and up wins one arrangement; one that decides the side and always walks up is refused a negative move; the comparison turned round is refused the same; untied before the walk, too far. Bonus: `x` used. | |
| `level:the-brooms-in-the-straw` | Practice 5 | From the floor's first row, three, four or five brooms on the floor, some in sight on the boards and some under the straw (D202), nearest first and each on any side of the one before, at distances all different: in the loop, `x` compared with `<` to walk left or right, `y` to walk up or down, each time the smaller number taken from the greater for the steps, walked, and the broom untied (D212). A walk only left and down is refused a negative move; the comparison turned round and a walk always down are refused the same; the steps written out win one arrangement. The starting code is the owner's comments, one for each instruction, the loop's and the `if`s' indentation left ready (D218); the card opens with the owner's words. No cell to end on. Bonus: `x` used. | |
| `story:the-flying-lesson` | Story 2 | In the shed, every broom untied and back on its peg: the class's voices outside, the friend pockets the black threads; Ilda comes in by the door, the class outside on the path, and sends everyone to the training field with a broom. Then by the lake: Ilda tells the second years to help the first years; Zarek flies in, circles and lands, boasting; Ilda names the word and the first exercise. The story changes scene. | |
| `lesson:drevo` | Lesson 6 | Ilda's: the word `drevo`, cast with the wand and a broom carried, lifts the broom; from then on the moves fly, over water, hedges and fences, three times as fast, never through a wall or a tree; cast again in the air, it sets the broom down where the ground can be stood on, and over the water the program stops; at the program's end the broom sets down by itself (D215). One page and no *Try it*: the spell is cast in the level (D174). | (the spell `drevo`) |
| `level:the-first-flight` | Practice 6 | Walk to the jetty's end, the word, and fly over the water to the white stone; a walk into the water is refused, *water is not walked on*, and `drevo` cast again over the water is refused, the program stopped and the wizard still in the air (D215). Goal: reach the stone. Bonus: land on it with `drevo` before the program ends (`land`). | |
| `lesson:an-action-of-your-own` | Lesson 7 | `def` gives some lines a name, and the programmers call it a function; the name with parentheses runs them, wherever it is written and as often, and the lines of the `def` run only when it is called. Its example, shown and not run, is `quick_fly()`: it takes off, flies round a square and lands where it took off. A loop repeats what is the same and follows on, a function serves wherever it is wanted, with other lines between, and reads as what it does: one line says *vuelo rápido* where six stood. No ring is named. Two pages; the second's block defines a greeting and calls it twice with another line between. The notebook's page of Python gives `def quick_fly():` for `def`, and `def greet(name):` for its arguments. | `concept:def` |
| `level:the-rings` | Improve 1 | Ilda tells the rule of broom races first (D219): the first ring of a pair flown from below upward, the second from above downward, and a ring flown the other way does not count; every goal with rings repeats it. Three pairs on row 8, red, blue and yellow, from the start (4,9) under the first: the trees between the first two pairs are gone round by above, the pond between the last two flown over, to the white stone (37,9). The given program writes the pair out three times, 19 lines and 58 ticks; with the pair as a function, `def two_rings():` called in the three places, 15 lines, fewer than 16 (D190). A `for` round the pair flies into the trees; a function defined and never called misses the rings; a pair flown down and then up from the row over the rings misses all six, each ring shaking as it is flown against its way; a turn inside the first ring (`turned_inside_the_ring`) rubs its rim and stops the program there, in the air (D226). | |
| `lesson:arguments-of-your-own` | Lesson 8 | Names between the `def`'s parentheses are the function's arguments; a call gives them values, in the same order, as `move_right(3)` is given its 3, and inside the function the names are worth them. One page; its block greets two names with one function. | `concept:def_arguments` |
| `level:the-race` | Practice 7 | The race in two lanes (D220): the wizard from (6,8) through its eight rings on row 7, columns 7 and 9 (red), 13 and 16 (blue), 21 and 23 (yellow), 27 and 30 (purple), each pair flown up then down (D219), to the finish (32,8), a cell past the painted line (D229), its lane on top so that its way is clear of the lower flag's pole, which rises to row 10; Zarek from (6,12) through his own on row 11, at the same columns and colours, landing past the line on (32,12), clear of that pole, his 18 lines, his lift and 42 cells: tick 61. Ilda's count: a tick a line before the take-off, the flight, and five ticks a ring missed, added at the race's end, when Ilda says on the band what each one took, the penalty and the winner (D189, D234); a walked step three ticks (D225). The owner's card says the penalties, in ticks. Goal: win the race, by the count. `def two_rings(to_second, to_next)` called four times, its last call `two_rings(3, 2)`, 11 lines, counts 54; the same flight written out, 18 lines, ties at 61, and a tie is not a win; a pair missed counts 60 and wins without the rings' star; two pairs missed, 65, lose; straight to the finish past every ring, 69 flown and 119 walked. The starting code is comments, one for each instruction (D218). Bonus: the eight rings in order; fewer than 12 lines. | |
| `level:the-rematch` | Fix 2 | The race course and its lanes as in the race, the rings moved: the wizard's on row 7, columns 8 and 11 (red), 15 and 17 (blue), 22 and 24 (yellow), 28 and 30 (purple), Zarek's on row 11 at the same columns, his 18 lines and 42 cells, tick 61; both finishes past the line, (32,8) and (32,12). The owner's card: Zarek asks for a rematch and has moved the rings; the race's program, given letter for letter under a comment, works for the old rings in 11 lines and is to be mended for the new ones. On these rings it flies through the last ring only, seven missed, and counts 89; the repair changes numbers alone, `move_right(2)` and `two_rings(3, 4)`, `two_rings(2, 5)`, `two_rings(2, 4)`, `two_rings(2, 2)`, and counts 54. Goal: win the race, by the count (D234). Bonus: the eight rings in order. Wrong: the race's program, two pairs missed, only the first move mended. | |
| `story:the-finish` | Story 3 | On the race course, no ring shown: the wizard lands on its finish past the line (32,8); Zarek flies in along his lane to (32,12) and lands; the friend, the classmate and Ilda stand beyond the finish and clap (the owner's words). Zarek concedes; Ilda, who suspects that something happened in the shed that morning, found in a mess with every broom sound, tells the wizard that no first-year has won these races on their first day for many years, and that they keep the broom to train as a new member of Arvelia's broom racing team (the owner's words). By the gate, Rinlo, an older pupil, mutters what gives him away; the friend knows him for the one from the crack, unnamed, and is surer than ever that the other voice was no pupil's (the owner's words). What the chapter taught. | |

The world features chapter 4 needs: things of a kind drawn from a sprite of their
own on any scene, the broom lying and the ring standing (D182); the broom, a thing
carried from the first flight on, knotted and untied (`broom.knotted`,
`broom.untie()`, `no_knot`), and the goal of no broom knotted (D183); `find_all`
over hidden things, `len`, a number said, and a goal that the number said is the
count of a kind in the way played (D184); flying, `drevo`, every move flown, a flown
step played three times as fast with the wind's sound (D185); cells that a flight
crosses and a walk does not, `low`, and cells neither does, `high` (D186); rings,
flown through vertically and in order, with the rings missed counted (D187); the
wizard's flying rows and the figures of Zarek and Rinlo (D188); a racer with a
fixed path and the race scored by Ilda's count, its start delayed a tick a line and
five ticks a ring missed added at its end, where Ilda says the winner, and the goal of
the lower count (D189, D234); a goal
that the run ends with no error; a landing by `drevo` cast in the air, and the goal of
landing on a cell (D215); a story that
changes scene; and the wide scenes, forty-two cells by eighteen, which the camera
follows.

## Chapter 5 — The familiar (`05-the-familiar`)

The last day of the first year, in Orla's tower by the afternoon sun, and in the
walls below it. Each first-year is given a familiar, which is not chosen but
described: a class of the child's is a kind of familiar, an object one creature,
and Orla's word `minka` calls it into the circle as a trial of light (D260, D262).
The ideas, one a lesson, each where its level cannot be won without it: a class
and an object, because `minka` calls only an object of a kind of familiar the
child has described; attributes, because the trial is drawn from what the object
knows of itself, and comes pale and nameless without its colour and its name;
`__init__` and `self`, because Orla's book writes a familiar down in one line,
`Fox("Pimu", "red")`, made with the child's own class; inheritance, lightly,
because the familiar walks out of the circle with moves the child never wrote,
which every `Familiar` has; and a method of the child's own, because Orla, who
does not know the wizard's program, can send the familiar only by the name of an
action it knows, `go_to`. The first year allows six kinds in their natural
colours, a name and nothing more; anything else stumbles in the story with Orla's
words, never with a red error (D261). The description is a draft through the
first three levels, kept with the game and written into the next level's starting
code, and decided for good when the creature leaves the circle in the fourth,
after a rehearsal of the program (D265, D268); there is one familiar a game. Not
taught: `super()`, attributes of a class, `__str__`, properties. The chapter ends
the course: its challenge, the course's first, puts a class of the child's, its
method with arguments, a list walked with `for`, attributes read with the dot and
a spell together in one program.

Its scenes are two, painted in the look of the castle's inside, twenty cells by
fifteen, their margins the castle: `the-tower-hall`, the highest hall of the
tower, with the lectern and the great book, Bimo asleep beside it, the circle of
runes, three brass plates in the floor and the winding stair coming up, where the
wizard stands on one cell and never moves while the familiar walks; and
`the-tower-passage`, the corridor a floor below, with the mouth of a familiars'
passage at the foot of its wall, the masonry behind the wall cut open from above
with the passage's trench winding through it, narrower than a cell, and the
forgotten room above it (D273). The stories are told on the two scenes, on the
dormitory and the entrance where the first one opens, and over the welcome's
painting of the castle where the last one ends (D74, D251).

| Item | Kind | The idea, or what it practises | API or concept it unlocks |
| --- | --- | --- | --- |
| `story:the-tower` | Story 1 | The last day of the first year: in the dormitory by morning, the three alone (D311), the trunks half packed, the secret kept all year, the threads in a little box the friend carries; the three go out by its door and away by the left; at the entrance Zarek, who has lost a race and a bet with it, answers the three's question and names Rinlo, and the mate wants to tell Orla while the friend has no proof yet; up in the tower's hall Orla says that a familiar is not chosen but conjured, and first described, that `minka` calls it into the circle as a trial that lives only once it leaves the circle, the first year's limits, and that she looks over every description before a creature leaves the circle; Bimo has the last word. The story changes scene twice. | |
| `lesson:a-kind-of-thing` | Lesson 1 | Orla's: everything in a program is an object, and every object comes from a description of its kind, a class: `class`, a name with a capital, a colon and `pass`; the class's name with parentheses makes an object, and two objects of one class are not the same one (`print` shows each and `==` says `False`). Page 4: the six kinds a first-year may describe, and the description Orla gives them ready, the class `Familiar`. Page 5: `(Familiar)` after the class's name in the tower, and the spell *minka*. The metaphor once, the mould and the biscuits. | `concept:class`, `wizard.cast` |
| `level:the-circle` | Practice 1 | A kind of familiar written as an empty class with `(Familiar)`, one object of it made and kept in a variable, and called with `minka`: a pale trial, with no colour and no name, stands in the circle. Another kind gives a spark; a class without `(Familiar)` is not called; the class called in place of an object is refused; a method in the class stops the program (D261), and so do a second object, a second class (D297) and a move asked of the trial (D301), with Orla's words. Goal: a trial of a first-year kind. | |
| `lesson:what-it-knows` | Lesson 2 | Orla's: an object's attributes, what it knows of itself, written with the dot and `=` as they are read; an attribute is that object's own, and the program's name for the object is not the name it knows itself by. The block ends in the error meant to be seen, a crow given no name (`"try": "error"`, D272). Page 4: a first-year's familiar has `name` and `color`, a single word and one of its kind's colours, and the table of colours. | `concept:attributes`, `familiar.name`, `familiar.color` |
| `level:the-name-and-the-colour` | Practice 2 | The object given its `name` and its `color` before the cast: the trial stands whole in its colour, steady, with its name over it. A colour not the kind's own, or a grey hare, comes pale and trembling with Orla's words and the book's colours; another attribute stops the program; a name of more than one word is refused by Orla, who cannot write it in the book; the name and colour given after the cast come too late. Orla praises the friend's grey hare before it, and after it says why the book wants every detail in the class: a description written in the book binds the creature for its whole life. Goal: a named, coloured trial. | |
| `lesson:born-complete` | Lesson 3 | Orla's: the book conjures a familiar from a single line, so the class itself assigns the object's attributes; `__init__`, the method Python runs by itself when an object of the class is made, its first argument `self`, the object being born; what is kept in `self.` stays in it; the object made with its data in the parentheses, `self` given by Python. Vesso black and Dalu white. | `concept:init` |
| `level:one-line-in-the-book` | Practice 3 | The class taught `__init__` with `self`, `name` and `color`, and the familiar made whole in one line: after the program the book tries the line that conjures the trial, made with the child's class, and its band shows it (D267). The attributes given outside the class make a good trial the book cannot conjure; the data in the other order make a pale fox named after a colour; one datum is too few; an `__init__` without `self` is explained. The hall is at work meanwhile: the mate's tries come and go on their cell, and while no program runs the friend gives her hare orders, a step each, round its corner of the circle (D300). The friend's hare steps out of the circle, lives, and walks to the moon's plate (D302). Goals: a named, coloured trial; the book can conjure it in one line. | |
| `level:the-slate` | Fix 1 | The mate's copy of the wizard's description, on a slate: `__init__` without `self` stops at the line that makes the first creature (`missing_self`), and with `self` added, `name = name` keeps nothing in the object, so two pale, nameless trials come. Mended, one class gives two familiars, the wizard's and Kesi, told apart by their colour; a third object or a second class stops the program (D297). The friend and her hare stand by the moon's plate. Goal: two named, coloured trials. | |
| `lesson:what-it-inherits` | Lesson 4 | Orla's, over the child's own description: `(Familiar)` says that a fox is a familiar, and a class that says it is of another has everything the other has without writing it, which is to inherit: `position` and the four moves, the wizard's own names, and `pick_up`, which picks up what lies under it (D278). The block writes two classes that are not of familiars, `Person` with a name and an empty `Student(Person)`, and Tavi, a `Student`, is made with a name all the same. | `concept:inherit`, `familiar.move_up`, `familiar.move_down`, `familiar.move_left`, `familiar.move_right`, `familiar.pick_up` |
| `level:out-of-the-circle` | Practice 4 | The plates are three objects, `moon`, `sun` and `star`, each with its `position`, as the starting code says (D299). The last chance to change the description, and the familiar taken out of the circle with the moves it inherits, to the moon's plate. The program is rehearsed before it is shown (D268): right, Orla says so and writes the description and its line in the book of Arvelia, the familiar is born as it crosses the circle's edge and walks to the plate, which lights, and the mate's copy steps out after it and walks to the moon too, the two side by side on it (D302); wrong, the trial stops at the edge and footprints of light show the way it would have gone. With a familiar alive, a second is refused with Orla's *halt*. Goals: a named, coloured trial; the book can conjure it in one line; the familiar born; on the moon's plate. | |
| `lesson:what-it-does` | Lesson 5 | Orla's: a method of the class's own, written with `def` inside the class with `self`, the object it is told to act, and called with the dot; whoever knows a method's name can send the object without knowing how it is made inside. Vesso caws as many times as he is told and counts his caws. | `concept:methods`, `familiar.position` |
| `level:orlas-orders` | Practice 5 | The living familiar's class written again with a method of its own, `go_to(self, x, y)`, which compares and takes the smaller number from the greater (chapter 4's *less-or-greater*), and the familiar sent to the sun's plate with it; then Orla's two orders, to the star's plate and to the wizard's side, each a call of the child's `go_to` the world makes (D267, D269). The row first bumps on the lectern; a `go_to` that ignores its data fails the orders; no `go_to` is a creature tilting its head; a changed `__init__` is refused. Goals: on the sun's plate; Orla's orders obeyed. Bonus: no bump. | |
| `story:the-trail` | Story 2 | Orla tells them to give a familiar's name only to those they trust wholly, and leaves; the familiar sniffs the friend's pocket, runs up into the tiny arch at the foot of the wall, out of sight, and comes back down out of it with another black thread (D307); the friend has read of the familiars' passages; whoever set the brooms' trap is at the other end, and finding him is the proof to take to Orla; the three go down to the corridor below, where the wall has two tiny entrances; the friend thinks the familiar came down by the new one and asks where it found the thread, and the familiar goes in by the other, the passage's mouth, and is out again with another (D281). The story changes scene. | |
| `level:the-small-passage` | Practice 6 | From the corridor, where the wizard does not move, the familiar sent with `go_to` from corner to corner, into the mouth, under the wall, along the passage's trench and up into the forgotten room, the cells read on the plan; a `go_to` straight to the room walks along the corridor and bumps on its wall. Goal: the familiar in the room. Bonus: no bump. | |
| `story:the-voice-in-the-tunnel` | Story 3 | Through the passage the cold voice, from the room, names the wizard, and the familiar runs back while it speaks; it asks Rinlo to tie the last thread to the wizard's wand; Rinlo says no and breaks the thread; the friend calls to him; he cannot come out and asks the three to take the pieces. | |
| `level:the-forgotten-room` | Challenge 1 | The course in one program: the familiar sent to the room as before, then to every piece of thread `find_all` finds, the pieces lying elsewhere each time, `find_all` seeing from where the familiar stands (D270), told there to pick each up with the `pick_up` it inherits, which the start card recalls (D278), and called back with `minka`, which brings it to the wizard with the pieces. Without `pick_up` it comes back with nothing; the pieces' cells written as numbers win one arrangement; `find_all` before the familiar is in the room finds nothing; without `minka` the wizard has none. Goal: every piece in the wizard's hands. Bonus: no bump. | |
| `story:what-the-familiar-brought` | Story 4 | Rinlo opens the forgotten room's side door, comes down the back stair and through its arch, walking (D307), and tells everything; up in the hall, the time it takes to tell Orla the whole story is told on the dark (D309), and Orla thanks the children, says what the threads are, believes them, and tells Rinlo that saying no was the hardest thing. The story changes scene. | |
| `story:the-end-of-the-year` | Story 5 | In the hall at sunset Orla tells who Korvel was and the truth about the wizard's parents, and her doubt; the mate sees that the wizard has beaten him once already, and Orla speaks of love, the greatest magic; the end-of-year dinner, Zarek beside Rinlo, the three named pupils of Arvelia in their own right and the familiar asleep in the hood, told over the painting of the castle; what the course taught. | |

The world features chapter 5 needs: a real class, `Familiar`, in a level's names,
whose subclasses are kinds of familiar, with the first year's table of kinds,
colours and names (D260); the first year's limits as warnings and flawed trials
told by Orla, never red errors (D261); `minka` with an object, calling a trial into
the circle or bringing a living familiar back with what it carries (D262); the
trial drawn by the page from the creature's sheet, whole and steady with its colour,
in lines of trembling light without (D263); someone's words told in a run, the
playback held while they are read (D264); the draft and the familiar kept with the
game and written into the level (D265); the familiar in the texts (D266); the
child's class used by the world after the program, the book's line and Orla's
orders (D267); the fourth level's program rehearsed, a familiar born once (D268);
a living familiar in the programs, its class written again only adding (D269); a
familiar's steps as ticks, cells only a familiar enters, things it picks up and a
zone it sees into (D270); the goals and explanations of the chapter (D271); a
lesson's block that ends in an error meant to be seen, and the five ideas in the
notebook's tab Python (D272); the two scenes and the fourteen familiars' sheets
(D273).

## The challenges

The course ends in one, chapter 5's *The forgotten room*. Then ten levels
with no lesson, after the course, each combining more of it,
each with a bonus goal: *The maze* (loops and conditions), *Every book*
(lists), *Dask's round* (`while` and `teacher.can_see`), *The seven
seals* (spells in a loop), *The flood* (flying and timing), *The relay*
(two familiars), *The night library* (light and finding), *The broken
stairs* (moving tiles and functions), *Zarek's revenge* (the race again),
*The last door* (everything). More can be added at any time.

## The count

Forty lessons and forty-eight levels, the last of them the
course's first challenge, then ten challenges more. The draft
asked for 10 to 20 lessons; one idea per lesson, each with its theory,
asks for more, and each is short: a few pages.

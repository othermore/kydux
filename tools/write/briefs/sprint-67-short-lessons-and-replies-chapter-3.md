---
outputs:
  - content/lessons/the-cells/short.es.md
  - content/lessons/the-cells/short.en.md
  - content/lessons/the-cells/replies.es.json
  - content/lessons/the-cells/replies.en.json
  - content/lessons/where-i-am/short.es.md
  - content/lessons/where-i-am/short.en.md
  - content/lessons/where-i-am/replies.es.json
  - content/lessons/where-i-am/replies.en.json
  - content/lessons/waiting/short.es.md
  - content/lessons/waiting/short.en.md
  - content/lessons/waiting/replies.es.json
  - content/lessons/waiting/replies.en.json
  - content/lessons/true-or-false/short.es.md
  - content/lessons/true-or-false/short.en.md
  - content/lessons/true-or-false/replies.es.json
  - content/lessons/true-or-false/replies.en.json
  - content/lessons/if/short.es.md
  - content/lessons/if/short.en.md
  - content/lessons/if/replies.es.json
  - content/lessons/if/replies.en.json
  - content/lessons/else/short.es.md
  - content/lessons/else/short.en.md
  - content/lessons/else/replies.es.json
  - content/lessons/else/replies.en.json
  - content/lessons/repeat/short.es.md
  - content/lessons/repeat/short.en.md
  - content/lessons/repeat/replies.es.json
  - content/lessons/repeat/replies.en.json
  - content/lessons/while/short.es.md
  - content/lessons/while/short.en.md
  - content/lessons/while/replies.es.json
  - content/lessons/while/replies.en.json
  - content/lessons/kirra-and-osto/short.es.md
  - content/lessons/kirra-and-osto/short.en.md
  - content/lessons/kirra-and-osto/replies.es.json
  - content/lessons/kirra-and-osto/replies.en.json
  - content/lessons/the-two-coordinates/short.es.md
  - content/lessons/the-two-coordinates/short.en.md
  - content/lessons/the-two-coordinates/replies.es.json
  - content/lessons/the-two-coordinates/replies.en.json
  - content/lessons/the-portal/short.es.md
  - content/lessons/the-portal/short.en.md
  - content/lessons/the-portal/replies.es.json
  - content/lessons/the-portal/replies.en.json
context:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/finding-things/short.*.md
  - content/lessons/finding-things/replies.*.json
  - content/lessons/keys-and-doors/short.*.md
  - content/lessons/keys-and-doors/replies.*.json
  - content/lessons/fendra/short.*.md
  - content/lessons/fendra/replies.*.json
  - content/lessons/the-cells/es.md
  - content/lessons/the-cells/en.md
  - content/lessons/where-i-am/es.md
  - content/lessons/where-i-am/en.md
  - content/lessons/waiting/es.md
  - content/lessons/waiting/en.md
  - content/lessons/true-or-false/es.md
  - content/lessons/true-or-false/en.md
  - content/lessons/if/es.md
  - content/lessons/if/en.md
  - content/lessons/else/es.md
  - content/lessons/else/en.md
  - content/lessons/repeat/es.md
  - content/lessons/repeat/en.md
  - content/lessons/while/es.md
  - content/lessons/while/en.md
  - content/lessons/kirra-and-osto/es.md
  - content/lessons/kirra-and-osto/en.md
  - content/lessons/the-two-coordinates/es.md
  - content/lessons/the-two-coordinates/en.md
  - content/lessons/the-portal/es.md
  - content/lessons/the-portal/en.md
---
A lesson of Kydux is read in two ways besides its pages: its **short form**, one page
read before the level in place of the whole lesson, and its **replies**, small texts the
game shows after a run of the child's program that failed, each for one mistake. This
brief asks for the short forms and the replies of the eleven lessons of chapter 3, in
Spanish and in English. The lessons themselves are given above and do not change: every
word you write says again, shorter, something its lesson says. The short forms and the
replies of three lessons of chapter 2 (`finding-things`, `keys-and-doors`, `fendra`),
given above too, are finished ones: they show the form and the voice.

## Who reads them, and the voice

A child of eight to twelve, in the middle of playing. The short form is read just before
the level, by a child who wants to start; a reply is read just after their program has
failed, under the game's own sentence about what happened (*the teacher has seen you*,
*Python cannot read line 2*), which the child has already read. The voice is the
lessons' own and the guide's (the two files of `content/guide/`, given above, are the
voice to follow): said to the child as *you*, plain, warm, short sentences with rhythm,
an exclamation here and there and never two in a row. Where the lesson has a sentence
that says the thing well, use the lesson's sentence, or shorten it: the child who opens
the whole lesson afterwards must find the same words there. The programmer's words the
lesson uses (*method*, *argument*, *string*, *variable*, *attribute*, *expression*,
*loop*) are used plainly, with no metaphor and no explaining again what a lesson before
taught.

A reply never scolds and never says *you made a mistake*: it says the one thing of the
lesson that the run shows the child needs, and, where the brief says so, what to try. It
does not repeat the game's sentence (it never says what happened; the card has said it),
it does not begin with *Remember* each time, and it never gives the level's program.

## The two files of a lesson

For each lesson `<id>` below, four files: `content/lessons/<id>/short.es.md`,
`content/lessons/<id>/short.en.md`, `content/lessons/<id>/replies.es.json` and
`content/lessons/<id>/replies.en.json`.

**`short.<lang>.md`** is Markdown: the line `# ` with the lesson's title, exactly the
title of the lesson's own file in that language; an empty line; then one page, with no
`---` and no `##`: **80 words at most** outside its code, in one or two short
paragraphs, and then the block of code this brief gives for it, fenced exactly as the
brief fences it (` ```python try ` for a block the child runs on the page, ` ```python `
for a block that is only shown). The code of every block is given here and is copied
character for character; nothing follows the block. Where the brief gives two blocks,
the first is the Spanish file's and the second the English file's. A short form says
what the child cannot start the level without: what the idea is, in a sentence or two,
and how it is written. It leaves out why the idea exists, the second examples and what
can go wrong: those are the whole lesson's and the replies'.

**`replies.<lang>.json`** is one JSON object, `{"replies": {"<id>": {"title": "…",
"text": "…", "code": "…", "after": "…"}, …}}`, with the replies in the order of this
brief and the ids as given. `title`: two to five words, no full stop, no code. `text`:
**45 words at most**, one paragraph, inline Markdown only (`inline code`, *italics* for
a button's name or a spell's). `code`: only where this brief gives one, copied character
for character (a line break inside it is `\n` in the JSON; where two are given, the
first is the Spanish file's and the second the English file's); where the brief says *no
code*, the key is left out. `after`: only where this brief asks for a line after the
code, one sentence of **15 words at most**, shown under the code.

The names of the screen's parts, as the game writes them: the buttons *Ejecutar* / *Run*
and *Pista* / *Hint*, the notebook (*el Cuaderno* / *the Notebook*), the round mark that
beats on the floor (*la marca redonda que late*) where the wizard must arrive, and the
bar under the scene (*la barra de debajo de la escena*), which the child drags to see
again what the program did, step by step. The wizard is the child's own, a boy or a
girl: in Spanish write *tu {mago|maga}* with the braces, as the lessons do, wherever the
word is needed, and any word that agrees with it the same way (`{o|a}`).

By chapter 3 the child knows, from chapters 1 and 2: an instruction is an object, a
dot, a method and its parentheses; a move's argument is a number of steps; a string goes
between quotes; a variable is defined with `=` and keeps a value; `find_nearest` finds a
thing and `distance_to` counts the steps to it; a door has `open()` and opens for a
wizard right beside it; a spell is cast with `cast`. Chapter 3 is a night walk through
the castle's secret passages: the friend who walks with the wizard speaks the lessons,
and a teacher, Dask, walks the corridors with his lantern.

## 1. `the-cells` (before the doors' corridor: walk from one cell of the map to another)

**Short form.** It says: the map the friend gave you is the naughty child's map, and it
opens by casting the word written in its corner, *orvim*; on it each cell is named by
two numbers, (x, y): x counts from the left and y from the top, and both start at 0;
those numbers tell how many steps there are from one cell to another. Block, shown and
not run, the same in both languages:

```python
wizard.cast("orvim")
```

**Replies.**

- `count` — the wizard walked and stopped on a cell that is not the one the level asks.
  Says: the two numbers of each cell give the steps: what the x changes from one cell to
  the other is the steps sideways, and what the y changes, the steps up or down; a step
  to the right adds one to x, a step down adds one to y. No code.

## 2. `where-i-am` (before the dark tunnel: nothing is seen, and the map shows the exit)

**Short form.** It says: an object knows things about itself, and they are called its
attributes; an attribute is read with the object, a dot and the attribute's name, with
no parentheses; `wizard.position` keeps the cell where your wizard is. Block, run on the
page, the same in both languages:

```python try
print(wizard.position)
```

**Replies.**

- `no_parens` — the child wrote parentheses after an attribute, like
  `wizard.position()`; also in later levels, with other attributes. Says: a method does
  something, and it is written with parentheses; an attribute is something the object
  knows, and it is read with no parentheses. Code, the same in both languages:
  `print(wizard.position)`.
- `from_here` — the wizard walked in the dark and stopped on a cell that is not the
  exit. Says: in the dark the steps cannot be counted by looking; print the cell where
  your wizard is, look on the map for the exit's cell, and count the steps from one to
  the other with their two numbers. Code, the same in both languages:
  `print(wizard.position)`.

## 3. `waiting` (before the tunnel's exit: teacher Dask walks up the corridor that crosses)

**Short form.** It says: sometimes the right thing is to stay still; `wizard.wait()`
makes your wizard wait one tick, and a tick is a moment of the game in which everything
else goes on moving; with a number between the parentheses, your wizard waits that many
ticks. Block, shown and not run, the same in both languages:

```python
wizard.wait()
```

**Replies.**

- `how_long` — Dask saw the wizard: the program walked out without waiting, or waited
  too little. Says: while your wizard waits, everything else goes on moving; one
  `wizard.wait()` is one tick, and a number between its parentheses waits that many;
  drag the bar under the scene to see how many ticks Dask takes to go by. No code.

## 4. `true-or-false` (read just before `if`; no level of its own)

**Short form.** It says: `dask.facing` is an attribute that tells where Dask is looking,
as a string: `"up"`, `"down"`, `"left"` or `"right"`; two equals signs, `==`, compare
two values, and the answer is `True` or `False`; a piece of code that gives a value,
like that one, is called an expression. Block, run on the page, the same in both
languages:

```python try
print(dask.facing)
print(dask.facing == "up")
```

**Replies.**

- `two_equals` — the child wrote one `=` where two values are compared, like
  `if dask.facing = "up":`; also in later levels. Says: one `=` keeps a value in a
  variable; to ask whether two values are the same, two are written, `==`. Code, the
  same in both languages: `dask.facing == "up"`.
- `quoted` — the child wrote the direction with no quotes, like `dask.facing == up`;
  also in later levels. Says: `facing` gives a string, and a string always goes between
  quotes; without them Python looks for a variable called `up`, and there is none. Code,
  the same in both languages: `dask.facing == "up"`.

## 5. `if` (before the statues: Dask stands at the crossing, looking up or down, a different way each night)

**Short form.** It says: a program can decide: `if`, an expression and a colon; the
lines under it, moved in four spaces, run only when the expression is `True`; the first
line that is not moved in runs always. Block, run on the page:

```python try
if dask.facing == "up":
    print("Mirando hacia arriba")
print("Posición:", wizard.position)
```

```python try
if dask.facing == "up":
    print("Looking up")
print("Position:", wizard.position)
```

**Replies.**

- `indent` — Python stopped at a line that is not moved in as it should be: the line
  under an `if` at the edge, or lines of the same part moved in by different amounts;
  also in later levels, under `else`, `for`, `while` and `def` too. The game's sentence
  has just said that those lines need four spaces. Says: the spaces tell Python which
  lines belong to the `if`: the ones moved in run only when it is true, and the first
  line back at the edge runs always. Code: the two blocks of the short form, as they
  are there.
- `colon` — the line of an `if` has no colon at its end; also in later levels, with
  `else`, `for`, `while` and `def`. The game's sentence has just said that the line ends
  with `:`. Says: the colon tells Python that the lines that depend on this one come
  next, moved in under it. Code, the same in both languages: `if dask.facing == "up":`.
- `look_first` — in the level of the statues Dask saw the wizard: the program walked
  the same way whichever way he was looking. Says: Dask does not look the same way every
  night, so the program must look before it walks: an `if` with `dask.facing` decides,
  and the lines moved in under it run only when he looks that way. No code.

## 6. `else` (before two doors, one of them locked, a different one each night)

**Short form.** It says: an `if` can have a second part for when its expression is
`False`: `else:`, written at the same place as its `if`, with its colon and its own
lines moved in; of the two parts, one always runs and never both. Block, run on the
page:

```python try
if left_door.locked:
    print("Vamos por la puerta derecha")
else:
    print("Vamos por la puerta izquierda")
```

```python try
if left_door.locked:
    print("We go through the right door")
else:
    print("We go through the left door")
```

**Replies.**

- `shape` — Python could not read a line with `else`: something written after it, as
  in `else right_door.locked:`, or no colon, or the `else` moved in under the `if`; also
  in later levels. Says: `else` asks nothing: it is written alone with its colon, at the
  same place as its `if`, and its lines go moved in under it. Code: the two blocks of
  the short form, as they are there.
- `ask_the_door` — the wizard walked up to the door that is locked tonight: the program
  chose a door without looking, or its two parts are the wrong way round. Says: which
  door is locked changes every night, and each door knows it: its attribute `locked` is
  `True` when it is; the `if` looks at it, and the `else` takes the other door. Code,
  the same in both languages: `print(left_door.locked)`.

## 7. `repeat` (before the three doors: a program of nine lines that works, to be made shorter)

**Short form.** It says: when the same lines are written again and again, a loop repeats
them; `for`, a variable, `in range(3)` and a colon, and the lines moved in under it run
three times; the variable counts the turns, and it starts at 0. Block, run on the page:

```python try
for vuelta in range(3):
    print(vuelta)
```

```python try
for turn in range(3):
    print(turn)
```

**Replies.**

- `same_lines` — the program gets through the doors, but it is as long as it was: the
  same lines are still written three times. Says: lines that are repeated just the same
  are written once, moved in under a `for`, and the number in `range` says how many
  times they run. Code: `for vuelta in range(3):` / `for turn in range(3):`.
- `turns` — the wizard stopped before the last door: the loop runs too few times, or a
  line that must repeat is not under it. Says: the number in `range` is how many times
  the lines run: three doors, three turns; and every line that has to repeat goes moved
  in under the `for`. No code.

## 8. `while` (before the teacher's corridor: wait while Dask looks to the right, for nobody knows how long)

**Short form.** It says: a `for` is right when you know how many times; when you do not
(nobody knows for how many ticks Dask will look this way), there is another loop:
`while` repeats its lines again and again while its expression stays true, and the
program goes on when it turns false. Block, shown and not run, the same in both
languages:

```python
while dask.facing == "right":
    wizard.wait()
```

**Replies.**

- `not_a_count` — Dask saw the wizard: the program waited a number of ticks typed by
  hand, or did not wait; also in later levels with Dask. Says: Dask turns when he likes,
  so no number of ticks is right every night; a `while` waits just as long as it takes:
  it repeats its line while its expression stays true. Code: the block of the short
  form, as it is there.
- `never_ends` — the program ran out of ticks inside a loop; also in later levels. The
  game's sentence has just asked whether some loop never ends. Says: a `while` ends only
  when its expression turns false: look at what it asks, and whether that can change
  while its lines run. No code.

## 9. `kirra-and-osto` (titled *Luz y trampas* / *Light and traps*; before the hole that opens and closes in the floor)

Its short form keeps the hole only: the spell *kirra* is said by the short form of the
lesson after it.

**Short form.** It says: in these passages there are holes that open in the floor,
closed for a few ticks and open for as many, again and again; the hole knows how it is:
`hole.open` is `True` while it is open, and `hole.closed` while the floor covers it; a
`while` with a wait under it waits at the edge, and when the loop ends the step can be
taken. Block, shown and not run, the same in both languages:

```python
while hole.open:
    wizard.wait()
```

**Replies.**

- `dark_only` — the child cast *kirra* where it has nothing to light: the room is lit
  already, or it was cast twice; in later levels too. Says: *kirra* lights the dark room
  your wizard is in; where there is light already it does nothing, so it is cast once,
  on coming into the dark. No code.
- `light_first` — the program looked for a thing in a dark room, and the variable was
  left empty; in later levels too. Says: in the dark nothing can be found; light the
  room first, and look for the thing after. Code, the same in both languages:
  `wizard.cast("kirra")`.
- `no_spell_needed` — at the hole that opens and closes, the child cast a spell the
  wizard has not learned. Says: this hole needs no spell: it closes by itself every few
  ticks; wait at its edge while it is open, and cross when it closes. No code.
- `fell` — the wizard stepped onto the hole while it was open. Says: the hole tells
  how it is: `hole.open` is `True` while it is open; wait at its edge with a `while`,
  and take the step as soon as the loop ends. Code: the block of the short form, as it
  is there.

## 10. `the-two-coordinates` (before the dark room: a key that lies in a different place each night)

**Short form.** It says two things. First, the spell *kirra*, cast with
`wizard.cast("kirra")`, lights the dark room you are in, so that what lies there can be
found. Then: a position keeps two numbers, its attributes `x` and `y`, and the steps
from one cell to another are the difference of those numbers. Block, run on the page:

```python try
casilla = wizard.position
print(casilla.x)
print(casilla.y)
```

```python try
my_cell = wizard.position
print(my_cell.x)
print(my_cell.y)
```

**Replies.**

- `computed` — the wizard tried to pick the key up where it is not: the steps were typed
  by hand, or the two numbers were taken one for the other. Says: the key changes place
  every night, so the steps cannot be typed: the program takes them from the positions;
  the steps to the right are the key's `x` minus your wizard's, and the steps down, the
  key's `y` minus your wizard's. Code:
  `derecha = mi_llave.position.x - wizard.position.x` /
  `right = my_key.position.x - wizard.position.x`.

## 11. `the-portal` (titled *El portal que no se cierra* / *The portal that never closes*; before the walk home: a key, a door, a hole and Dask, all in one program)

**Short form.** It says: this hole is not like the one before: it is a dark portal that
never closes by itself, so a `while` that waited for it would wait for ever; the spell
*osto*, cast from a cell right beside the hole, holds the floor shut over it for a
while; so the program casts it from the cell before the hole and crosses at once. Block,
shown and not run, the same in both languages:

```python
wizard.cast("osto")
```

**Replies.**

- `beside` — the child cast *osto* with no hole beside the wizard; in later levels too.
  Says: *osto* only reaches a hole in the cell right beside your wizard: walk up to the
  very edge, and cast it there. No code.
- `forever` — the program waited with a `while` for this hole to close, and ran out of
  ticks. Says: this portal never closes by itself, so waiting for it never ends; what
  shuts it is a spell, *osto*, cast from its edge. No code.
- `hold` — the wizard stepped onto the open portal: *osto* was not cast, or the program
  did something else before crossing. Says: *osto* holds the floor for a short while
  only: cast it at the hole's edge and cross at once, with nothing in between. Code,
  the same in both languages: `wizard.cast("osto")`.

---
outputs:
  - content/lessons/what-a-program-is/short.es.md
  - content/lessons/what-a-program-is/short.en.md
  - content/lessons/what-a-program-is/replies.es.json
  - content/lessons/what-a-program-is/replies.en.json
  - content/lessons/objects-and-actions/short.es.md
  - content/lessons/objects-and-actions/short.en.md
  - content/lessons/objects-and-actions/replies.es.json
  - content/lessons/objects-and-actions/replies.en.json
  - content/lessons/notes/short.es.md
  - content/lessons/notes/short.en.md
  - content/lessons/notes/replies.es.json
  - content/lessons/notes/replies.en.json
  - content/lessons/how-much/short.es.md
  - content/lessons/how-much/short.en.md
  - content/lessons/how-much/replies.es.json
  - content/lessons/how-much/replies.en.json
  - content/lessons/words/short.es.md
  - content/lessons/words/short.en.md
  - content/lessons/words/replies.es.json
  - content/lessons/words/replies.en.json
  - content/lessons/things-to-carry/short.es.md
  - content/lessons/things-to-carry/short.en.md
  - content/lessons/things-to-carry/replies.es.json
  - content/lessons/things-to-carry/replies.en.json
  - content/lessons/your-first-spell/short.es.md
  - content/lessons/your-first-spell/short.en.md
  - content/lessons/your-first-spell/replies.es.json
  - content/lessons/your-first-spell/replies.en.json
context:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/what-a-program-is/*.md
  - content/lessons/objects-and-actions/*.md
  - content/lessons/notes/*.md
  - content/lessons/how-much/*.md
  - content/lessons/words/*.md
  - content/lessons/things-to-carry/*.md
  - content/lessons/your-first-spell/*.md
---
A lesson of Kydux is read in two ways besides its pages: its **short form**, one page
read before the level in place of the whole lesson, and its **replies**, small texts the
game shows after a run of the child's program that failed, each for one mistake. This
brief asks for the short forms and the replies of the seven lessons of chapter 1, in
Spanish and in English. The lessons themselves are given above and do not change: every
word you write says again, shorter, something its lesson says.

## Who reads them, and the voice

A child of eight to twelve, in the middle of playing. The short form is read just before
the level, by a child who wants to start; a reply is read just after their program has
failed, under the game's own sentence about what happened (*the wizard walked into a
wall*, *Python cannot read line 2*), which the child has already read. The voice is the
lessons' own and the guide's (the two files of `content/guide/`, given above, are the
voice to follow): said to the child as *you*, plain, warm, short sentences with rhythm,
an exclamation here and there and never two in a row. Where the lesson has a sentence
that says the thing well, use the lesson's sentence, or shorten it: the child who opens
the whole lesson afterwards must find the same words there. The programmer's words the
lesson uses (*method*, *argument*, *string*, *variable*, *object*) are used plainly, with
no metaphor and no explaining again what the lesson before taught.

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
character for character; nothing follows the block. A short form says what the child
cannot start the level without: what the idea is, in a sentence or two, and how it is
written. It leaves out why the idea exists, the second examples and what can go wrong:
those are the whole lesson's and the replies'.

**`replies.<lang>.json`** is one JSON object, `{"replies": {"<id>": {"title": "…",
"text": "…", "code": "…", "after": "…"}, …}}`, with the replies in the order of this
brief and the ids as given. `title`: two to five words, no full stop, no code. `text`:
**45 words at most**, one paragraph, inline Markdown only (`inline code`, *italics* for
a button's name or a spell's). `code`: only where this brief gives one, copied character
for character (a line break inside it is `\n` in the JSON); where the brief says *no
code*, the key is left out. `after`: only where this brief asks for a line after the
code, one sentence of **15 words at most**, shown under the code.

The names of the screen's parts, as the game writes them: the buttons *Ejecutar* /
*Run* and *Pista* / *Hint*, the notebook (*el cuaderno*), the round mark that beats on
the floor (*la marca redonda que late*) where the wizard must arrive.

## 1. `what-a-program-is` (before the first level, the gate)

The child has never seen a line of code. The level is solved by one step to the right.

**Short form.** It says, in this order: each step we give a computer is an instruction;
a list of instructions is a program, and the computer does them in order, from top to
bottom; for example, the instruction `wizard.move_right()` moves your wizard one step to
the right: `wizard` is your wizard, and `move_right` is what you tell them to do; run it
and see what happens. The words *object* and *method* are not used yet. Block, the same
in both languages:

```python try
wizard.move_right()
```

**Replies.**

- `empty` — the child pressed *Run* with nothing written. Says: a program is a list of
  instructions, and this one has none yet, so the wizard did nothing; write an
  instruction on the first line. Code: `wizard.move_right()`. (This reply also comes in
  later levels: it names no level and no goal.)
- `exact` — in the first level, the wizard walked into a wall: the child wrote a step
  the wrong way. Says: the computer makes the wizard do exactly what the instruction
  says, no more, no less; look where the round mark beats, and write the step that goes
  there. No code.

## 2. `objects-and-actions` (before the corridor: three steps down, two left)

**Short form.** It says: your wizard is an object, and in the program its name is
`wizard`; what an object can do are its methods; an instruction is written as the
object, a dot, the method and a pair of parentheses; there are four methods to move, one
for each direction, `move_up`, `move_down`, `move_left` and `move_right`; each takes one
step, and we write one instruction on each line. Block, the same in both languages:

```python try
wizard.move_down()
wizard.move_down()
```

**Replies.** All three also come in later levels.

- `parens` — the child wrote a method without its parentheses (`wizard.move_down`).
  Says: after the method there is always a pair of parentheses; they are what tells the
  computer to do it now: without them the wizard does not move. Code:
  `wizard.move_up()`.
- `notebook` — the child wrote a method the wizard does not have (a misspelt name, or
  one made up). Says: when you do not remember what a method is called, open your
  notebook: it lists every method your wizard knows, each with its example. No code.
- `shape` — in this level, Python could not read a line (`wizard move_down()`); in this
  level and the later ones of the chapter, the method stands alone with no object
  before it (`move_down()`). Says: an instruction always begins with the object: first
  `wizard`, then a dot, then the method with its parentheses, and each instruction on
  its own line. Code: `wizard.move_left()`.

## 3. `notes` (before the dark note: a level that gives a program with comments)

**Short form.** It says: a comment is a note inside the program; it begins with the
sign `#`, and it is for a person to read: when the computer sees a comment, it simply
skips it. Block, shown and not run; the comment is translated, and in Spanish it names
the wizard with the game's choice of words, `{al mago|a la maga}`:

```python
# Esto es un comentario. La línea siguiente mueve {al mago|a la maga} a la derecha
wizard.move_right()
```

```python
# This is a comment. The next line moves the wizard to the right
wizard.move_right()
```

**Replies.**

- `level_notes` — the child ran the program the level gave without changing anything,
  in this level or a later one whose program has comments. Says: the comments a level's
  program brings are there to
  help you: they say what there is to do, or what there is to fix; read them before you
  run. No code.

## 4. `how-much` (before the long corridor, eight steps in one line; then the stairs)

**Short form.** It says: a method that moves can take several steps at once; we put a
number inside its parentheses, which programmers call an argument; with the parentheses
empty, it takes one step. Block, the same in both languages:

```python try
wizard.move_right(3)
```

**Replies.**

- `fewer_lines` — the wizard arrived, but the program has more lines than the level
  allows (the child wrote one step a line). Says: writing the same step on many lines is
  slow, and it is easy to count wrong; programmers like to use as few instructions as
  they can: an argument does in one line what took several. Code: `wizard.move_down(4)`.
- `count` — the wizard walked into something in a level that asks to arrive without
  bumping. Says: a move's argument says how many steps to take, and the wizard tries to
  take them all; when a wall or a closed door is in the way before the last one, they
  bump; count the tiles up to where you want to arrive. No code.
- `own_arguments` — the child gave a method an argument it cannot take (two numbers, or
  words where a number goes); also in later levels. Says: each method has its own
  arguments, which mean its own things, or none at all; a move's argument is one number:
  how many steps to take. Code: `wizard.move_left(2)`.

## 5. `words` (before the password: a door opens when it hears *ambrel*)

**Short form.** It says: your wizard can also say things, with the method `say`; its
argument is what you want them to say; words go between quotes, and words between quotes
are called a string. Block, shown and not run:

```python
wizard.say("hola")
```

```python
wizard.say("hello")
```

**Replies.** All three also come in later levels, with other words and other doors:
none names *ambrel*.

- `exact` — the child said the word with a capital letter it does not have, or without
  one it has. Says: the computer keeps a string exactly as it is written, every letter,
  capital or small; for it, `"Hola"` and `"hola"` (`"Hello"` and `"hello"`) are two
  different strings. No code.
- `quotes` — the child wrote the word without quotes, or opened quotes and never closed
  them. Says: a word written without quotes is read by the computer as a name of the
  program, like `wizard`; the quotes, one before and one after, tell it that these are
  only words. Code: `wizard.say("buenos días")` / `wizard.say("good morning")`.
- `heard` — the wizard walked into a door that knows a password, or tried to open it by
  hand, before the door heard its word. Says: in Arvelia, what you say can be heard; a
  door that knows its password does not open by hand: it opens by itself when it hears
  the right string. No code.

## 6. `things-to-carry` (before the wand: walk to it, pick it up, come back)

**Short form.** It says: your wizard can pick things up; the method `wizard.pick_up()`
picks a thing up, but the thing must be on your own tile or right beside you. Block,
shown and not run, the same in both languages:

```python
wizard.pick_up()
```

**Replies.**

- `beside` — the child used `pick_up` where there is nothing to take, or too far from
  the thing; also in later levels. Says: `pick_up` only takes what is on your own tile
  or right beside you; a program first walks up to the thing, and then picks it up.
  Code, the same in both languages (it is no level's program):

  ```python
  wizard.move_up(3)
  wizard.pick_up()
  ```

## 7. `your-first-spell` (before the sealed door, and then the way in)

**Short form.** It says: a spell is a word of magic, a string, and it is cast with the
wand: that is the method `cast`; our first spell is *zelim*, which breaks the seal of a
door that is right beside you. Block, shown and not run, the same in both languages:

```python
wizard.cast("zelim")
```

**Replies.** All three also come in later levels.

- `cast_not_say` — the child said the spell with `say` instead of casting it. Says: a
  spell is a word of magic, but said with `say` it is only an ordinary word; to make it
  do something it must be cast with the wand, with `cast`. Code:
  `wizard.cast("zelim")`.
- `where` — the child cast *zelim* where it has nothing to act on (far from the door).
  It answers *zelim* alone: each spell has a reply of its own, with its name and what it
  needs. Says: what a spell does depends on where you are and on what is near you, and
  it may do nothing at all; *zelim* only breaks the seal of a door that is right beside
  you. No code.
- `sealed` — the wizard tried to open a sealed door by hand, spoke to it with the seal
  on, or walked into it. Says: a sealed door shows a glowing rune; while the seal holds,
  it does not open by hand and hears no word: the seal must be broken first, with
  *zelim*. No code.

---
outputs:
  - content/guide/text.es.json
  - content/guide/text.en.json
context:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/what-a-program-is/*.md
  - content/levels/the-gate/text.*.json
  - content/lessons/objects-and-actions/*.md
  - content/lessons/finding-things/*.md
  - content/levels/the-fallen-book/text.*.json
---
The guide of the level's screen is told in three parts, in English and in Spanish: a
shorter first guide when the first level opens, and two short guides that come later, at
the moment the child needs them. This brief asks for the two files of the guide's words,
whole, with five steps to write and the others kept as said below.

## What a step of the guide is

A step is a small card laid beside one part of the level's screen, with an arrow to it:
a short title (two to four words) and a text of one to three sentences, said to the child
as "you", plain and friendly, in the voice of the steps there are (given above). A step
says what the part is and what the child can do with it, and no more. It is read by a
child of eight in a few seconds. The page shows the word between asterisks in italics and
the word between backquotes as code, as the present steps do.

## The steps that stay

Give back, under `steps`, these steps exactly as they are in the files given, character
for character, in this order: `scene`, `goals`, `editor`, `run`, `notebook`, `about`,
`method`, and then `hint`. Two things change in them, and nothing else:

- `run` is about the Run button alone. Its title is *El botón Ejecutar* / *The Run
  button*, and its text is the present text's first sentence alone: *El botón \*Ejecutar\*
  hace que {el mago|la maga} haga lo que dice el programa.* / *The \*Run\* button makes
  the wizard do what the program says.*
- The step `lists` is not in the files any more.

## The five steps to write

After `hint`, in this order: `again`, `restart`, `timeline`, `have`, `to_find`. The
names of the screen's parts, as the page writes them: the buttons *Ejecutar* / *Run*,
*Reiniciar* / *Restart*, *Original* / *Original*, *Pista* / *Hint*; the two boxes over
the program, *Tienes* / *You have* and *Por encontrar* / *To find*. Write a button's
name in italics, as the present steps do.

### The guide after a run that did not reach the goals: `again`, `restart`, `timeline`

It opens the first time the child, in a new game, runs a program that does not reach the
level's goals: the wizard stopped short, walked into a wall, or the program had an error.
It may be the very first level, so the child may know nothing yet but what the first
lesson says (given above): the words *object*, *method*, *variable*, *argument* and
their Spanish twins are **not** used in these three steps. The failure is the program's,
never the child's, and it is good news: it is how one learns here.

- `again`: the card points at the box under the buttons where the game has just said what
  happened, and at the button *Ejecutar* / *Run*. It says, in this order: the program has
  not reached the goals yet, and that happens to everyone who writes programs; the game
  says here what happened; change your program and press *Ejecutar* / *Run* again: every
  time it is pressed, the level starts again from the beginning and the program runs
  whole, from its first line. So nothing of the run before is left to undo.
- `restart`: the card points at the buttons *Reiniciar* / *Restart* and *Original*.
  *Reiniciar* / *Restart* puts the level back as it was at the start without running
  anything, and leaves the program as the child wrote it. *Original* brings back the
  program the level began with, erasing what the child has written; it asks before it
  erases.
- `timeline`: the card points at the bar under the scene. After a run, dragging it shows
  everything the program did, step by step, forwards and backwards, to find the moment
  where something happened that the child did not want. Do not give the bar a name of its
  own beyond "this bar" / "esta barra"; the title may call it *El programa, paso a paso* /
  *Your program, step by step* or better.

The step `hint`, kept as it is, closes this guide.

### The guide after a name that does not exist: `have`, `to_find`

It opens the first time the child's program uses a name that does not exist (the child
wrote `door.open()` with no `door`, or `key.reveal()` before finding the key, or mistyped
`wizard`), right after the game has said so in its answer.

- `have`: the card points at the box *Tienes* / *You have*, over the program. It may show
  in the first level, so it uses none of the words *object*, *method*, *variable*; it
  says "name" / "nombre". It says: your program used a name that does not exist yet; this
  box shows every name your program can use right now, and a name that is not here does
  not exist yet; clicking a name writes it in your program; type a dot after it and the
  editor shows what it can do, to choose from. The last two facts are the present step
  `lists`'s, and may keep its words. Do not say which names are in the box (it differs by
  level). Title: *Lo que tienes* / *What you have*, as the present step.
- `to_find`: the card points at the box *Por encontrar* / *To find*, beside the other.
  It shows only in levels that have something to find, so the child has read the lesson
  *Encontrar cosas* / *Finding things* (given above) and knows what a variable is and
  that `wizard.find_nearest("…")` gives back the thing found. It says: here is what the
  level holds for you to find, that your program does not have yet; each one shows its
  word in quotes; find it with that word and keep it in a variable with a name you
  choose; from then on it is in *Tienes* / *You have* under that name, and your program
  can use it. Write no example line of code and no particular thing (no key, no book):
  it differs by level. Clicking one writes its word in quotes in the program: say it if
  it fits in a short sentence, leave it out if not.

## The answer

Give back the two files whole, as JSON with the single key `steps`, the steps in the
order given: `scene`, `goals`, `editor`, `run`, `notebook`, `about`, `method`, `hint`,
`again`, `restart`, `timeline`, `have`, `to_find`. Same keys in both languages. The
Spanish is natural Spanish from Spain for a child, with the wizard's gender as a choice
in braces wherever a word depends on it.

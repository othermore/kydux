---
outputs:
  - content/lessons/the-right-place/short.es.md
  - content/lessons/the-right-place/short.en.md
  - content/lessons/the-right-place/replies.es.json
  - content/lessons/the-right-place/replies.en.json
  - content/lessons/a-name-for-a-value/short.es.md
  - content/lessons/a-name-for-a-value/short.en.md
  - content/lessons/a-name-for-a-value/replies.es.json
  - content/lessons/a-name-for-a-value/replies.en.json
  - content/lessons/each-thing-its-methods/short.es.md
  - content/lessons/each-thing-its-methods/short.en.md
  - content/lessons/each-thing-its-methods/replies.es.json
  - content/lessons/each-thing-its-methods/replies.en.json
  - content/lessons/finding-things/short.es.md
  - content/lessons/finding-things/short.en.md
  - content/lessons/finding-things/replies.es.json
  - content/lessons/finding-things/replies.en.json
  - content/lessons/giving-things/short.es.md
  - content/lessons/giving-things/short.en.md
  - content/lessons/giving-things/replies.es.json
  - content/lessons/giving-things/replies.en.json
  - content/lessons/keys-and-doors/short.es.md
  - content/lessons/keys-and-doors/short.en.md
  - content/lessons/keys-and-doors/replies.es.json
  - content/lessons/keys-and-doors/replies.en.json
  - content/lessons/the-distance/short.es.md
  - content/lessons/the-distance/short.en.md
  - content/lessons/the-distance/replies.es.json
  - content/lessons/the-distance/replies.en.json
  - content/lessons/counting-with-names/short.es.md
  - content/lessons/counting-with-names/short.en.md
  - content/lessons/counting-with-names/replies.es.json
  - content/lessons/counting-with-names/replies.en.json
  - content/lessons/fendra/short.es.md
  - content/lessons/fendra/short.en.md
  - content/lessons/fendra/replies.es.json
  - content/lessons/fendra/replies.en.json
context:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/words/*.md
  - content/lessons/things-to-carry/*.md
  - content/lessons/your-first-spell/*.md
  - content/lessons/the-right-place/*.md
  - content/lessons/a-name-for-a-value/*.md
  - content/lessons/each-thing-its-methods/*.md
  - content/lessons/finding-things/*.md
  - content/lessons/giving-things/*.md
  - content/lessons/keys-and-doors/*.md
  - content/lessons/the-distance/*.md
  - content/lessons/counting-with-names/*.md
  - content/lessons/fendra/*.md
---
A lesson of Kydux is read in two ways besides its pages: its **short form**, one page
read before the level in place of the whole lesson, and its **replies**, small texts the
game shows after a run of the child's program that failed, each for one mistake. This
brief asks for the short forms and the replies of the nine lessons of chapter 2, in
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

By chapter 2 the child knows, from chapter 1 (three of its lessons are given above for
their words): an instruction is an object, a dot, a method and its parentheses; a
move's argument is a number of steps; a string goes between quotes; `pick_up` takes
what is beside the wizard; a spell is cast with `cast`.

## 1. `the-right-place` (before your bed: walk to a free bed's chest, and sleep)

**Short form.** It says: after the journey the wizard is surely tired (said to the
child, as the lesson does); but some methods can only be used in the right place;
`wizard.sleep()` puts your wizard to bed in a free bed, but only when they stand by the
chest at the foot of that bed. Block, shown and not run, the same in both languages:

```python
wizard.sleep()
```

**Replies.**

- `place` — the child used `sleep` where no bed is beside the wizard. Says: sleeping
  anywhere else does nothing; a program first walks to the right place, by the bed's
  chest, and then uses the method. No code.
- `free` — the wizard tried to sleep in someone else's bed, or in the other dormitory.
  Says: `wizard.sleep()` only puts your wizard to bed in a free bed, and in their own
  dormitory; walk to the chest of a bed that is nobody's. No code.

## 2. `a-name-for-a-value` (before the reading room: three moves of the same length)

**Short form.** It says: a program can keep a value and give it a name, which
programmers call a variable; it is defined with `=`, the name on the left and the value
on the right; a variable that keeps a number can go wherever the number would go, as a
move's argument too. Block, shown and not run:

```python
pasos = 2
wizard.move_left(pasos)
```

```python
steps = 2
wizard.move_left(steps)
```

**Replies.**

- `once` — the wizard arrived, but with the numbers typed by hand in each move, and the
  level asks for a variable. Says: what a variable is for: when several moves need the
  same number, the program says it once; and if the number must change one day, it is
  changed in one place. Code:

  ```python
  pasos = 3
  wizard.move_up(pasos)
  wizard.move_right(pasos)
  ```

  ```python
  steps = 3
  wizard.move_up(steps)
  wizard.move_right(steps)
  ```

- `same_name` — the child used a name the program does not have: a variable never
  defined, or written differently on two lines (`steps` and `step`); also in later
  levels. Says: the program only knows a value by the name of the variable that keeps
  it; Python does not mind which name you choose: it minds that the variable is defined
  before it is used, and written the same every time. Code:

  ```python
  pasos = 2
  wizard.move_left(pasos)
  ```

  ```python
  steps = 2
  wizard.move_left(steps)
  ```

- `naming` — Python could not read a line that defines a variable (a name with a
  space in it, or beginning with a digit); also in later levels. Says: a variable's name
  uses letters, digits
  and the underscore `_`, with no spaces, and never begins with a digit; after it comes
  `=`, and on its right the value. Code: `mis_pasos = 2` / `my_steps = 2`.

## 3. `each-thing-its-methods` (before Wenna's door: a door given as `door`)

**Short form.** It says: your wizard is not the castle's only object: each object has
its own methods; the door in front of us is already kept in a variable, `door`, and its
method is `door.open()`; for it to open, your wizard must be beside it. Block, shown and
not run, the same in both languages:

```python
door.open()
```

**Replies.**

- `whose` — the child wrote a method after an object that does not have it, like
  `wizard.open()`; also in later levels, with other objects. The card has just said
  which objects have that method. Says: what stands before the dot is the object that
  does the action; opening is something the door does, and it will not work with your
  wizard; it works like this. Code: `door.open()`. Line after the code: look in the
  notebook to see each object and its methods.
- `beside` — the child told a door to open from far away; also in later levels. Says: a
  door only opens for a wizard who is right beside it; the program first walks up to it,
  and then tells it to open. No code. (Never *ask the door*: the program *uses its
  method*, or *tells it to open*.)
- `ask` — the wizard walked into the closed door without the program having used
  `door.open()`. Says: a closed door does not open by being pushed; its own method opens
  it, and only then can it be crossed. Code: `door.open()`.

## 4. `finding-things` (before the fallen book, and then the lost book)

**Short form.** It says: some methods give you something back, a value;
`wizard.find_nearest("book")` gives back the nearest book, and we keep it in a variable
with the name you choose; what was found is an object, and it has its own methods:
`reveal` makes it glow, so that it is seen wherever it is. Block, shown and not run:

```python
tesoro = wizard.find_nearest("book")
tesoro.reveal()
```

```python
treasure = wizard.find_nearest("book")
treasure.reveal()
```

**Replies.**

- `keep` — a line of the program finds something and keeps it in no variable; also in
  later levels. Says: a line that only finds the book forgets it at once, and the next
  line cannot use it; to keep it, we put a variable and `=` before it. Code:
  `tesoro = wizard.find_nearest("book")` / `treasure = wizard.find_nearest("book")`.
- `game_word` — the child used the word to search by (`book`, `key`) as if it were a
  name of the program, gave it as the name of their variable where the level asks for a
  name of their own, or searched by a word the game does not have (their variable's
  name, a word of their own: `wizard.find_nearest("my_find")`); also in later levels.
  Says: `"book"`, between quotes, is the
  game's word: it says what kind of thing to look for; the variable is another thing:
  you choose its name, and from that line on the book is in it. Code:
  `mi_hallazgo = wizard.find_nearest("book")` / `my_find = wizard.find_nearest("book")`.
- `its_methods` — the child wrote `wizard.reveal(...)`. Says: use `reveal()` to see
  where an object is; the object goes before the dot, as in `door.open()`; that is why
  we do not write `wizard.reveal(tesoro)` (`wizard.reveal(treasure)`): `reveal` is the
  method of the thing you want to see, not your wizard's. Code: `tesoro.reveal()` /
  `treasure.reveal()`.
- `reveal_it` — the child went for the thing without making it glow, where the level
  asks for it. Says the same without the line the child did not write: use `reveal()`
  to see where an object is; the object goes before the dot, as in `door.open()`:
  `reveal` is a method of the object you want to see. Code: `tesoro.reveal()` /
  `treasure.reveal()`.
- `not_carried` — the program found a thing the level asks to pick up, and ended without
  picking it up; also in later levels. Says: `find_nearest` gives you the thing so that the program can use it,
  but it does not pick it up; to take it with you, walk up to it and use
  `wizard.pick_up()`. No code.

## 5. `giving-things` (before the book returned: the wizard carries Eldra's book)

**Short form.** It says: to look for something you carry, you use
`wizard.find_item("book")`: it gives back the thing of that kind your wizard carries,
and we keep it in a variable as before; with that variable between its parentheses,
`wizard.give` hands it to whoever is right beside you. Block, shown and not run:

```python
libro_de_eldra = wizard.find_item("book")
wizard.give(libro_de_eldra)
```

```python
eldras_book = wizard.find_item("book")
wizard.give(eldras_book)
```

**Replies.**

- `new_program` — the child used the variable of the level before, or the word `book`
  without having looked for anything. Says: when you begin a new level, you begin a
  wholly new program; the variable where you kept the book is gone, though your wizard
  still carries the book: the program has to look for it again. No code.
- `in_hands` — the child looked with `find_nearest` for a thing the wizard carries, and
  gave `give` something that is no thing. Says: `find_nearest` looks on the floor, while
  `find_item` looks in your wizard's hands; when it finds nothing, it gives back `None`,
  Python's special word for nothing. Code: `libro_de_eldra = wizard.find_item("book")` /
  `eldras_book = wizard.find_item("book")`.
- `beside` — the child used `give` with nobody right beside the wizard; also in later
  levels. Says: you can only hand a thing to whoever is right beside your wizard; with
  nobody there, the wizard keeps it: walk up to the person first. No code.

## 6. `keys-and-doors` (before the hidden key: a locked door, a key out of sight)

**Short form.** It says: you know that a door only opens for a wizard who is right
beside it; but some doors are locked, and a locked door will only open when you carry
its key. It has no block.

**Replies.**

- `locked` — the child told a locked door to open without carrying its key; also in
  later levels. Says: a locked door only opens when you carry its key; first the key
  must be found, walked to and picked up; then the door. No code.
- `hidden` — the program ended without the key, and never looked for it. Says:
  sometimes you cannot see a thing on the floor, but for the program it is there all
  the same; `find_nearest` finds it wherever it is, and `reveal` shows it through
  whatever hides it. Code:

  ```python
  mi_llave = wizard.find_nearest("key")
  mi_llave.reveal()
  ```

  ```python
  my_key = wizard.find_nearest("key")
  my_key.reveal()
  ```

## 7. `the-distance` (before the moving key: the key lies elsewhere at every run)

**Short form.** It says: a thing kept in a variable can say how many steps there are
between it and your wizard: that is its method `distance_to`; keep that number in
another variable, and you can use it as a move's argument; to see how much it is,
`print` writes it under the editor. Block, run on the page:

```python try
llave_de_eldra = wizard.find_nearest("key")
pasos = llave_de_eldra.distance_to(wizard)
print(pasos)
```

```python try
eldras_key = wizard.find_nearest("key")
steps = eldras_key.distance_to(wizard)
print(steps)
```

**Replies.**

- `changes` — the child walked a number of steps typed by hand, and the key was not
  there. Says: in this game some things change every time a level is run: the key will
  be a different number of steps away; a number typed by hand is right once; the
  distance the program measures is right every time. Code:

  ```python
  pasos = llave_de_eldra.distance_to(wizard)
  wizard.move_left(pasos)
  ```

  ```python
  steps = eldras_key.distance_to(wizard)
  wizard.move_left(steps)
  ```

## 8. `counting-with-names` (before Eldra's door: the key, then the door five steps off)

**Short form.** It says: a variable that keeps a number can be used to count, exactly
like a number; if a door is five steps away and `pasos` (`steps`) keeps the steps
already taken, `5 - pasos` (`5 - steps`) are the steps still left; you can keep that in
a variable of its own, or write it straight inside a move's parentheses. Block, run on
the page:

```python try
llave_de_eldra = wizard.find_nearest("key")
pasos = llave_de_eldra.distance_to(wizard)
print(5 - pasos)
```

```python try
eldras_key = wizard.find_nearest("key")
steps = eldras_key.distance_to(wizard)
print(5 - steps)
```

**Replies.**

- `order` — the child wrote the subtraction the other way round, and a move was given a
  number below zero. Says: the steps left are five less the ones already taken,
  `5 - pasos` (`5 - steps`); the other way round, `pasos - 5` (`steps - 5`), gives a
  number below zero, and a move cannot take fewer than zero steps. Code:
  `resto = 5 - pasos` / `rest = 5 - steps`.
- `rest` — the child told the door to open before reaching it, or walked past it. Says:
  after going to the key, your wizard no longer has five steps to the door, but five
  less the ones taken; that number, `5 - pasos` (`5 - steps`), is the last move's
  argument. Code: `wizard.move_left(5 - pasos)` / `wizard.move_left(5 - steps)`.

## 9. `fendra` (before Eldra's room: a book on a high shelf)

**Short form.** It says: a spell can cross empty space; the spell *fendra*, cast with
the wand, draws a thing to your wizard's own tile; it needs to know exactly which one
you want: give it, as its second argument, the variable where your program keeps the
thing. Block, shown and not run:

```python
wizard.cast("fendra", otro_libro)
```

```python
wizard.cast("fendra", other_book)
```

**Replies.**

- `reach` — the child cast *fendra* and the thing did not come; also in later levels.
  Says: the spell reaches up to three tiles away in a straight line; it flies over
  shelves and bookcases, but it does not go through walls or closed doors, and it does
  not reach past a door, even an open one. No code.
- `high` — the child tried to take by hand a thing that is on a high shelf. Says: your
  hand does not reach a high shelf, but a spell can cross empty space: *fendra* brings
  the thing to your own tile. Code: `wizard.cast("fendra", otro_libro)` /
  `wizard.cast("fendra", other_book)`.
- `hands` — the child tried to give a thing the spell brought but that the wizard never
  picked up; also in later levels. Says: a spell moves things, but your hands carry
  them; pick the thing up, with `wizard.pick_up()`, once it has come down to you. No
  code.

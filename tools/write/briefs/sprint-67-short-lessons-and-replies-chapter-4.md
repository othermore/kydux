---
outputs:
  - content/lessons/the-broom/short.es.md
  - content/lessons/the-broom/short.en.md
  - content/lessons/the-broom/replies.es.json
  - content/lessons/the-broom/replies.en.json
  - content/lessons/lists/short.es.md
  - content/lessons/lists/short.en.md
  - content/lessons/lists/replies.es.json
  - content/lessons/lists/replies.en.json
  - content/lessons/for-each/short.es.md
  - content/lessons/for-each/short.en.md
  - content/lessons/for-each/replies.es.json
  - content/lessons/for-each/replies.en.json
  - content/lessons/checking-each/short.es.md
  - content/lessons/checking-each/short.en.md
  - content/lessons/checking-each/replies.es.json
  - content/lessons/checking-each/replies.en.json
  - content/lessons/less-or-greater/short.es.md
  - content/lessons/less-or-greater/short.en.md
  - content/lessons/less-or-greater/replies.es.json
  - content/lessons/less-or-greater/replies.en.json
  - content/lessons/drevo/short.es.md
  - content/lessons/drevo/short.en.md
  - content/lessons/drevo/replies.es.json
  - content/lessons/drevo/replies.en.json
  - content/lessons/an-action-of-your-own/short.es.md
  - content/lessons/an-action-of-your-own/short.en.md
  - content/lessons/an-action-of-your-own/replies.es.json
  - content/lessons/an-action-of-your-own/replies.en.json
  - content/lessons/arguments-of-your-own/short.es.md
  - content/lessons/arguments-of-your-own/short.en.md
  - content/lessons/arguments-of-your-own/replies.es.json
  - content/lessons/arguments-of-your-own/replies.en.json
context:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/finding-things/short.*.md
  - content/lessons/finding-things/replies.*.json
  - content/lessons/keys-and-doors/short.*.md
  - content/lessons/keys-and-doors/replies.*.json
  - content/lessons/fendra/short.*.md
  - content/lessons/fendra/replies.*.json
  - content/lessons/the-broom/es.md
  - content/lessons/the-broom/en.md
  - content/lessons/lists/es.md
  - content/lessons/lists/en.md
  - content/lessons/for-each/es.md
  - content/lessons/for-each/en.md
  - content/lessons/checking-each/es.md
  - content/lessons/checking-each/en.md
  - content/lessons/less-or-greater/es.md
  - content/lessons/less-or-greater/en.md
  - content/lessons/drevo/es.md
  - content/lessons/drevo/en.md
  - content/lessons/an-action-of-your-own/es.md
  - content/lessons/an-action-of-your-own/en.md
  - content/lessons/arguments-of-your-own/es.md
  - content/lessons/arguments-of-your-own/en.md
---
A lesson of Kydux is read in two ways besides its pages: its **short form**, one page
read before the level in place of the whole lesson, and its **replies**, small texts the
game shows after a run of the child's program that failed, each for one mistake. This
brief asks for the short forms and the replies of the eight lessons of chapter 4, in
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
lesson uses (*method*, *argument*, *attribute*, *list*, *element*, *loop*, *function*)
are used plainly, with no metaphor and no explaining again what a lesson before taught.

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

By chapter 4 the child knows, from chapters 1 to 3: objects, methods and their
arguments; strings; variables; `find_nearest` and `distance_to`; attributes, read with a
dot and no parentheses, and a position's two numbers, `position.x` and `position.y`;
expressions that are `True` or `False`, `if` and `else`; the loops `for … in range(…)`
and `while`; spells cast with `cast`. Chapter 4 is the flying course: in the brooms'
shed every broom is tied with a knot of black thread that must be taken off, and then
come the first flight, the rings and a race against a classmate, Zarek.

## 1. `the-broom` (titled *La escoba y su nudo* / *The broom and its knot*; before a broom that lies at the wizard's feet)

**Short form.** It says: a broom is an object, like a key or a door;
`wizard.find_nearest("broom")` gives the nearest one, to keep in a variable; its method
`untie()` takes its knot off, and it only works when your wizard stands on the broom,
or right under it if the broom hangs from a peg; its attribute `knotted` is `True` while
the knot is on. Block, shown and not run:

```python
escoba.untie()
```

```python
my_broom.untie()
```

**Replies.**

- `where` — the knot did not come off: the program asked for the nearest broom from
  another place, and then used `untie` away from that broom. Says: `find_nearest` gives
  the broom nearest to where your wizard stands when the program asks; and a knot only
  comes off with your wizard standing on that broom. No code.

## 2. `lists` (before the shed: say how many brooms lie on the floor)

**Short form.** It says: a list keeps several values in order, between brackets and
with commas; `len` tells how many elements it has; `wizard.find_all("broom")` gives a
list with all the brooms your wizard finds from where they stand, the nearest first.
Block, run on the page:

```python try
nombres = ["Teku", "Nuri", "Bimo"]
print(nombres)
print(len(nombres))
```

```python try
names = ["Teku", "Nuri", "Bimo"]
print(names)
print(len(names))
```

**Replies.**

- `how_many` — the wizard said something that is not the number of brooms on the floor:
  a number typed by hand, the whole list, or a count made from another place. Says: the
  number is not typed: `len` counts the elements of the list that `find_all` gave, and
  what `len` gives is the number to say. Code: `print(len(nombres))` /
  `print(len(names))`.
- `index` — the program asked the list for an element it does not have. The game's
  sentence has just said how many the list has and which one was asked. Says: the
  elements of a list are counted from 0: the first is `[0]`, and the last one of three
  is `[2]`. Code: `print(nombres[2])` / `print(names[2])`.

## 3. `for-each` (titled *Para cada una* / *For each one*; before the brooms that hang in a row on the wall)

**Short form.** It says: a `for` can go through a list: `for`, a variable, `in`, the
list and a colon; the lines moved in under it run once for each element, and each time
the variable keeps the next one. Block, run on the page:

```python try
nombres = ["Teku", "Nuri", "Bimo"]
for nombre in nombres:
    print(nombre)
```

```python try
names = ["Teku", "Nuri", "Bimo"]
for name in names:
    print(name)
```

**Replies.**

- `walk_to_each` — a knot did not come off: the loop goes through the brooms, but the
  wizard is not at each one when `untie` is used; in later levels too. Says: inside the
  loop, each broom is a different one and stands somewhere else: first walk the steps
  that its `distance_to` gives, and then take its knot off. Code:
  `pasos = escoba.distance_to(wizard)` / `steps = each_broom.distance_to(wizard)`.
- `as_many_turns` — the program asked the list for more elements than it has: a loop
  with its number of turns typed by hand, or each element asked by a number; in later
  levels too. Says: a `for` over the list itself gives one turn for each element, as
  many as there are, with no number to type. Code: `for escoba in escobas:` /
  `for each_broom in brooms:`.

## 4. `checking-each` (titled *Un si dentro del bucle* / *An if inside the loop*; before a program to fix: it stops at the first broom that has no knot)

**Short form.** It says: an `if` can go inside a `for`: it is moved in four spaces,
like every line of the loop, and its own lines are moved in eight; so the program looks
at each element and does something only with the ones it chooses. Block, run on the
page:

```python try
nombres = ["Teku", "Nuri", "Bimo"]
for nombre in nombres:
    if nombre == "Bimo":
        print(nombre, "es un gato")
```

```python try
names = ["Teku", "Nuri", "Bimo"]
for name in names:
    if name == "Bimo":
        print(name, "is a cat")
```

**Replies.**

- `look_first` — the program used `untie` on a broom that has no knot, and stopped; in
  later levels too. The game's sentence has just said that the broom has no knot and
  that the program must look before. Says: the broom itself knows: its attribute
  `knotted` is `True` only while the knot is on; an `if` inside the loop asks it, and
  `untie` goes under that `if`, moved in eight spaces. Code: `if escoba.knotted:` /
  `if each_broom.knotted:`.

## 5. `less-or-greater` (titled *Menor o mayor* / *Smaller or greater*; before two levels where a broom lies in a different place each time, on any side of the wizard)

**Short form.** It says: `<` asks whether a number is smaller than another, and `>`
whether it is greater; a smaller `x` is further to the left, and a smaller `y` is higher
up; a move never takes a number below zero, so the steps are the greater number minus
the smaller, and an `if` with its `else` chooses the side. Block, run on the page:

```python try
mi_x = 9
escoba_x = 6
if escoba_x < mi_x:
    print("izquierda", mi_x - escoba_x)
else:
    print("derecha", escoba_x - mi_x)
```

```python try
my_x = 9
broom_x = 6
if broom_x < my_x:
    print("left", my_x - broom_x)
else:
    print("right", broom_x - my_x)
```

**Replies.**

- `no_negative` — a move was given a number below zero: the subtraction is the wrong
  way round, or the program always walks to the same side. Says: a move cannot walk
  fewer than zero steps; compare first, with `<`, to know which side the broom is on,
  and then subtract the smaller number from the greater. Code, the last four lines of
  the short form's blocks:

  ```python
  if escoba_x < mi_x:
      print("izquierda", mi_x - escoba_x)
  else:
      print("derecha", escoba_x - mi_x)
  ```

  ```python
  if broom_x < my_x:
      print("left", my_x - broom_x)
  else:
      print("right", broom_x - my_x)
  ```

- `from_positions` — the knot did not come off: `untie` was used before the wizard
  stood on the broom, or the steps were typed by hand. Says: the broom lies in a
  different place every time, so the steps cannot be typed: they come from the two
  positions, the broom's `x` and `y` against your wizard's; and the knot comes off once
  your wizard stands on it. No code.

## 6. `drevo` (before the first flight: from the jetty, over the water, to a stone)

**Short form.** It says: the magic word *drevo* lifts into the air the broom you carry;
once on it, the `move_` methods fly, over hedges, fences, benches and water, and three
times as fast as walking; cast again in the air, it lands the broom where your wizard
is. Block, shown and not run, the same in both languages:

```python
wizard.cast("drevo")
```

**Replies.**

- `fly_over` — the wizard tried to walk where nobody walks (water, a hedge, a fence);
  in later levels too. Says: on foot there is no way through; cast *drevo* first: the
  broom rises, and from then on the same `move_` methods fly over it. Code, the same in
  both languages: `wizard.cast("drevo")`.

## 7. `an-action-of-your-own` (titled *Una función propia* / *A function of your own*; before the rings: a long program that works, where the lines for a pair of rings are written three times)

**Short form.** It says: you can teach the program an action of your own, a function:
`def`, a name, parentheses and a colon, and under it, moved in, the lines it runs;
writing its name with its parentheses calls it, and its lines run there, wherever the
call is written and as many times as it is written. Block, run on the page:

```python try
def saludar():
    print("¡Hola!")
    print("¡Bienvenidos a Arvelia!")


saludar()
print("Y ahora...")
saludar()
```

```python try
def greet():
    print("Hello!")
    print("Welcome to Arvelia.")


greet()
print("And now...")
greet()
```

**Replies.**

- `call_it` — the program defines a function and never calls it; in later levels too.
  Says: `def` only teaches the function; its lines run when the program writes its name
  with its parentheses, at the edge and after the `def`. Code: `saludar()` / `greet()`.
- `wrong_way` — the wizard flew through a ring the wrong way; in later levels too. Says:
  every pair is flown the same: the first ring upward and the second downward; the
  lines of the function follow that order, and the function is called with the broom
  just before the pair's first ring. No code.
- `wherever` — the program is as long as it was, or a loop was put round the pair's
  lines and the wizard missed the rings. Says: the lines of a pair are the same every
  time, but what is flown between one pair and the next changes, so a loop does not
  fit; a function is written once and called in each place, with other lines in
  between. No code.

## 8. `arguments-of-your-own` (titled *Argumentos propios* / *Arguments of your own*; before the race against Zarek and its rematch: four pairs of rings at different distances)

**Short form.** It says: between the parentheses of the `def` go variables, the
function's arguments; the call gives them their values, in the same order; so one
function serves for things that are alike and not the same. Block, run on the page:

```python try
def saludar(nombre):
    print("Hola", nombre)


saludar("Teku")
saludar("Nuri")
```

```python try
def greet(name):
    print("Hello", name)


greet("Teku")
greet("Nuri")
```

**Replies.**

- `count_args` — the program called a function of its own with fewer values, or more,
  than the arguments its `def` has; in later levels too. Says: a call gives one value
  for each argument of the `def`, no more and no fewer, and in the same order. Code:

  ```python
  def saludar(nombre):
      print("Hola", nombre)


  saludar("Teku")
  ```

  ```python
  def greet(name):
      print("Hello", name)


  greet("Teku")
  ```

- `for_every_pair` — Zarek arrived first: the program is long, or it missed rings, or
  the two values of a call are one in the other's place. Says: every line flown costs
  time, and a ring missed costs more; one function flies every pair, with the two
  distances that change as its arguments, given in each call in the order of the `def`.
  No code.

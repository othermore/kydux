---
outputs:
  - content/lessons/a-kind-of-thing/short.es.md
  - content/lessons/a-kind-of-thing/short.en.md
  - content/lessons/a-kind-of-thing/replies.es.json
  - content/lessons/a-kind-of-thing/replies.en.json
  - content/lessons/what-it-knows/short.es.md
  - content/lessons/what-it-knows/short.en.md
  - content/lessons/what-it-knows/replies.es.json
  - content/lessons/what-it-knows/replies.en.json
  - content/lessons/born-complete/short.es.md
  - content/lessons/born-complete/short.en.md
  - content/lessons/born-complete/replies.es.json
  - content/lessons/born-complete/replies.en.json
  - content/lessons/what-it-inherits/short.es.md
  - content/lessons/what-it-inherits/short.en.md
  - content/lessons/what-it-inherits/replies.es.json
  - content/lessons/what-it-inherits/replies.en.json
  - content/lessons/what-it-does/short.es.md
  - content/lessons/what-it-does/short.en.md
  - content/lessons/what-it-does/replies.es.json
  - content/lessons/what-it-does/replies.en.json
context:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/finding-things/short.*.md
  - content/lessons/finding-things/replies.*.json
  - content/lessons/keys-and-doors/short.*.md
  - content/lessons/keys-and-doors/replies.*.json
  - content/lessons/fendra/short.*.md
  - content/lessons/fendra/replies.*.json
  - content/lessons/a-kind-of-thing/es.md
  - content/lessons/a-kind-of-thing/en.md
  - content/lessons/what-it-knows/es.md
  - content/lessons/what-it-knows/en.md
  - content/lessons/born-complete/es.md
  - content/lessons/born-complete/en.md
  - content/lessons/what-it-inherits/es.md
  - content/lessons/what-it-inherits/en.md
  - content/lessons/what-it-does/es.md
  - content/lessons/what-it-does/en.md
---
A lesson of Kydux is read in two ways besides its pages: its **short form**, one page
read before the level in place of the whole lesson, and its **replies**, small texts the
game shows after a run of the child's program that failed, each for one mistake. This
brief asks for the short forms and the replies of the five lessons of chapter 5, in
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
lesson uses (*class*, *object*, *attribute*, *method*, *argument*, *inherit*) are used
plainly, with no metaphor and no explaining again what a lesson before taught.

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

By chapter 5 the child knows, from chapters 1 to 4: objects, methods, arguments and
attributes; strings and variables; `if` and `else`, the loops `for` and `while`, lists;
a position's `x` and `y`; functions of their own, written with `def`, with arguments;
spells cast with `cast`. Chapter 5 is the class of familiars: teacher Orla speaks the
lessons, and each child describes in Python the creature that will be their familiar (a
class), makes it (an object) and calls it into a chalk circle with the spell *minka*.
The lessons' example is a crow, the class `Crow` and its object `vesso`; the child's own
familiar is another one, of the kind, name and colour they chose: say *tu familiar* /
*your familiar*, and write no placeholder in braces besides the wizard's (`{mago|maga}`,
`{o|a}`). One block below holds `{familiar_var}`: the game puts the child's own
variable there, and it is copied as it is.

## 1. `a-kind-of-thing` (titled *Un tipo de cosa* / *A kind of thing*; before the chalk circle: describe a kind of familiar, make one creature and call it)

**Short form.** It says: a class describes a kind of thing: `class`, a name with a
capital letter and a colon, and `pass` under it while it is empty; the class is like a
biscuit mould, and the objects are the biscuits that come out of it (the lesson's
sentence, shortened); an object is made with the class's name and parentheses, and kept
in a variable; your class carries `(Familiar)`, and the spell *minka* calls the object
into the circle, as `cast`'s second argument. Block, shown and not run, the same in both
languages:

```python
class Crow(Familiar):
    pass


vesso = Crow()
```

**Replies.**

- `six_kinds` — the class is of a kind that a first-year cannot have (a dragon, say); in
  later levels too. The teacher's sentence has just said that first-years have six
  kinds and that this is not one. Says: the six kinds, each with its class's name, as
  the lesson lists them: the fox is `Fox`, the crow `Crow`, the bat `Bat`, the hare
  `Hare`, the mouse `Mouse` and the frog `Frog`. No code.
- `is_a_familiar` — the class does not carry `(Familiar)`; in later levels too. The
  teacher's sentence has just said that *minka* only calls familiars and that the class
  does not say it is one. Says: the class says it between its name and the colon:
  `(Familiar)`; with that, your creature is a familiar of Arvelia. Code, the same in
  both languages: `class Crow(Familiar):`.
- `object_not_class` — *minka* was cast with the class itself, or with nothing after
  the spell's name. Says: *minka* calls a creature, not its description: make an object
  with the class's name and parentheses, keep it in a variable, and give the spell that
  variable. Code, the same in both languages: `vesso = Crow()`.

## 2. `what-it-knows` (titled *Lo que sabe* / *What it knows*; before giving the familiar its name and its colour)

**Short form.** It says: an attribute is written as it is read: the object, a dot, the
attribute's name, `=` and the value; a first-year's familiar has two attributes and no
more: `name`, one single word, and `color`, one of the colours natural to its kind.
Block, shown and not run, the same in both languages:

```python
class Crow:
    pass


vesso = Crow()
vesso.name = "Vesso"
vesso.color = "black"
print(vesso.name, vesso.color)
```

**Replies.**

- `colours` — the familiar was given a colour that is not natural to its kind; in later
  levels too. The teacher's sentence has just said that such a colour is beyond a
  first-year. Says: each kind has its natural colours, written in English and between
  quotes, as the lesson lists them: a fox `"red"`, `"white"` or `"black"`; a crow or a
  bat `"black"` or `"white"`; a hare or a mouse `"brown"` or `"white"`; a frog `"green"`
  or `"red"`. No code.
- `before_minka` — the familiar came to the circle with no name or no colour: an
  attribute is missing, or it is written after the spell. Says: *minka* calls the
  creature as it is at that moment: give it its `name` and its `color`, each with the
  dot and `=`, before the line that casts the spell. No code.

## 3. `born-complete` (titled *Nacer completo* / *Born complete*; before two levels: write `__init__` in the class, and then fix a classmate's copy of it)

**Short form.** It says: `__init__`, with two underscores on each side, is a method the
class runs by itself each time an object is made; its first argument is always `self`,
the object that is being born, and what is kept in `self.` stays in the object; the
data go between the class's parentheses when the object is made. Block, run on the page,
the same in both languages:

```python try
class Crow:
    def __init__(self, name, color):
        self.name = name
        self.color = color


vesso = Crow("Vesso", "black")
dalu = Crow("Dalu", "white")
print(vesso.name, vesso.color)
print(dalu.name, dalu.color)
```

**Replies.**

- `self_first` — `__init__` was written with no `self`; in later levels too, and in
  other methods. The game's sentence has just said that `__init__` lacks a place for
  the object. Says: `self` is the object that is being born, and it always goes first
  between the parentheses of `__init__`, before the data. Code, the same in both
  languages: `def __init__(self, name, color):`.
- `as_many` — the object was made with fewer data, or more, than `__init__` asks; in
  later levels too. The game's sentence has just said how many are needed and how many
  were given. Says: the data go between the class's parentheses, one for each argument
  of `__init__` after `self`; `self` is not given: Python puts it there. Code, the same
  in both languages: `vesso = Crow("Vesso", "black")`.
- `in_order` — the familiar was made with its data the other way round, and the name
  went where the colour goes. Says: the data are given in the order of the arguments of
  `__init__`: first the name, then the colour. Code, the same in both languages:
  `vesso = Crow("Vesso", "black")`.
- `kept_in_self` — the familiar was born with no name or no colour: `__init__` receives
  the data and does not keep them in `self` (`name = name`). Says: a variable of
  `__init__` is forgotten when the method ends; only what is kept with `self` and a dot
  stays in the object. Code, the same in both languages: `self.name = name`.
- `one_line` — the familiar came complete, but its attributes were written one by one
  after it was made, and the level asks for a familiar born complete. Says: with
  `__init__` in the class, the creature is made in one line, with its data between the
  parentheses, and no attribute is written after. No code.

## 4. `what-it-inherits` (titled *Lo que hereda* / *What it inherits*; before leading the familiar out of the circle to a plate on the floor, the moon's)

**Short form.** It says: `(Familiar)` says that your class is a familiar's, and a class
that says it is another's has everything the other has: that is called inheriting; so
your familiar already knows its `position`, how to walk with `move_up`, `move_down`,
`move_left` and `move_right`, and how to pick things up with `pick_up`, with none of it
written in your class. Block, shown and not run, the same in both languages:

```python
{familiar_var}.move_right(3)
```

**Replies.**

- `call_first` — the program moved the familiar before the spell had called it. Says: a
  familiar that has not been called is not anywhere yet: first the line that casts
  *minka*, and after it the moves. No code.
- `lead_it_out` — the familiar did not get to the moon's plate: a stretch is a cell
  short or long, or the stretches are in another order; the teacher keeps it at the
  circle's edge while the way written does not end on the plate. Says: your familiar
  walks with the moves it inherits, each with its number of steps: count every stretch
  up to the moon's plate; `print(moon.position)` tells its cell. No code.

## 5. `what-it-does` (titled *Lo que hace* / *What it does*; before three levels: teach the familiar `go_to`, send it corner by corner along a narrow passage, and have it fetch pieces of thread from a room the wizard cannot enter)

**Short form.** It says: a method is written with `def` inside the class, moved in
under it, and its first argument is `self`, the object that receives the order; it is
used with the dot, and what stands before the dot is what Python puts in `self`, so
between the parentheses go only the other arguments. Block, run on the page:

```python try
class Crow:
    def __init__(self, name):
        self.name = name
        self.caws = 0

    def caw(self, times):
        for i in range(times):
            print("¡Grraaak!")
        self.caws = self.caws + times
        print("(y con eso van", self.caws, "graznidos)")


vesso = Crow("Vesso")
vesso.caw(3)
vesso.caw(2)
```

```python try
class Crow:
    def __init__(self, name):
        self.name = name
        self.caws = 0

    def caw(self, times):
        for i in range(times):
            print("Craaak!")
        self.caws = self.caws + times
        print("(and that makes", self.caws, "caws)")


vesso = Crow("Vesso")
vesso.caw(3)
vesso.caw(2)
```

**Replies.**

- `inside_the_class` — the program used a method the familiar does not have: its `def`
  is not written, or it is written outside the class; in later levels too. The game's
  sentence has just said that the familiar has no method of that name. Says: a method
  is a `def` written inside the class, moved in four spaces like `__init__`, and with
  `self` first. Code, the same in both languages: `def caw(self, times):`.
- `its_data` — `go_to` was written with no place for the two numbers, or called with
  another number of them. Says: `go_to` has to know where to go: after `self`, its `def`
  takes `x` and `y`, and each call gives it the two numbers, the `x` first. Code, the
  same in both languages: `def go_to(self, x, y):`.
- `x_then_y` — the familiar walked into a wall on its way. Says: your familiar walks one
  stretch and then the other, in the order the lines of `go_to` are written, and it
  does not go round a wall: change which stretch goes first, or send it corner by
  corner, with one `go_to` for each straight stretch. No code.
- `pieces_positions` — the familiar tried to pick up where no piece of thread lies: the
  cells were typed by hand. Says: the pieces lie in different cells each time, and each
  piece knows its own: its `position.x` and its `position.y` are the two numbers to
  give `go_to`. Code: `print(trozo.position.x, trozo.position.y)` /
  `print(piece.position.x, piece.position.y)`.
- `seen_from_the_room` — no piece was picked up: the program asked `find_all` for the
  pieces before the familiar was in the room, and the list came empty. Says: the pieces
  are found only once your familiar is in the room: ask `find_all` for the list after
  the `go_to` that takes it in. No code.
- `bring_back` — the pieces were found and did not reach the wizard: the familiar did
  not pick them up, or was not called back. Says: your familiar picks up a piece with
  `pick_up()`, standing on its cell; and what it carries reaches you when *minka* calls
  it back to your side. No code.

---
outputs:
  - content/lessons/notes/replies.es.json
  - content/lessons/notes/replies.en.json
  - content/lessons/a-name-for-a-value/replies.es.json
  - content/lessons/a-name-for-a-value/replies.en.json
  - content/lessons/each-thing-its-methods/replies.es.json
  - content/lessons/each-thing-its-methods/replies.en.json
  - content/lessons/finding-things/replies.es.json
  - content/lessons/finding-things/replies.en.json
  - content/sentences/nothing-near.es.json
  - content/sentences/nothing-near.en.json
context:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/notes/*.md
  - content/lessons/notes/replies.*.json
  - content/lessons/a-name-for-a-value/*.md
  - content/lessons/a-name-for-a-value/replies.*.json
  - content/lessons/each-thing-its-methods/*.md
  - content/lessons/each-thing-its-methods/replies.*.json
  - content/lessons/finding-things/*.md
  - content/lessons/finding-things/replies.*.json
  - content/lessons/the-portal/*.md
---
This brief asks for five small texts of Kydux, in Spanish and in English: four replies,
each added to a lesson of chapters 1 and 2 that already has replies, and one sentence of
the game. The four lessons' files of replies exist (given above): give each back whole,
with everything that is not asked here kept character for character.

## Who reads them, and the voice

A child of eight to twelve, in the middle of playing, whose program has just failed. A
reply is a small text the game shows after such a run, under the game's own sentence
about what happened, each for one mistake. The voice is the replies' own, as the files
given above have it: said to the child as *you*, plain, warm, short sentences, never
scolding, never *you made a mistake*. A reply says the one thing of its lesson that the
run shows the child needs; it does not repeat the game's sentence and never gives a
level's program. `title`: two to five words, with no full stop and no code. `text`: **45
words at most**, one paragraph, inline Markdown only (`inline code`, *italics* for the
name of a box or a button of the screen). `code`: only where this brief gives one,
copied character for character.

## The four replies

Each is added **after** the replies its file has today, with the id given here.

- `notes` / `as_given` — the level gave a program with a mistake in it for the child to
  repair, with no comment in it, and the child ran it just as it was given. The game's
  sentence has said only what went wrong in the run. It says, and these are the owner's
  words for it: *Este programa no funciona. Arréglalo y ejecútalo* / this program does
  not work; fix it and run it. It may add, in a second sentence, to read it line by line
  to find what is wrong. No code.
- `a-name-for-a-value` / `before_its_line` — the program uses a variable in a line that
  comes before the line that gives it its value. The game's sentence has said that there
  is nothing with that name here. It says: Python reads the program from the top down,
  one line after another; a variable exists from the line that defines it, so that line
  goes above the first line that uses it. Code, the first in the Spanish file and the
  second in the English one:

  ```
  pasos = 3
  wizard.move_up(pasos)
  ```

  ```
  steps = 3
  wizard.move_up(steps)
  ```

- `each-thing-its-methods` / `its_name` — the child wrote a method after a name the
  level does not have: `puerta.open()` where the door is `door`, or a name misspelt. The
  game's sentence has said that there is nothing with that name here. It says: each
  object is kept in a variable, and its name is the one the level gave it, written
  exactly; the box *Tienes* / *You have*, over the program, shows the names your program
  can use, and clicking one writes it. It names no thing of a level but the lesson's
  door, `door`. No code.
- `finding-things` / `found_nothing` — the program looked for a kind of thing of which
  there is none to find here, kept what the search gave back in a variable, and then
  asked that variable for something. The game's sentence has spoken of the line where
  the program stopped. It says: `find_nearest` gives back the nearest thing of the kind you
  say between the quotes; when there is none of that kind to find, it gives back
  nothing, and the variable is left empty, with no methods to use. Look at the word
  between the quotes: is it the kind of thing this level has? No code.

## The game's sentence: *osto* with no hole beside

One sentence of the game itself, said in the wizard's own voice, in the first person,
as the game's sentences about a refused action are (*No conozco ningún hechizo que se
llame…* / *I do not know a spell called…*; *El hechizo no puede alcanzar la llave desde
aquí.* / *The spell cannot reach the key from here.*). The child cast the spell *osto*,
which holds the floor shut over a hole from a cell right beside it (the lesson
`the-portal`, given above, has the words for it), and no hole is beside the wizard. The
sentence says so: there is no hole beside me for the spell to hold shut. One sentence of
**15 words at most**, with no code and no spell's name.

## The answer

Ten files. The eight of the replies, each whole as it is today, `{"replies": {…}}`,
with the new reply added last; same keys in both languages. The two of the sentence,
`content/sentences/nothing-near.es.json` and `content/sentences/nothing-near.en.json`,
each one JSON object with the single key `nothing_near` and the sentence as its value. The Spanish is natural
Spanish from Spain for a child, with the wizard's gender as a choice in braces (`{el
mago|la maga}`, `{mago|maga}`) wherever a word depends on it, as the files given do.

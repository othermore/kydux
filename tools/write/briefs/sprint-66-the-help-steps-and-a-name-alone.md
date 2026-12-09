---
outputs:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/what-a-program-is/replies.es.json
  - content/lessons/what-a-program-is/replies.en.json
  - content/lessons/objects-and-actions/replies.es.json
  - content/lessons/objects-and-actions/replies.en.json
context:
  - content/guide/text.es.json
  - content/guide/text.en.json
  - content/lessons/what-a-program-is/*.md
  - content/lessons/what-a-program-is/replies.*.json
  - content/lessons/objects-and-actions/*.md
  - content/lessons/objects-and-actions/replies.*.json
  - content/lessons/finding-things/short.*.md
  - content/levels/the-gate/text.*.json
  - content/levels/the-corridor/text.*.json
---
This brief asks for six small texts of Kydux, in Spanish and in English: four steps of
the guide of the level's screen, and two replies of a lesson, both for the same mistake.
They go into six files that exist (given above): give each file back whole, with
everything that is not asked here kept character for character.

## Who reads them, and the voice

A child of eight to twelve, in the middle of playing, whose program has just failed. The
voice is the guide's and the replies' own, as the files given above have it: said to the
child as *you*, plain, warm, short sentences, never scolding, never *you made a mistake*.
The page shows a word between asterisks in italics (a button's or a box's name) and a
word between backquotes as code.

## The four steps of the guide: the screen's help

A child who is stuck is offered a small guide of four steps, *the screen's help*. Each
step is a card laid beside a part of the level's screen, with an arrow to it. Each
step's **title is a question** the child may be asking themselves, and its text answers
it with the part of the screen that helps: what it is and what to do with it, in **one
to three sentences, 40 words at most**. The first of the four, `lost`, also opens by
itself, alone, the second time in a row that the child's program runs whole and does not
reach the goals with nothing more to say about it.

The names of the screen's parts, as the game writes them: the box of the level's goals,
*Objetivos* / *Goals*, at the top of the scene, which may be folded to its heading alone;
the button `?`, which shows the level's card again; the bar under the scene; the two
boxes over the program, *Tienes* / *You have* and *Por encontrar* / *To find*; the
notebook, *el Cuaderno* / *the Notebook*, and the button that opens it.

- `lost` — title: *¿No sabes qué hacer?* / *Not sure what to do?* The card points at the
  box of the goals and at the button `?`. It says: the goals are the tasks you must
  finish to complete the level, and each one is marked when it is done; if the box is
  folded, click its heading to open it; the button `?` shows the level's card again,
  which reminds you what the level asks. It may show in the very first level: the words
  *object*, *method*, *variable* are not used.
- `where` — title: *¿Tu programa falla?* / *Is your program failing?* The card points at
  the bar under the scene. It says: drag this bar to see what your program did, step by
  step, forwards and backwards, and find the step where something happened that you did
  not want. The present step `timeline` says the same at more length and may lend its
  words; the bar has no name beyond "this bar" / "esta barra".
- `which` — title: *¿No sabes qué usar?* / *Not sure what to use?* The card points at
  the box *Tienes* / *You have*, and at *Por encontrar* / *To find* in the levels that
  show it. It says: *Tienes* / *You have* shows everything your program can use right
  now, and clicking a name writes it in your program; what is not there yet has to be
  found first. It names no thing of a level (no key, no book) and says "name" /
  "nombre", not *object* nor *variable*.
- `how` — title: *¿No sabes cómo usarlo?* / *Not sure how to use it?* The card points at
  the button that opens the notebook, and the notebook is open beside it. It says: the
  notebook lists what each thing can do, each method with an example, and clicking an
  example puts it in the editor. The present step `notebook` may lend its words.

In the two files of the guide, the steps `goals` and `about` are **left out**: they are
not in the answer. Every other step there is today is given back exactly as it is.

## The two replies: a name written alone

A reply is a small text the game shows after a run of the child's program that failed,
under the game's own sentence, each for one mistake: `title` of two to five words, with
no full stop and no code; `text` of **45 words at most**, one paragraph, inline Markdown
only; `code` as given here, character for character.

The mistake: the child wrote a line that is only `wizard`, with nothing after it. Python
reads the line and nothing happens: the wizard does not move, and no error is said. The
game's own sentence has only said that the goals are not reached. Both replies have the
id `alone`, each in its lesson's two files, **after** the replies those files have,
which are given back exactly as they are.

- `what-a-program-is` / `alone` — read in the first level alone, by a child who has read
  only the first lesson: the words *object* and *method* are **not** used. It says:
  `wizard` is your wizard, and their name alone does not tell them what to do; write
  after it a dot and what you want them to do, with its parentheses. Code:
  `wizard.move_right()`.
- `objects-and-actions` / `alone` — read from the second level on, by a child who has
  read the lesson *Objetos y métodos* / *Objects and methods*. It says, and these are
  the owner's words for it: `wizard` is an object, and an object alone does nothing; for
  the instruction to do something, you must put after it a dot and the method you want
  to run, with its parentheses. Code: `wizard.move_down()`.

## The answer

Six files, each whole. The two of the guide as JSON with the single key `steps`, in this
order: `scene`, `editor`, `run`, `notebook`, `method`, `again`, `restart`, `timeline`,
`hint`, `lost`, `have`, `to_find`, `where`, `which`, `how`. The four of the replies as
they are today, `{"replies": {…}}`, with `alone` added last. Same keys in both
languages. The Spanish is natural Spanish from Spain for a child, with the wizard's
gender as a choice in braces (`{el mago|la maga}`, `{mago|maga}`) wherever a word
depends on it, as the files given do.

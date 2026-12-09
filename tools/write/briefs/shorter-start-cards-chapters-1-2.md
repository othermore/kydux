---
outputs:
  - content/levels/start-cards.es.json
  - content/levels/start-cards.en.json
context:
  - content/levels/the-corridor/text.*.json
  - content/levels/the-way-in/text.*.json
  - content/levels/the-reading-room/text.*.json
  - content/levels/wennas-door/text.*.json
  - content/levels/the-fallen-book/text.*.json
  - content/levels/the-lost-book/text.*.json
  - content/levels/the-hidden-key/text.*.json
  - content/levels/the-moving-key/text.*.json
  - content/levels/eldras-door/text.*.json
  - content/levels/eldras-room/text.*.json
  - content/lessons/objects-and-actions/short.*.md
  - content/lessons/your-first-spell/short.*.md
  - content/lessons/a-name-for-a-value/short.*.md
  - content/lessons/each-thing-its-methods/short.*.md
  - content/lessons/finding-things/short.*.md
  - content/lessons/keys-and-doors/short.*.md
  - content/lessons/the-distance/short.*.md
  - content/lessons/counting-with-names/short.*.md
  - content/lessons/fendra/short.*.md
---
A level of Kydux opens with its **start card**: a few sentences a character of the story
says to the child, the `intro` of the level's file. This brief asks for ten start cards
made shorter, in Spanish and in English. Their levels' files are given above, with the
card each has today, its goals, the program the level gives with its comments, and its
hints; the short forms of the lessons read just before them are given too.

## What a start card says, and what it leaves to others

A child of eight to twelve reads the card wanting to play. Just before it, the child
read the lesson's short form; on the screen, beside the card, are the level's goals; in
the editor, the program's comments say the steps one by one; and when a run fails, the
game answers with a piece of the lesson and tells of the *Hint* button. So a start card
says two things alone, in **40 words at most** in each language:

- **the story**: where we are and what is going on, in the voice of who speaks;
- **what is asked**, said once, as the character would ask it.

It does not explain the lesson's idea again, does not name a method the comments name,
does not give the steps one by one where the comments give them, does not send the child
to the comments, and does not tell of the hints.

The cards are shortened, not written anew: **keep the sentences the card has today**
wherever they say what is kept, word for word, so that the voice stays the one the
levels have. Cut whole sentences first; join or reword only what the cut leaves loose.
Never two exclamations in a row. What is written between braces, `{mago|maga}`,
`{{seguro|segura}}`, and between backticks or asterisks, is kept as it is written. The
two languages say the same; the English card is the English card of today shortened in
the same way, not a translation of the Spanish one.

## The ten cards

For each: who speaks, what the shorter card keeps, and what it leaves out, with who says
it instead.

1. `the-corridor` — the child's friend speaks. Keeps: the gate will not open yet; while
   we think, let us look around the meadow; walk down the path and then onto the grass
   to reach that mark. Leaves out: asking for a hint (the game tells of it).
2. `the-way-in` — the friend. Keeps: here we are, the castle's great door; it is sealed
   by a rune, and it also listens for the school's word; break the seal first, then say
   the word, and we will be in. Leaves out: that it hears nothing while the seal holds
   (the program's comment says it).
3. `the-reading-room` — Wenna, the librarian. Keeps: the door is beyond the tables;
   because I set my tables in order, the way is three stretches of two steps each; I do
   not want you to write the number `2` three times: keep it in a variable and walk with
   it. Leaves out: the three directions (the comments give them).
4. `wennas-door` — Wenna. Keeps: the doors of my library are opened by those who come
   to learn; this door is not locked: open it and go through into the corridor. Leaves
   out: the method's name (the lesson and the comment), and the hint.
5. `the-fallen-book` — Wenna. Keeps: a book on the floor again...; the first line,
   which I have already written, finds it and keeps it in `tesoro` (`treasure`); make it
   glow, walk to it and pick it up. Leaves out: reading the comments, and the hint.
6. `the-lost-book` — Wenna. Keeps: Eldra lost a book long ago; it lies half hidden
   beside the pile of old books in the corner, at the end of the aisle between the two
   big bookcases; find it and keep it in a variable, make it glow, walk to it and pick
   it up. Leaves out: from where one reaches it (the comments give the way).
7. `the-hidden-key` — Wenna. Keeps: the way goes on through that locked door; its key
   fell under the big bookcase long ago, where no one can see it; find it, show where it
   is, pick it up, open the door and go through. Leaves out: the sentence about Eldra's
   book and the aisle.
8. `the-moving-key` — Wenna. Keeps: the key to Eldra's little room is never twice in
   the same place; I think Eldra moves it; yesterday's program walked four steps, and
   today the key is somewhere else; make your program check how far the key is, and walk
   just that far to pick it up. Leaves out: how many steps it may be, and keeping the
   number in a variable (the lesson and the hints say it).
9. `eldras-door` — Wenna. Keeps: what if, besides taking the key, you want to open the
   door?; the program from before is already written for you; the door is five steps
   from where you started, and you have already walked some of them to the key: walk
   only the rest, and open it. Leaves out: *let us practise it* and *let us try again
   from the start*.
10. `eldras-room` — Wenna. Keeps: now that the door is open, you can fetch Eldra's other
    lost book; it stands among many books just like it on the bookcase of her little
    room, too high for your hands; *fendra* reaches it only from the doorway; bring it
    down with the spell and give it to Eldra. Leaves out: the steps one by one (the
    comments give them), and *not from the aisle*.

## The two files

`content/levels/start-cards.es.json` and `content/levels/start-cards.en.json`: each one
JSON object with the ten level ids above as its keys, in that order, and each card as
its value, one paragraph of plain text with the inline marks the cards use today.

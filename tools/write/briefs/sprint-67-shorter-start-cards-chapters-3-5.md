---
outputs:
  - content/levels/start-cards.es.json
  - content/levels/start-cards.en.json
context:
  - content/levels/the-moving-key/text.*.json
  - content/levels/eldras-room/text.*.json
  - content/levels/the-doors-corridor/text.*.json
  - content/levels/the-dark-tunnel/text.*.json
  - content/levels/the-tunnel-exit/text.*.json
  - content/levels/by-the-statues/text.*.json
  - content/levels/left-or-right/text.*.json
  - content/levels/the-three-doors/text.*.json
  - content/levels/past-the-teacher/text.*.json
  - content/levels/the-dark-room/text.*.json
  - content/levels/the-night-walk/text.*.json
  - content/levels/the-broom-at-your-feet/text.*.json
  - content/levels/the-brooms-on-the-wall/text.*.json
  - content/levels/the-check/text.*.json
  - content/levels/the-nearest-broom/text.*.json
  - content/levels/the-brooms-in-the-straw/text.*.json
  - content/levels/the-rings/text.*.json
  - content/levels/the-race/text.*.json
  - content/levels/the-rematch/text.*.json
  - content/levels/the-name-and-the-colour/text.*.json
  - content/levels/one-line-in-the-book/text.*.json
  - content/levels/the-slate/text.*.json
  - content/levels/out-of-the-circle/text.*.json
  - content/levels/orlas-orders/text.*.json
---
A level of Kydux opens with its **start card**: a few sentences a character of the story
says to the child, the `intro` of the level's file. This brief asks for twenty-two start
cards made shorter, in Spanish and in English: those of chapters 3, 4 and 5 that have
more than 40 words in either language. Their levels' files are given above, with the
card each has today, its goals, the program the level gives with its comments, and its
hints. The files of two levels of chapter 2, `the-moving-key` and `eldras-room`, are
given too: their cards are already shortened in this way, and show the size to reach.

## What a start card says, and what it leaves to others

A child of eight to twelve reads the card wanting to play. Just before it, the child
read the lesson's short form, which says the idea and how it is written; on the screen,
beside the card, are the level's goals; in the editor, the program's comments say the
steps one by one, with the methods' names; a box over the program, *Tienes* / *You
have*, shows the names the program can use; and when a run fails, the game answers with
a piece of the lesson and tells of the *Hint* button. So a start card says two things
alone, in **40 words at most** in each language:

- **the story**: where we are and what is going on, in the voice of who speaks;
- **what is asked**, said once, as the character would ask it.

It does not explain the lesson's idea again, does not name a method or an attribute the
comments name, does not give the steps one by one where the comments give them, does not
send the child to the comments, and does not tell of the hints.

The cards are shortened, not written anew: **keep the sentences the card has today**
wherever they say what is kept, word for word, so that the voice stays the one the
levels have. Cut whole sentences first; join or reword only what the cut leaves loose.
Never two exclamations in a row. What is written between braces (`{mago|maga}`,
`{{o|a}}`, `{mate}`, `{friend}`, `{wizard}`, `{mate_familiar}`) and between backticks or
asterisks is kept as it is written; a card of two paragraphs keeps its two paragraphs.
The two languages say the same; the English card is the English card of today shortened
in the same way, not a translation of the Spanish one. Count the words of each card
before giving it: a word is what stands between two spaces, and 40 is the most, in
Spanish and in English alike. English cards run longer than the Spanish ones: where the
English one does not fit, cut one thing more from both.

## The twenty-two cards

For each: who speaks, what the shorter card keeps, and what it leaves out, with who says
it instead.

### Chapter 3: the child's friend speaks, at night, in the castle's corridors

1. `the-doors-corridor` — Keeps: {mate} says the tunnel is at the end of this corridor;
   we are on cell (1, 12) and the map says the tunnel's mouth is (15, 3); count how much
   each number changes. Leaves out: *look at all these doors*, opening the map with
   *orvim* (the lesson says it), and that there is no mark on the floor.
2. `the-dark-tunnel` — Keeps: so dark, nothing is seen in this tunnel; not even the map
   shows what is inside, but it does show the exit; we can check where the wizard is,
   count the steps and walk blindly. Leaves out: *for some reason*, and looking for the
   exit's position on the map (the comment says it).
3. `the-tunnel-exit` — Keeps: we are out of the tunnel; another corridor crosses this
   one, and Dask is coming up it; if we cross now he will see us; we should wait two
   ticks for him to go by, and then walk to the mark. Leaves out: that he is looking
   up, *I think*, and the statue the mark is by.
4. `by-the-statues` — Keeps: Dask is standing still in the middle of the gallery; if he
   looks up, we must pass below him, behind the low wall; if he looks down, we can cross
   straight along the top row; then we go down to the mark. Leaves out: between which
   statues he stands, that we are on the row above, the two cells (the comment gives
   them), behind whom we cross, and where the mark is.
5. `left-or-right` — Keeps: look, a room with two doors; one of them is locked tonight,
   and there are no keys; if the left one is locked, we will go through the right door,
   and if not, through the left one; the mark waits for us in the corridor. Leaves out:
   the attribute and how it is written (the lesson and the comment say it), *anywhere*
   and *to the right*.
6. `the-three-doors` — Keeps: look at this corridor: three exactly identical doors at
   the same distance; I wrote a program to open them, but it has nine lines; I bet you
   can do it in fewer with a loop. Leaves out: where the mark is (the goals say it).
7. `past-the-teacher` — Keeps: it is Dask again; his lantern lights up almost the whole
   corridor; we need to reach the mark in the arch below, across his path; we do not
   know how long he will look this way, so we will wait while he looks right. Leaves
   out: walking down to the cell before the crossing (the comment says it).
8. `the-dark-room` — Keeps: the storeroom is dark; the key is in another place each
   night, so we cannot know the steps to it before we enter; we must light up the room,
   find the key and count the steps to pick it up; then we will open the door. Leaves
   out: the spell's name, the two numbers, the cell above the door and the door's name
   (the lesson, the comments and the box *You have* say them).
9. `the-night-walk` — Keeps: this is the way home; we must use everything together:
   pick up the key, open the door, hold that hole shut with *osto* and wait for Dask to
   turn around; it is a long walk, but I know we can do it. Leaves out: *from the
   floor*, that the hole never closes on its own (the lesson says it), *in the last
   corridor*, and the lantern.

### Chapter 4: the friend speaks in the brooms' shed; teacher Ilda, in the flying field

10. `the-broom-at-your-feet` — the friend. Keeps: there is a broom at your feet, and it
    has an enchanted knot; the ones on the pegs are knotted too, but let us deal with
    this one first: first find it, then take the knot off. Leaves out: *we have to take
    it off* (the end says it) and *I'll remind you how*.
11. `the-brooms-on-the-wall` — the friend. Keeps: we will leave the brooms in the straw
    for later; first, the hanging ones: we need to walk along the wall and take the knot
    off each one; they hang on different pegs each time, with gaps between them. Leaves
    out: going to one end first, the order `find_all` gives them in and `distance_to`
    (the comments and the lesson say them).
12. `the-check` — the friend. Keeps: {mate} has noticed that some brooms still have an
    enchanted knot, so we have to check them again; I have put in the program we used on
    the wall, but it stops at the first broom without a knot; can you fix it? Leaves
    out: why they still have knots, why the program stops (the game says it when it
    happens), the `if` and the attribute (the lesson just read says them).
13. `the-nearest-broom` — the friend. Keeps: the hanging brooms are done, but the rest
    are on the floor, some under the straw; let us start with the easy part: a single
    broom, the nearest one; since it can be on any side, the program has to look before
    walking. Leaves out: the method that finds it, comparing `x` and `y`, the lesson's
    name, and taking the knot off (the comments say them).
14. `the-brooms-in-the-straw` — the friend. Keeps: all right, you have got it; but let
    us try to do it for every broom on the floor, instead of going one by one; each one
    can be on any side of where your wizard is at that moment. Leaves out: `find_all`
    and its order, and the sentence about the comments.
15. `the-rings` — Ilda. Keeps: let us keep practising; here is my program for the ring
    field: the four lines of a pair, written three times; if you make a function for the
    pair and call it in the three places, it will be much shorter. Leaves out: what
    rings are good for, the way each ring is flown (her program already flies them the
    right way, and the game says it when one is flown wrong), the trees and the pond,
    and the 19 lines.
16. `the-race` — Ilda. Keeps: let us have a race; but it is not enough to cross the
    finish line first: for every line in your program I will make you wait one tick
    before leaving, and for every ring you skip, five; Zarek's program has 18 lines.
    Leaves out: the word *penalties*, the tie, that a shorter program beats Zarek more
    easily, and the function with arguments (the lesson just read and the comments say
    it).
17. `the-rematch` — Ilda. Keeps: Zarek wants a rematch, and he has moved the rings; I
    will give you the program that won the last race in just 11 lines: fix it so it
    works with the new positions of the rings; let us see if you can beat him. Leaves
    out: *this time* and *but you have to*.

### Chapter 5: teacher Orla speaks in the familiars' classroom; in `the-slate`, a classmate

18. `the-name-and-the-colour` — Orla, to the friend first and then to the child, in two
    paragraphs. Keeps: well, our star pupil; {friend}, you have made a grey hare; that
    is something exceptional for a first-year. And: {wizard}, do not just stand there,
    come on; I want to see that familiar with a name and a colour before the lesson
    ends. Leaves out: *of course*, *well done*, *looking* and *today's*.
19. `one-line-in-the-book` — Orla, in two paragraphs. Keeps: in the book of Arvelia
    every familiar must be conjured in a single line; that is why everything else must
    be in the description. And: change your class so that the familiar is born already
    whole, with its name and colour. Leaves out: saying *in a single line* a second
    time.
20. `the-slate` — the classmate, in two paragraphs. Keeps: I give up: I am hopeless at
    this; let me copy your description, and I will have a familiar just like yours, but
    in another colour. And: I copied yours onto my slate in a hurry and added my own
    line; you had better do the conjuring too. Leaves out: *not one of mine comes out
    right*, the name said softly (the program's line shows it) and *nothing works for
    me today*.
21. `out-of-the-circle` — Orla, in two paragraphs. The Spanish card has 31 words and is
    given back as it is. The English one has 41: it leaves out *well* in *think it over
    well* and nothing else.
22. `orlas-orders` — Orla, in two paragraphs. The Spanish card has 34 words and is given
    back as it is. The English one has 42: it says *to a place by itself* for *to one
    given place by itself*, and *you have to teach it* with no *how*; nothing else
    changes.

## The two files

`content/levels/start-cards.es.json` and `content/levels/start-cards.en.json`: each one
JSON object with the twenty-two level ids above as its keys, in that order, and each
card as its value: plain text with the inline marks the cards use today, and `\n\n`
between the two paragraphs of a card that has two.

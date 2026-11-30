# The welcome page's pictures

Kydux's own art, made for the game and under the GNU GPL, version 3 or later, like the
rest of it.

- `welcome-castle.webp`: Arvelia on its hill above the lake at dusk, with the village at
  its foot, seen from the field's path. Painted by Gemini 3 Pro Image
  (`gemini-3-pro-image`) from `tools/art/prompts/welcome-castle.md`, with the style of
  the game's painting of the field, and made 1600 pixels wide.
- `welcome-letter.webp`: the letter of admission to Arvelia, a sheet of parchment folded
  in half and seen from the front, its fold along the bottom, with the castle of
  `welcome-castle.webp` drawn on its upper part in ink lines and a wax seal at its top
  right, alone, with alpha (D257). Painted by Gemini 3 Pro Image (`gemini-3-pro-image`)
  from `tools/art/prompts/welcome-letter.md`, with the painting of the castle as its
  reference, on a magenta ground keyed out, its edge cleared of the key, and made 1000
  pixels wide; the third of five tries. Its words are not painted: the game writes them
  by hand between the drawing and the fold (`story.letter_title`, `story.letter_words`).
- `share.jpg`: the picture of a link to the welcome page shared (D368), 1200 by 630
  pixels as the places a link is shared in ask, and a JPEG, which they all read. It is
  `welcome-castle.webp` made 1200 pixels wide and cut to its middle 630 rows, by this
  command from the repository's root:

  ```sh
  .venv/bin/python - <<'PY'
  from PIL import Image
  castle = Image.open('app/public/about/welcome-castle.webp').convert('RGB')
  share = castle.resize((1200, 670), Image.LANCZOS).crop((0, 20, 1200, 650))
  share.save('app/public/about/share.jpg', quality=85, optimize=True, progressive=True)
  PY
  ```

  It is Kydux's own art under the GNU GPL, as the painting it is cut from.
- `<lang>/story.webp`, `<lang>/lesson.webp`, `<lang>/level.webp`: the game itself, in
  each language, taken by the browser at 1280 by 800 and made 960 pixels wide: the
  fourth step of *The morning after*, the first page of the lesson on lists, and *The
  first flight* while the wizard flies over the water.

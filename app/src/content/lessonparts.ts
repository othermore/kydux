// A lesson's Markdown taken apart (D33, D142, D354): its title, its pages, separated by a
// line of `---`, and on each page its words and its blocks to try, each with the test its
// fence says. Pure, and importing nothing of the game, so that the game's lesson screen
// and the build's configuration, which writes each lesson as a page of its own (D401),
// read a lesson the same way.

/** What a page asks of its block before the page is left (D354): a run, a change, a
 * rename, a rename and the error of a name the program has not. */
export type LessonTest = 'try' | 'change' | 'rename' | 'rename_error';

/** A block to try, under any of its four fences: the fence's words and the code. */
const TRY_BLOCK = /```python try( change| rename| rename error)?\n([\s\S]*?)```/;
const TRY_BLOCKS = new RegExp(TRY_BLOCK.source, 'g');

/** The test a fence's words after `python try` say. */
function testOf(words: string | undefined): LessonTest {
  switch (words) {
    case ' change':
      return 'change';
    case ' rename':
      return 'rename';
    case ' rename error':
      return 'rename_error';
    default:
      return 'try';
  }
}

/** A lesson's Markdown taken apart: its title, its pages, the last page's block. */
export function readLesson(markdown: string): { title: string; pages: string[]; tryCode: string | null } {
  const pages = markdown
    .split(/^---$/m)
    .map((page) => page.trim())
    .filter((page) => page !== '');
  const tried = TRY_BLOCK.exec(pages[pages.length - 1] ?? '');
  const tryCode = tried ? (tried[2] ?? '') : null;
  const title = /^#\s+(.+)$/m.exec(pages[0] ?? '')?.[1]?.trim() ?? '';
  return { title, pages, tryCode };
}

/** A part of a page: its Markdown, or a block the child runs, with the page's test. */
export type PagePart = { markdown: string } | { code: string; test: LessonTest };

/** A page cut at its blocks: its Markdown, and the code the child runs with the test its
 * fence says, in their order. */
export function pageParts(page: string): PagePart[] {
  const parts: PagePart[] = [];
  let from = 0;
  const words = (text: string) => (text.trim() === '' ? [] : [{ markdown: text }]);
  for (const found of page.matchAll(TRY_BLOCKS)) {
    parts.push(...words(page.slice(from, found.index)));
    parts.push({ code: found[2] ?? '', test: testOf(found[1]) });
    from = found.index + found[0].length;
  }
  parts.push(...words(page.slice(from)));
  return parts;
}

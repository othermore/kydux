// Each item's number within its chapter and its kind (D56): Lesson 3, Practice 4, so that
// no text carries a number and an item can move without renumbering by hand. Every item
// is numbered by its kind, stories too (D78), and says its chapter's number. pack-world.mjs
// writes them into course.json's `numbers`, which the game says them by; the lessons'
// pages say a lesson's number by its place among its chapter's lessons, which a test holds
// to this.

/** The numbers of the course's items, by item (`lesson:<id>`): `chapters` in order, each
 * with its items, and `kindOf` the kind a level is numbered by (`practice`, `fix`…). */
export function itemNumbers(chapters, kindOf) {
  const numbers = {};
  chapters.forEach((chapter, at) => {
    const counted = {};
    for (const item of chapter.items) {
      const [kind, id] = item.split(':');
      const numbered = kind === 'level' ? kindOf(id) : kind;
      counted[numbered] = (counted[numbered] ?? 0) + 1;
      numbers[item] = { kind: numbered, n: counted[numbered], chapter: at + 1 };
    }
  });
  return numbers;
}

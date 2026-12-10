/** An item's number: its kind, its place among its chapter's items of that kind, and its
 * chapter's number, each from 1. */
export interface ItemNumber {
  kind: string;
  n: number;
  chapter: number;
}
/** The numbers of the course's items, by item. */
export function itemNumbers(
  chapters: readonly { items: readonly string[] }[],
  kindOf: (level: string) => string,
): Record<string, ItemNumber>;

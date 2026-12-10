// A child stuck (D383, D385): what the last failed runs of a level failed on, counted
// run by run, and what the answer's card offers for it. A run that failed on the same
// thing as the one before counts one more; a run that won ends the count; a run the child
// stopped, or one with nothing said of what it failed on, leaves it as it is. After two
// failed runs in a row that nothing answers, or three on the same thing, the card offers
// the lesson, and the screen's help beside it (D391); after three that nothing answers,
// the hint too, while the hint can be had. The second failed run in a row that nothing
// answers is a child who does not know what to do, whom the guide tells the goals and the
// level's card once (D390). And when a lesson's reply opens its window by itself (D407):
// at a reply it has not opened with yet, and at each third run in a row that fails on it.
// Pure: no DOM.

/** What the last failed runs of a level failed on (`<lesson>/<id>`, `own:<family>:<value>`
 * or `none`), and how many in a row did. */
export interface Stuck {
  on: string;
  runs: number;
}

/** How a run judged ended, for the count: won, stopped by the child, or failed on a
 * failure, which a run of a level whose lessons do not reply has none of. */
export type Judged = { won: true } | { won: false; failure?: string | null };

/** The count after a run judged: undefined once a run has won; `before` where the run
 * says nothing of what it failed on. */
export function stuckAfter(before: Stuck | undefined, run: Judged): Stuck | undefined {
  if (run.won) return undefined;
  if (!run.failure) return before;
  return before?.on === run.failure ? { on: run.failure, runs: before.runs + 1 } : { on: run.failure, runs: 1 };
}

/** Whether a run shows a child who does not know what to do (D390): it failed on
 * nothing the game answers, and it is the second such run in a row or a later one. */
export function lostAt(stuck: Stuck | undefined, failure: string | null | undefined): boolean {
  return failure === 'none' && stuck?.on === 'none' && stuck.runs >= 2;
}

/** What the card offers a child stuck: the lesson, and the hint where it can be had. */
export function stuckOffer(stuck: Stuck | undefined, hintOffered: boolean): { lesson: boolean; hint: boolean } {
  if (!stuck) return { lesson: false, hint: false };
  const unanswered = stuck.on === 'none';
  return {
    lesson: (unanswered && stuck.runs >= 2) || stuck.runs >= 3,
    hint: unanswered && stuck.runs >= 3 && hintOffered,
  };
}

/** What decides whether a reply's window opens by itself at a run (D407). */
export interface WindowState {
  /** The key of the reply the run brings, `<lesson>/<id>`. */
  key: string;
  /** The key of the reply the window last opened with by itself in this visit to the
   * level; null at its opening and after a run that won. */
  last: string | null;
  /** The runs in a row that failed on the reply, with this one (`Stuck.runs`). */
  runs: number;
  /** A guide opened for this run, or is up: the guide comes first. */
  guided: boolean;
  /** Something covers the level: the start card, the map's window, the game's dialog. */
  covered: boolean;
  /** The browser's key that keeps the later steps of the guide off is set (the specs'). */
  off: boolean;
}

/** Whether a reply's window opens by itself (D407): never where a guide comes first, over
 * what covers the level, or with the specs' key set; else at a reply it has not opened
 * with last, and at the third, sixth, ninth run in a row that fails on the same one. The
 * child who fails twice the same way reads the help once; at the third, it comes again,
 * with the lesson and the screen's help offered in it. */
export function windowOpens(state: WindowState): boolean {
  if (state.guided || state.covered || state.off) return false;
  if (state.key !== state.last) return true;
  return state.runs >= 3 && state.runs % 3 === 0;
}

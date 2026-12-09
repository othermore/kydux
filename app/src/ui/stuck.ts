// A child stuck (D383, D385): what the last failed runs of a level failed on, counted
// run by run, and what the answer's card offers for it. A run that failed on the same
// thing as the one before counts one more; a run that won ends the count; a run the child
// stopped, or one with nothing said of what it failed on, leaves it as it is. After two
// failed runs in a row that nothing answers, or three on the same thing, the card offers
// the lesson, and the screen's help beside it (D391); after three that nothing answers,
// the hint too, while the hint can be had. The second failed run in a row that nothing
// answers is a child who does not know what to do, whom the guide tells the goals and the
// level's card once (D390). Pure: no DOM.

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

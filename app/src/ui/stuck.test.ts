import { describe, expect, it } from 'vitest';
import { type Stuck, stuckAfter, stuckOffer } from './stuck';

/** The count after a run of each failure, from none. */
function after(...failures: (string | 'won' | 'stopped')[]): Stuck | undefined {
  let stuck: Stuck | undefined;
  for (const failure of failures) {
    if (failure === 'won') stuck = stuckAfter(stuck, { won: true });
    else if (failure === 'stopped') stuck = stuckAfter(stuck, { won: false });
    else stuck = stuckAfter(stuck, { won: false, failure });
  }
  return stuck;
}

describe('a child stuck (D383, D385)', () => {
  it('is offered nothing at a first failed run', () => {
    expect(stuckOffer(after('none'), true)).toEqual({ lesson: false, hint: false });
  });

  it('is offered the lesson after two runs in a row that nothing answers', () => {
    expect(after('none', 'none')).toEqual({ on: 'none', runs: 2 });
    expect(stuckOffer(after('none', 'none'), true)).toEqual({ lesson: true, hint: false });
  });

  it('is offered the lesson and the hint after three that nothing answers', () => {
    expect(stuckOffer(after('none', 'none', 'none'), true)).toEqual({ lesson: true, hint: true });
  });

  it('is offered the lesson alone where the hint cannot be had', () => {
    expect(stuckOffer(after('none', 'none', 'none'), false)).toEqual({ lesson: true, hint: false });
  });

  it('is offered the lesson after the same reply three times, and never the hint for it', () => {
    const reply = 'words/heard';
    expect(stuckOffer(after(reply, reply), true)).toEqual({ lesson: false, hint: false });
    expect(stuckOffer(after(reply, reply, reply), true)).toEqual({ lesson: true, hint: false });
    expect(stuckOffer(after(reply, reply, reply, reply), true)).toEqual({ lesson: true, hint: false });
    expect(stuckOffer(after('own:error:syntax', 'own:error:syntax', 'own:error:syntax'), true).lesson).toBe(true);
  });

  it('counts again from one when a run fails on something else', () => {
    expect(after('none', 'none', 'words/heard')).toEqual({ on: 'words/heard', runs: 1 });
    expect(stuckOffer(after('none', 'words/heard', 'none'), true)).toEqual({ lesson: false, hint: false });
  });

  it('is no longer stuck once a run wins', () => {
    expect(after('none', 'none', 'won')).toBeUndefined();
    expect(stuckOffer(after('none', 'none', 'won', 'none'), true)).toEqual({ lesson: false, hint: false });
  });

  it('is left as it is by a run the child stopped, or one with no failure said', () => {
    expect(after('none', 'stopped', 'none')).toEqual({ on: 'none', runs: 2 });
    expect(stuckAfter({ on: 'none', runs: 2 }, { won: false, failure: null })).toEqual({ on: 'none', runs: 2 });
  });
});

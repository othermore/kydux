import { describe, expect, it } from 'vitest';
import { lostAt, type Stuck, stuckAfter, stuckOffer, type WindowState, windowOpens } from './stuck';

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

  it('is not stuck once a run wins', () => {
    expect(after('none', 'none', 'won')).toBeUndefined();
    expect(stuckOffer(after('none', 'none', 'won', 'none'), true)).toEqual({ lesson: false, hint: false });
  });

  it('is left as it is by a run the child stopped, or one with no failure said', () => {
    expect(after('none', 'stopped', 'none')).toEqual({ on: 'none', runs: 2 });
    expect(stuckAfter({ on: 'none', runs: 2 }, { won: false, failure: null })).toEqual({ on: 'none', runs: 2 });
  });
});

describe('a child who does not know what to do (D390)', () => {
  it('is the second run in a row that nothing answers, or a later one', () => {
    expect(lostAt({ on: 'none', runs: 2 }, 'none')).toBe(true);
    expect(lostAt({ on: 'none', runs: 3 }, 'none')).toBe(true);
    expect(lostAt(after('none', 'none'), 'none')).toBe(true);
  });

  it('is not the first such run', () => {
    expect(lostAt({ on: 'none', runs: 1 }, 'none')).toBe(false);
  });

  it('is not a run counted on a reply, nor one that failed on a reply or on the game\'s own sentence', () => {
    expect(lostAt({ on: 'words/heard', runs: 3 }, 'words/heard')).toBe(false);
    expect(lostAt({ on: 'none', runs: 2 }, 'words/heard')).toBe(false);
    expect(lostAt({ on: 'none', runs: 2 }, 'own:error:syntax')).toBe(false);
  });

  it('is not a run stopped, nor one with no count', () => {
    expect(lostAt({ on: 'none', runs: 2 }, null)).toBe(false);
    expect(lostAt({ on: 'none', runs: 2 }, undefined)).toBe(false);
    expect(lostAt(undefined, 'none')).toBe(false);
  });
});

describe("when a reply's window opens by itself (D407)", () => {
  const key = 'true-or-false/two_equals';
  const at = (state: Partial<WindowState>) =>
    windowOpens({ key, last: null, runs: 1, guided: false, covered: false, off: false, ...state });

  it('opens at a first reply', () => {
    expect(at({ last: null, runs: 1 })).toBe(true);
  });

  it('stays closed at the same reply again, the second, the fourth and the fifth time', () => {
    for (const runs of [2, 4, 5, 7]) expect(at({ last: key, runs }), String(runs)).toBe(false);
  });

  it('opens at the third run in a row on the same reply, and at the sixth and the ninth', () => {
    for (const runs of [3, 6, 9]) expect(at({ last: key, runs }), String(runs)).toBe(true);
  });

  it('opens at a reply other than the one it opened with last', () => {
    expect(at({ last: 'if/colon', runs: 1 })).toBe(true);
    expect(at({ last: 'if/colon', runs: 2 })).toBe(true);
  });

  it('never opens where a guide opened for the run or is up: the guide comes first', () => {
    expect(at({ guided: true })).toBe(false);
    expect(at({ guided: true, last: key, runs: 3 })).toBe(false);
  });

  it('never opens over what covers the level, nor with the specs\' key set', () => {
    expect(at({ covered: true })).toBe(false);
    expect(at({ off: true })).toBe(false);
  });

  it('opens again after a win, which forgets the reply it opened with', () => {
    expect(at({ last: null, runs: 1 })).toBe(true);
  });
});

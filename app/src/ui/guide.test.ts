import { describe, expect, it } from 'vitest';
import { LATER_KEYS, type LaterStep } from '../progress/store';
import {
  edgeToward,
  FIRST_STEPS,
  HELP_STEPS,
  helpSteps,
  LATER_STEPS,
  type LaterState,
  laterStepsDue,
  placeCard,
} from './guide';

const WINDOW: [number, number] = [1000, 700];
const CARD: [number, number] = [300, 120];

describe('the guide', () => {
  it('leaves a box where the line from its middle to a point crosses its edge', () => {
    const box = { left: 100, top: 100, width: 200, height: 100 };
    expect(edgeToward(box, [500, 150])).toEqual([300, 150]);
    expect(edgeToward(box, [200, 0])).toEqual([200, 100]);
    // A point inside the box is where the line ends.
    expect(edgeToward(box, [210, 160])).toEqual([210, 160]);
  });

  it('puts the card to the right of a wide part, its arrow level with its middle', () => {
    const place = placeCard({ left: 50, top: 200, width: 400, height: 200 }, CARD, WINDOW);
    expect(place).toMatchObject({ side: 'right', left: 466 });
    expect(place.top + place.arrow).toBe(300);
  });

  it('puts the card to the left of a wide part at the window\'s right', () => {
    expect(placeCard({ left: 600, top: 200, width: 380, height: 200 }, CARD, WINDOW).side).toBe('left');
  });

  it('puts the card above a part narrower than it, or below when there is no room above', () => {
    const button = { left: 450, top: 500, width: 80, height: 40 };
    expect(placeCard(button, CARD, WINDOW)).toMatchObject({ side: 'above', top: 500 - 16 - 120 });
    expect(placeCard({ ...button, top: 20 }, CARD, WINDOW)).toMatchObject({ side: 'below', top: 76 });
  });

  it('keeps the card inside the window beside a part at its edge', () => {
    const corner = { left: 960, top: 640, width: 30, height: 30 };
    const place = placeCard(corner, CARD, WINDOW);
    expect(place.side).toBe('above');
    expect(place.left + CARD[0]).toBeLessThanOrEqual(WINDOW[0] - 8);
    expect(place.arrow).toBeLessThanOrEqual(CARD[0] - 16);
  });
});

describe('the first guide (D390)', () => {
  it('is five steps: the scene, the editor, Run, the notebook and the way to learn', () => {
    expect(FIRST_STEPS.map((step) => step.key)).toEqual(['scene', 'editor', 'run', 'notebook', 'method']);
  });

  it('lights neither the goals nor the level\'s card', () => {
    const lit = FIRST_STEPS.flatMap((step) => step.targets);
    expect(lit).not.toContain('.goals-slot');
    expect(lit).not.toContain('#about');
  });
});

describe('the later steps of the guide (D376, D377, D390)', () => {
  const FAILED: LaterStep[] = ['again', 'restart', 'timeline', 'hint'];
  /** The keys of the steps a failed run opens, from a run that can be looked at, Hint
   * offered, in a level that does not show what is to find, the child not found lost. */
  const due = (state: Partial<LaterState> = {}) =>
    laterStepsDue({ name: false, lost: false, seen: [], canSeek: true, hint: true, toFind: false, ...state }).map(
      (step) => step.key,
    );

  it("are the saved game's keys, in their order", () => {
    expect(LATER_STEPS.map((step) => step.key)).toEqual([...LATER_KEYS]);
  });

  it("open a failed run's four at a first failed run, whatever it failed on", () => {
    expect(due()).toEqual(FAILED);
    expect(due({ name: true, toFind: true })).toEqual(FAILED);
  });

  it('leave the bar for a run that played nothing, and tell it alone at the next that played', () => {
    expect(due({ canSeek: false })).toEqual(['again', 'restart', 'hint']);
    expect(due({ seen: ['again', 'restart', 'hint'] })).toEqual(['timeline']);
  });

  it("leave the bar on a name that played nothing, and the lists' come at the next such run", () => {
    expect(due({ name: true, canSeek: false })).toEqual(['again', 'restart', 'hint']);
    expect(due({ name: true, canSeek: false, seen: ['again', 'restart', 'hint'] })).toEqual(['have']);
  });

  it('leave Hint while it is not offered', () => {
    expect(due({ hint: false })).toEqual(['again', 'restart', 'timeline']);
    expect(due({ seen: ['again', 'restart', 'timeline'] })).toEqual(['hint']);
  });

  it("open the lists' at a name, with the failed run's seen: what is to find where it shows", () => {
    expect(due({ name: true, seen: FAILED })).toEqual(['have']);
    expect(due({ name: true, seen: FAILED, toFind: true })).toEqual(['have', 'to_find']);
    expect(due({ name: true, seen: [...FAILED, 'have'], toFind: true })).toEqual(['to_find']);
  });

  it('open nothing at a run with no name, or with every step seen', () => {
    expect(due({ seen: FAILED, toFind: true })).toEqual([]);
    expect(due({ name: true, seen: [...LATER_KEYS], toFind: true })).toEqual([]);
    expect(due({ lost: true, seen: [...LATER_KEYS] })).toEqual([]);
  });

  it("open the goals' alone at a child found lost, with the failed run's seen", () => {
    expect(due({ lost: true, seen: FAILED })).toEqual(['lost']);
    expect(due({ lost: true, seen: FAILED, name: true, toFind: true })).toEqual(['lost']);
  });

  it("open the goals' after a failed run's step still to be seen that its moment lets be told", () => {
    expect(due({ lost: true, seen: ['again', 'restart', 'hint'] })).toEqual(['timeline', 'lost']);
    expect(due({ lost: true, seen: ['again', 'restart', 'timeline'] })).toEqual(['hint', 'lost']);
    expect(due({ lost: true })).toEqual([...FAILED, 'lost']);
  });

  it("open no goals' at a child not found lost, nor once they are seen", () => {
    expect(due({ seen: FAILED })).toEqual([]);
    expect(due({ seen: [...FAILED, 'lost'], lost: true })).toEqual([]);
    expect(due({ name: true, seen: [...FAILED, 'lost'], lost: true })).toEqual(['have']);
  });

  it("open the lists' as they do where the goals' are not due", () => {
    expect(due({ name: true, seen: FAILED, toFind: true })).toEqual(['have', 'to_find']);
    expect(due({ name: true, seen: [...FAILED, 'lost'], toFind: true })).toEqual(['have', 'to_find']);
  });

  it("give the goals' step with the goals box and the button of the level's card", () => {
    expect(laterStepsDue({ name: false, lost: true, seen: FAILED, canSeek: true, hint: true, toFind: false })).toEqual([
      { key: 'lost', targets: ['.goals-slot', '#about'] },
    ]);
  });

  it('give each step with the parts it shows', () => {
    expect(laterStepsDue({ name: true, lost: false, seen: FAILED, canSeek: true, hint: true, toFind: true })).toEqual([
      { key: 'have', targets: ['#have'] },
      { key: 'to_find', targets: ['#to-find'] },
    ]);
  });
});

describe("the screen's help (D391)", () => {
  it('is four questions: lost, where, which, how', () => {
    expect(HELP_STEPS.map((step) => step.key)).toEqual(['lost', 'where', 'which', 'how']);
    expect(helpSteps(true).map((step) => step.key)).toEqual(['lost', 'where', 'which', 'how']);
  });

  it("leaves the bar's question out where the run cannot be looked at", () => {
    expect(helpSteps(false).map((step) => step.key)).toEqual(['lost', 'which', 'how']);
  });

  it("lights for lost what the later step lights", () => {
    expect(HELP_STEPS[0]?.targets).toEqual(LATER_STEPS.find((step) => step.key === 'lost')?.targets);
  });
});

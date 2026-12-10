// The screen's guide (D68): the screen dimmed but the parts a step shows, a card
// beside the first of them with an arrow to it, an arrow from the card to each
// other part, and Next and Skip. Its first steps are what a child needs before a first
// line, five (D390): the first level of the course opens them the first time it is
// played, once its scene is drawn and before its start card (D258), and that card plays
// them again (D248). Its later steps are told when the game first has a use for them,
// over the screen as it stands: a failed run's (D376), the goals and the level's card to a
// child who does not know what to do (D390), then the two lists' (D377). The screen's
// help is four questions a child stuck asks for from the answer's card (D391). Its words
// are content/guide/text.<lang>.json; they may hold Markdown's italics and code. Its dim,
// the screen dark but a hole for each part shown, is also the one a lesson's reply lights
// its window and the answer with (D406, shade).

import { marked } from 'marked';
import { t } from '../i18n';
import type { LaterStep } from '../progress/store';
import { element } from './dom';

/** A step of the guide: the words' key, and the parts of the screen it shows, the
 * card beside the first; none for a step about no part (the way to learn). */
export interface GuideStep {
  key: string;
  targets: readonly string[];
}

/** The first guide (D376, D390): what a child needs before a first line. */
export const FIRST_STEPS: readonly GuideStep[] = [
  { key: 'scene', targets: ['#scene'] },
  { key: 'editor', targets: ['.editor'] },
  { key: 'run', targets: ['#run'] },
  // The button that opens the notebook, and its panel, opened for the step.
  { key: 'notebook', targets: ['#notebook-open', '#notebook'] },
  { key: 'method', targets: [] },
];

/** What the step of a child who does not know what to do lights (D390): the goals box as
 * it stands, open or folded to its heading, and the button that shows the level's card.
 * A later step and a step of the screen's help. */
const LOST_TARGETS: readonly string[] = ['.goals-slot', '#about'];

/** The later steps, in the order of LATER_KEYS: a failed run's four (D376), the step of a
 * child who does not know what to do (D390), then the two lists' (D377). The bar of the
 * run is told only while the run can be looked at, Hint only while it is offered, the
 * goals and the level's card at a second failed run in a row that nothing answers, and
 * what is to find only where the level shows that list (laterStepsDue). */
export const LATER_STEPS: readonly { key: LaterStep; targets: readonly string[] }[] = [
  { key: 'again', targets: ['section.outcome', '#run'] },
  { key: 'restart', targets: ['#restart', '#original'] },
  { key: 'timeline', targets: ['#timeline'] },
  { key: 'hint', targets: ['#hint'] },
  { key: 'lost', targets: LOST_TARGETS },
  { key: 'have', targets: ['#have'] },
  { key: 'to_find', targets: ['#to-find'] },
];

/** The screen's help (D391), asked for by a child stuck: four questions, each with the
 * part of the screen that answers it. */
export const HELP_STEPS: readonly GuideStep[] = [
  { key: 'lost', targets: LOST_TARGETS },
  { key: 'where', targets: ['#timeline'] },
  { key: 'which', targets: ['#have', '#to-find'] },
  // The button that opens the notebook, and its panel, opened for the step.
  { key: 'how', targets: ['#notebook-open', '#notebook'] },
];

/** The help's steps at a run: the bar's is told only while the run can be looked at. */
export function helpSteps(canSeek: boolean): GuideStep[] {
  return HELP_STEPS.filter((step) => step.key !== 'where' || canSeek);
}

/** The explanations of a name the program does not have (D377): any name, and a search
 * word written as one (D349). */
export const NAME_KINDS: readonly string[] = ['unknown_name', 'search_word', 'search_word_kept'];

/** What decides the later steps a failed run opens (D376, D377, D390). */
export interface LaterState {
  /** The run failed on a name the program does not have, or its answer says who has a member (D378). */
  name: boolean;
  /** The run failed on nothing the game answers, and it is the second such run in a row
   * or a later one (D390). */
  lost: boolean;
  seen: readonly LaterStep[];
  canSeek: boolean;
  hint: boolean;
  toFind: boolean;
}

/** The later steps a failed run opens: a failed run's not seen and the goals' not seen,
 * those its moment lets be told; where none is, the lists' not seen, at a run that failed
 * on a name. A step left out by its moment stays unseen and comes at a later failed run. */
export function laterStepsDue(state: LaterState): GuideStep[] {
  const now: Partial<Record<LaterStep, boolean>> = {
    timeline: state.canSeek,
    hint: state.hint,
    lost: state.lost,
    to_find: state.toFind,
  };
  const due = (key: LaterStep) => (now[key] ?? true) && !state.seen.includes(key);
  const step = (key: LaterStep): GuideStep => LATER_STEPS.find((later) => later.key === key) ?? { key, targets: [] };
  const failed = (['again', 'restart', 'timeline', 'hint', 'lost'] as const).filter(due);
  if (failed.length > 0) return failed.map(step);
  if (!state.name) return [];
  return (['have', 'to_find'] as const).filter(due).map(step);
}

/** The key of the browser that keeps the later steps of the guide from opening (D376),
 * and a lesson's reply's window from opening by itself (D407): for the specs, which fail
 * runs on purpose; no setting shows it. */
export const GUIDES_OFF = 'kydux.guides-off';

/** Whether the later steps are kept from opening in this page, read once as it opens; the
 * first guide does not read it. */
export const laterGuidesOff = (() => {
  try {
    return globalThis.localStorage?.getItem(GUIDES_OFF) === '1';
  } catch {
    return false;
  }
})();

const SVG = 'http://www.w3.org/2000/svg';

export interface GuideText {
  steps: Record<string, { title: string; text: string }>;
}

export interface GuideHooks {
  /** A step is shown: the level opens what it needs open (the notebook). */
  onStep?: (key: string) => void;
  /** The guide is done or skipped. */
  onClose: () => void;
}

export interface Guide {
  node: HTMLElement;
  close(): void;
}

/** How far the card keeps from the part it points at, and from the window's edges. */
const GAP = 16;
const EDGE = 8;

/** A box on the screen: its left and top edges and its size, as a DOMRect has them. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

function middle(box: Box): [number, number] {
  return [box.left + box.width / 2, box.top + box.height / 2];
}

/** Where the line from a box's middle to a point outside it leaves the box. */
export function edgeToward(box: Box, [x, y]: [number, number]): [number, number] {
  const [cx, cy] = middle(box);
  const [dx, dy] = [x - cx, y - cy];
  const scale = Math.min(
    dx === 0 ? Infinity : box.width / 2 / Math.abs(dx),
    dy === 0 ? Infinity : box.height / 2 / Math.abs(dy),
  );
  return scale >= 1 ? [x, y] : [cx + dx * scale, cy + dy * scale];
}

export type Side = 'right' | 'left' | 'below' | 'above';

/** Where a card of `size` goes beside the part `box` points at, in a window of
 * `window` size: beside the part where there is room, above or below a part
 * narrower than the card (a button), else to its right or left, kept within the
 * window's edges; and how far along its side towards the part its arrow sits,
 * level with the part's middle. */
export function placeCard(
  box: Box,
  [w, h]: [number, number],
  [width, height]: [number, number],
): { side: Side; left: number; top: number; arrow: number } {
  const right = box.left + box.width;
  const bottom = box.top + box.height;
  const centreY = Math.min(Math.max(EDGE, box.top + box.height / 2 - h / 2), height - h - EDGE);
  const centreX = Math.min(Math.max(EDGE, box.left + box.width / 2 - w / 2), width - w - EDGE);
  const room: Record<Side, boolean> = {
    right: right + GAP + w + EDGE <= width,
    left: box.left - GAP - w >= EDGE,
    below: bottom + GAP + h + EDGE <= height,
    above: box.top - GAP - h >= EDGE,
  };
  const order: Side[] = box.width < w ? ['above', 'below', 'right', 'left'] : ['right', 'left', 'below', 'above'];
  const side = order.find((way) => room[way]) ?? 'above';
  const corners: Record<Side, [number, number]> = {
    right: [right + GAP, centreY],
    left: [box.left - GAP - w, centreY],
    below: [centreX, bottom + GAP],
    above: [centreX, Math.max(EDGE, box.top - GAP - h)],
  };
  const [left, top] = corners[side];
  const arrow =
    side === 'right' || side === 'left'
      ? Math.min(Math.max(16, box.top + box.height / 2 - top), h - 16)
      : Math.min(Math.max(16, box.left + box.width / 2 - left), w - 16);
  return { side, left, top, arrow };
}

/** The guide's dim: the screen dark but a hole for each part shown, a ring round each,
 * and the arrows the guide draws over it. A lesson's reply lights its window and the
 * answer with it (D406): there is one way to dim. */
export interface Shade {
  /** The dim over the whole window, which holds the arrows too. */
  svg: SVGSVGElement;
  /** The rings round the parts shown. */
  spots: HTMLElement;
  /** Dims the screen but the parts `targets` names that are shown and have a size, each a
   * little larger than itself, and rings them; gives their boxes, in the order named. */
  draw(targets: readonly string[]): DOMRect[];
}

/** A dim, drawn with nothing lit until `draw` says what is. */
export function shade(): Shade {
  const svg = document.createElementNS(SVG, 'svg');
  svg.classList.add('guide-shade');
  svg.innerHTML =
    '<defs><marker id="guide-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7"' +
    ' markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>';
  const dim = document.createElementNS(SVG, 'path');
  dim.classList.add('guide-dim');
  dim.setAttribute('fill-rule', 'evenodd');
  svg.append(dim);
  const spots = element('div', { className: 'guide-spots' });
  return {
    svg,
    spots,
    draw(targets) {
      const boxes = targets
        .map((target) => document.querySelector<HTMLElement>(target))
        .filter((target): target is HTMLElement => target !== null && !target.hidden)
        .map((target) => target.getBoundingClientRect())
        .filter((box) => box.width > 0 && box.height > 0)
        .map((box) => new DOMRect(box.left - 4, box.top - 4, box.width + 8, box.height + 8));
      svg.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
      dim.setAttribute(
        'd',
        `M0,0H${innerWidth}V${innerHeight}H0Z` +
          boxes.map((b) => `M${b.left},${b.top}h${b.width}v${b.height}h${-b.width}Z`).join(''),
      );
      spots.replaceChildren(
        ...boxes.map((b) => {
          const spot = element('div', { className: 'guide-spot' });
          Object.assign(spot.style, {
            left: `${b.left}px`,
            top: `${b.top}px`,
            width: `${b.width}px`,
            height: `${b.height}px`,
          });
          return spot;
        }),
      );
      return boxes;
    },
  };
}

/** Opens the guide over `root`, at the first of its `steps`. A guide of one step shows
 * no count and no Skip: its one button closes it. */
export function openGuide(root: HTMLElement, text: GuideText, steps: readonly GuideStep[], hooks: GuideHooks): Guide {
  // The dim over the screen, with a hole for each part shown, and the arrows from
  // the card to the parts after the first; the parts' outlines over it.
  const dimmed = shade();
  const title = element('h3', { id: 'guide-title' });
  const words = element('p', { id: 'guide-text' });
  const count = element('p', { id: 'guide-count', className: 'guide-count' });
  const skip = element('button', { id: 'guide-skip', type: 'button', className: 'quiet-button' }, [
    t('guide.skip'),
  ]);
  const next = element('button', { id: 'guide-next', type: 'button', className: 'big-button' });
  const card = element('div', { className: 'guide-card', role: 'dialog' }, [
    count,
    title,
    words,
    element('div', { className: 'card-buttons' }, [skip, next]),
  ]);
  card.setAttribute('aria-labelledby', 'guide-title');
  count.hidden = steps.length === 1;
  skip.hidden = steps.length === 1;
  const node = element('div', { className: 'guide' }, [dimmed.spots, card]);
  node.prepend(dimmed.svg);
  let index = 0;
  let closed = false;

  const place = () => {
    const step = steps[index];
    if (!step) return;
    const boxes = dimmed.draw(step.targets);
    node.dataset.step = step.key;
    node.dataset.shown = String(boxes.length);
    card.classList.remove('left', 'right', 'below', 'above', 'middle');
    dimmed.svg.querySelectorAll('.guide-arrow').forEach((arrow) => arrow.remove());
    const box = boxes[0];
    if (!box) {
      // No part of the screen: the card in the middle, everything dimmed.
      card.classList.add('middle');
      card.style.left = `${Math.max(EDGE, (innerWidth - card.offsetWidth) / 2)}px`;
      card.style.top = `${Math.max(EDGE, (innerHeight - card.offsetHeight) / 2)}px`;
      return;
    }
    // Beside the part where there is room, its arrow pointing back at it (placeCard).
    const [w, h] = [card.offsetWidth, card.offsetHeight];
    const { side, left: x, top: y, arrow: along } = placeCard(box, [w, h], [innerWidth, innerHeight]);
    card.classList.add(side);
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.style.setProperty('--arrow', `${along}px`);
    // An arrow from the card to each other part, along the line between their
    // middles, from the card's edge to the part's.
    const placed = new DOMRect(x, y, w, h);
    for (const other of boxes.slice(1)) {
      const [fromX, fromY] = edgeToward(placed, middle(other));
      const [toX, toY] = edgeToward(other, middle(placed));
      const arrow = document.createElementNS(SVG, 'line');
      arrow.classList.add('guide-arrow');
      arrow.setAttribute('x1', String(fromX));
      arrow.setAttribute('y1', String(fromY));
      arrow.setAttribute('x2', String(toX));
      arrow.setAttribute('y2', String(toY));
      arrow.setAttribute('marker-end', 'url(#guide-head)');
      dimmed.svg.append(arrow);
    }
  };

  const show = () => {
    const step = steps[index];
    if (!step) return;
    hooks.onStep?.(step.key);
    const said = text.steps[step.key];
    title.textContent = said?.title ?? '';
    words.innerHTML = marked.parseInline(said?.text ?? '', { async: false });
    count.textContent = t('guide.count', { n: index + 1, total: steps.length });
    next.textContent = index === steps.length - 1 ? t('guide.done') : t('guide.next');
    // Placed once the step's part is open and the card has its size.
    requestAnimationFrame(place);
    next.focus();
  };

  const close = () => {
    if (closed) return;
    closed = true;
    removeEventListener('resize', place);
    removeEventListener('keydown', onKey);
    node.remove();
    hooks.onClose();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close();
  };

  next.addEventListener('click', () => {
    if (index === steps.length - 1) close();
    else {
      index += 1;
      show();
    }
  });
  skip.addEventListener('click', close);
  addEventListener('resize', place);
  addEventListener('keydown', onKey);
  root.append(node);
  show();
  return { node, close };
}

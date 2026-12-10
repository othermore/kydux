import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { WorldEvent, WorldGoal, WorldResult } from '../runtime/protocol';
import { initLanguage } from '../i18n';
import { changesLines, replyWindow, saidParagraphs } from './cards';
import type { Outcome, ShownReply } from './outcome';
import { judge } from './stars';
import { codeParts } from './words';

function goal(met: boolean, bonus = false): WorldGoal {
  return { kind: 'reach', params: {}, met, met_at_tick: met ? 1 : null, failed: false, failed_at_tick: null, bonus, walked_over: false };
}

const BUMP: WorldEvent = { tick: 1, actor: 'wizard', kind: 'bump', data: {}, line: 1 };

function world(status: WorldResult['status'], goals: WorldGoal[], events: WorldEvent[] = []): WorldResult {
  return { status, events, goals, ticks: 1, stdout: '', error: null };
}

describe('judge (D57)', () => {
  it('gives three stars to a clean win, at the first try, with no hint', () => {
    const verdict = judge({ world: world('won', [goal(true)]), hintsShown: 0, misses: 0 });
    expect(verdict.earned).toBe(3);
    expect(verdict.reasons).toEqual([
      { key: 'no_hints', kept: true },
      { key: 'clean', kept: true },
      { key: 'first_try', kept: true },
    ]);
  });

  it('takes one for a hint, one for a bump, and one for a miss before', () => {
    expect(judge({ world: world('won', [goal(true)]), hintsShown: 1, misses: 0 }).earned).toBe(2);
    expect(judge({ world: world('won', [goal(true)], [BUMP]), hintsShown: 0, misses: 0 }).earned).toBe(2);
    expect(judge({ world: world('won', [goal(true)]), hintsShown: 0, misses: 2 }).earned).toBe(2);
  });

  it('asks for the bonus instead of the first try when the level has one', () => {
    const met = judge({ world: world('won', [goal(true), goal(true, true)]), hintsShown: 0, misses: 3 });
    expect(met.earned).toBe(3);
    expect(met.reasons[2]).toEqual({ key: 'bonus', kept: true });
    expect(judge({ world: world('won', [goal(true), goal(false, true)]), hintsShown: 0, misses: 0 }).earned).toBe(2);
  });

  it('asks for every bonus goal for that one star when the level has several, and says so', () => {
    const all = judge({ world: world('won', [goal(true), goal(true, true), goal(true, true)]), hintsShown: 0, misses: 0 });
    expect(all.reasons[2]).toEqual({ key: 'bonuses', kept: true });
    const one = judge({ world: world('won', [goal(true), goal(true, true), goal(false, true)]), hintsShown: 0, misses: 0 });
    expect(one.reasons[2]).toEqual({ key: 'bonuses', kept: false });
    expect(one.earned).toBe(2);
  });

  it('gives a win one star at least, and a run that did not win none', () => {
    expect(judge({ world: world('won', [goal(true)], [BUMP]), hintsShown: 3, misses: 5 }).earned).toBe(1);
    expect(judge({ world: world('incomplete', [goal(false)]), hintsShown: 0, misses: 0 }).earned).toBe(0);
  });
});

describe("a start card's words on what may differ at each run (D204)", () => {
  it('says what may differ and that the program has to work in every case, and nothing of ways', () => {
    initLanguage({ languages: ['es'], storage: null });
    expect(changesLines('El número de escobas cambia cada vez.')).toEqual([
      'El número de escobas cambia cada vez.',
      'Tu programa tiene que funcionar en todos los casos.',
    ]);
  });

  it('says nothing for a level played one way', () => {
    expect(changesLines(undefined)).toEqual([]);
  });
});

describe("a card's words in paragraphs", () => {
  it('parts what is said at each blank line', () => {
    expect(saidParagraphs('One thing.')).toEqual(['One thing.']);
    expect(saidParagraphs('One thing.\n\nAnother, to `type`.\n \nA third.')).toEqual([
      'One thing.',
      'Another, to `type`.',
      'A third.',
    ]);
  });
});

describe('the won card shows code as code', () => {
  it("cuts every level's closing words and what was learned at their backquotes, leaving none", () => {
    const levels = fileURLToPath(new URL('../../../content/levels/', import.meta.url));
    for (const id of readdirSync(levels)) {
      for (const lang of ['es', 'en']) {
        const text = JSON.parse(readFileSync(`${levels}${id}/text.${lang}.json`, 'utf8')) as Record<string, unknown>;
        for (const key of ['outro', 'learned']) {
          const said = text[key];
          if (typeof said !== 'string') continue;
          for (const paragraph of saidParagraphs(said)) {
            // An even count of backquotes: each name in a pair is code, and none is shown.
            expect((paragraph.match(/`/g) ?? []).length % 2, `${id} ${lang} ${key}`).toBe(0);
            expect(codeParts(paragraph).every((part) => !part.text.includes('`'))).toBe(true);
          }
        }
      }
    }
  });
});

/** A stand-in for the browser's elements, enough for a card to be made and pressed: their
 * children, classes, attributes, Markdown drawn as text, and click listeners. */
class FakeElement {
  readonly children: (FakeElement | string)[] = [];
  parentNode: FakeElement | null = null;
  readonly dataset: Record<string, string> = {};
  readonly attributes = new Map<string, string>();
  innerHTML = '';
  scrollTop = 0;
  focused = false;
  private listeners: (() => void)[] = [];

  constructor(readonly tagName: string) {}

  get className(): string {
    return this.attributes.get('class') ?? '';
  }

  set className(value: string) {
    this.attributes.set('class', value);
  }

  get id(): string {
    return this.attributes.get('id') ?? '';
  }

  set id(value: string) {
    this.attributes.set('id', value);
  }

  get textContent(): string {
    return this.children.map((child) => (typeof child === 'string' ? child : child.textContent)).join('') + this.innerHTML;
  }

  append(...nodes: (FakeElement | string)[]): void {
    for (const node of nodes) if (typeof node !== 'string') node.parentNode = this;
    this.children.push(...nodes);
  }

  remove(): void {
    const parent = this.parentNode;
    if (parent) parent.children.splice(parent.children.indexOf(this), 1);
    this.parentNode = null;
  }

  setAttribute(name: string, value: unknown): void {
    this.attributes.set(name, String(value));
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }

  addEventListener(type: string, listener: () => void): void {
    if (type === 'click') this.listeners.push(listener);
  }

  click(): void {
    for (const listener of this.listeners) listener();
  }

  focus(): void {
    this.focused = true;
  }

  /** The first element of this one's tree with a class (`.name`) or an id (`#name`). */
  querySelector(selector: string): FakeElement | null {
    const name = selector.slice(1);
    const here = selector.startsWith('#') ? this.id === name : this.className.split(' ').includes(name);
    if (here) return this;
    for (const child of this.children) {
      const found = typeof child === 'string' ? null : child.querySelector(selector);
      if (found) return found;
    }
    return null;
  }
}

describe("a lesson's reply in its window (D406, D408)", () => {
  const page = globalThis as { document?: unknown };
  let keys: ((event: { key: string }) => void)[] = [];
  beforeEach(() => {
    initLanguage({ languages: ['es'], storage: null });
    keys = [];
    page.document = {
      createElement: (tag: string) => new FakeElement(tag),
      addEventListener: (_type: string, listener: (event: { key: string }) => void) => keys.push(listener),
      removeEventListener: (_type: string, listener: (event: { key: string }) => void) => {
        keys = keys.filter((kept) => kept !== listener);
      },
    };
  });
  afterEach(() => {
    delete page.document;
  });

  const reply = { lesson: 'true-or-false', id: 'two_equals', page: 3, by: 'error:syntax' };
  const failed: Outcome = {
    kind: 'error',
    error: { type: 'SyntaxError', message: '', line: 1, explanation: { kind: 'syntax', params: {} } },
    reply,
  };
  const shown: ShownReply = {
    outcome: failed,
    reply,
    words: { title: 'Dos signos de igual', text: 'Un solo `=` guarda un valor.', code: 'dask.facing == "up"', after: 'Y vuelve a *ejecutar*.' },
    lesson: 'Verdadero o falso',
    read: '#lesson/true-or-false/page/3/from/by-the-statues',
  };
  const stuck = { lesson: '#lesson/if/from/by-the-statues', screen: () => {}, hint: false };
  /** The window's panel and its parts' ids and classes, in their order. */
  const opened = (parts: Parameters<typeof replyWindow>[0], onClose = () => {}) => {
    const card = replyWindow(parts, onClose);
    const panel = (card.node as unknown as FakeElement).querySelector('.card');
    if (!panel) throw new Error('no panel');
    const names = panel.children.map((child) => (typeof child === 'string' ? child : child.id || child.className));
    return { card, panel, names };
  };

  it('holds its heading, the reply, the way to the lesson and Got it, in that order, over the scene', () => {
    const { card, panel, names } = opened({ shown, stuck: null, onScreen: () => {} });
    expect(names).toEqual(['reply-heading', 'reply-from', 'reply-title', 'reply-text', 'reply-code', 'reply-after', 'reply-read', 'reply-close']);
    expect(card.over).toBe('scene');
    expect((card.node as unknown as FakeElement).className).toBe('card-overlay reply-overlay');
    expect(panel.id).toBe('reply-window');
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-labelledby')).toBe('reply-heading');
    expect(panel.querySelector('#reply-heading')?.textContent).toBe('Tu programa ha fallado');
    expect(panel.querySelector('.reply-from')?.textContent).toBe('De la lección «Verdadero o falso»');
    expect((panel.querySelector('#reply-read') as unknown as { href: string }).href).toBe('#lesson/true-or-false/page/3/from/by-the-statues');
    expect(panel.querySelector('#reply-close')?.textContent).toBe('Entendido');
  });

  it('says what the run was in its heading (D408)', () => {
    const heading = (outcome: Outcome, by: string) =>
      opened({ shown: { ...shown, outcome, reply: { ...reply, by } }, stuck: null, onScreen: () => {} }).panel.querySelector('#reply-heading')
        ?.textContent;
    expect(heading({ kind: 'incomplete', met: 0, total: 1 }, 'goal:reach')).toBe('Todavía no lo has conseguido');
    expect(heading(failed, 'new:fix_unchanged.notes')).toBe('Este programa hay que arreglarlo');
  });

  it('has no code and no line after it for a reply without them', () => {
    const { names } = opened({ shown: { ...shown, words: { title: 'T', text: 'Words.' } }, stuck: null, onScreen: () => {} });
    expect(names).toEqual(['reply-heading', 'reply-from', 'reply-title', 'reply-text', 'reply-read', 'reply-close']);
  });

  it("offers a child stuck the lesson and the screen's help, which closes it first", () => {
    let closed = 0;
    let screens = 0;
    const { panel, names } = opened({ shown, stuck: { ...stuck, hint: true }, onScreen: () => (screens += 1) }, () => (closed += 1));
    expect(names.at(-2)).toBe('reply-stuck');
    const offered = panel.querySelector('.reply-stuck')?.children.map((child) => (typeof child === 'string' ? child : child.id));
    expect(offered).toEqual(['stuck-lesson', 'stuck-screen', 'stuck-hint']);
    panel.querySelector('#stuck-screen')?.click();
    expect([closed, screens]).toEqual([1, 1]);
  });

  it('closes by its button and by Escape, once, and gives Got it the keyboard as it opens', async () => {
    let closed = 0;
    const { card, panel } = opened({ shown, stuck: null, onScreen: () => {} }, () => (closed += 1));
    await Promise.resolve();
    expect(panel.querySelector('#reply-close')?.focused).toBe(true);
    for (const listener of keys) listener({ key: 'Escape' });
    expect([closed, card.open]).toEqual([1, false]);
    panel.querySelector('#reply-close')?.click();
    expect(closed).toBe(1);
    const again = opened({ shown, stuck: null, onScreen: () => {} }, () => (closed += 1));
    again.panel.querySelector('#reply-close')?.click();
    expect(closed).toBe(2);
  });
});

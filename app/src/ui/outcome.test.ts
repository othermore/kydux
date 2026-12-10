import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { initLanguage } from '../i18n';
import type { Elsewhere } from './elsewhere';
import {
  explanationText,
  headingText,
  type Outcome,
  outcomeCard,
  outcomeText,
  replyHeading,
  type ShownReply,
  shownReply,
} from './outcome';

const english = { languages: ['en'], storage: null };
const spanish = { languages: ['es'], storage: null };

afterEach(() => initLanguage(english));

describe('outcomeText', () => {
  it('says each outcome in English', () => {
    initLanguage(english);
    expect(outcomeText({ kind: 'won' })).toBe('You did it, Kydux!');
    expect(outcomeText({ kind: 'incomplete', met: 0, total: 1 })).toBe(
      'Not yet: 0 of 1 goals met. Try again.',
    );
    expect(outcomeText({ kind: 'incomplete', met: 0, total: 1, walkedOver: true })).toBe(
      'Not yet: 0 of 1 goals met. Try again.\nThe wizard walked right over the mark without stopping! The program needs to end with the wizard standing exactly on it.',
    );
    expect(outcomeText({ kind: 'too_many_ticks', limit: 100 })).toBe(
      'Your program has taken more than 100 steps and the wizard is tired. Is there a loop that never ends?',
    );
    expect(outcomeText({ kind: 'interrupted', seconds: 5 })).toBe(
      'Your program was stopped: it ran for more than 5 seconds without doing anything.',
    );
  });

  it('gives Python its words, with the line when there is one', () => {
    initLanguage(english);
    const error = { type: 'NameError', message: "name 'wizrd' is not defined" };
    expect(outcomeText({ kind: 'error', error: { ...error, line: 1 } })).toBe(
      "Python says: NameError: name 'wizrd' is not defined (line 1)",
    );
    expect(outcomeText({ kind: 'error', error: { ...error, line: null } })).toBe(
      "Python says: NameError: name 'wizrd' is not defined",
    );
  });

  it('says it in Spanish', () => {
    initLanguage(spanish);
    expect(outcomeText({ kind: 'won' })).toBe('¡Lo has conseguido, Kydux!');
    expect(outcomeText({ kind: 'incomplete', met: 1, total: 2 })).toBe(
      'Todavía no: 1 de 2 objetivos cumplidos. Inténtalo otra vez.',
    );
  });
});

describe('an error explained', () => {
  const misspelt = {
    type: 'AttributeError',
    message: "'Wizard' object has no attribute 'mvoe_right'",
    line: 2,
    explanation: {
      kind: 'unknown_action',
      params: { object: 'wizard', name: 'mvoe_right', suggestion: 'move_right' },
    },
  };

  it('is said in the child\'s words, with a suggestion and the line', () => {
    initLanguage(english);
    expect(outcomeText({ kind: 'error', error: misspelt })).toBe(
      '`wizard` has no method called `mvoe_right`. Did you mean `move_right`? (line 2)',
    );
  });

  it('is said in Spanish', () => {
    initLanguage(spanish);
    expect(outcomeText({ kind: 'error', error: misspelt })).toBe(
      '`wizard` no tiene ningún método llamado `mvoe_right`. ¿Querías decir `move_right`? (línea 2)',
    );
  });

  it('falls back to Python\'s words for a kind it does not know', () => {
    initLanguage(english);
    expect(
      explanationText({ kind: 'riddle', params: { type: 'ValueError', message: 'bad' } }),
    ).toBe('Python says: ValueError: bad');
  });

  it('says first, on its own line, what is different this time when the way changed, and names no way (D204)', () => {
    initLanguage({ languages: ['en'], storage: null });
    const caught = 'The teacher saw you! Try again, and watch which way they look.';
    const different = 'This time, Dask starts in another place.';
    expect(outcomeText({ kind: 'caught', changed: true }, different)).toBe(`${different}\n${caught}`);
    expect(outcomeText({ kind: 'caught' }, different)).toBe(caught);
    expect(outcomeText({ kind: 'caught', changed: true })).toBe(caught);
    expect(outcomeText({ kind: 'won' })).toBe('You did it, Kydux!');
    // Only ?debug's select shows a way won while another is not.
    expect(outcomeText({ kind: 'way_won' })).toContain('Not every way yet');
  });
});

describe('what the world explains, in the child\'s words', () => {
  it('explains a broom with no knot in the child\'s words (D183)', () => {
    initLanguage(spanish);
    expect(explanationText({ kind: 'no_knot', params: { thing: 'broom_1' } })).toMatch(/^Esta escoba no tiene nudo/);
    // drevo cast in the air over a cell no one walks on (D215).
    expect(explanationText({ kind: 'no_landing', params: { thing: 'wizard' } })).toMatch(
      /^Aquí no hay dónde posar la escoba, así que el programa se para aquí, todavía en el aire\./,
    );
    // A turn inside a ring, which rubs its rim (D226).
    expect(explanationText({ kind: 'ring_rim', params: { thing: 'ring_1' } })).toMatch(
      /^La escoba giró mientras todavía estaba dentro del aro y rozó el borde/,
    );
    // A list asked for one it has not (D198).
    expect(explanationText({ kind: 'index_range', params: { count: 3, asked: 4 } })).toBe(
      'La lista no tiene tantos: tiene 3, y pediste el 4.º',
    );
  });
});

describe("a first variable's mistakes (D349)", () => {
  it('says the advice under the outcome, in Spanish', () => {
    initLanguage(spanish);
    expect(
      outcomeText({
        kind: 'incomplete',
        met: 1,
        total: 2,
        advice: { kind: 'variable_not_own', params: { name: 'book' } },
      }),
    ).toBe(
      'Todavía no: 1 de 2 objetivos cumplidos. Inténtalo otra vez.\n' +
        'Has guardado el libro en `book`. Funciona, pero hoy Wenna te pide una variable con un nombre inventado por ti: cámbialo en todas las líneas donde la usas.',
    );
  });

  it('says a find kept in no variable under an error, with its line', () => {
    initLanguage(english);
    const error = {
      type: 'NameError',
      message: "name 'book' is not defined",
      line: 2,
      explanation: { kind: 'search_word', params: { name: 'book' } },
    };
    expect(outcomeText({ kind: 'error', error, advice: { kind: 'found_not_kept', params: { line: 1 } } })).toBe(
      'There is nothing called `book` here. "book", in quotes, is the word to search with: find the thing first and keep it in a variable with a name you choose. (line 2)\n' +
        'On line 1 you found something, but you did not keep it. Put a variable and `=` before it to keep it.',
    );
  });

  it('says a search word kept in a variable in the child\'s words, with no suggestion', () => {
    initLanguage(spanish);
    const error = {
      type: 'NameError',
      message: '',
      line: 2,
      explanation: { kind: 'search_word_kept', params: { name: 'book', variable: 'tesoro' } },
    };
    expect(outcomeText({ kind: 'error', error })).toBe(
      'Aquí no hay nada que se llame `book`. Lo que encontraste con la palabra "book" lo guardaste en `tesoro`: usa esa variable. (línea 2)',
    );
  });
});

describe('a member an object lacks, said with who has it (D378)', () => {
  /** The answer to a member `name` asked of `object`, of `kind`, where `found` says who has it. */
  const answer = (found: Elsewhere | null, kind = 'unknown_action', params: Record<string, string> = {}) => {
    const explanation = { kind, params: { object: 'wizard', name: 'open', ...params } };
    const error = { type: 'AttributeError', message: '', line: 2, explanation };
    return outcomeText({ kind: 'error', error }, undefined, {}, () => found);
  };
  const owners = (have: string[], lists: string[] = [], toFind: string[] = []): Elsewhere => ({
    kind: 'action',
    have,
    lists,
    toFind,
  });

  it('names one owner of each sort, in Spanish', () => {
    initLanguage(spanish);
    expect(answer(owners(['door']))).toBe(
      'Has intentado usar `open` sobre `wizard`, pero `wizard` no tiene ese método. Ese método está en `door`. (línea 2)',
    );
    expect(answer(owners([], ['bs']), 'unknown_action', { object: 'bs', name: 'untie' })).toBe(
      'Has intentado usar `untie` sobre `bs`, pero `bs` no tiene ese método. Ese método está en cada elemento de `bs`. (línea 2)',
    );
    expect(answer(owners([], [], ['door']))).toBe(
      'Has intentado usar `open` sobre `wizard`, pero `wizard` no tiene ese método. Ese método está en lo que encuentres con `"door"`. ' +
        'Primero encuéntralo y guárdalo en una variable; después, escribe esa variable seguida de un punto. (línea 2)',
    );
  });

  it('joins two and three owners, what the program has first, in both languages', () => {
    initLanguage(spanish);
    expect(answer(owners(['door'], [], ['key']), 'unknown_action', { name: 'reveal' })).toBe(
      'Has intentado usar `reveal` sobre `wizard`, pero `wizard` no tiene ese método. Ese método está en `door` y lo que encuentres con `"key"`. (línea 2)',
    );
    expect(answer(owners(['door', 'k'], ['ks'], ['book']), 'unknown_action', { name: 'reveal' })).toBe(
      'Has intentado usar `reveal` sobre `wizard`, pero `wizard` no tiene ese método. ' +
        'Ese método está en `door`, `k`, cada elemento de `ks` y lo que encuentres con `"book"`. (línea 2)',
    );
    initLanguage(english);
    expect(answer(owners(['door'], [], ['key']), 'unknown_action', { name: 'reveal' })).toBe(
      'You tried to use `reveal` on `wizard`, but `wizard` does not have that method. That method belongs to `door` and what you find with `"key"`. (line 2)',
    );
    expect(answer(owners([], ['bs'], []), 'no_attribute', { object: 'bs', name: 'untie' })).toBe(
      'You tried to use `untie` on `bs`, but `bs` does not have that method. That method belongs to each element of `bs`. (line 2)',
    );
    expect(answer(owners([], [], ['door', 'key']))).toBe(
      'You tried to use `open` on `wizard`, but `wizard` does not have that method. That method belongs to what you find with `"door"` and what you find with `"key"`. ' +
        'First find it and keep it in a variable; then write that variable followed by a dot. (line 2)',
    );
  });

  it("says an attribute's sentence for an attribute, in both languages", () => {
    const hole: Elsewhere = { kind: 'attribute', have: ['hole'], lists: [], toFind: [] };
    initLanguage(spanish);
    expect(answer(hole)).toBe(
      'Has intentado leer `open` de `wizard`, pero `wizard` no tiene ese atributo. Ese atributo está en `hole`. (línea 2)',
    );
    initLanguage(english);
    expect(answer(hole)).toBe(
      'You tried to read `open` from `wizard`, but `wizard` does not have that attribute. That attribute belongs to `hole`. (line 2)',
    );
  });

  it('says no suggestion after the owners', () => {
    initLanguage(english);
    expect(answer(owners(['door']), 'unknown_action', { suggestion: 'opn' })).toBe(
      'You tried to use `open` on `wizard`, but `wizard` does not have that method. That method belongs to `door`. (line 2)',
    );
  });

  it("says today's words and suggestion with no owner, or with no one to ask", () => {
    initLanguage(spanish);
    const today = '`wizard` no tiene ningún método llamado `opn`. ¿Querías decir `open`? (línea 2)';
    expect(answer(null, 'unknown_action', { name: 'opn', suggestion: 'open' })).toBe(today);
    const error = {
      type: 'AttributeError',
      message: '',
      line: 2,
      explanation: { kind: 'unknown_action', params: { object: 'wizard', name: 'opn', suggestion: 'open' } },
    };
    expect(outcomeText({ kind: 'error', error })).toBe(today);
    expect(answer(null, 'no_attribute', { object: 'pasos', name: 'move_up' })).toBe(
      'Este objeto no tiene nada que se llame `move_up`. (línea 2)',
    );
  });

  it('asks only of a member said with its object and its name', () => {
    initLanguage(english);
    const asked: string[] = [];
    const error = { type: 'AttributeError', message: '', line: 1, explanation: { kind: 'no_attribute', params: { name: 'open' } } };
    outcomeText({ kind: 'error', error }, undefined, {}, (object, name) => {
      asked.push(`${object}.${name}`);
      return null;
    });
    expect(asked).toEqual([]);
  });
});

/** The least of a page the card is made of, for a test with no browser: elements with
 * their children and parent, classes, attributes and click listeners. A click reaches only
 * the element clicked. */
class FakeElement {
  readonly children: (FakeElement | string)[] = [];
  parentNode: FakeElement | null = null;
  readonly dataset: Record<string, string> = {};
  readonly attributes = new Map<string, string>();
  hidden = false;
  title = '';
  private classes = new Set<string>();
  private listeners: ((event: { target: FakeElement }) => void)[] = [];
  readonly classList = {
    contains: (name: string) => this.classes.has(name),
    toggle: (name: string, on = !this.classes.has(name)) => {
      if (on) this.classes.add(name);
      else this.classes.delete(name);
      return on;
    },
  };

  constructor(readonly tagName: string) {}

  get className(): string {
    return [...this.classes].join(' ');
  }

  set className(value: string) {
    this.classes = new Set(value.split(/\s+/).filter(Boolean));
  }

  get id(): string {
    return this.attributes.get('id') ?? '';
  }

  set id(value: string) {
    this.attributes.set('id', value);
  }

  get textContent(): string {
    return this.children.map((child) => (typeof child === 'string' ? child : child.textContent)).join('');
  }

  set textContent(value: string) {
    this.replaceChildren(value);
  }

  append(...nodes: (FakeElement | string)[]): void {
    this.adopt(nodes);
    this.children.push(...nodes);
  }

  replaceChildren(...nodes: (FakeElement | string)[]): void {
    this.children.length = 0;
    this.adopt(nodes);
    this.children.push(...nodes);
  }

  insertBefore(node: FakeElement, before: FakeElement | null): void {
    node.remove();
    const at = before ? this.children.indexOf(before) : -1;
    if (at < 0) this.children.push(node);
    else this.children.splice(at, 0, node);
    node.parentNode = this;
  }

  remove(): void {
    const parent = this.parentNode;
    if (!parent) return;
    parent.children.splice(parent.children.indexOf(this), 1);
    this.parentNode = null;
  }

  private adopt(nodes: (FakeElement | string)[]): void {
    for (const node of nodes) if (typeof node !== 'string') node.parentNode = this;
  }

  setAttribute(name: string, value: unknown): void {
    this.attributes.set(name, String(value));
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }

  addEventListener(type: string, listener: (event: { target: FakeElement }) => void): void {
    if (type === 'click') this.listeners.push(listener);
  }

  click(): void {
    for (const listener of this.listeners) listener({ target: this });
  }

  /** The element of this one's tree with the id, or null. */
  byId(id: string): FakeElement | null {
    if (this.id === id) return this;
    for (const child of this.children) {
      const found = typeof child === 'string' ? null : child.byId(id);
      if (found) return found;
    }
    return null;
  }
}

describe("the answer's fold (D363)", () => {
  const page = globalThis as { document?: unknown };
  beforeEach(() => {
    initLanguage(spanish);
    page.document = {
      createElement: (tag: string) => new FakeElement(tag),
      createElementNS: (_space: string, tag: string) => new FakeElement(tag),
      documentElement: { lang: 'es' },
      dispatchEvent: () => true,
    };
  });
  afterEach(() => {
    delete page.document;
  });

  const parts = (card: ReturnType<typeof outcomeCard>) => {
    const node = card.node as unknown as FakeElement;
    const fold = node.byId('outcome-fold');
    if (!fold) throw new Error('the card has no fold button');
    return { node, fold };
  };

  it('has no fold for Python that could not start, which is shown unfolded', () => {
    const card = outcomeCard();
    const { node, fold } = parts(card);
    card.show({ kind: 'incomplete', met: 0, total: 1 });
    fold.click();
    expect(card.folded).toBe(true);
    card.show({ kind: 'failed' });
    expect(fold.hidden).toBe(true);
    expect(card.folded).toBe(false);
    expect(node.classList.contains('folded')).toBe(false);
  });

  it('folds by its button; another outcome comes unfolded, the same one drawn again keeps its fold', () => {
    const card = outcomeCard();
    const { node, fold } = parts(card);
    const first: Outcome = { kind: 'incomplete', met: 0, total: 1 };
    card.show(first);
    expect(fold.hidden).toBe(false);
    expect(fold.getAttribute('aria-expanded')).toBe('true');
    expect(fold.title).toBe('Plegar la respuesta');
    fold.click();
    expect(card.folded).toBe(true);
    expect(node.classList.contains('folded')).toBe(true);
    expect(fold.getAttribute('aria-expanded')).toBe('false');
    expect(fold.getAttribute('aria-label')).toBe('Desplegar la respuesta');
    // Drawn again in another language: still folded, its button in that language.
    initLanguage(english);
    card.show(first);
    expect(card.folded).toBe(true);
    expect(fold.title).toBe('Unfold the answer');
    // The answer of another run.
    card.show({ kind: 'caught' });
    expect(card.folded).toBe(false);
    expect(node.classList.contains('folded')).toBe(false);
    expect(fold.title).toBe('Fold the answer');
    // Hidden by a new run, and shown again: unfolded.
    fold.click();
    card.hide();
    card.show(first);
    expect(card.folded).toBe(false);
  });
});

describe("the lesson's reply a card shows (D380)", () => {
  const whose = { lesson: 'each-thing-its-methods', id: 'whose', page: 3, by: 'error:method_elsewhere' };
  const notebook = { lesson: 'objects-and-actions', id: 'notebook', page: 2, by: 'error:unknown_action' };
  const lacking: Outcome = {
    kind: 'error',
    error: {
      type: 'AttributeError',
      message: '',
      line: 1,
      explanation: { kind: 'unknown_action', params: { object: 'wizard', name: 'open' } },
    },
    reply: notebook,
    replyElsewhere: whose,
    failure: 'objects-and-actions/notebook',
  };
  const door: Elsewhere = { kind: 'action', have: ['door'], lists: [], toFind: [] };

  it("is the run's, with what it failed on", () => {
    expect(shownReply(lacking)).toEqual({ reply: notebook, failure: 'objects-and-actions/notebook' });
  });

  it('is the one for a member another object has where the card says who has it (D378)', () => {
    expect(shownReply(lacking, () => door)).toEqual({ reply: whose, failure: 'each-thing-its-methods/whose' });
    expect(shownReply(lacking, () => null)).toEqual({ reply: notebook, failure: 'objects-and-actions/notebook' });
  });

  it('is none for a run with none, its failure kept', () => {
    expect(shownReply({ kind: 'incomplete', met: 0, total: 1, failure: 'none' })).toEqual({ reply: null, failure: 'none' });
    expect(shownReply({ kind: 'won' })).toEqual({ reply: null, failure: null });
  });
});

describe('what the card offers a child stuck (D383, D391)', () => {
  const page = globalThis as { document?: unknown };
  beforeEach(() => {
    initLanguage(spanish);
    page.document = {
      createElement: (tag: string) => new FakeElement(tag),
      createElementNS: (_space: string, tag: string) => new FakeElement(tag),
      documentElement: { lang: 'es' },
      dispatchEvent: () => true,
    };
  });
  afterEach(() => {
    delete page.document;
  });

  const unanswered: Outcome = { kind: 'incomplete', met: 0, total: 1, failure: 'none' };
  const lesson = '#lesson/objects-and-actions/from/the-corridor';
  /** The ids of what the stuck box holds, in its order; null where there is no box. */
  const offered = (card: ReturnType<typeof outcomeCard>) =>
    (card.node as unknown as FakeElement)
      .byId('outcome-stuck')
      ?.children.map((child) => (typeof child === 'string' ? child : child.id)) ?? null;

  it("draws the screen's help after the lesson and before the hint", () => {
    const card = outcomeCard();
    card.show(unanswered);
    card.offer({ lesson, screen: () => {}, hint: true });
    expect(offered(card)).toEqual(['stuck-lesson', 'stuck-screen', 'stuck-hint']);
    const screen = (card.node as unknown as FakeElement).byId('stuck-screen');
    expect(screen?.tagName).toBe('button');
    expect((screen as unknown as { type: string }).type).toBe('button');
    expect(screen?.textContent).toBe('¿Repasamos la pantalla?');
  });

  it('draws it with the lesson alone where the hint is not offered', () => {
    const card = outcomeCard();
    card.show(unanswered);
    card.offer({ lesson, screen: () => {}, hint: false });
    expect(offered(card)).toEqual(['stuck-lesson', 'stuck-screen']);
  });

  it('calls what the card was given at each click', () => {
    const card = outcomeCard();
    let asked = 0;
    card.show(unanswered);
    card.offer({ lesson, screen: () => (asked += 1), hint: false });
    const screen = (card.node as unknown as FakeElement).byId('stuck-screen');
    screen?.click();
    screen?.click();
    expect(asked).toBe(2);
  });

  it('draws no button with no offer, nor once the card is hidden', () => {
    const card = outcomeCard();
    card.show(unanswered);
    card.offer(null);
    expect(offered(card)).toBeNull();
    card.offer({ lesson, screen: () => {}, hint: false });
    card.hide();
    expect(offered(card)).toBeNull();
    expect((card.node as unknown as FakeElement).byId('stuck-screen')).toBeNull();
  });
});

describe("the answer's card and a lesson's reply (D406)", () => {
  const page = globalThis as { document?: unknown };
  beforeEach(() => {
    initLanguage(spanish);
    page.document = {
      createElement: (tag: string) => new FakeElement(tag),
      createElementNS: (_space: string, tag: string) => new FakeElement(tag),
      documentElement: { lang: 'es' },
      dispatchEvent: () => true,
    };
  });
  afterEach(() => {
    delete page.document;
  });

  const twoEquals = { lesson: 'true-or-false', id: 'two_equals', page: 3, by: 'error:syntax' };
  const failed: Outcome = {
    kind: 'error',
    error: { type: 'SyntaxError', message: 'invalid syntax', line: 1, explanation: { kind: 'syntax', params: {} } },
    reply: twoEquals,
    failure: 'true-or-false/two_equals',
  };
  const words = { title: 'Dos signos de igual', text: 'Un solo `=` guarda un valor.', code: 'dask.facing == "up"' };
  const lesson = '#lesson/if/from/by-the-statues';
  /** A card whose replies' words are `found`, and what its button opened. */
  const made = (found: Record<string, typeof words> | null = { two_equals: words }) => {
    const opened: ShownReply[] = [];
    const card = outcomeCard(undefined, undefined, undefined, {
      words: () => Promise.resolve(found),
      title: () => 'Verdadero o falso',
      level: 'by-the-statues',
      open: (shown) => opened.push(shown),
    });
    return { card, node: card.node as unknown as FakeElement, opened };
  };
  /** The ids and classes of the card's parts, in their order. */
  const partsOf = (node: FakeElement) =>
    node.children.map((child) => (typeof child === 'string' ? child : child.id || child.className));

  it('holds the game\'s sentence and a button to the reply, never the reply itself', async () => {
    const { card, node, opened } = made();
    card.show(failed);
    const shown = await card.replied;
    expect(shown).toEqual({
      outcome: failed,
      reply: twoEquals,
      words,
      lesson: 'Verdadero o falso',
      read: '#lesson/true-or-false/page/3/from/by-the-statues',
    });
    expect(partsOf(node)).toEqual(['outcome-text', 'outcome-printed', 'reply-open', 'reload', 'outcome-fold']);
    const open = node.byId('reply-open');
    expect(open?.textContent).toBe('Ver la ayuda otra vez');
    expect(node.textContent).not.toContain('Dos signos de igual');
    open?.click();
    expect(opened).toEqual([shown]);
  });

  it('offers what a child stuck is offered in the reply\'s window, not in the card, where a reply comes', async () => {
    const { card, node } = made();
    card.show(failed);
    card.offer({ lesson, screen: () => {}, hint: false });
    await card.replied;
    expect(node.byId('outcome-stuck')).toBeNull();
    expect(node.byId('reply-open')).not.toBeNull();
  });

  it('offers it in the card, with no button, where no reply comes or its words are not found', async () => {
    const none = made();
    none.card.show({ kind: 'incomplete', met: 0, total: 1, failure: 'none' });
    none.card.offer({ lesson, screen: () => {}, hint: false });
    expect(await none.card.replied).toBeNull();
    expect(none.node.byId('outcome-stuck')).not.toBeNull();
    expect(none.node.byId('reply-open')).toBeNull();
    const lost = made(null);
    lost.card.show(failed);
    lost.card.offer({ lesson, screen: () => {}, hint: false });
    expect(await lost.card.replied).toBeNull();
    expect(lost.node.byId('outcome-stuck')).not.toBeNull();
    expect(lost.node.byId('reply-open')).toBeNull();
  });

  it('takes its button away with the answer, and from an answer that has no reply', async () => {
    const { card, node } = made();
    card.show(failed);
    await card.replied;
    card.hide();
    expect(node.byId('reply-open')).toBeNull();
    expect(await card.replied).toBeNull();
    card.show(failed);
    await card.replied;
    card.show({ kind: 'caught', failure: 'none' });
    expect(node.byId('reply-open')).toBeNull();
  });
});

describe("a reply's window's heading (D408)", () => {
  it('says a given program of a level to fix run as given, whatever it ends in', () => {
    expect(replyHeading('error', 'new:fix_unchanged.notes')).toEqual({ said: 'given', goals: false });
    expect(replyHeading('incomplete', 'new:fix_unchanged.plain')).toEqual({ said: 'given', goals: false });
  });

  it('says a program that failed for a run stopped by an error or by too many steps', () => {
    expect(replyHeading('error', 'error:syntax')).toEqual({ said: 'failed', goals: false });
    expect(replyHeading('too_many_ticks', 'status:too_many_ticks')).toEqual({ said: 'failed', goals: false });
  });

  it('says a level not won yet for any other run with a reply, and lights the goals', () => {
    expect(replyHeading('incomplete', 'goal:reach')).toEqual({ said: 'not_yet', goals: true });
    expect(replyHeading('caught', 'status:caught')).toEqual({ said: 'not_yet', goals: true });
    expect(replyHeading('interrupted', 'blocked:no_wand')).toEqual({ said: 'not_yet', goals: true });
  });

  it('is said in each language', () => {
    initLanguage(spanish);
    expect(['failed', 'not_yet', 'given'].map((said) => headingText(said as 'failed'))).toEqual([
      'Tu programa ha fallado',
      'Todavía no lo has conseguido',
      'Este programa hay que arreglarlo',
    ]);
    initLanguage(english);
    expect(headingText('failed')).toBe('Your program has failed');
  });
});

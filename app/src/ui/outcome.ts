// What a run came to, said to the child: a card under the editor. An outcome
// is data; the card says it in the language of the moment. The card folds to its first
// words by a button at its corner, and the answer of another run comes unfolded (D363).
// A member an object lacks is answered with who has it, where the screen says (D378).
// The card says what the run came to and no more (D406): the game's sentence, what the
// code printed, and, where a lesson replies to the run (D380), a button that opens the
// reply in a window over the scene (cards.ts, replyWindow), whose heading says what the
// run was (D408). Where nothing replies, what is offered a child stuck is in the card:
// the lesson, the screen's help beside it, and the hint (D383, D385, D391).

import type { ReplyWords } from '../content/lessons';
import { searchWord } from '../editor/variables';
import { blockedText, toldText, toldWhole } from '../engine/words';
import { currentLanguage, t } from '../i18n';
import type { ErrorInfo, Explanation, PickedReply } from '../runtime/protocol';
import { element } from './dom';
import type { Elsewhere } from './elsewhere';
import { foldButton } from './fold';
import { withCode } from './words';

/** What a run came to. For a level played in several ways (D51), `won` is every way
 * won, and `way_won` a way won while another is not, which only ?debug's way shows;
 * `changed` says the run's way is not the one on the screen before it (D204). */
export type Outcome = (
  | { kind: 'won' }
  | { kind: 'way_won' }
  | {
      kind: 'incomplete';
      met: number;
      total: number;
      /** The first action that could not be done: its line, its reason, its thing's
       * kind, and for a spell not known, the spell. */
      blocked?: { line: number; reason: string; thing: string | null; spell?: string; things?: string[] };
      /** The wizard walked over a tile it had to stop on. */
      walkedOver?: boolean;
    }
  | { kind: 'too_many_ticks'; limit: number }
  | { kind: 'interrupted'; seconds: number }
  | { kind: 'caught' }
  | { kind: 'error'; error: ErrorInfo }
  | { kind: 'failed' }
) & {
  changed?: boolean;
  /** The game's advice for a run that did not win, said under the outcome's words
   * (D349): a find kept in no variable, a variable named by a word the level refuses. */
  advice?: Explanation;
  /** In a level whose own lessons reply, for a run that failed (D380): the lesson's reply,
   * the reply for a member another object has (D378), and what the run failed on. */
  reply?: PickedReply;
  replyElsewhere?: PickedReply;
  failure?: string;
};

/** An error explained by the world, in the child's words (D22); `own`, the level's own
 * words for what someone says (D264). */
export function explanationText(explanation: Explanation, own: Record<string, string> = {}): string {
  const p = explanation.params;
  const said = (() => {
    switch (explanation.kind) {
      case 'unknown_action':
        return t('error.unknown_action', p);
      case 'unknown_name':
        return t('error.unknown_name', p);
      // A search word written as a variable, in the child's words (D349).
      case 'search_word_kept':
        return t('error.search_word_kept', p);
      case 'search_word':
        return t('error.search_word', p);
      case 'read_only':
        return t('error.read_only', p);
      case 'no_new_attribute':
        return t('error.no_new_attribute', p);
      case 'not_called':
        return t('error.not_called', p);
      case 'unclosed':
        return t('error.unclosed', p);
      case 'missing_colon':
        return t('error.missing_colon', p);
      case 'indentation':
        return t('error.indentation', p);
      case 'syntax':
        return t('error.syntax', p);
      case 'arguments':
        return t('error.arguments', p);
      case 'no_knot':
        return t('error.no_knot', p);
      case 'no_landing':
        return t('error.no_landing', p);
      case 'ring_rim':
        return t('error.ring_rim', p);
      case 'index_range':
        return t('error.index_range', p);
      case 'index_range_unknown':
        return t('error.index_range_unknown', p);
      case 'no_such_module':
        return t('error.no_such_module', p);
      // A class of the child's, its objects and its methods (D271).
      case 'missing_self':
        return p.name === '__init__' ? t('error.missing_self', p) : t('error.missing_self_method', p);
      case 'no_attribute':
        return t('error.no_attribute', p);
      case 'object_arguments':
        return /^[A-Z]/.test(String(p.name)) ? t('error.object_arguments', p) : t('error.method_arguments', p);
      case 'no_such_method':
        return t('error.no_such_method', p);
      // What the first year does not allow, in Orla's or the book's words (D261).
      case 'other_attribute':
      case 'other_method':
      case 'other_name':
      case 'go_to_not_yet':
      case 'not_a_familiar':
      case 'class_changed':
      case 'kind_kept':
      case 'name_letters':
      case 'name_long':
      case 'name_taken':
      case 'one_familiar':
      case 'two_familiars':
      case 'one_class':
      case 'too_soon':
        // Said in pieces on the scene, read whole on the card (D274).
        return toldWhole(toldText({ ...p, key: explanation.kind }, own));
      default:
        return t('error.other', p);
    }
  })();
  return 'suggestion' in p ? `${said} ${t('error.suggestion', p)}` : said;
}

/** Who has a member the program asked of an object that lacks it, as the screen
 * answers it (D378); null where it knows of no owner. */
export type ElsewhereOf = (object: string, name: string) => Elsewhere | null;

/** Who has the member an error's answer is about (D378): for a member an object lacks
 * (`unknown_action`, `no_attribute`) said with its object and name, what `elsewhere`
 * answers; null for any other answer, and with no `elsewhere`. */
export function answeredElsewhere(explanation: Explanation, elsewhere?: ElsewhereOf): Elsewhere | null {
  const { object, name } = explanation.params;
  if (!elsewhere || (explanation.kind !== 'unknown_action' && explanation.kind !== 'no_attribute')) return null;
  return typeof object === 'string' && typeof name === 'string' ? elsewhere(object, name) : null;
}

/** The lesson's reply a card shows for an outcome (D380), and what the run failed on
 * (D383): the reply for a member another object has in place of the run's, and its
 * failure, where the card answers the error with who has the member (D378). */
export function shownReply(
  outcome: Outcome,
  elsewhere?: ElsewhereOf,
): { reply: PickedReply | null; failure: string | null } {
  const explanation = outcome.kind === 'error' ? outcome.error.explanation : null;
  const other = outcome.replyElsewhere;
  if (other && explanation && answeredElsewhere(explanation, elsewhere) !== null) {
    return { reply: other, failure: replyKey(other) };
  }
  return { reply: outcome.reply ?? null, failure: outcome.failure ?? null };
}

/** A reply as the saved game names it, `<lesson>/<id>`. */
export function replyKey(reply: PickedReply): string {
  return `${reply.lesson}/${reply.id}`;
}

/** What a reply's window says the run was (D408), and whether it lights the goals' box
 * beside itself and the answer: the given program of a level to fix, run as given, asked
 * first, since such a run is not the child's program failing; a run stopped by an error or
 * by too many steps, a program that failed; any other, a level not won yet, whose answer
 * counts the goals. */
export function replyHeading(kind: Outcome['kind'], by: string): { said: 'given' | 'failed' | 'not_yet'; goals: boolean } {
  if (by.startsWith('new:fix_unchanged')) return { said: 'given', goals: false };
  if (kind === 'error' || kind === 'too_many_ticks') return { said: 'failed', goals: false };
  return { said: 'not_yet', goals: true };
}

/** A reply's window's heading in the language of the moment. */
export function headingText(said: ReturnType<typeof replyHeading>['said']): string {
  switch (said) {
    case 'given':
      return t('reply.given');
    case 'failed':
      return t('reply.failed');
    default:
      return t('reply.not_yet');
  }
}

/** The owner's sentence (D378): what was tried on what, and where that member is, the
 * names of Tienes, then each list's elements, then what a search word finds; and, where
 * none of them is in the program yet, to find it and keep it first. */
function elsewhereText(explanation: Explanation, found: Elsewhere): string {
  const owners = [
    ...found.have.map((name) => `\`${name}\``),
    ...found.lists.map((list) => t('error.owner_each', { list })),
    ...found.toFind.map((kind) => t('error.owner_found', { word: searchWord(kind) })),
  ];
  const { object, name } = explanation.params as { object: string; name: string };
  const params = { name, object, owners: new Intl.ListFormat(currentLanguage(), { type: 'conjunction' }).format(owners) };
  const said = found.kind === 'action' ? t('error.method_elsewhere', params) : t('error.attribute_elsewhere', params);
  return found.have.length === 0 && found.lists.length === 0 ? `${said} ${t('error.find_it_first')}` : said;
}

/** The game's advice in the child's words (D349). */
export function adviceText(advice: Explanation): string {
  switch (advice.kind) {
    case 'found_not_kept':
      return t('error.found_not_kept', advice.params);
    case 'variable_not_own':
      return t('outcome.variable_not_own', advice.params);
    default:
      return '';
  }
}

/** What the card says: first, when the run's way is not the one on the screen before
 * it, the level's words for what is different this time, on a line of their own
 * (D204); last, on a line of its own, the game's advice (D349). A member an object lacks
 * is said with who has it where `elsewhere` knows (D378). */
export function outcomeText(
  outcome: Outcome,
  different?: string,
  own: Record<string, string> = {},
  elsewhere?: ElsewhereOf,
): string {
  const said = outcomeWords(outcome, own, elsewhere);
  const advised = outcome.advice ? adviceText(outcome.advice) : '';
  const words = advised ? `${said}\n${advised}` : said;
  return outcome.changed && different ? `${different}\n${words}` : words;
}

function outcomeWords(outcome: Outcome, own: Record<string, string> = {}, elsewhere?: ElsewhereOf): string {
  switch (outcome.kind) {
    case 'won':
      return t('outcome.won');
    case 'way_won':
      return t('outcome.way_won');
    case 'incomplete': {
      const lines = [t('outcome.incomplete', { n: outcome.met, total: outcome.total })];
      // A goal is stopped at, not walked over.
      if (outcome.walkedOver) lines.push(t('outcome.walked_over'));
      // Why something could not be done, the first time it happened (D28).
      if (outcome.blocked) {
        const { line, reason, thing, spell, things } = outcome.blocked;
        const why = blockedText(reason, thing, { spell, things });
        lines.push(t('outcome.blocked', { line, reason: why }));
      }
      return lines.join('\n');
    }
    case 'too_many_ticks':
      return t('outcome.too_many_ticks', { limit: outcome.limit });
    case 'interrupted':
      return t('outcome.interrupted', { seconds: outcome.seconds });
    case 'caught':
      return t('outcome.caught');
    case 'error': {
      const { type, message, line, explanation } = outcome.error;
      if (explanation) {
        const found = answeredElsewhere(explanation, elsewhere);
        const text = found ? elsewhereText(explanation, found) : explanationText(explanation, own);
        return line != null ? `${text}${t('error.line', { line })}` : text;
      }
      return line != null
        ? t('outcome.error', { type, message, line })
        : t('outcome.error_no_line', { type, message });
    }
    case 'failed':
      return t('level.failed');
  }
}

export interface OutcomeCard {
  node: HTMLElement;
  /** Says what the run came to, and what the child's code printed, if anything. Another
   * outcome than the one shown comes unfolded; the same one, drawn again in another
   * language, keeps its fold (D363). */
  show(outcome: Outcome, printed?: string): void;
  hide(): void;
  /** What the card says now, or null while it is hidden. */
  readonly current: Outcome | null;
  /** Whether the card is folded to its first words (D363). */
  readonly folded: boolean;
  /** What the card offers a child stuck (D383, D391): the lesson, at its address, the
   * screen's help beside it, which `screen` opens, and the hint where `hint` says; null for
   * nothing. Drawn while the run shown brings no reply, whose window offers it instead
   * (D406); kept until the card is hidden. */
  offer(stuck: StuckOffer | null): void;
  /** The reply of the run shown with its words, once they are found; null where the run
   * brings none, or its words are not found (D406). */
  readonly replied: Promise<ShownReply | null>;
}

/** A lesson's reply as its window shows it (D380, D406): the run it answers, the reply the
 * world picked, its words and its lesson's title in the language of the moment, and the
 * address of the lesson's page it comes from, which comes back to the level. */
export interface ShownReply {
  outcome: Outcome;
  reply: PickedReply;
  words: ReplyWords;
  lesson: string;
  read: string;
}

/** What the card offers a child stuck: the lesson's address, what opens the screen's help,
 * and whether the hint is offered too. */
export interface StuckOffer {
  lesson: string;
  screen: () => void;
  hint: boolean;
}

/** What the card needs to offer a lesson's reply (D380, D406): the words of a lesson's
 * replies in the language of the moment, the lesson's title in it, the level the reply's
 * link comes back to, and what opens the reply's window. */
export interface ReplyParts {
  words: (lesson: string) => Promise<Record<string, ReplyWords> | null>;
  title: (lesson: string) => string;
  level: string;
  open: (shown: ShownReply) => void;
}

/** The card; `different` gives the level's words for what is different this time, in
 * the language of the moment (D204), `elsewhere` who has a member an object lacks
 * (D378), and `replies` what the button to a lesson's reply's window needs, in a level
 * whose lessons reply (D380, D406). */
export function outcomeCard(
  different: () => string | undefined = () => undefined,
  own: () => Record<string, string> = () => ({}),
  elsewhere?: ElsewhereOf,
  replies?: ReplyParts,
): OutcomeCard {
  const text = element('p', { className: 'outcome-text' });
  // Python that could not start needs the page loaded again.
  const reload = element('button', { id: 'reload', type: 'button', hidden: true });
  reload.addEventListener('click', () => location.reload());
  const printedLabel = element('p', { className: 'printed-label' });
  const printedText = element('pre', { className: 'printed' });
  const printedBox = element('div', { className: 'outcome-printed', hidden: true }, [printedLabel, printedText]);
  // Folded, the card is its words on one line, cut with an ellipsis, and what the code
  // printed is not shown (D363).
  let folded = false;
  const fold = foldButton(
    'outcome-fold',
    { fold: () => t('level.answer_fold'), unfold: () => t('level.answer_unfold') },
    () => setFolded(!folded),
  );
  const node = element('section', { className: 'outcome', hidden: true }, [
    text,
    printedBox,
    reload,
    fold.node,
  ]);
  // The button that opens the lesson's reply in its window (D406): at the card's end while
  // the run shown brings a reply whose words are found; it folds with the card.
  const open = element('button', { id: 'reply-open', type: 'button', className: 'quiet-button small' });
  let shown: ShownReply | null = null;
  open.addEventListener('click', () => {
    if (shown) replies?.open(shown);
  });
  // Whether the run shown brings a reply, and whether its words are found: what is offered a
  // child stuck is drawn in the card where none is, the reply's window offering it otherwise.
  let replyState: 'none' | 'waiting' | 'found' = 'none';
  let replied: Promise<ShownReply | null> = Promise.resolve(null);
  // The words asked last: an answer whose words come after another's is not drawn.
  let replyAsked = 0;
  const askReply = (outcome: Outcome): Promise<ShownReply | null> => {
    const reply = replies ? shownReply(outcome, elsewhere).reply : null;
    const asked = ++replyAsked;
    shown = null;
    if (open.parentNode) open.remove();
    if (!reply || !replies) {
      replyState = 'none';
      return Promise.resolve(null);
    }
    replyState = 'waiting';
    return replies.words(reply.lesson).then((words) => {
      const said = words?.[reply.id];
      if (asked !== replyAsked || current !== outcome) return null;
      if (!said) {
        replyState = 'none';
        drawOffer();
        return null;
      }
      replyState = 'found';
      shown = {
        outcome,
        reply,
        words: said,
        lesson: replies.title(reply.lesson),
        read: `#lesson/${reply.lesson}/page/${reply.page}/from/${replies.level}`,
      };
      open.textContent = t('reply.open');
      node.insertBefore(open, reload);
      return shown;
    });
  };
  // What is offered a child stuck (D383, D391), where the run brings no reply: the lesson,
  // the screen's help beside it, and the hint; a part of the card, which folds with it.
  const stuckBox = element('div', { id: 'outcome-stuck', className: 'outcome-stuck' });
  let offered: StuckOffer | null = null;
  const drawOffer = () => {
    if (!offered || replyState !== 'none') {
      if (stuckBox.parentNode) stuckBox.remove();
      return;
    }
    const screen = element('button', { id: 'stuck-screen', type: 'button' }, [t('stuck.screen')]);
    screen.addEventListener('click', offered.screen);
    stuckBox.replaceChildren(
      element('a', { id: 'stuck-lesson', href: offered.lesson }, [t('stuck.lesson')]),
      screen,
      ...(offered.hint ? [element('p', { id: 'stuck-hint' }, withCode(t('stuck.hint')))] : []),
    );
    node.insertBefore(stuckBox, reload);
  };
  const setFolded = (to: boolean) => {
    folded = to;
    node.classList.toggle('folded', to);
    fold.show(to);
  };
  // A click on the folded card, anywhere on it, unfolds it; on the unfolded card only its
  // button folds it, so that its words can be selected.
  node.addEventListener('click', (event) => {
    if (folded && !(event.target instanceof Element && event.target.closest('.fold'))) setFolded(false);
  });
  let lastPrinted = '';
  node.setAttribute('role', 'status');
  let current: Outcome | null = null;
  return {
    node,
    show(outcome, printed = lastPrinted) {
      // Python that could not start does not fold: its button to load the page again
      // stays in sight.
      const foldable = outcome.kind !== 'failed';
      if (outcome !== current || !foldable) folded = false;
      current = outcome;
      lastPrinted = printed;
      text.replaceChildren(...withCode(outcomeText(outcome, different(), own(), elsewhere)));
      printedLabel.textContent = t('outcome.printed');
      printedText.textContent = printed.replace(/\n$/, '');
      printedBox.hidden = printed === '';
      reload.textContent = t('level.reload');
      reload.hidden = outcome.kind !== 'failed';
      fold.node.hidden = !foldable;
      setFolded(folded);
      node.dataset.kind = outcome.kind;
      node.hidden = false;
      replied = askReply(outcome);
      drawOffer();
    },
    hide() {
      current = null;
      lastPrinted = '';
      node.hidden = true;
      delete node.dataset.kind;
      replyAsked += 1;
      replyState = 'none';
      replied = Promise.resolve(null);
      shown = null;
      if (open.parentNode) open.remove();
      offered = null;
      drawOffer();
    },
    offer(stuck) {
      offered = stuck;
      drawOffer();
    },
    get current() {
      return current;
    },
    get folded() {
      return folded;
    },
    get replied() {
      return replied;
    },
  };
}

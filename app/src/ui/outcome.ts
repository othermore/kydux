// What a run came to, said to the child: a card under the editor. An outcome
// is data; the card says it in the language of the moment. The card folds to its first
// words by a button at its corner, and the answer of another run comes unfolded (D363).
// A member an object lacks is answered with who has it, where the screen says (D378).
// Under the game's own sentence, a failed run's lesson's reply, in a box of its own with
// its fold, the lesson's name and a link to the lesson's page (D380); under it, what is
// offered a child stuck: the lesson, and the hint (D383, D385).

import { marked } from 'marked';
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
   * language, keeps its fold (D363). The lesson's reply comes folded where `replyFolded`
   * says so, the same outcome's keeping the fold it has (D380). */
  show(outcome: Outcome, printed?: string, replyFolded?: boolean): void;
  hide(): void;
  /** What the card says now, or null while it is hidden. */
  readonly current: Outcome | null;
  /** Whether the card is folded to its first words (D363). */
  readonly folded: boolean;
  /** What the card offers a child stuck (D383): the lesson, at its address, and the hint
   * where `hint` says; null for nothing. Kept until the card is hidden. */
  offer(stuck: { lesson: string; hint: boolean } | null): void;
}

/** What the card needs to show a lesson's reply (D380): the words of a lesson's replies
 * in the language of the moment, the lesson's title in it, and the level the reply's link
 * comes back to. */
export interface ReplyParts {
  words: (lesson: string) => Promise<Record<string, ReplyWords> | null>;
  title: (lesson: string) => string;
  level: string;
}

/** The card; `different` gives the level's words for what is different this time, in
 * the language of the moment (D204), `elsewhere` who has a member an object lacks
 * (D378), and `replies` what a lesson's reply needs, in a level whose lessons reply
 * (D380). */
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
  // The lesson's reply (D380): in the card only while a reply is shown, under what the
  // code printed; folded, its lesson and its title on one line, a click unfolding it.
  const replyBox = element('div', { id: 'outcome-reply', className: 'outcome-reply' });
  let replyFolded = false;
  const replyFold = foldButton(
    'reply-fold',
    { fold: () => t('reply.fold'), unfold: () => t('reply.unfold') },
    () => setReplyFolded(!replyFolded),
  );
  const setReplyFolded = (to: boolean) => {
    replyFolded = to;
    replyBox.classList.toggle('folded', to);
    replyFold.show(to);
  };
  replyBox.addEventListener('click', (event) => {
    if (replyFolded && !(event.target instanceof Element && event.target.closest('.fold'))) setReplyFolded(false);
  });
  // The words asked last: an answer whose words come after another's is not drawn.
  let replyAsked = 0;
  const showReply = (outcome: Outcome) => {
    const reply = replies ? shownReply(outcome, elsewhere).reply : null;
    const asked = ++replyAsked;
    if (!reply || !replies) {
      if (replyBox.parentNode) replyBox.remove();
      return;
    }
    void replies.words(reply.lesson).then((words) => {
      const said = words?.[reply.id];
      if (asked !== replyAsked || current !== outcome) return;
      if (!said) {
        replyBox.remove();
        return;
      }
      const parts: HTMLElement[] = [
        element('p', { className: 'reply-from' }, [t('reply.from', { lesson: replies.title(reply.lesson) })]),
        element('p', { className: 'reply-title' }, [said.title]),
      ];
      // The text and the line after the code are Markdown, as a lesson's page is; the
      // project's own, with no HTML in them (a content check refuses it).
      const textBox = element('div', { className: 'reply-text' });
      textBox.innerHTML = marked.parse(said.text, { async: false });
      parts.push(textBox);
      if (said.code !== undefined) {
        parts.push(element('pre', { className: 'reply-code' }, [element('code', {}, [said.code])]));
        if (said.after !== undefined) {
          const after = element('p', { className: 'reply-after' });
          after.innerHTML = marked.parseInline(said.after, { async: false });
          parts.push(after);
        }
      }
      const read = element(
        'a',
        { id: 'reply-read', href: `#lesson/${reply.lesson}/page/${reply.page}/from/${replies.level}` },
        [t('reply.read')],
      );
      replyBox.replaceChildren(...parts, read, replyFold.node);
      replyFold.show(replyFolded);
      node.insertBefore(replyBox, stuckBox.parentNode ? stuckBox : reload);
    });
  };
  // What is offered a child stuck (D383), under the reply: a part of the card, which
  // folds with it.
  const stuckBox = element('div', { id: 'outcome-stuck', className: 'outcome-stuck' });
  let offered: { lesson: string; hint: boolean } | null = null;
  const drawOffer = () => {
    if (!offered) {
      if (stuckBox.parentNode) stuckBox.remove();
      return;
    }
    stuckBox.replaceChildren(
      element('a', { id: 'stuck-lesson', href: offered.lesson }, [t('stuck.lesson')]),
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
    show(outcome, printed = lastPrinted, foldReply) {
      // Python that could not start does not fold: its button to load the page again
      // stays in sight.
      const foldable = outcome.kind !== 'failed';
      if (outcome !== current || !foldable) folded = false;
      // A reply comes as it is told to, the same answer's keeping its fold (D380).
      if (foldReply !== undefined) setReplyFolded(foldReply);
      else if (outcome !== current) setReplyFolded(false);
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
      showReply(outcome);
      drawOffer();
    },
    hide() {
      current = null;
      lastPrinted = '';
      node.hidden = true;
      delete node.dataset.kind;
      replyAsked += 1;
      if (replyBox.parentNode) replyBox.remove();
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
  };
}

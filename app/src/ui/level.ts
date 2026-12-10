// The level screen: the scene with the goals over its corner, the editor
// beside it with a handle between the two, Run, Stop, Restart and the speed,
// and the card saying how a run went. The editor keeps five lines of code over the
// hints' box and the card, which fold to one line each, and the line that runs and the
// line an answer names stay in its sight (D363, D366). It is a view of a RunController (D29):
// it makes the DOM once, renders every snapshot the controller gives, and
// each button calls the controller. The start card opens the level every time its
// screen opens (D248), after the screen's guide the first time the first level opens
// (D258). The card comes with no sound where the run's end sounded as its
// playback ended, and with its sound where there was no playback (D247). A lesson's
// reply to a failed run opens in a window over the scene, the screen dimmed but the window
// and the answer (D406): by itself at a reply it has not opened with yet and at each third
// run in a row that fails the same way, after the guide, which comes first (D407).

import * as analytics from '../analytics/analytics';
import { checkedFamiliar, familiarTable, isPractice, keptAfter, withFamiliar } from '../content/familiar';
import { itemHash } from '../content/course';
import { type LoadedLevel, loadLevelText } from '../content/levels';
import { loadReplies } from '../content/lessons';
import type { Editor, EditorOptions } from '../editor/editor';
import { readVariables } from '../editor/variables';
import { debugging } from '../engine/debugging';
import { carriedKinds } from '../engine/layout';
import type { Speed } from '../engine/playback';
import { type Look, lookOf } from '../engine/looks';
import type { SceneHandle } from '../engine/scene';
import { characterName, currentLanguage, t } from '../i18n';
import * as progress from '../progress/progress';
import { DEFAULT_SETTINGS, LATER_KEYS, SPLIT_MAX, SPLIT_MIN } from '../progress/store';
import type { Runtime, RuntimeStatus } from '../runtime/runtime';
import { onPlayed, play } from '../engine/sfx';
import { type Card, replyWindow, startCard, winCard } from './cards';
import { RunController, type RunSnapshot } from './controller';
import {
  FIRST_STEPS,
  type Guide,
  type GuideStep,
  type GuideText,
  helpSteps,
  laterGuidesOff,
  laterStepsDue,
  NAME_KINDS,
  openGuide,
  shade,
} from './guide';
import { judge, type Verdict } from './stars';
import { lostAt, stuckAfter, stuckOffer, windowOpens } from './stuck';
import { zoomBox } from './zoom';
import { element } from './dom';
import { membersElsewhere } from './elsewhere';
import { type GoalsPanel, type GoalsShape, goalsPanel, takeShape } from './goals';
import { clampSplit, setSplit, splitAt } from './look';
import { type Asked, ask } from './ask';
import { offered } from './complete';
import { foldButton } from './fold';
import { type ButtonIcon, buttonIcon } from './icons';
import { type GivenChip, programLists, type ProgramLists } from './lists';
import { type ApiTable, familiarVar, heldObjects, notebookEntries, notebookPanel } from './notebook';
import {
  answeredElsewhere,
  type ElsewhereOf,
  type Outcome,
  type OutcomeCard,
  outcomeCard,
  replyHeading,
  replyKey,
  type ShownReply,
  shownReply,
  type StuckOffer,
} from './outcome';
import { openPlan, type PlanWindow } from './plan';
import { portraitOf } from './portraits';
import { withCode } from './words';
import type { Screen } from './screen';

const SPEEDS: Speed[] = [1, 2, 4];
/** How long after the last key the program is kept (D351). */
const KEEP_AFTER = 1000;
/** How long the goals box stays open before the page folds it, where both its shapes
 * cover something (D227). */
const FOLD_AFTER = 3000;
/** The kinds of a run that ended and did not win, which open the later steps of the
 * screen's guide (D376); a run that won, and Python that did not start, open none. */
const FAILED_RUNS: readonly string[] = ['incomplete', 'too_many_ticks', 'interrupted', 'caught', 'error'];

export interface LevelScreen {
  node: HTMLElement;
  /** Starts the scene; called once the node is in the page, which the scene measures. */
  mount(): void;
  /** Draws every word again in the language now set. */
  relabel(): Promise<void>;
  destroy(): void;
}

export interface LevelScreenParts {
  runtime: Runtime;
  loaded: LoadedLevel;
  /** The course's item after this level, `lesson:<id>` or `level:<id>`, or null after
   * the last. */
  next: string | null;
  /** The level's number in its chapter, in words and in the language now set
   * (*Practice 4*, D56), or none. */
  label?: () => string | undefined;
  /** What the child can type, for the notebook and the editor's completion. */
  table: ApiTable;
  /** Made by the caller, so that Phaser and CodeMirror load on their own. */
  createEditor: (parent: HTMLElement, options: EditorOptions) => Editor;
  startScene: (
    parent: HTMLElement,
    level: LoadedLevel['level'],
    look: Look,
    options?: { told?: Record<string, string> },
  ) => Promise<SceneHandle>;
  /** The map over the level (D71): made once its data is loaded, given how to close
   * it and where a stop chosen goes. */
  openMap?: () => Promise<(overlay: { onClose: () => void; onGo: (hash: string) => void }) => Screen>;
  /** The address of the last lesson before the level, read again from here (D71). */
  lesson?: string;
  /** A lesson's title in the language now set, which a lesson's reply names (D380). */
  lessonTitle?: (lesson: string) => string;
  /** The screen's guide's words (D68). */
  loadGuide?: () => Promise<GuideText>;
  /** Whether the level is the course's first, which opens the first guide the first time
   * it is played and whose start card, once the guide has been seen, offers it again
   * (D248). */
  first: boolean;
}

/** The variables a level gives, green in Tienes (D346): `wizard`; each other variable of
 * the program's start with an entry of the notebook, a door's with its kind; each actor
 * a give goal names; the living familiar. */
export function givenChips(loaded: LoadedLevel, table: ApiTable): GivenChip[] {
  const level = loaded.level;
  const entries = new Set(notebookEntries(level, table, loaded.course).map((entry) => entry.object));
  const kinds = new Map(((level.things as { id: string; kind: string }[] | undefined) ?? []).map((t) => [t.id, t.kind]));
  const look = progress.wizard()?.look;
  // Someone's chip shows their face: the wizard's as the child made it, an actor's own.
  const face = (who: string) => portraitOf(who, look);
  const wizard = face('wizard');
  const chips: GivenChip[] = [wizard ? { name: 'wizard', figure: wizard } : { name: 'wizard' }];
  const add = (chip: GivenChip) => {
    if (!chips.some((one) => one.name === chip.name)) chips.push(chip);
  };
  const actors = new Set(((level.actors as { id: string }[] | undefined) ?? []).map((actor) => actor.id));
  const person = (name: string): GivenChip => {
    const figure = actors.has(name) ? face(name) : null;
    return figure ? { name, figure } : { name };
  };
  for (const object of heldObjects(level, table)) {
    if (object.name === 'wizard' || object.role === 'familiar' || !entries.has(object.name)) continue;
    const kind = kinds.get(object.name);
    add(kind ? { name: object.name, thing: kind } : person(object.name));
  }
  for (const goal of (level.goals as { kind?: string; to?: unknown }[] | undefined) ?? []) {
    if (goal.kind === 'give' && typeof goal.to === 'string') add(person(goal.to));
  }
  const block = level.familiar as { stage?: string; living?: unknown } | undefined;
  if (block?.stage === 'living' && block.living) add({ name: familiarVar(level) });
  return chips;
}

export function levelScreen(parts: LevelScreenParts): LevelScreen {
  const { runtime, loaded } = parts;
  let text = loaded.text;
  const controller = new RunController({
    runtime,
    level: loaded,
    speed: progress.settings().speed,
  });
  const kept = progress.levelProgress(loaded.id);

  // The words that change with the language, each with how to say it.
  const labels: [HTMLElement, () => string][] = [];
  const labelled = <T extends HTMLElement>(node: T, say: () => string): T => {
    labels.push([node, say]);
    node.textContent = say();
    return node;
  };

  const title = labelled(element('h2', { className: 'level-title' }), () => text.title);
  const about = element('button', { id: 'about', type: 'button', className: 'about' }, ['?']);
  const toMap = labelled(element('a', { id: 'level-map', className: 'quiet-button small', href: '#map' }), () =>
    t('map.open_map'),
  );
  const toSettings = element('a', { id: 'level-settings', className: 'gear', href: '#settings' }, ['⚙']);
  const toLesson = parts.lesson
    ? [labelled(element('a', { id: 'level-lesson', className: 'quiet-button small', href: parts.lesson }), () =>
        t('level.lesson'),
      )]
    : [];
  const number = parts.label?.()
    ? [labelled(element('span', { id: 'level-number', className: 'item-number' }), () => parts.label?.() ?? '')]
    : [];
  // The heading in two lines held close (D360): the item's label, the lesson and the map,
  // and the gear apart at the line's right end; under them the title and its ?.
  const heading = element('div', { className: 'level-heading' }, [
    element('div', { className: 'level-heading-top' }, [...number, ...toLesson, toMap, toSettings]),
    element('div', { className: 'level-heading-title' }, [title, about]),
  ]);
  // A fix or an improve level says on its start card what is to be done (D56).
  const kind = typeof loaded.level.kind === 'string' ? loaded.level.kind : 'practice';
  const task = () => (kind === 'fix' || kind === 'improve' ? t(`level.kind_${kind}`) : undefined);
  const sceneParent = element('div', { id: 'scene', className: 'scene' });
  // The last sound played, for the tests, which cannot hear.
  onPlayed((name) => {
    sceneParent.dataset.sound = name;
  });
  const goalsSlot = element('div', { className: 'goals-slot' });
  const bonus = ((loaded.level.goals as { bonus?: boolean }[] | undefined) ?? []).map(
    (goal) => goal.bonus === true,
  );
  const goalTexts = () => text.goals.map((g, index) => ({ text: g, bonus: bonus[index] }));
  // The goals box says a goal's short form where the level gives one (D362).
  const boxGoals = () => text.goals.map((g, index) => ({ text: text.goals_short?.[index] || g, bonus: bonus[index] }));
  let goals: GoalsPanel = goalsPanel(boxGoals());
  goalsSlot.append(goals.node);
  // The goals box's shape, taken once in the level's visit, and whether it is to fold, or
  // was folded, by itself (D227).
  let goalsShape: GoalsShape | null = null;
  let foldPending = false;
  let foldedByPage = false;
  let foldTimer: ReturnType<typeof setTimeout> | null = null;
  // The screen's guide awaited or shown (D258): nothing is run, and the goals box does
  // not fold, until the start card after it is closed.
  let guiding = false;
  // The level shown: the scene has drawn the level's start and the goals box is shown in
  // its shape (D227); what waits for that (the guide, D258) goes on then.
  let levelShown = false;
  let whenShown: (() => void) | null = null;
  const status = element('p', { id: 'status', className: 'status' });
  // A level played in several ways (D51): the child is told only what may differ at
  // each run (D204); under ?debug, after a run, a select of the ways' ids plays back
  // the way the tester picks.
  const testing = debugging();
  const waySelect = element('select', { id: 'way' });
  const wayLabel = labelled(element('span', { className: 'way-label' }), () => t('level.way_label'));
  const wayBox = element('label', { className: 'way', hidden: true }, [wayLabel, ' ', waySelect]);
  waySelect.addEventListener('change', () => controller.showWay(waySelect.value));
  let shownWays = '';
  const renderWays = (snapshot: RunSnapshot, force: boolean) => {
    wayBox.hidden = !testing || snapshot.ways.length === 0;
    const key = snapshot.ways.join(',');
    if (force || key !== shownWays) {
      waySelect.replaceChildren(
        ...snapshot.ways.map((id) => element('option', { value: id }, [id])),
      );
      shownWays = key;
    }
    if (snapshot.way !== null) waySelect.value = snapshot.way;
  };
  const timeline = element('input', {
    id: 'timeline',
    type: 'range',
    min: '0',
    max: '0',
    value: '0',
    step: '1',
    className: 'timeline',
    disabled: true,
  });
  timeline.setAttribute('aria-label', t('level.timeline'));

  const editorParent = element('div', { className: 'editor' });
  // The buttons under the editor (D351): each with its picture before its word.
  const pictured = (id: string, icon: ButtonIcon, say: () => string) => {
    const word = labelled(element('span', { className: 'button-word' }), say);
    return element('button', { id, type: 'button', className: 'pictured' }, [buttonIcon(icon), word]);
  };
  const run = pictured('run', 'run', () => t('level.run'));
  const stopWord = element('span', { className: 'button-word' }, [t('level.stop')]);
  const stop = element('button', { id: 'stop', type: 'button', className: 'pictured' }, [buttonIcon('stop'), stopWord]);
  const restart = pictured('restart', 'restart', () => t('level.restart'));
  const original = pictured('original', 'original', () => t('level.original_code'));
  const hint = pictured('hint', 'hint', () => t('level.hint'));
  const notebookButton = pictured('notebook-open', 'notebook', () => t('notebook.open'));
  // In the tester's mode, a button writes the level's solution in the editor, a button
  // as the others of its row: the solution packed apart for it (pack-world.mjs), or on
  // the development server read from content/ (vite.config.ts). The published game
  // holds no solution (D333) and has no tester's mode (D335).
  const solution = debugging() ? [pictured('debug-solution', 'solution', () => t('debug.solution'))] : [];
  // The lists over the editor, made after the notebook, which reads them.
  let listed: ProgramLists | null = null;
  const notebook = notebookPanel(
    loaded.level,
    parts.table,
    (example) => {
      editor.insertLine(example);
    },
    loaded.course,
    // What the code keeps, as the lists over the editor read it (D347), once they are made.
    () => (listed ? { declared: listed.declared, toFind: listed.toFind } : undefined),
  );
  notebookButton.addEventListener('click', () => {
    notebook.toggle();
    notebookButton.setAttribute('aria-expanded', String(notebook.open));
  });
  notebookButton.setAttribute('aria-controls', 'notebook');
  notebookButton.setAttribute('aria-expanded', 'false');
  // The hints' box (D363): the hints in a list of their own, which scrolls inside the box
  // on a wide page while the fold's button stays at the box's corner; folded, a line in
  // the list's place says how many are taken.
  const hintsList = element('div', { className: 'hints-list' });
  let hintsFolded = false;
  const hintsFold = foldButton(
    'hints-fold',
    { fold: () => t('level.hints_fold'), unfold: () => t('level.hints_unfold') },
    () => foldHints(!hintsFolded),
  );
  const hintsBox = element('section', { className: 'hints', hidden: true }, [hintsList, hintsFold.node]);
  hintsBox.setAttribute('aria-live', 'polite');
  const hintsLine = element('p', { className: 'hints-folded' });
  const speed = element('select', { id: 'speed' });
  for (const value of SPEEDS) {
    speed.append(element('option', { value: String(value) }, [`${value}×`]));
  }
  speed.value = String(progress.settings().speed);
  const speedLabel = labelled(element('span', { className: 'speed-label' }), () =>
    t('level.speed'),
  );
  // The code of the last run, which its answer is about.
  let ranCode: string | null = null;
  // Who has a member an object lacks, among what the two lists over the editor hold for
  // the code that ran (D378).
  const elsewhere: ElsewhereOf = (object, name) =>
    membersElsewhere(loaded.level, parts.table, readVariables(ranCode ?? editor.getDoc(), loaded.level), object, name);
  // The card words a stop with the level's own words for it, as the scene does (D264),
  // and answers a member an object lacks with who has it (D378).
  // A level whose own lessons reply offers a failed run's reply in its window (D380, D406),
  // the replies' words fetched when first needed.
  const card: OutcomeCard = outcomeCard(
    () => text.changed,
    () => text.told ?? {},
    elsewhere,
    loaded.level.replies
      ? {
          words: (lesson) => loadReplies(lesson, currentLanguage()),
          title: (lesson) => parts.lessonTitle?.(lesson) ?? lesson,
          level: loaded.id,
          open: (shown) => openReply(shown),
        }
      : undefined,
  );

  // The camera's zoom, and Find my wizard (zoom.ts).
  const zoom = zoomBox(sceneParent);

  // The notebook opens over the scene, beside the editor, so that an example
  // clicked lands where the child can see it.
  // What the scene shows while the level starts again before a run (D75): a
  // spinner, its words only for a screen reader.
  const restartNote = element('div', { id: 'restart-note', className: 'restart-note', hidden: true }, [
    element('span', { className: 'restart-spinner' }),
  ]);
  restartNote.setAttribute('role', 'status');
  restartNote.setAttribute('aria-label', t('level.starting_again'));
  const sceneFrame = element('div', { className: 'scene-frame' }, [
    sceneParent,
    restartNote,
    goalsSlot,
    zoom.node,
    notebook.node,
  ]);
  const handle = element('div', { id: 'split', className: 'split-handle', tabIndex: 0 });
  handle.setAttribute('role', 'separator');
  handle.setAttribute('aria-orientation', 'vertical');
  handle.setAttribute('aria-valuemin', String(Math.round(SPLIT_MIN * 100)));
  handle.setAttribute('aria-valuemax', String(Math.round(SPLIT_MAX * 100)));
  // The lists of what the program has and what is to find, over the editor of every
  // level (D346); a chip pressed writes its word in the program (D375).
  const lists: ProgramLists = programLists({
    level: loaded.level,
    given: givenChips(loaded, parts.table),
    onWrite: (word, back) => editor.insertWord(word, back),
    onRead: () => notebook.refresh(),
  });
  listed = lists;
  const node = element('div', { className: 'level-screen' }, [
    element('section', { className: 'stage' }, [
      heading,
      sceneFrame,
      timeline,
      ...(testing ? [wayBox] : []),
      status,
    ]),
    handle,
    element('section', { className: 'workbench' }, [
      lists.node,
      editorParent,
      // Two rows (D351): the program's, Run, Restart, Stop and Original; then the
      // notebook, the hint and the speed.
      element('div', { className: 'buttons' }, [
        element('div', { className: 'button-row', id: 'program-buttons' }, [run, restart, stop, original]),
        element('div', { className: 'button-row', id: 'help-buttons' }, [
          notebookButton,
          hint,
          ...solution,
          element('label', { className: 'speed' }, [speedLabel, ' ', speed]),
        ]),
      ]),
      hintsBox,
      card.node,
    ]),
  ]);

  // The editor opens on the kept program when it is this level's, and on its starting
  // code otherwise (D351); what the child types is kept by itself, a second after the last
  // key and at once when the screen is left or the page hidden, and the starting code,
  // while untouched, follows the language.
  const program = progress.keptProgram(loaded.id);
  let typed = program !== null && program !== text.starting_code;
  let keepTimer: ReturnType<typeof setTimeout> | null = null;
  const keep = () => {
    if (keepTimer !== null) clearTimeout(keepTimer);
    keepTimer = null;
    progress.keepProgram(loaded.id, editor.getDoc(), text.starting_code);
  };
  // After the name of something the child's code holds and a dot, the editor offers what
  // the level teaches of it, with the notebook's words: a variable the level gives, a
  // variable the code keeps a found thing in, the familiar by the variable it was born
  // into (D348); nothing for a name alone, a list or a search word, nothing before a dot
  // and nothing inside quotes or a comment.
  const editor = parts.createEditor(editorParent, {
    doc: program ?? text.starting_code,
    label: t('level.code_label'),
    complete: (context) => {
      const found = offered(context.state, context.pos, loaded.level, parts.table, loaded.course);
      return found ? { ...found, validFor: /^\w*$/ } : null;
    },
    onRun: () => runCode(),
    onChange: (doc) => {
      typed = doc !== text.starting_code;
      original.disabled = !typed;
      lists.changed(doc);
      if (keepTimer !== null) clearTimeout(keepTimer);
      keepTimer = setTimeout(keep, KEEP_AFTER);
    },
  });
  original.disabled = !typed;
  lists.show(editor.getDoc());
  const onHidden = () => {
    if (document.visibilityState === 'hidden') keep();
  };
  addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', onHidden);
  // Original (D351): the starting code back, the kept program dropped, a run stopped
  // and the scene as at the start, once the child says yes in the game's own dialog. The
  // screen asks one question at a time, this or leaving by the map (D364).
  let asked: Asked | null = null;
  original.addEventListener('click', () => {
    if (asked || !typed) return;
    asked = ask(
      document.body,
      { question: t('level.original_confirm'), yes: t('level.original_yes'), no: t('level.original_no') },
      (yes) => {
        asked = null;
        if (!yes) return;
        controller.restart();
        editor.setDoc(text.starting_code);
        progress.dropProgram(loaded.id);
        lists.show(text.starting_code);
        editor.focus();
      },
    );
  });

  const statusLine = (s: RuntimeStatus): string => {
    switch (s) {
      case 'loading':
        return t('level.loading');
      case 'ready':
        return t('level.ready', { version: runtime.info?.pythonVersion ?? '' });
      case 'running':
        return t('level.running');
      case 'restarting':
        return t('level.restarting');
      case 'failed':
        return t('level.failed');
      case 'stale':
        return t('level.stale_world');
    }
  };

  // The cards: the start card over the whole window (D228), in the screen's own node so
  // that it leaves with the screen; the win card over the scene, inside its frame.
  let shownCard: Card | null = null;
  const showCard = (card: Card) => {
    shownCard?.close();
    shownCard = card;
    (card.over === 'window' ? node : sceneFrame).append(card.node);
  };
  // The level's story, said by its speaker (D45): a name of the story's, through i18n.
  const speaker = typeof loaded.level.speaker === 'string' ? loaded.level.speaker : null;
  const said = (words: string | undefined) =>
    speaker && words
      ? { speaker: characterName(speaker), text: words, portrait: portraitOf(speaker, progress.wizard()?.look) }
      : undefined;
  // What the wizard holds from the start (D49), said with each thing's name.
  const carried = carriedKinds(loaded.level);
  const carrying = () =>
    carried.length > 0
      ? t('level.carrying', { things: carried.map((kind) => t(`things.${kind}`)).join(', ') })
      : undefined;
  // The start card says Start the first time it opens in this screen, and Continue when
  // the child opens it again with ?, or when it is drawn again in another language.
  let startOpened = false;
  let startAgain = false;
  // The card that opens after the guide's first showing, a card of a first opening,
  // does not offer the guide just seen; opened again, it does (D258).
  let guideJustSeen = false;
  // The screen's guide (D68), its `steps`, with the notebook opened for its step about it.
  // It opens once the level is shown, so that every step outlines a part that is there;
  // `done` is what its close does, and `unread` what words that cannot be read leave to
  // do. A guide that `may` not open once its words are read is left as one unread.
  let guide: Guide | null = null;
  const showGuide = (
    steps: readonly GuideStep[],
    done: () => void,
    unread: () => void = () => {},
    may: () => boolean = () => true,
  ) => {
    if (guiding || !parts.loadGuide) return;
    guiding = true;
    let openedNotebook = false;
    const setNotebook = (open: boolean) => {
      if (notebook.open !== open) notebook.toggle();
      notebookButton.setAttribute('aria-expanded', String(notebook.open));
    };
    // Words that cannot be read leave the level with no guide, which is still to be seen.
    const words = parts.loadGuide().catch(() => null);
    const open = () =>
      void words.then((text) => {
        if (destroyed || guide) return;
        if (!text || !may()) {
          guiding = false;
          unread();
          return;
        }
        if (startShown()) shownCard?.close();
        guide = openGuide(document.body, text, steps, {
          onStep: (key) => {
            // The first guide's step and the help's on the notebook show it open (D391).
            const aboutNotebook = key === 'notebook' || key === 'how';
            if (aboutNotebook && !notebook.open) {
              setNotebook(true);
              openedNotebook = true;
            } else if (!aboutNotebook && openedNotebook) {
              setNotebook(false);
              openedNotebook = false;
            }
          },
          onClose: () => {
            if (openedNotebook) setNotebook(false);
            guide = null;
            guiding = false;
            done();
          },
        });
      });
    if (levelShown) open();
    else whenShown = open;
  };
  // The first guide (D376), which gives way to what comes after it, the start card (D258):
  // where its words cannot be read, the card it was asked from stays, and where none is
  // open what comes after it opens.
  const showFirstGuide = (after: () => void) =>
    showGuide(
      FIRST_STEPS,
      () => {
        progress.markGuided();
        after();
      },
      () => {
        if (!startShown()) after();
      },
    );
  // The screen's help (D391), asked for from the answer's card by a child stuck: four
  // questions over the screen as it stands, the bar's only while the run shown can be
  // looked at. It opens each time it is asked, the specs' key aside, and never over a guide
  // that is up; closed, however it closes, the goals' later step is seen (D390).
  const showHelp = () =>
    showGuide(helpSteps(controller.snapshot.canSeek), () => {
      progress.markLaterSeen(['lost']);
      editor.focus();
      seeGoals();
    });
  const showStart = (redraw = false) => {
    if (!redraw) startAgain = startOpened;
    startOpened = true;
    showCard(
      startCard(
        {
          title: text.title,
          again: startAgain,
          label: parts.label?.(),
          task: task(),
          goals: goalTexts(),
          said: said(text.intro),
          carrying: carrying(),
          changes: text.changes,
          // Described again with a familiar living: practice, which keeps nothing (D265).
          practice: isPractice(loaded.level) ? t('familiar.practice') : undefined,
          // Show me the screen, on the first level's card once the guide has been seen
          // (D248): the guide, and the card again after it (D258).
          onGuide: parts.first && progress.guided() && !guideJustSeen ? () => showFirstGuide(() => showStart()) : undefined,
        },
        () => {
          guideJustSeen = false;
          // A staged trial that does not hold starts its seconds (D276).
          cardClosed = true;
          scene?.cardClosed();
          editor.focus();
          seeGoals();
        },
      ),
    );
  };
  // The child can see the goals box once its shape is taken, the start card closed and
  // the screen's guide over: three seconds after, a box to fold folds, unless the child
  // has used its heading (D227).
  const seeGoals = () => {
    if (!foldPending || foldTimer !== null || goalsShape === null || guiding) return;
    if (shownCard?.open && shownCard.over === 'window') return;
    foldTimer = setTimeout(() => {
      foldTimer = null;
      // The guide or a card opened meanwhile: the fold waits for its close (D258).
      if (guiding || (shownCard?.open && shownCard.over === 'window')) return;
      foldPending = false;
      if (destroyed || goals.touched) return;
      goals.fold();
      foldedByPage = true;
    }, FOLD_AFTER);
  };
  // A lesson's reply in its window over the scene (D406): the screen dimmed as the guide
  // dims it but the window, the answer and, for a level not won yet, the goals' box (D408);
  // what is offered a child stuck at this run is in it. A click on the dim closes it and
  // does nothing else. Closed, however it closes, the editor takes the keys and the line
  // the answer names is brought into its sight.
  const openReply = (shown: ShownReply) => {
    // The goals' box is lit where it is in sight: the notebook, open, lies over it.
    const goals = replyHeading(shown.outcome.kind, shown.reply.by).goals && !notebook.open;
    const lit = ['#reply-window', 'section.outcome', ...(goals ? ['.goals-slot'] : [])];
    const dimmed = shade();
    const layer = element('div', { className: 'reply-dim' }, [dimmed.svg, dimmed.spots]);
    const draw = () => dimmed.draw(lit);
    const sized = new ResizeObserver(draw);
    const opened = replyWindow({ shown, stuck: stuckShown, onScreen: showHelp }, () => {
      layer.remove();
      sized.disconnect();
      removeEventListener('resize', draw);
      removeEventListener('scroll', draw, true);
      if (destroyed) return;
      editor.focus();
      if (shownLines[1] !== null) editor.showLine(shownLines[1]);
    });
    layer.addEventListener('click', () => opened.close());
    // Beside a goals' box that is lit, the window lies at the scene's foot (D408).
    opened.node.classList.toggle('under-goals', goals);
    showCard(opened);
    node.append(layer);
    addEventListener('resize', draw);
    addEventListener('scroll', draw, true);
    for (const part of [opened.node.querySelector('.card'), card.node]) if (part) sized.observe(part);
    draw();
  };
  /** Whether a reply's window is open. */
  const replyOpen = () => Boolean(shownCard?.open && shownCard.node.querySelector('#reply-window'));
  /** Closes the reply's window where it is open: a run started, a restart, the map. */
  const closeReply = () => {
    if (replyOpen()) shownCard?.close();
  };
  const showWin = (verdict: Verdict, kept: number) =>
    showCard(
      winCard({
        verdict,
        kept,
        next: parts.next ? itemHash(parts.next) : null,
        onAgain: () => editor.focus(),
        onNext: (hash) => {
          location.hash = hash;
        },
        said: said(text.outro),
        learned: text.learned,
      }),
    );

  // A run, counted in the progress and in this visit: the first-try star asks
  // whether this visit's first run won (D57). A run that ended with no card, stopped by
  // the child, is not judged, and does not count here (D177).
  let runsHere = 0;
  let judged = true;
  const runCode = () => {
    if (guiding || !controller.snapshot.canRun) return;
    closeReply();
    progress.countRun(loaded.id);
    analytics.ran(loaded.id);
    if (!judged) runsHere -= 1;
    runsHere += 1;
    judged = false;
    ranCode = editor.getDoc();
    // The hint's ring lasts until the next run starts (D383).
    hint.classList.remove('nudged');
    controller.run(ranCode);
  };

  // Hints: one more at each press, offered once a run has not won; the hints
  // shown are kept in the progress document.
  const allHints = () => text.hints ?? [];
  let hintsShown = kept.hints ?? 0;
  let hintsOffered = kept.tried === true || hintsShown > 0;
  // The list's edges fade where a hint lies past them, and a list that scrolls is reached
  // by the keys (D363). The hints' own boxes are measured, not the list's scroll, which
  // counts their margins.
  const hintEdges = () => {
    const shown = hintsList.getBoundingClientRect();
    const first = hintsList.firstElementChild?.getBoundingClientRect();
    const last = hintsList.lastElementChild?.getBoundingClientRect();
    const above = first !== undefined && first.top < shown.top - 1;
    const below = last !== undefined && last.bottom > shown.top + hintsList.clientHeight + 1;
    hintsList.classList.toggle('more-above', above);
    hintsList.classList.toggle('more-below', below);
    if (above || below) hintsList.tabIndex = 0;
    else hintsList.removeAttribute('tabindex');
  };
  // The list stands on the newest hint: its top at the list's top, the browser holding it
  // to the most the list can scroll. The list's own scrollTop is set, never
  // scrollIntoView, which may scroll the page. A list not laid out yet, as a level's that
  // opens with its hints kept, stands once it is.
  let standing = false;
  const standOnNewest = () => {
    const newest = hintsList.lastElementChild;
    standing = newest !== null && hintsList.clientHeight === 0;
    if (newest && !standing) {
      hintsList.scrollTop += newest.getBoundingClientRect().top - hintsList.getBoundingClientRect().top;
    }
    hintEdges();
  };
  hintsList.addEventListener('scroll', hintEdges);
  const hintsSized = new ResizeObserver(() => (standing ? standOnNewest() : hintEdges()));
  hintsSized.observe(hintsList);
  const renderHints = () => {
    const hints = allHints();
    hint.hidden = hints.length === 0;
    hint.disabled = !hintsOffered || hintsShown >= hints.length;
    hintsBox.hidden = hintsShown === 0;
    hintsList.replaceChildren(
      ...hints.slice(0, hintsShown).map((said, index) =>
        element('p', { className: 'hint' }, [
          element('strong', {}, [t('level.hint_n', { n: index + 1, total: hints.length })]),
          ' ',
          ...withCode(said),
        ]),
      ),
    );
    hintsLine.textContent = t('level.hints_folded', { n: hintsShown, total: hints.length });
    hintsFold.show(hintsFolded);
    standOnNewest();
  };
  // The fold of the hints' box (D363), the child's alone; the line that says how many are
  // taken is in the page only while the box is folded.
  const foldHints = (folded: boolean) => {
    hintsFolded = folded;
    hintsBox.classList.toggle('folded', folded);
    if (folded) hintsBox.insertBefore(hintsLine, hintsFold.node);
    else hintsLine.remove();
    hintsFold.show(folded);
    if (!folded) standOnNewest();
  };
  // A click on the folded box, anywhere on it, unfolds it; on the unfolded box only its
  // button folds it, so that a hint's words can be selected.
  hintsBox.addEventListener('click', (event) => {
    if (hintsFolded && !(event.target instanceof Element && event.target.closest('.fold'))) foldHints(false);
  });
  hint.addEventListener('click', () => {
    hint.classList.remove('nudged');
    if (hintsShown < allHints().length) analytics.hinted(loaded.id, hintsShown + 1);
    hintsShown = Math.min(hintsShown + 1, allHints().length);
    progress.setHints(loaded.id, hintsShown);
    // A hint taken unfolds the box, which stands on it (D363).
    if (hintsFolded) foldHints(false);
    renderHints();
  });
  renderHints();
  solution[0]?.addEventListener('click', async () => {
    const response = await fetch(`${import.meta.env.BASE_URL}__debug/solution/${loaded.id}`);
    if (!response.ok) return;
    const code = await response.text();
    // A level with a familiar: the solution with the game's own familiar (D265).
    const familiars = familiarTable();
    const kept = familiars && loaded.level.familiar ? checkedFamiliar(progress.familiar(), familiars) : null;
    editor.setDoc(kept && familiars ? withFamiliar(code, kept, familiars) : code);
  });

  // What was last drawn, so that the card and the editor's marks change only
  // when the controller's do.
  let shownOutcome: Outcome | null = null;
  let shownLines: [number | null, number | null] = [null, null];
  // The line an answer names stays in the editor's sight whenever the editor's height
  // changes while it is marked, a box folded or unfolded among the changes (D363).
  const editorSized = new ResizeObserver(() => {
    if (shownLines[1] !== null) editor.showLine(shownLines[1]);
  });
  editorSized.observe(editorParent);

  const render = (snapshot: RunSnapshot, force = false) => {
    restartNote.hidden = !snapshot.restarting;
    status.textContent = statusLine(snapshot.runtime);
    status.dataset.status = snapshot.runtime;
    run.disabled = !snapshot.canRun;
    // Stop, or Play once the timeline has paused the playback.
    stopWord.textContent = snapshot.canPlay ? t('level.play') : t('level.stop');
    stop.dataset.play = String(snapshot.canPlay);
    stop.disabled = !snapshot.canStop && !snapshot.canPlay;
    timeline.max = String(snapshot.length);
    timeline.value = String(snapshot.tick);
    timeline.disabled = !snapshot.canSeek;
    snapshot.goals.forEach((mark, index) => goals.set(index, mark));
    renderWays(snapshot, force);
    if (force || snapshot.outcome !== shownOutcome) {
      if (snapshot.outcome) card.show(snapshot.outcome, snapshot.printed);
      else card.hide();
      if (!force && snapshot.outcome) {
        judged = true;
        const { outcome } = snapshot;
        analytics.ended(loaded.id, outcome.kind, outcome.kind === 'error' ? outcome.error : undefined);
      }
      // A run's end has its sound (the settings may silence it): played by the controller
      // as the playback ended, or here for an outcome that had no playback (D247).
      if (!force && snapshot.outcome && !snapshot.sounded) play(snapshot.outcome.kind === 'won' ? 'win' : 'fail');
      if (snapshot.outcome && snapshot.outcome.kind !== 'won' && snapshot.outcome.kind !== 'failed') {
        if (!hintsOffered && !force) progress.markTried(loaded.id);
        hintsOffered = true;
        renderHints();
      }
      if (!force && snapshot.outcome?.kind === 'won' && snapshot.world) {
        // A run that wins forgets the reply the window opened with (D407).
        replyOpenedWith = null;
        // The runs before this one in this visit cost the first-try star (D57).
        const verdict = judge({ world: snapshot.world, hintsShown, misses: Math.max(0, runsHere - 1) });
        const kept = progress.levelProgress(loaded.id).stars ?? 0;
        progress.markWon(loaded.id, verdict.earned);
        analytics.won(loaded.id, verdict.earned, hintsShown);
        // The trial kept as the draft, the familiar born kept for good, what it learned
        // kept with it (D265).
        const familiars = familiarTable();
        if (familiars) {
          const kept = checkedFamiliar(progress.familiar(), familiars);
          const after = keptAfter(loaded.level, snapshot.world, kept);
          if (after) progress.keepFamiliar(after);
        }
        // Continue, on the start screen, goes to what comes after.
        if (parts.next) progress.setCurrent(parts.next);
        showWin(verdict, kept);
      } else if (!force && shownCard?.node.querySelector('.win-card')) {
        shownCard.close();
      }
      if (!force && snapshot.outcome) judgeStuck(snapshot.outcome);
      shownOutcome = snapshot.outcome;
      // The later steps of the guide a failed run opens, asked once for each outcome, as
      // it is first shown (D376, D377); then the reply's window, which the guide comes
      // before (D407). Drawn again in another language, an open window is drawn again in
      // it, open; a run drawn again opens nothing.
      if (!force && snapshot.outcome) {
        showLater(snapshot);
        replyAfter(snapshot.outcome);
      } else if (force && replyOpen()) {
        void card.replied.then((shown) => {
          if (shown && replyOpen() && !destroyed) openReply(shown);
        });
      }
    }
    if (snapshot.runningLine !== shownLines[0] || snapshot.errorLine !== shownLines[1]) {
      editor.setRunningLine(snapshot.runningLine);
      editor.setErrorLine(snapshot.errorLine);
      // The line that runs is kept in the editor's sight (D366), and the line an answer
      // names is brought into it once the answer is in the page, the editor lower by then
      // (D363). Nothing moves when the run ends and its mark goes.
      if (snapshot.runningLine !== null && snapshot.runningLine !== shownLines[0]) editor.showLine(snapshot.runningLine);
      if (snapshot.errorLine !== null && snapshot.errorLine !== shownLines[1]) editor.showLine(snapshot.errorLine);
      shownLines = [snapshot.runningLine, snapshot.errorLine];
    }
  };
  // Whether the run judged last shows a child who does not know what to do (D390), which
  // the later steps asked right after it read.
  let lostRun = false;
  // What the count of a child stuck offers at the run judged last, which the card shows
  // where nothing replies and the reply's window where a lesson does (D406).
  let stuckShown: StuckOffer | null = null;
  // The key of the reply the window last opened with by itself in this visit (D407): a run
  // that fails on another opens it, and so does each third in a row on the same one. The
  // button under the answer opens it and changes nothing of this.
  let replyOpenedWith: string | null = null;
  // A child stuck (D383, D385): each run judged counts what it failed on, and the card
  // offers the level's lesson after two failed runs in a row that nothing answers or three
  // on the same thing, and after three that nothing answers the hint too, its button
  // ringed, while it can be had. A level with no lesson before it offers nothing.
  function judgeStuck(outcome: Outcome): void {
    lostRun = false;
    if (outcome.kind === 'failed') return;
    const before = progress.levelProgress(loaded.id).stuck;
    const failure = outcome.kind === 'won' ? null : shownReply(outcome, elsewhere).failure;
    const stuck = stuckAfter(before, outcome.kind === 'won' ? { won: true } : { won: false, failure });
    if (stuck !== before) progress.setStuck(loaded.id, stuck);
    lostRun = lostAt(stuck, failure);
    const offer = stuckOffer(stuck, !hint.hidden && !hint.disabled);
    const lesson = parts.lesson;
    stuckShown = lesson && offer.lesson ? { lesson, screen: showHelp, hint: offer.hint } : null;
    card.offer(stuckShown);
    hint.classList.toggle('nudged', Boolean(lesson && offer.lesson && offer.hint));
  }

  let stopped: (() => void)[] = [controller.onChange((snapshot) => render(snapshot))];

  // The later steps of the screen's guide (D376, D377, D390), over the screen as it stands,
  // at a run that ended and did not win: a failed run's not seen, those its moment lets be
  // told, and the goals' at the run judgeStuck found the child not knowing what to do;
  // then, at a run that failed on a name the program does not have or was answered with
  // who has a member, the two lists'. None opens while a guide is up, or over what covers
  // the level, a card over the window, the map's window or the game's own dialog: such a
  // run's steps wait for the next failed run. Closed, however it closes, its steps are
  // seen, and the editor takes the keys. The kind is asked first, of a constant of the
  // module: the controller renders its first snapshot as the screen subscribes, Python's
  // failure among it, before what is declared after this.
  function showLater(snapshot: RunSnapshot): void {
    const { outcome } = snapshot;
    if (!outcome || !FAILED_RUNS.includes(outcome.kind)) return;
    // Whether the level's parts are there to be lit, asked again once the words are read.
    const uncovered = () => !covered();
    if (guiding || !uncovered() || destroyed || laterGuidesOff) return;
    const explanation = outcome.kind === 'error' ? outcome.error.explanation : null;
    const name = Boolean(
      explanation && (NAME_KINDS.includes(explanation.kind) || answeredElsewhere(explanation, elsewhere) !== null),
    );
    const toFind = node.querySelector<HTMLElement>('#to-find');
    const steps = laterStepsDue({
      name,
      lost: lostRun,
      seen: progress.laterSeen(),
      canSeek: snapshot.canSeek,
      hint: !hint.hidden && !hint.disabled,
      toFind: toFind !== null && !toFind.hidden,
    });
    if (steps.length === 0) return;
    showGuide(
      steps,
      () => {
        progress.markLaterSeen(LATER_KEYS.filter((key) => steps.some((step) => step.key === key)));
        editor.focus();
        // The goals box folds now if it was to fold while the guide was up (D258).
        seeGoals();
      },
      undefined,
      uncovered,
    );
  }

  /** Whether something covers the level, so that its parts are not there to be lit: a
   * card over the window, the map's window or the game's own dialog. */
  function covered(): boolean {
    return Boolean(shownCard?.open && shownCard.over === 'window') || mapShown !== null || asked !== null;
  }

  // A run judged that brings a reply opens its window by itself once its words are found,
  // after the count of a child stuck and the guide's later steps were asked (D407): not
  // where a guide opened for this run or is up, nor over what covers the level, nor with
  // the specs' key set; else at a reply it has not opened with last, and at each third run
  // in a row on the same one. Otherwise the reply waits behind the card's button.
  function replyAfter(outcome: Outcome): void {
    if (!FAILED_RUNS.includes(outcome.kind)) return;
    const guided = guiding;
    void card.replied.then((shown) => {
      if (!shown || destroyed || card.current !== outcome) return;
      const key = replyKey(shown.reply);
      const stuck = progress.levelProgress(loaded.id).stuck;
      const opens = windowOpens({
        key,
        last: replyOpenedWith,
        runs: stuck?.on === key ? stuck.runs : 0,
        guided: guided || guiding,
        covered: covered(),
        off: laterGuidesOff,
      });
      if (!opens) return;
      replyOpenedWith = key;
      openReply(shown);
    });
  }

  about.setAttribute('aria-label', t('level.about'));
  about.title = t('level.about');
  // ? opens the start card, and closes the one it opened (D222).
  const startShown = () => Boolean(shownCard?.open && shownCard.node.querySelector('.start-card'));
  about.addEventListener('click', () => {
    if (startShown()) shownCard?.close();
    else showStart();
  });
  // While the start card is open, a click on any other button of the page closes it,
  // and the button does what it does: Run runs, Hint hints, the notebook opens, the
  // speed changes (a select changed from the keyboard too). A click on the scene, the
  // editor or the card closes nothing (D222).
  const closeStartFor = (event: Event) => {
    const target = event.target instanceof Element ? event.target : null;
    const control = target?.closest('button, select, a[href]');
    if (!control || control === about || !startShown() || shownCard?.node.contains(control)) return;
    shownCard?.close();
  };
  node.addEventListener('click', closeStartFor, { capture: true });
  node.addEventListener('change', closeStartFor, { capture: true });

  // The map as a window over the level (D71, D352): the level stays behind, darkened, its
  // run and its editor as they are; the button back, a click outside the window and
  // Escape close it, and leaving for another stop while a run goes on asks (D364).
  let mapShown: { node: HTMLElement; destroy: () => void } | null = null;
  const closeMap = () => {
    mapShown?.destroy();
    mapShown = null;
    editor.focus();
  };
  const openMap = async () => {
    if (mapShown || !parts.openMap) return;
    closeReply();
    const make = await parts.openMap();
    if (destroyed || mapShown) return;
    const screen = make({
      onClose: closeMap,
      onGo: (hash) => {
        const go = () => {
          closeMap();
          // The level's own stop opens it again, on the program kept as it was left (D351).
          if (hash === location.hash) document.dispatchEvent(new CustomEvent('kydux:reopen'));
          else location.hash = hash;
        };
        if (!controller.snapshot.canStop) {
          go();
          return;
        }
        // A program running: the game's own dialog asks over the map's window, and the
        // program goes on running meanwhile (D364). No and Escape leave the map open; a run
        // that ends while it asks changes nothing. One question at a time.
        if (asked) return;
        asked = ask(
          document.body,
          { question: t('map.leave_run'), yes: t('map.leave_yes'), no: t('map.leave_no') },
          (yes) => {
            asked = null;
            if (yes) go();
          },
        );
      },
    });
    const frame = element('div', { id: 'map-window', className: 'map-window' }, [screen.node]);
    frame.setAttribute('role', 'dialog');
    frame.setAttribute('aria-modal', 'true');
    frame.setAttribute('aria-labelledby', 'map-window-title');
    const layer = element('div', { id: 'map-overlay', className: 'map-overlay' }, [frame]);
    // A click outside the window, on the level darkened around it, closes it.
    layer.addEventListener('click', (event) => {
      if (event.target === layer) closeMap();
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMap();
    };
    addEventListener('keydown', onKey);
    document.body.append(layer);
    screen.mount?.();
    mapShown = {
      node: layer,
      destroy: () => {
        removeEventListener('keydown', onKey);
        screen.destroy();
        layer.remove();
      },
    };
    layer.querySelector<HTMLElement>('#map-close')?.focus();
  };
  toMap.addEventListener('click', (event) => {
    if (!parts.openMap) return;
    event.preventDefault();
    void openMap();
  });
  run.addEventListener('click', () => runCode());
  stop.addEventListener('click', () => {
    if (controller.snapshot.canPlay) controller.resume();
    else controller.stop();
  });
  timeline.addEventListener('input', () => {
    // The win card would hide the scene being looked back at.
    if (shownCard?.node.querySelector('.win-card')) shownCard.close();
    controller.seek(Number(timeline.value));
  });
  restart.addEventListener('click', () => {
    closeReply();
    controller.restart();
  });
  speed.addEventListener('change', () => {
    progress.setSetting('speed', Number(speed.value) as Speed);
    controller.setSpeed(Number(speed.value) as Speed);
  });

  // The handle between the panes: dragged, it gives the scene its share of the
  // width; double-clicked, the default share; the arrow keys move it too.
  // The share shows at once and is saved when the drag ends. The scene follows,
  // as it does a window resize.
  const showSplit = (share: number) => {
    setSplit(share);
    handle.setAttribute('aria-valuenow', String(Math.round(share * 100)));
  };
  const keepSplit = (share: number) => {
    progress.setSetting('split', clampSplit(share));
    showSplit(clampSplit(share));
  };
  showSplit(progress.settings().split);
  let dragged: number | null = null;
  handle.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    dragged = progress.settings().split;
    handle.classList.add('dragging');
  });
  handle.addEventListener('pointermove', (event) => {
    if (dragged === null) return;
    const box = node.getBoundingClientRect();
    dragged = splitAt(event.clientX, box.left, box.width);
    showSplit(dragged);
  });
  const endDrag = () => {
    if (dragged === null) return;
    keepSplit(dragged);
    dragged = null;
    handle.classList.remove('dragging');
  };
  handle.addEventListener('pointerup', endDrag);
  handle.addEventListener('pointercancel', endDrag);
  handle.addEventListener('dblclick', () => keepSplit(DEFAULT_SETTINGS.split));
  handle.addEventListener('keydown', (event) => {
    const step = event.key === 'ArrowLeft' ? -0.05 : event.key === 'ArrowRight' ? 0.05 : 0;
    if (step === 0) return;
    event.preventDefault();
    keepSplit(progress.settings().split + step);
  });

  const labelSettings = () => {
    toSettings.setAttribute('aria-label', t('level.settings'));
    toSettings.title = t('level.settings');
    handle.setAttribute('aria-label', t('level.split'));
  };
  labelSettings();

  // Keys for the level, anywhere on its screen: Alt+R runs, Alt+N opens the
  // notebook. They are read by the key's place, so that a Mac's Option+R, which
  // types a character, works too (D38).
  const onKey = (event: KeyboardEvent) => {
    if (!event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'KeyR') {
      event.preventDefault();
      runCode();
    } else if (event.code === 'KeyN') {
      event.preventDefault();
      notebookButton.click();
    }
  };
  document.addEventListener('keydown', onKey, true);
  stopped.push(() => document.removeEventListener('keydown', onKey, true));
  const labelKeys = () => {
    run.title = t('level.run_key');
    notebookButton.title = t('level.notebook_key');
  };
  labelKeys();

  const setPageTitle = () => {
    document.title = t('level.page_title', { title: text.title });
  };
  setPageTitle();

  let scene: SceneHandle | null = null;
  /** Whether the start card has been closed once, told to a scene that comes after. */
  let cardClosed = false;
  let planShown: PlanWindow | null = null;
  let destroyed = false;
  let mounted = false;

  return {
    node,
    mount() {
      if (mounted) return;
      mounted = true;
      // The wizard the child made, or the first look before there is one.
      const look = lookOf(progress.wizard()?.look);
      // The level's own words said while a program runs (D264).
      const told = loaded.text.told ? { told: loaded.text.told } : {};
      void parts.startScene(sceneParent, loaded.level, look, told).then((handle) => {
        if (destroyed) {
          handle.destroy();
          return;
        }
        scene = handle;
        if (cardClosed) handle.cardClosed();
        // The map opened by its spell (D134): the run waits until it is closed, and a
        // run started again closes it.
        handle.onMap(
          (view) => {
            planShown?.dismiss();
            sceneParent.dataset.planOpen = 'true';
            planShown = openPlan(view, () => {
              planShown = null;
              delete sceneParent.dataset.planOpen;
              controller.resume();
              editor.focus();
            });
          },
          () => {
            planShown?.dismiss();
            planShown = null;
            delete sceneParent.dataset.planOpen;
          },
        );
        zoom.attach(handle);
        controller.attach(handle);
        // Words on the scene never go under the goals box (D240).
        handle.onCover(() => goals.box());
        // The goals box takes its shape once the camera has drawn the level's start: the
        // list, or the strip, whichever first covers nothing of the level; where both do,
        // the list, folded three seconds after the child can see it (D227).
        setTimeout(() => {
          if (destroyed) return;
          const taken = takeShape(goals.measure('list'), goals.measure('strip'), handle.levelBoxes());
          goalsShape = taken.shape;
          goals.shape(taken.shape);
          // What each shape covered, for the tests and the sweep.
          goals.node.dataset.listCovers = String(taken.covers.list);
          goals.node.dataset.stripCovers = String(taken.covers.strip);
          goals.reveal();
          foldPending = taken.fold;
          levelShown = true;
          const waiting = whenShown;
          whenShown = null;
          waiting?.();
          seeGoals();
        }, 400);
      });
      // The start card opens the level every time its screen opens (D248); the first time
      // the first level opens, the screen's guide comes first, once the level is shown,
      // and the card after it (D258).
      progress.setCurrent(`level:${loaded.id}`);
      if (parts.first && !progress.guided())
        showFirstGuide(() => {
          guideJustSeen = true;
          showStart();
        });
      else showStart();
    },
    async relabel() {
      const before = text;
      text = await loadLevelText(loaded.id, currentLanguage());
      // The world reads the given program as the child is shown it (D382).
      const replies = loaded.level.replies as { given?: string } | undefined;
      if (replies) replies.given = text.starting_code;
      if (!typed && editor.getDoc() === before.starting_code) editor.setDoc(text.starting_code);
      for (const [labelNode, say] of labels) labelNode.textContent = say();
      lists.relabel();
      lists.show(editor.getDoc());
      zoom.relabel();
      goals = goalsPanel(boxGoals());
      goalsSlot.replaceChildren(goals.node);
      if (goalsShape) {
        goals.shape(goalsShape);
        goals.reveal();
      }
      if (foldedByPage) goals.fold();
      editor.view.contentDOM.setAttribute('aria-label', t('level.code_label'));
      about.setAttribute('aria-label', t('level.about'));
      about.title = t('level.about');
      restartNote.setAttribute('aria-label', t('level.starting_again'));
      timeline.setAttribute('aria-label', t('level.timeline'));
      labelSettings();
      labelKeys();
      if (shownCard?.open && shownCard.node.querySelector('.start-card')) showStart(true);
      renderHints();
      notebook.relabel();
      render(controller.snapshot, true);
      setPageTitle();
    },
    destroy() {
      destroyed = true;
      // The program is kept as the screen is left (D351).
      keep();
      removeEventListener('pagehide', keep);
      document.removeEventListener('visibilitychange', onHidden);
      asked?.dismiss();
      planShown?.dismiss();
      shownCard?.close();
      guide?.node.remove();
      mapShown?.destroy();
      for (const unsubscribe of stopped) unsubscribe();
      stopped = [];
      hintsSized.disconnect();
      editorSized.disconnect();
      controller.destroy();
      scene?.destroy();
      lists.destroy();
      editor.destroy();
    },
  };
}

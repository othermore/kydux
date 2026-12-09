// The one progress store the game uses, the saved games' list (D70), and the small
// changes the game makes to the document of the game being played: each loads
// it, changes it, and saves it (D31).

import { GamesStore, type NameCheck, type SavedGame } from './games';
import type { KeptFamiliar } from '../content/familiar';
import {
  automaticName,
  gameName as keptGameName,
  LATER_KEYS,
  type LaterStep,
  type LessonLength,
  type LevelProgress,
  type Progress,
  type ProgressStore,
  type Settings,
  type Wizard,
} from './store';

function browserStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

let games = new GamesStore(browserStorage());
let store: ProgressStore = games;

/** For tests, and for a remote store later: the store every helper uses. */
export function useStore(next: ProgressStore): void {
  store = next;
}

/** For tests: the saved games, which are the store too. */
export function useGames(next: GamesStore): void {
  games = next;
  store = next;
}

/** The saved games' list, when the store is the list; a store of one document, as
 * the tests use, has no list and so no names: every valid name is free in it, and
 * naming its game keeps nothing. */
function list(): GamesStore | null {
  return store === games ? games : null;
}

/** The saved games with a wizard, the last played first (D70). */
export function savedGames(): SavedGame[] {
  return games.games();
}

/** The id of the game being played, or null before one is begun. */
export function currentGame(): string | null {
  return games.current();
}

/** Plays a saved game, in the language and with the settings chosen now: they are
 * the machine's, not the game's. */
export function chooseGame(id: string): void {
  const { language, settings } = store.load();
  games.choose(id);
  change((progress) => {
    progress.language = language;
    progress.settings = settings;
  });
}

/** A new game: the story from the letter, a new wizard (D64); the game being
 * played stays in the list. */
export function newGame(): void {
  games.startNew();
}

export function deleteGame(id: string): void {
  games.remove(id);
}

/** A game brought from a file, added to the list with the name given and played; a
 * game with no wizard is added with no name (D291). False, and nothing added, for a
 * name that breaks the rule or is a game's of the list. */
export function addGame(progress: Progress, name: string | null = null): boolean {
  return games.add(progress, name) !== null;
}

/** The name of the game being played (D290), or null for a game with none yet. */
export function currentGameName(): string | null {
  const id = list()?.current();
  return list()?.entries().find((entry) => entry.id === id)?.name ?? null;
}

/** What `name` is for the game being played: its own name is free to it (D290). */
export function checkGameName(name: string): NameCheck {
  const games = list();
  if (games) return games.check(name, games.current());
  return keptGameName(name) === null ? 'invalid' : 'ok';
}

/** What `name` is for a game brought from a file: a game's of the list is taken. */
export function checkNewGameName(name: string): NameCheck {
  return list()?.check(name) ?? (keptGameName(name) === null ? 'invalid' : 'ok');
}

/** The name offered to a game whose wizard is called `wizardName` (D291): the
 * wizard's name, or with a number after it when another game has it. `own` says
 * the name is for the game being played, whose own name is not taken against it. */
export function offeredGameName(wizardName: string, own = true): string {
  const games = list();
  return automaticName(wizardName, games?.names(own ? games.current() : null) ?? []);
}

/** The wizard kept and the game being played named, in one go (D290): false, and
 * nothing kept, for a name that breaks the rule or is another game's. */
export function keepWizard(made: Wizard, name: string): boolean {
  if (checkGameName(name) !== 'ok') return false;
  setWizard(made);
  const games = list();
  const id = games?.current();
  if (games && id) games.rename(id, name);
  return true;
}

/** Seconds of play, counted to the game being played. */
export function addPlayTime(seconds: number): void {
  games.addTime(seconds);
}

export function load(): Progress {
  return store.load();
}

export function save(progress: Progress): void {
  store.save(progress);
}

function change(edit: (progress: Progress) => void): Progress {
  const progress = store.load();
  edit(progress);
  store.save(progress);
  return progress;
}

export function levelProgress(id: string): LevelProgress {
  return store.load().levels[id] ?? {};
}

function editLevel(id: string, edit: (level: LevelProgress) => void): void {
  change((progress) => {
    const level = progress.levels[id] ?? {};
    edit(level);
    progress.levels[id] = level;
  });
}

/** A won run: the level won, and the most stars kept. The kept program is left as it
 * is: the level opened again shows the program that won (D351). */
export function markWon(id: string, stars: number): void {
  editLevel(id, (level) => {
    level.won = true;
    level.stars = Math.max(level.stars ?? 0, stars);
  });
}

/** The program a level opens with (D351): the kept program when it is that level's,
 * else null, for its starting code. */
export function keptProgram(levelId: string): string | null {
  const kept = store.load().program;
  return kept?.level === levelId ? kept.code : null;
}

/** The code in a level's editor kept as the game's one program (D351): another level's
 * kept program gives way to it; code equal to the level's starting code is no program,
 * and drops a kept program of that level, while another level's stays. */
export function keepProgram(levelId: string, code: string, starting: string): void {
  const kept = store.load().program;
  if (code === starting) {
    if (kept?.level === levelId) dropProgram(levelId);
    return;
  }
  if (kept?.level === levelId && kept.code === code) return;
  change((progress) => {
    progress.program = { level: levelId, code };
  });
}

/** The kept program dropped, when it is that level's (D351): Original. */
export function dropProgram(levelId: string): void {
  if (store.load().program?.level !== levelId) return;
  change((progress) => {
    delete progress.program;
  });
}

/** A run that did not win: hints are offered from now on. */
export function markTried(id: string): void {
  editLevel(id, (level) => {
    level.tried = true;
  });
}

export function setHints(id: string, shown: number): void {
  editLevel(id, (level) => {
    level.hints = shown;
  });
}

/** A run started in a level (D57). */
export function countRun(id: string): void {
  editLevel(id, (level) => {
    level.runs = (level.runs ?? 0) + 1;
  });
}

/** What the game keeps of its familiar (D265): nothing yet, a draft, or one that lives. */
export function familiar(): KeptFamiliar {
  return store.load().familiar ?? {};
}

/** The familiar kept from now on: a draft, or the one that lives (D265). */
export function keepFamiliar(kept: KeptFamiliar): void {
  change((progress) => {
    progress.familiar = kept;
  });
}

/** A story read to its end (D56, D74). */
export function markStoryRead(storyId: string): void {
  change((progress) => {
    progress.stories[storyId] = { read: true };
  });
}

/** A lesson's reply shown in a level, `<lesson>/<id>`: from then on it comes folded there
 * (D380). */
export function markReplyShown(levelId: string, reply: string): void {
  if (levelProgress(levelId).replies?.includes(reply)) return;
  editLevel(levelId, (level) => {
    level.replies = [...(level.replies ?? []), reply];
  });
}

/** What the last failed runs of a level failed on, and how many in a row did (D383);
 * undefined takes it off. */
export function setStuck(levelId: string, stuck: { on: string; runs: number } | undefined): void {
  editLevel(levelId, (level) => {
    if (stuck) level.stuck = stuck;
    else delete level.stuck;
  });
}

/** Whether the screen's guide has been shown (D68). */
export function guided(): boolean {
  return store.load().guided;
}

export function markGuided(): void {
  change((progress) => {
    progress.guided = true;
  });
}

/** The later steps of the screen's guide this game has seen (D376, D377). */
export function laterSeen(): readonly LaterStep[] {
  return store.load().guides;
}

/** Later steps of the screen's guide seen: each the game lacks is added. */
export function markLaterSeen(keys: readonly LaterStep[]): void {
  change((progress) => {
    progress.guides = LATER_KEYS.filter((key) => progress.guides.includes(key) || keys.includes(key));
  });
}

/** The pages of a lesson whose test is done, counted from 0 (D354). */
export function testedPages(lessonId: string): number[] {
  return store.load().lessons[lessonId]?.tested ?? [];
}

/** A lesson's page whose test is done: it stays done whatever the code becomes (D354). */
export function markTested(lessonId: string, page: number): void {
  if (testedPages(lessonId).includes(page)) return;
  change((progress) => {
    const lesson = progress.lessons[lessonId] ?? {};
    progress.lessons[lessonId] = { ...lesson, tested: [...(lesson.tested ?? []), page].sort((a, b) => a - b) };
  });
}

export function markRead(lessonId: string): void {
  change((progress) => {
    progress.lessons[lessonId] = { ...progress.lessons[lessonId], read: true };
  });
}

/** How the game being played reads its lessons (D379). */
export function lessonLength(): LessonLength {
  return store.load().lessonLength;
}

/** How the game being played reads its lessons, kept at once (D379). */
export function setLessonLength(value: LessonLength): void {
  change((progress) => {
    progress.lessonLength = value;
  });
}

export function setSetting<K extends keyof Settings>(name: K, value: Settings[K]): void {
  change((progress) => {
    progress.settings[name] = value;
  });
}

export function settings(): Settings {
  return store.load().settings;
}

export function setCurrent(item: string): void {
  change((progress) => {
    progress.current = item;
  });
}

/** The language kept in the progress document, as the storage i18n reads it from. */
export const languageStorage: Pick<Storage, 'getItem' | 'setItem'> = {
  getItem: () => store.load().language,
  setItem: (_key, value) => {
    change((progress) => {
      progress.language = value;
    });
  },
};

export function wizard(): Wizard | null {
  return store.load().wizard;
}

/** The wizard kept. A wizard made keeps its gender and look, whatever it is given
 * (D292): only its name changes. */
export function setWizard(made: Wizard): void {
  change((progress) => {
    const before = progress.wizard;
    progress.wizard = before ? { ...made, gender: before.gender, look: before.look } : made;
  });
}


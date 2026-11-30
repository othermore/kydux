// The music (D192): every chapter has a theme of its own, written as notes and played by
// the page with Web Audio, as the effects are (sfx.ts): no sound file is loaded. A theme
// is content/music/<id>.json: its tempo, its metre, its voices, each of a kind the page
// knows how to sound (a celesta's bell, a bowed string pad, a plucked string, a harp, a
// flute, a piano's struck tone, a horn, a soft drum, a march's snare, an organ's pipes,
// a cello's stroke of the bow), and its sections of notes, which follow one another and
// loop without a seam. A section may have a tempo of its own, or speed up or slow down
// evenly from one tempo to another (D315). A theme has one set of
// voices (D210): a story and the map play every one at its written loudness, a lesson
// and a level every one, lower. The bowed pad is the body under the other voices (D203):
// low in the mix, and one unbroken sound, each of its lines sliding from a note to the
// next without a breath between them. The notes are scheduled a little ahead on the
// audio clock, through a reverb made of decaying noise, under the music's volume in the
// settings; a change of loudness or of theme fades over two seconds. The music starts at
// the first gesture on the page, as a browser asks, or with the page where the browser
// lets it (D372), and is still while the tab is hidden. A voice's volume may be set by hand while its theme plays (D203), and the
// theme taken to any moment of its loop (D312). While a theme plays or fades, the music
// keeps the sound context awake (D231, sfx.ts).
//
// The root element says what plays, for the tests: data-music (`waiting` for the
// first gesture, `playing`, `off` with the volume at none), data-music-theme and
// data-music-heard (`story` or `level`).

import { audio, keepAwake, noise, setHidden as setAudioHidden, wake } from './sfx';
import { contentUrl } from '../content/address';

/** The kinds of voice the page sounds. */
export const VOICE_KINDS = [
  'celesta',
  'strings',
  'pluck',
  'harp',
  'flute',
  'piano',
  'brass',
  'drum',
  'snare',
  'organ',
  'cello',
  'cymbal',
] as const;
export type VoiceKind = (typeof VOICE_KINDS)[number];

/** A note: its pitch (a MIDI number, 60 the middle C), its start and its length in
 * beats from its section's start, and its loudness from 0 to 1. */
export type Note = [pitch: number, start: number, length: number, loudness: number];

export interface Voice {
  kind: VoiceKind;
  /** How loud the voice is against the others, from 0 to 1. */
  volume: number;
}

/** A section's own tempo (D315): one it keeps, or the one it starts at and the one it
 * ends at, between which it goes evenly, beat by beat. */
export type SectionTempo = number | [from: number, to: number];

export interface Section {
  id: string;
  bars: number;
  /** The section's tempo where it is not the theme's (D315). */
  tempo?: SectionTempo;
  /** Each voice's notes, by the voice's name. */
  notes: Record<string, Note[]>;
}

/** Where a theme is heard (D210): in a story, on the map and the start screen, at its
 * written loudness; in a lesson and a level, every voice lower. */
export type Heard = 'story' | 'level';

/** A movement of a theme that is told in movements (D316): the sections it plays once, and the
 * ones it then plays over and over, until another movement is asked for. */
export interface Movement {
  id: string;
  once?: string[];
  round: string[];
  /** Where the movement comes in when it is asked for while the theme sounds: at the next
   * bar's line, or at the next beat for a movement that cannot wait a bar. */
  enters?: 'bar' | 'beat';
}

export interface Theme {
  id: string;
  /** Beats a minute, a beat being the metre's unit: a quarter in 3/4, an eighth in 6/8. */
  tempo: number;
  metre: [beats: number, unit: number];
  voices: Record<string, Voice>;
  sections: Section[];
  /** The sections in the order they are played, by id; every section once, in the
   * file's order, when it is not given. */
  order?: string[];
  /** The movements a story may ask for by name, as `theme/movement` (D316). */
  movements?: Movement[];
}

/** A note of the loop, its start counted in beats from the loop's first beat. */
export interface LoopNote {
  voice: string;
  pitch: number;
  beat: number;
  length: number;
  loudness: number;
}

/** A theme laid out as one loop: its notes in order of their start, and its length. */
export interface Loop {
  beats: number;
  notes: LoopNote[];
}

/** What sounds of a theme (D316): a lead played once, then a loop played over and over,
 * each with the beat every one of its beats starts at. The whole theme is a run of no
 * lead whose loop is every section in its order; a movement is its own sections. */
export interface Run {
  movement?: string;
  enters: 'bar' | 'beat';
  lead: Loop;
  round: Loop;
  leadLines: number[];
  roundLines: number[];
  /** The sections of the lead and of the loop, each with the beat it ends at. */
  sections: { id: string; ends: number }[];
}

/** How loud the music is at its fullest: a note of the tune about as loud as a step, the
 * effects above it (0.2 for a cast). */
const LEVEL = 0.5;
/** A lesson's and a level's share of a story's loudness (D210). */
const LOWER = 0.4;
/** How long a change of loudness or of theme takes, in seconds. */
export const FADE = 2;
/** How long the cut to another moment of the theme takes, in seconds (D312). */
const CUT = 0.05;
/** How far ahead of the audio clock the notes are scheduled, and how often, in seconds. */
const AHEAD = 0.3;
const EVERY = 0.05;
/** The reverb's length, in seconds, and its share of the sound. */
const REVERB = 2.6;
const WET = 0.32;

/** The theme's sections in the order they are played. */
function played(theme: Theme): Section[] {
  const byId = new Map(theme.sections.map((section) => [section.id, section]));
  const order = theme.order ?? theme.sections.map((section) => section.id);
  return order.flatMap((id) => byId.get(id) ?? []);
}

/** Where a beat of a section falls, counted from the section's start in beats of the
 * theme's tempo (D315): the beat itself in a section at the theme's tempo, sooner in a
 * faster one, later in a slower one. In a section that goes from a tempo to another the
 * tempo changes evenly with the beats, and the time up to a beat is what every beat
 * before it took. */
export function placed(theme: Theme, section: Section, beat: number): number {
  const tempo = section.tempo ?? theme.tempo;
  const [from, to] = typeof tempo === 'number' ? [tempo, tempo] : tempo;
  const beats = section.bars * theme.metre[0];
  if (from === to || beats <= 0) return from === theme.tempo ? beat : (beat * theme.tempo) / from;
  const rise = (to - from) / beats;
  return (theme.tempo / rise) * Math.log((from + rise * beat) / from);
}

/** A section's length in beats of the theme's tempo. */
function span(theme: Theme, section: Section): number {
  return placed(theme, section, section.bars * theme.metre[0]);
}

/** The theme's sections in their order, one after another, as one loop: its beats are
 * of the theme's tempo, a section of another tempo laid out at its own pace (D315). */
export function loopOf(theme: Theme): Loop {
  return laid(theme, played(theme));
}

/** Sections one after another as one loop. */
function laid(theme: Theme, sections: Section[]): Loop {
  const notes: LoopNote[] = [];
  let at = 0;
  for (const section of sections) {
    for (const [voice, list] of Object.entries(section.notes)) {
      for (const [pitch, start, length, loudness] of list) {
        const beat = placed(theme, section, start);
        notes.push({ voice, pitch, beat: at + beat, length: placed(theme, section, start + length) - beat, loudness });
      }
    }
    at += span(theme, section);
  }
  notes.sort((a, b) => a.beat - b.beat || a.pitch - b.pitch);
  return { beats: at, notes };
}

/** The beat every beat of the sections starts at, laid out one after another. */
function linesOf(theme: Theme, sections: Section[]): number[] {
  const lines: number[] = [];
  let at = 0;
  for (const section of sections) {
    for (let beat = 0; beat < section.bars * theme.metre[0]; beat += 1) lines.push(at + placed(theme, section, beat));
    at += span(theme, section);
  }
  return lines;
}

/** What sounds of a theme (D316): the movement named, or the whole theme, every section in
 * its order, with no movement named or one the theme has not. */
export function runOf(theme: Theme, movement?: string): Run {
  const found = theme.movements?.find((each) => each.id === movement);
  const byId = new Map(theme.sections.map((section) => [section.id, section]));
  const pick = (ids: string[]) => ids.flatMap((id) => byId.get(id) ?? []);
  const once = found ? pick(found.once ?? []) : [];
  const round = found ? pick(found.round) : played(theme);
  const lead = laid(theme, once);
  const sections: Run['sections'] = [];
  let ends = 0;
  for (const section of [...once, ...round]) {
    ends += span(theme, section);
    sections.push({ id: section.id, ends });
  }
  return {
    ...(found ? { movement: found.id } : {}),
    enters: found?.enters ?? 'bar',
    lead,
    round: laid(theme, round),
    leadLines: linesOf(theme, once),
    roundLines: linesOf(theme, round),
    sections,
  };
}

/** The notes of a run that start at a beat from `from` up to `to`, `to` not included,
 * counted from the run's start: the lead's, then the loop's time after time. */
export function runNotes(run: Run, from: number, to: number): LoopNote[] {
  const lead = run.lead.beats;
  const found = run.lead.notes.filter((note) => note.beat >= from && note.beat < to);
  if (to <= lead) return found;
  for (const note of notesBetween(run.round, Math.max(0, from - lead), to - lead)) {
    found.push({ ...note, beat: note.beat + lead });
  }
  return found;
}

/** Where a run is at a beat counted from its start: the beat within the lead and one
 * time round the loop. */
export function runBeat(run: Run, beat: number): number {
  const lead = run.lead.beats;
  if (beat < lead || run.round.beats <= 0) return Math.max(0, beat);
  return lead + ((beat - lead) % run.round.beats);
}

/** The first line of a run at or after a beat, counted from the run's start, where
 * another movement may come in (D316): a bar's first beat, or any beat. The lead's end and
 * the end of each time round the loop are a bar's line. */
export function lineAfter(run: Run, metre: number, beat: number, enters: 'bar' | 'beat'): number {
  const every = enters === 'bar' ? metre : 1;
  // A line a hair before the beat is that beat: the clock's arithmetic is not exact.
  const edge = beat - 1e-6;
  const lead = run.lead.beats;
  if (edge < lead) {
    const line = run.leadLines.find((each, index) => index % every === 0 && each >= edge);
    return line ?? lead;
  }
  const length = run.round.beats;
  if (length <= 0) return beat;
  const round = Math.floor((edge - lead) / length);
  const start = lead + round * length;
  const line = run.roundLines.find((each, index) => index % every === 0 && start + each >= edge);
  return line === undefined ? start + length : start + line;
}

/** Where on the audio clock a movement asked for comes in (D316): the first line of what
 * sounds, a bar's or a beat's, at or after `from` on the clock; `zero`, the clock's time of
 * what sounds' first beat. */
export function turnAt(theme: Theme, sounding: Run, zero: number, from: number, enters: 'bar' | 'beat'): number {
  const beat = secondsPerBeat(theme);
  return zero + lineAfter(sounding, theme.metre[0], (from - zero) / beat, enters) * beat;
}

/** How long until the music turns to what was last asked of it, in seconds, from the
 * clock's `now` (D320): to the line where the movement asked for comes in; null where
 * nothing turns, no music sounding or what was asked already sounding. */
export function turnIn(turn: { at: number } | null, now: number): number | null {
  return turn ? Math.max(0, turn.at - now) : null;
}

/** The notes that start at a beat from `from` up to `to`, `to` not included, of the
 * loop played over and over: each with its beat counted from the first time round. */
export function notesBetween(loop: Loop, from: number, to: number): LoopNote[] {
  if (loop.beats <= 0 || to <= from) return [];
  const found: LoopNote[] = [];
  for (let round = Math.floor(from / loop.beats); round * loop.beats < to; round += 1) {
    const offset = round * loop.beats;
    for (const note of loop.notes) {
      const beat = offset + note.beat;
      if (beat >= from && beat < to) found.push({ ...note, beat });
    }
  }
  return found;
}

/** A beat's length in seconds at the theme's tempo. */
export function secondsPerBeat(theme: Theme): number {
  return 60 / theme.tempo;
}

/** How long the theme's loop lasts, once round, in seconds. */
export function loopSeconds(theme: Theme): number {
  return played(theme).reduce((sum, section) => sum + span(theme, section), 0) * secondsPerBeat(theme);
}

/** The section that sounds `seconds` into the theme's loop, by its id; '' in a theme
 * of no section. */
export function sectionAt(theme: Theme, seconds: number): string {
  const beat = secondsPerBeat(theme);
  const sections = played(theme);
  let end = 0;
  for (const section of sections) {
    end += span(theme, section) * beat;
    if (seconds < end) return section.id;
  }
  return sections.at(-1)?.id ?? '';
}

/** A note set on the audio clock: when it starts and how long it lasts, in seconds. */
export interface Timed extends LoopNote {
  at: number;
  seconds: number;
}

/** The notes of a theme whose beat 0 is at `zero` on the audio clock that start from
 * `from` up to `to` seconds on it, `to` not included, each with its time. */
export function timed(theme: Theme, loop: Loop, zero: number, from: number, to: number): Timed[] {
  const beat = secondsPerBeat(theme);
  return notesBetween(loop, (from - zero) / beat, (to - zero) / beat).map((note) => ({
    ...note,
    at: zero + note.beat * beat,
    seconds: note.length * beat,
  }));
}

/** The notes of a run whose first beat is at `zero` on the audio clock that start from
 * `from` up to `to` seconds on it, `to` not included, each with its time. */
export function timedRun(theme: Theme, run: Run, zero: number, from: number, to: number): Timed[] {
  const beat = secondsPerBeat(theme);
  return runNotes(run, (from - zero) / beat, (to - zero) / beat).map((note) => ({
    ...note,
    at: zero + note.beat * beat,
    seconds: note.length * beat,
  }));
}

/** What is asked of the music (D316): a theme by its id, or one of its movements, as
 * `theme/movement`. */
export function cueOf(cue: string): { id: string; movement?: string } {
  const [id = cue, movement] = cue.split('/');
  return movement ? { id, movement } : { id };
}

/** A MIDI pitch's frequency in hertz. */
export function frequency(pitch: number): number {
  return 440 * 2 ** ((pitch - 69) / 12);
}

/** Each voice's loudness where the theme is heard: its own in a story, every one lower
 * in a lesson and a level (D210). A voice in `mixed` has the volume given there in the
 * place of its own, none to silence it: the page of themes sets it by hand (D203). */
export function voiceLevels(
  theme: Theme,
  heard: Heard,
  mixed: Readonly<Record<string, number>> = {},
): Record<string, number> {
  const share = heard === 'level' ? LOWER : 1;
  return Object.fromEntries(
    Object.entries(theme.voices).map(([name, voice]) => [name, (mixed[name] ?? voice.volume) * share]),
  );
}

/** How near a pad's note must start to the end of the one before it, in seconds, to
 * follow it on the same line without a breath. */
const JOIN = 0.02;

/** A line of a bowed pad as the choice of a line sees it: when the note it holds ends,
 * on the audio clock, and that note's pitch. */
export interface Held {
  until: number;
  pitch: number;
}

/** The line of a bowed pad that takes a note starting at `at`: of the lines whose note
 * is over by then, the nearest to it in pitch; -1 where every line still sounds. */
export function lineFor(lines: readonly Held[], at: number, pitch: number): number {
  let found = -1;
  for (const [index, line] of lines.entries()) {
    if (line.until > at + JOIN) continue;
    const best = lines[found];
    if (!best || Math.abs(line.pitch - pitch) < Math.abs(best.pitch - pitch)) found = index;
  }
  return found;
}

/** A theme read from its file, or an error that says what is wrong with it. */
export function readTheme(value: unknown): Theme {
  const theme = value as Theme;
  if (typeof theme?.id !== 'string' || !(theme.tempo > 0)) throw new Error('a theme has an id and a tempo');
  if (!Array.isArray(theme.metre) || theme.metre.length !== 2) throw new Error(`${theme.id}: a metre is [beats, unit]`);
  for (const [name, voice] of Object.entries(theme.voices ?? {})) {
    if (!VOICE_KINDS.includes(voice.kind)) throw new Error(`${theme.id}: ${name} is of no kind the page sounds`);
  }
  if ('arrangements' in theme) throw new Error(`${theme.id}: a theme has one set of voices, no arrangements (D210)`);
  if (!Array.isArray(theme.sections) || theme.sections.length === 0) throw new Error(`${theme.id}: it has sections`);
  for (const section of theme.sections) {
    const tempo = section.tempo ?? theme.tempo;
    const given = typeof tempo === 'number' ? [tempo] : Array.isArray(tempo) && tempo.length === 2 ? tempo : [];
    if (given.length === 0 || !given.every((value) => value > 0)) {
      throw new Error(`${theme.id}: ${section.id}'s tempo is one, or one to start at and one to end at`);
    }
  }
  const ids = new Set(theme.sections.map((section) => section.id));
  for (const movement of theme.movements ?? []) {
    const named = [...(movement.once ?? []), ...(Array.isArray(movement.round) ? movement.round : [])];
    if (typeof movement.id !== 'string' || !Array.isArray(movement.round) || movement.round.length === 0) {
      throw new Error(`${theme.id}: a movement has an id and the sections it plays over and over`);
    }
    if (!named.every((id) => ids.has(id))) throw new Error(`${theme.id}: ${movement.id} names a section the theme has not`);
    if (movement.enters !== undefined && movement.enters !== 'bar' && movement.enters !== 'beat') {
      throw new Error(`${theme.id}: ${movement.id} comes in at a bar's line or at a beat`);
    }
  }
  return theme;
}

/** A theme's file, fetched once. */
const themes = new Map<string, Promise<Theme>>();
export function themeNamed(id: string): Promise<Theme> {
  let found = themes.get(id);
  if (!found) {
    found = fetch(contentUrl(`music/${id}.json`))
      .then((response) => {
        if (!response.ok) throw new Error(`no theme ${id}`);
        return response.json();
      })
      .then(readTheme);
    found.catch(() => themes.delete(id));
    themes.set(id, found);
  }
  return found;
}

/** The reverb's impulse: two channels of noise dying away, the same every time. */
function impulse(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * REVERB);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let seed = 11 + channel * 7919;
    for (let i = 0; i < length; i += 1) {
      seed = (seed * 16807) % 2147483647;
      data[i] = ((seed / 2147483647) * 2 - 1) * (1 - i / length) ** 2.4;
    }
  }
  return buffer;
}

/** An envelope on a gain: up to `peak` in `attack`, held, then down over `release`. */
function envelope(gain: GainNode, at: number, peak: number, attack: number, hold: number, release: number): number {
  const end = at + attack + hold + release;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), at + attack);
  gain.gain.setValueAtTime(Math.max(peak, 0.0002), at + attack + hold);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  return end;
}

function oscillator(ctx: AudioContext, type: OscillatorType, hertz: number, at: number, end: number): OscillatorNode {
  const node = ctx.createOscillator();
  node.type = type;
  node.frequency.setValueAtTime(hertz, at);
  node.start(at);
  node.stop(end + 0.05);
  return node;
}

/** A line of a bowed pad: two saws a little apart, softened, that sound on from one
 * note to the next. */
interface Line extends Held {
  saws: OscillatorNode[];
  filter: BiquadFilterNode;
  gain: GainNode;
}

/** A bowed pad's share of a note's loudness: the pad fills the sound under the other
 * voices, which stand well above it. */
const BOWED = 0.07;
/** The time constants, in seconds, of a line's slide to a note's pitch, of its swell
 * to a note's loudness, and of its dying away where no note follows. */
const SLIDE = 0.045;
const SWELL = 0.16;
const FALL = 0.4;

/** One note of a bowed pad, from `at` for `seconds`, on one of the voice's lines: the
 * line whose note ends as this one starts slides to its pitch and sounds on, with no
 * breath between the two; a line dies away only where no note follows its own. A note
 * that finds no line free starts one of its own, from silence. */
export function bowed(ctx: AudioContext, lines: Line[], pitch: number, at: number, seconds: number, loudness: number, out: AudioNode): void {
  const hertz = frequency(pitch);
  let line = lines[lineFor(lines, at, pitch)];
  const follows = line !== undefined && at - line.until < JOIN;
  if (!line) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.connect(out);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.connect(gain);
    const saws = [-7, 7].map((cents) => {
      const saw = ctx.createOscillator();
      saw.type = 'sawtooth';
      saw.detune.setValueAtTime(cents, at);
      saw.connect(filter);
      saw.start(at);
      return saw;
    });
    line = { saws, filter, gain, until: 0, pitch };
    lines.push(line);
  } else {
    // The dying away set at the end of the note before is taken back: this note follows.
    // A line just made has nothing to take back, and keeps the silence it starts from.
    line.gain.gain.cancelScheduledValues(at - JOIN);
  }
  const cutoff = Math.min(4000, hertz * 5);
  if (follows) {
    for (const saw of line.saws) saw.frequency.setTargetAtTime(hertz, at, SLIDE);
    line.filter.frequency.setTargetAtTime(cutoff, at, SLIDE);
  } else {
    for (const saw of line.saws) saw.frequency.setValueAtTime(hertz, at);
    line.filter.frequency.setValueAtTime(cutoff, at);
  }
  line.gain.gain.setTargetAtTime(loudness * BOWED, at, SWELL);
  line.gain.gain.setTargetAtTime(0, at + seconds, FALL);
  line.until = at + seconds;
  line.pitch = pitch;
}

/** How long a piano's note rings, in seconds, by its pitch alone: a struck tone dies
 * away by itself, however long the note is written (D209); a low one rings longer. */
export function pianoRing(pitch: number): number {
  return Math.min(3.2, Math.max(0.8, 2 * 2 ** ((60 - pitch) / 24)));
}

/** An organ's pipes on one key: each rank's pitch as a multiple of the note's own, and
 * its share of the sound: the note, its octaves, and the fifths between them. */
const RANKS: ReadonlyArray<readonly [times: number, share: number]> = [
  [1, 1],
  [2, 0.7],
  [3, 0.3],
  [4, 0.42],
  [6, 0.12],
  [8, 0.16],
];
/** No rank sounds above this, in hertz: a pipe that high is a whistle over the rest. */
const HIGHEST = 7000;

/** One note of a voice that is struck, plucked, blown or bowed with a stroke of its own,
 * from `at` for `seconds`, into `out`; the time its sound ends. */
export function sound(
  ctx: AudioContext,
  kind: Exclude<VoiceKind, 'strings'>,
  pitch: number,
  at: number,
  seconds: number,
  loudness: number,
  out: AudioNode,
): number {
  const hertz = frequency(pitch);
  const gain = ctx.createGain();
  gain.connect(out);
  let ends = at;
  switch (kind) {
    case 'celesta': {
      // A bell: a pure tone and its fourth partial, struck and dying away.
      const end = envelope(gain, at, loudness * 0.5, 0.004, 0, Math.max(1.4, seconds));
      ends = end;
      oscillator(ctx, 'sine', hertz, at, end).connect(gain);
      const shine = ctx.createGain();
      shine.gain.setValueAtTime(0.18, at);
      shine.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
      oscillator(ctx, 'sine', hertz * 4, at, end).connect(shine).connect(gain);
      break;
    }
    case 'pluck': {
      // A plucked string, pizzicato: short, bright at first.
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(hertz * 8, at);
      filter.frequency.exponentialRampToValueAtTime(hertz * 1.5, at + 0.25);
      filter.connect(gain);
      const end = envelope(gain, at, loudness * 0.45, 0.003, 0, Math.min(0.6, Math.max(0.25, seconds)));
      oscillator(ctx, 'triangle', hertz, at, end).connect(filter);
      ends = end;
      break;
    }
    case 'harp': {
      // A harp: a plucked string that rings longer.
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(hertz * 6, at);
      filter.frequency.exponentialRampToValueAtTime(hertz * 2, at + 0.6);
      filter.connect(gain);
      const end = envelope(gain, at, loudness * 0.4, 0.004, 0, Math.max(1.6, seconds));
      oscillator(ctx, 'triangle', hertz, at, end).connect(filter);
      ends = end;
      break;
    }
    case 'piano': {
      // A piano: a struck tone, bright at the hammer's blow and mellowing as it dies
      // away by itself, its second partial a little out of tune with the first.
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(9000, hertz * 9), at);
      filter.frequency.exponentialRampToValueAtTime(Math.min(4000, hertz * 2.5), at + 0.4);
      filter.connect(gain);
      const end = envelope(gain, at, loudness * 0.42, 0.003, 0, pianoRing(pitch));
      oscillator(ctx, 'triangle', hertz, at, end).connect(filter);
      const second = ctx.createGain();
      second.gain.setValueAtTime(0.22, at);
      second.gain.exponentialRampToValueAtTime(0.001, at + Math.min(1, pianoRing(pitch)));
      oscillator(ctx, 'sine', hertz * 2.003, at, end).connect(second).connect(filter);
      ends = end;
      break;
    }
    case 'flute': {
      // A flute: a soft tone with a little breath, a vibrato once it is held.
      const end = envelope(gain, at, loudness * 0.22, 0.06, Math.max(0, seconds - 0.1), 0.14);
      const tone = oscillator(ctx, 'sine', hertz, at, end);
      const vibrato = oscillator(ctx, 'sine', 5.2, at, end);
      const depth = ctx.createGain();
      depth.gain.setValueAtTime(0, at);
      depth.gain.linearRampToValueAtTime(hertz * 0.004, at + Math.min(0.3, seconds));
      vibrato.connect(depth).connect(tone.frequency);
      tone.connect(gain);
      const breath = noise(ctx, Math.min(0.2, seconds));
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(hertz * 2, at);
      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(0.25, at);
      breathGain.gain.exponentialRampToValueAtTime(0.001, at + Math.min(0.2, seconds));
      breath.connect(band).connect(breathGain).connect(gain);
      breath.start(at);
      breath.stop(at + Math.min(0.2, seconds));
      ends = end;
      break;
    }
    case 'brass': {
      // A horn: a saw whose filter opens as the note is blown and settles, held for
      // the note's length; a soft tone an octave under it gives it its body.
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(hertz * 1.2, at);
      filter.frequency.exponentialRampToValueAtTime(Math.min(5000, hertz * 4.5), at + 0.07);
      filter.frequency.exponentialRampToValueAtTime(Math.min(3500, hertz * 3), at + 0.3);
      filter.connect(gain);
      const end = envelope(gain, at, loudness * 0.22, 0.045, Math.max(0, seconds - 0.12), 0.16);
      oscillator(ctx, 'sawtooth', hertz, at, end).connect(filter);
      const body = ctx.createGain();
      body.gain.setValueAtTime(0.35, at);
      oscillator(ctx, 'triangle', hertz / 2, at, end).connect(body).connect(filter);
      ends = end;
      break;
    }
    case 'organ': {
      // An organ: every rank of pipes on the key at once, speaking at the key's fall
      // and sounding evenly, as loud at the note's end as at its start.
      const end = envelope(gain, at, loudness * 0.06, 0.035, Math.max(0, seconds - 0.06), 0.22);
      for (const [times, share] of RANKS) {
        if (hertz * times > HIGHEST) continue;
        const rank = ctx.createGain();
        rank.gain.setValueAtTime(share, at);
        oscillator(ctx, 'sine', hertz * times, at, end).connect(rank).connect(gain);
      }
      ends = end;
      break;
    }
    case 'cello': {
      // A cello, or a double bass under it: a stroke of the bow for each note, two saws
      // a little apart that bite as the bow takes the string and mellow as it is held.
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(5000, hertz * 9), at);
      filter.frequency.exponentialRampToValueAtTime(Math.min(3000, hertz * 4.5), at + 0.18);
      filter.connect(gain);
      const end = envelope(gain, at, loudness * 0.11, 0.025, Math.max(0, seconds - 0.1), 0.14);
      for (const cents of [-6, 6]) {
        oscillator(ctx, 'sawtooth', hertz * 2 ** (cents / 1200), at, end).connect(filter);
      }
      ends = end;
      break;
    }
    case 'snare': {
      // A march's snare, played softly: a short rattle of noise, and the skin under it.
      const length = 0.12;
      const end = envelope(gain, at, loudness * 0.55, 0.002, 0, length);
      const rattle = noise(ctx, length);
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(2400, at);
      band.Q.setValueAtTime(0.7, at);
      rattle.connect(band).connect(gain);
      rattle.start(at);
      rattle.stop(at + length);
      const skin = ctx.createGain();
      skin.gain.setValueAtTime(0.5, at);
      skin.gain.exponentialRampToValueAtTime(0.001, at + 0.06);
      const tone = oscillator(ctx, 'triangle', 220, at, end);
      tone.frequency.exponentialRampToValueAtTime(160, at + 0.05);
      tone.connect(skin).connect(gain);
      ends = end;
      break;
    }
    case 'cymbal': {
      // A cymbal: a wash of high noise that rings for its note's length, so a long note
      // is a crash that dies slowly and a short one the tick of a closed pair.
      const ring = Math.min(3, Math.max(0.04, seconds));
      const end = envelope(gain, at, loudness * 0.4, 0.002, 0, ring);
      const wash = noise(ctx, ring + 0.01);
      const high = ctx.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.setValueAtTime(5200, at);
      const top = ctx.createBiquadFilter();
      top.type = 'lowpass';
      top.frequency.setValueAtTime(12000, at);
      top.frequency.exponentialRampToValueAtTime(7000, at + ring);
      wash.connect(high).connect(top).connect(gain);
      wash.start(at);
      wash.stop(end);
      ends = end;
      break;
    }
    case 'drum': {
      // A soft drum: a low thump falling in pitch, and a brush of noise.
      const end = envelope(gain, at, loudness * 0.5, 0.004, 0, 0.45);
      const thump = oscillator(ctx, 'sine', hertz * 2, at, end);
      thump.frequency.exponentialRampToValueAtTime(hertz, at + 0.12);
      thump.connect(gain);
      const brush = noise(ctx, 0.1);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, at);
      const brushGain = ctx.createGain();
      brushGain.gain.setValueAtTime(0.12, at);
      brushGain.gain.exponentialRampToValueAtTime(0.001, at + 0.1);
      brush.connect(filter).connect(brushGain).connect(gain);
      brush.start(at);
      brush.stop(at + 0.1);
      ends = end;
      break;
    }
  }
  return ends;
}

/** A theme as it plays: what sounds of it, where that run's first beat lies on the audio
 * clock, how far its notes are scheduled, and each voice's gain, under the theme's own. */
interface Playing {
  theme: Theme;
  run: Run;
  zero: number;
  /** The movement asked for while another sounds, and the line it comes in at (D316). */
  turn: { run: Run; at: number } | null;
  /** The audio clock's time up to which the notes are scheduled. */
  scheduled: number;
  heard: Heard;
  out: GainNode;
  voices: Map<string, GainNode>;
  /** The lines of each bowed pad, by the voice's name. */
  lines: Map<string, Line[]>;
}

/** The page's music: the theme it is asked for, played once a gesture lets it. */
class Music {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  /** The music's way to the speakers, its reverb with it: taken off while no theme
   * plays, so that the audio thread does not work on silence while a sound effect keeps
   * the context awake. */
  private chain: AudioNode[] = [];
  private connected = false;
  private playing: Playing | null = null;
  private wanted: { id: string; movement?: string; heard: Heard } | null = null;
  private volume = 0.6;
  private unlocked = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  /** The theme being fetched, so that a later wish wins over an earlier one. */
  private asking = 0;
  /** The voices' volumes set by hand on the page of themes (D203), by voice. */
  private mixed: Record<string, number> = {};

  /** The music's volume from the settings, 0 (none) to 1. */
  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.level(), this.ctx.currentTime, 0.1);
    }
    if (this.volume === 0) this.stop();
    else void this.start();
    this.publish();
  }

  /** The theme to play, or one of its movements as `theme/movement` (D316), heard as a story or
   * a level hears it: from now, or from the first gesture. Another theme, or the same
   * heard elsewhere, plays as its file says, with no voice set by hand. A movement of the
   * theme that sounds comes in at the next bar's line, or beat, with no break. */
  play(cue: string, heard: Heard): void {
    const { id, movement } = cueOf(cue);
    if (this.wanted?.id !== id || this.wanted.heard !== heard) this.mixed = {};
    this.wanted = { id, heard, ...(movement ? { movement } : {}) };
    void this.start();
    this.publish();
  }

  /** A voice of the theme that plays set by hand, for the page of themes (D203): its
   * volume from 0 (silent) to 1 in the place of its own, or its own again with null. */
  mix(voice: string, volume: number | null): void {
    if (volume === null) delete this.mixed[voice];
    else this.mixed[voice] = Math.min(1, Math.max(0, volume));
    const playing = this.playing;
    if (!playing || !this.ctx || playing.theme.id !== this.wanted?.id) return;
    const level = voiceLevels(playing.theme, playing.heard, this.mixed)[voice];
    playing.voices.get(voice)?.gain.setTargetAtTime(level ?? 0, this.ctx.currentTime, 0.05);
  }

  /** Every voice as the theme's file says, none set by hand. */
  unmix(): void {
    for (const voice of Object.keys(this.mixed)) this.mix(voice, null);
  }

  /** Where the theme that plays is in what sounds of it, how long that lasts and the
   * section it is in, in seconds, for the page of themes (D312), with the movement that
   * sounds when it is one (D316); null while none plays. */
  get position(): { at: number; length: number; section: string; movement?: string } | null {
    const playing = this.playing;
    if (!playing || !this.ctx) return null;
    const { run, theme } = playing;
    const beat = secondsPerBeat(theme);
    const length = (run.lead.beats + run.round.beats) * beat;
    if (length <= 0) return null;
    const at = runBeat(run, (this.ctx.currentTime - playing.zero) / beat);
    const section = run.sections.find((each) => at < each.ends) ?? run.sections.at(-1);
    return { at: at * beat, length, section: section?.id ?? '', ...(run.movement ? { movement: run.movement } : {}) };
  }

  /** The theme that plays taken to a moment of its loop, in seconds from its start, for
   * the page of themes (D312): what sounds is cut short, and the whole theme sounds on
   * from there, its voices as they are set. */
  seek(seconds: number): void {
    const ctx = this.ctx;
    const playing = this.playing;
    if (!ctx || !playing) return;
    const length = loopSeconds(playing.theme);
    const from = length > 0 ? Math.min(Math.max(0, seconds), length) % length : 0;
    this.fadeOut(playing, CUT);
    if (this.wanted?.id === playing.theme.id) this.wanted = { id: this.wanted.id, heard: this.wanted.heard };
    this.playing = this.begin(ctx, playing.theme, playing.heard, undefined, from, CUT);
    this.publish();
  }

  /** How long until the music turns to what was last asked of it, in seconds: the
   * movement asked for of the theme that sounds, coming in at its line (D320); null where
   * nothing turns. */
  get turning(): number | null {
    return this.ctx && this.playing ? turnIn(this.playing.turn, this.ctx.currentTime) : null;
  }

  /** What the page asked to play, and whether it plays. */
  get state(): { music: string; theme?: string; movement?: string; heard?: Heard } {
    const music = this.volume === 0 ? 'off' : !this.unlocked ? 'waiting' : this.playing ? 'playing' : 'still';
    return { music, theme: this.wanted?.id, movement: this.wanted?.movement, heard: this.wanted?.heard };
  }

  /** The first gesture on the page: the browser lets sound start. */
  unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    void this.start();
    this.publish();
  }

  /** The tab hidden or shown: the music waits while no one sees the page, and the
   * context wakes when it shows only if something is to sound (sfx.ts). */
  setHidden(hidden: boolean): void {
    setAudioHidden(hidden);
  }

  private level(): number {
    return LEVEL * this.volume ** 1.5;
  }

  private async start(): Promise<void> {
    const wanted = this.wanted;
    if (!wanted || !this.unlocked || this.volume === 0) return;
    const ctx = this.ctx ?? audio();
    if (!ctx) return;
    this.setUp(ctx);
    wake(ctx);
    if (this.playing?.theme.id === wanted.id) {
      if (this.playing.heard !== wanted.heard) this.hear(this.playing, wanted.heard);
      this.turn(ctx, this.playing, wanted.movement);
      return;
    }
    const asked = (this.asking += 1);
    let theme: Theme;
    try {
      theme = await themeNamed(wanted.id);
    } catch {
      return;
    }
    if (asked !== this.asking || this.wanted !== wanted || this.volume === 0) return;
    this.fadeOut(this.playing);
    this.connect();
    this.playing = this.begin(ctx, theme, wanted.heard, wanted.movement);
    this.ticking(true);
    keepAwake(this, true);
    this.publish();
  }

  private setUp(ctx: AudioContext): void {
    if (this.ctx) return;
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.setValueAtTime(this.level(), ctx.currentTime);
    const reverb = ctx.createConvolver();
    reverb.buffer = impulse(ctx);
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(WET, ctx.currentTime);
    this.master = master;
    this.chain = [master, reverb, wet];
    this.connect();
  }

  /** The timer that schedules the next moments' notes: it runs while a theme plays or
   * fades, and is stopped with the context's sleep (D231). */
  private ticking(on: boolean): void {
    if (on && !this.timer) this.timer = setInterval(() => this.schedule(), EVERY * 1000);
    if (!on && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** A theme set to play, the whole of it or the movement named, from `from` seconds into
   * it, heard within `fade` seconds. */
  private begin(ctx: AudioContext, theme: Theme, heard: Heard, movement?: string, from = 0, fade = FADE): Playing {
    const out = ctx.createGain();
    const now = ctx.currentTime;
    out.gain.setValueAtTime(0.0001, now);
    out.gain.exponentialRampToValueAtTime(1, now + fade);
    out.connect(this.master as GainNode);
    const levels = voiceLevels(theme, heard, this.mixed);
    const voices = new Map<string, GainNode>();
    for (const name of Object.keys(theme.voices)) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(levels[name] ?? 0, now);
      gain.connect(out);
      voices.set(name, gain);
    }
    const first = now + 0.1;
    const run = runOf(theme, movement);
    return { theme, run, zero: first - from, turn: null, scheduled: first, heard, out, voices, lines: new Map() };
  }

  /** Another movement of the theme that plays asked for (D316): it comes in at the next
   * line of what sounds that no note is scheduled past, a bar's or a beat's as the
   * movement says, and what sounds goes on until then. The movement that sounds, or the one
   * that is to come in, asked for again changes nothing. */
  private turn(ctx: AudioContext, playing: Playing, movement: string | undefined): void {
    const named = playing.theme.movements?.find((each) => each.id === movement)?.id;
    if ((playing.turn?.run ?? playing.run).movement === named) return;
    if (playing.run.movement === named) {
      playing.turn = null;
      return;
    }
    const run = runOf(playing.theme, named);
    const from = Math.max(playing.scheduled, ctx.currentTime);
    playing.turn = { run, at: turnAt(playing.theme, playing.run, playing.zero, from, run.enters) };
  }

  /** The theme that plays heard elsewhere: every voice fades to its loudness there. */
  private hear(playing: Playing, heard: Heard): void {
    const ctx = this.ctx as AudioContext;
    const levels = voiceLevels(playing.theme, heard, this.mixed);
    for (const [name, gain] of playing.voices) {
      gain.gain.setTargetAtTime(levels[name] ?? 0, ctx.currentTime, FADE / 4);
    }
    playing.heard = heard;
    this.publish();
  }

  private fadeOut(playing: Playing | null, fade = FADE): void {
    if (!playing || !this.ctx) return;
    const now = this.ctx.currentTime;
    playing.out.gain.cancelScheduledValues(now);
    playing.out.gain.setValueAtTime(Math.max(playing.out.gain.value, 0.0002), now);
    playing.out.gain.exponentialRampToValueAtTime(0.0001, now + fade);
    const silent = now + fade + AHEAD + 1;
    for (const lines of playing.lines.values()) {
      for (const line of lines) for (const saw of line.saws) saw.stop(silent);
    }
    setTimeout(() => playing.out.disconnect(), (fade + AHEAD + 1.5) * 1000);
  }

  private stop(): void {
    this.fadeOut(this.playing);
    this.playing = null;
    // Once the fade has ended and nothing plays, the way to the speakers is taken off,
    // and the music lets the context sleep.
    setTimeout(() => {
      if (this.playing) return;
      this.disconnect();
      this.ticking(false);
      keepAwake(this, false);
    }, (FADE + AHEAD + 2) * 1000);
  }

  /** The music's way to the speakers: the master, dry and through the reverb. */
  private connect(): void {
    const [master, reverb, wet] = this.chain;
    if (this.connected || !this.ctx || !master || !reverb || !wet) return;
    master.connect(this.ctx.destination);
    master.connect(reverb).connect(wet).connect(this.ctx.destination);
    this.connected = true;
  }

  private disconnect(): void {
    if (!this.connected) return;
    for (const node of this.chain) node.disconnect();
    this.connected = false;
  }

  /** The notes of the next moments, on the audio clock: a voice silenced by hand is
   * scheduled too, so that it sounds again at once when it is let. */
  private schedule(): void {
    const ctx = this.ctx;
    const playing = this.playing;
    if (!ctx || !playing || ctx.state !== 'running') return;
    const until = ctx.currentTime + AHEAD;
    if (until <= playing.scheduled) return;
    // A page that slept a while starts again at the moment it wakes, not behind it.
    let from = Math.max(playing.scheduled, ctx.currentTime, playing.zero);
    const turn = playing.turn;
    if (turn && until > turn.at) {
      // What sounds is scheduled up to the line, and the movement asked for from it (D316).
      this.sounding(ctx, playing, from, turn.at - 1e-6);
      playing.run = turn.run;
      playing.zero = turn.at;
      playing.turn = null;
      from = Math.max(from, turn.at);
    }
    this.sounding(ctx, playing, from, until);
    playing.scheduled = until;
  }

  /** The notes of what sounds that start from `from` up to `to` on the audio clock. */
  private sounding(ctx: AudioContext, playing: Playing, from: number, to: number): void {
    for (const note of timedRun(playing.theme, playing.run, playing.zero, from, to)) {
      const voice = playing.theme.voices[note.voice];
      const out = playing.voices.get(note.voice);
      if (!voice || !out) continue;
      if (voice.kind === 'strings') {
        let lines = playing.lines.get(note.voice);
        if (!lines) playing.lines.set(note.voice, (lines = []));
        bowed(ctx, lines, note.pitch, note.at, note.seconds, note.loudness, out);
      } else {
        sound(ctx, voice.kind, note.pitch, note.at, note.seconds, note.loudness, out);
      }
    }
  }

  private publish(): void {
    const root = document.documentElement.dataset;
    const { music, theme, movement, heard } = this.state;
    root.music = music;
    if (theme) root.musicTheme = theme;
    if (movement) root.musicMovement = movement;
    else delete root.musicMovement;
    if (heard) root.musicHeard = heard;
  }

  /** For the tests: the timer stopped. */
  dispose(): void {
    this.ticking(false);
  }
}

export const music = new Music();

/** The music let start at the first gesture on the page, or at once where the browser
 * lets sound start with the page (D372), and still while the tab is hidden. */
export function listenForMusic(target: Document = document): void {
  const unlock = () => {
    music.unlock();
    target.removeEventListener('pointerdown', unlock, true);
    target.removeEventListener('keydown', unlock, true);
  };
  target.addEventListener('pointerdown', unlock, true);
  target.addEventListener('keydown', unlock, true);
  target.addEventListener('visibilitychange', () => music.setHidden(target.visibilityState === 'hidden'));
  // Where the browser lets sound start with the page (it was reached by a click on the
  // site's own welcome page, D372), the music does: no gesture is waited for.
  const ctx = audio();
  if (ctx?.state === 'running') {
    unlock();
    wake(ctx);
  }
}

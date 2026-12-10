// Loading a lesson: lesson.json and its Markdown in the player's language, from
// content/lessons/<id>/ (D33, D56). Pages are separated by a line of `---`; a
// fenced block marked `python try`, on any page, is code the child runs and changes
// on the page itself (D142); the one on the last page is the lesson's example: the
// level after it starts with its own program, never with it (D63). The fence says the
// page's test (D354): `python try`, the block run; `python try change`, a code other
// than the given one run; `python try rename`, the given variable renamed in a run with
// no error; `python try rename error`, that and a run ended on an unknown name. A fence
// with other words is plain code. The Markdown is taken apart by lessonparts.ts. A lesson
// may have a short form, short.<lang>.md (D379): its title and one page, read before the
// level in a game that reads its lessons short.

import { fallbackLanguage, forWizard, type Language } from '../i18n';
import { contentUrl } from './address';
import { readLesson } from './lessonparts';

export { type LessonTest, type PagePart, pageParts, readLesson } from './lessonparts';

export interface Lesson {
  id: string;
  /** The names the lesson explains, which the level after it teaches. */
  teaches: string[];
  title: string;
  /** Each page's Markdown. */
  pages: string[];
  /** The last page's block, the example, or null when the lesson has none. */
  tryCode: string | null;
  /** Who teaches the lesson: a character of story.md (D67). */
  speaker?: string;
  /** The short form's one page, its title first (D379, D386), where the lesson has one. */
  short?: string;
}

export class LessonNotFound extends Error {
  constructor(readonly id: string) {
    super(`no lesson ${id}`);
  }
}

async function fetched(url: string, kind: 'json' | 'text'): Promise<string | null> {
  const response = await fetch(url);
  const type = response.headers.get('content-type') ?? '';
  // A missing file comes back as the page itself, in HTML.
  if (!response.ok || type.includes('html')) return null;
  if (kind === 'json' && !type.includes('json')) return null;
  return response.text();
}

/** A lesson's reply in a language (D380): its title, its text, maybe code, and maybe one
 * line said after the code, the text and the line in Markdown. */
export interface ReplyWords {
  title: string;
  text: string;
  code?: string;
  after?: string;
}

/** Each lesson's replies' words, by lesson and language, fetched when first needed and
 * kept for the visit, as the file says them. */
const repliesKept = new Map<string, Promise<Record<string, ReplyWords> | null>>();

async function fetchReplies(lesson: string, lang: Language): Promise<Record<string, ReplyWords> | null> {
  const url = (language: string) => contentUrl(`lessons/${lesson}/replies.${language}.json`);
  const text = (await fetched(url(lang), 'json')) ?? (await fetched(url(fallbackLanguage), 'json'));
  if (text === null) return null;
  const replies = (JSON.parse(text) as { replies?: Record<string, ReplyWords> }).replies;
  return replies && typeof replies === 'object' ? replies : null;
}

/** A lesson's replies' words in a language, its fallback's where it has none (D380): the
 * wizard's words put in the text and in the line after the code (D37). Null where the
 * lesson has none. */
export async function loadReplies(lesson: string, lang: Language): Promise<Record<string, ReplyWords> | null> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(lesson)) return null;
  const key = `${lesson}/${lang}`;
  let kept = repliesKept.get(key);
  if (!kept) {
    kept = fetchReplies(lesson, lang).catch(() => null);
    repliesKept.set(key, kept);
  }
  const replies = await kept;
  if (!replies) return null;
  return Object.fromEntries(
    Object.entries(replies).map(([id, reply]) => [
      id,
      {
        ...reply,
        text: forWizard(reply.text),
        ...(reply.after !== undefined ? { after: forWizard(reply.after) } : {}),
      },
    ]),
  );
}

/** A lesson in a language; with `short`, where the course says it has one, its short
 * form too (D379). */
export async function loadLesson(id: string, lang: Language, short = false): Promise<Lesson> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new LessonNotFound(id);
  const lessonUrl = (file: string) => contentUrl(`lessons/${id}/${file}`);
  const inLanguage = async (name: string) =>
    (await fetched(lessonUrl(`${name}${lang}.md`), 'text')) ??
    (await fetched(lessonUrl(`${name}${fallbackLanguage}.md`), 'text'));
  const [about, markdown, shortMarkdown] = await Promise.all([
    fetched(lessonUrl('lesson.json'), 'json'),
    inLanguage(''),
    short ? inLanguage('short.') : Promise.resolve(null),
  ]);
  if (!about) throw new LessonNotFound(id);
  if (markdown === null) throw new LessonNotFound(id);
  const { teaches, speaker } = JSON.parse(about) as { teaches?: string[]; speaker?: string };
  // The wizard's words go in before the pages are cut (D37).
  return {
    id,
    teaches: teaches ?? [],
    ...readLesson(forWizard(markdown)),
    ...(typeof speaker === 'string' ? { speaker } : {}),
    ...(shortMarkdown !== null ? { short: forWizard(shortMarkdown).trim() } : {}),
  };
}

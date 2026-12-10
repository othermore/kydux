// The course as the lessons' pages are made from it (lessons.ts, D401): the chapters in
// order with their lessons, each lesson's teacher and its words in every language, read
// from the repository's content/ as the game reads them (a language without a lesson's
// file reads English), and the size of each portrait. The build's configuration reads it
// in Node (vite.config.ts, welcomePages), and so do the tests of the pages.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { FamiliarTable } from '../content/familiar.ts';
import { ROOT_LANGUAGE } from './address.ts';
import type { CourseChapter, CourseLesson, LessonCourse } from './lessons.ts';

/** A picture's width and height, read from its WebP file's header; null for a file that
 * is no WebP. */
export function webpSize(file: Uint8Array): { width: number; height: number } | null {
  const text = (from: number, to: number) => String.fromCharCode(...file.subarray(from, to));
  if (file.length < 30 || text(0, 4) !== 'RIFF' || text(8, 12) !== 'WEBP') return null;
  const at = (n: number) => file[n] ?? 0;
  const three = (n: number) => at(n) | (at(n + 1) << 8) | (at(n + 2) << 16);
  switch (text(12, 16)) {
    case 'VP8X':
      return { width: three(24) + 1, height: three(27) + 1 };
    case 'VP8 ':
      return { width: (at(26) | (at(27) << 8)) & 0x3fff, height: (at(28) | (at(29) << 8)) & 0x3fff };
    case 'VP8L': {
      const bits = at(21) | (at(22) << 8) | (at(23) << 16) | (at(24) << 24);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    default:
      return null;
  }
}

/** The course of the repository at `repo`, in the languages `langs`, with the familiars'
 * table the game reads and the world's stamp its files are asked by. */
export function readCourse(repo: string, langs: readonly string[], familiars: FamiliarTable, stamp: string): LessonCourse {
  const content = join(repo, 'content');
  const json = (...path: string[]) => JSON.parse(readFileSync(join(content, ...path), 'utf8')) as Record<string, unknown>;
  const text = (...path: string[]) => {
    const file = join(content, ...path);
    return existsSync(file) ? readFileSync(file, 'utf8') : null;
  };
  const folder = join(content, 'chapters');
  const names = readdirSync(folder)
    .filter((name) => existsSync(join(folder, name, 'chapter.json')))
    .sort();
  const chapters: CourseChapter[] = [];
  const lessons: CourseLesson[] = [];
  names.forEach((name, at) => {
    const chapter = json('chapters', name, 'chapter.json') as { id?: string; items?: string[] };
    const id = chapter.id ?? name;
    const own = (chapter.items ?? []).filter((item) => item.startsWith('lesson:')).map((item) => item.slice(7));
    chapters.push({
      id,
      number: at + 1,
      titles: Object.fromEntries(
        langs.map((lang) => [lang, (JSON.parse(text('chapters', name, `text.${lang}.json`) ?? '{}') as { title?: string }).title ?? '']),
      ),
      lessons: own,
    });
    own.forEach((lesson, place) => {
      const about = json('lessons', lesson, 'lesson.json') as { speaker?: unknown };
      const read = (prefix: string) =>
        Object.fromEntries(
          langs.map((lang) => [lang, text('lessons', lesson, `${prefix}${lang}.md`) ?? text('lessons', lesson, `${prefix}${ROOT_LANGUAGE}.md`)]),
        );
      const whole = read('');
      for (const [lang, words] of Object.entries(whole)) {
        if (words === null) throw new Error(`The lesson "${lesson}" has no words in "${lang}".`);
      }
      lessons.push({
        id: lesson,
        chapter: id,
        chapterNumber: at + 1,
        number: place + 1,
        speaker: typeof about.speaker === 'string' ? about.speaker : null,
        whole: whole as Record<string, string>,
        short: read('short.'),
      });
    });
  });
  const pictures = join(content, 'art', 'portraits');
  const portraits = Object.fromEntries(
    readdirSync(pictures)
      .filter((name) => name.endsWith('.webp'))
      .flatMap((name) => {
        const size = webpSize(readFileSync(join(pictures, name)));
        return size ? [[name.slice(0, -5), size]] : [];
      }),
  );
  return { chapters, lessons, familiars, portraits, stamp };
}

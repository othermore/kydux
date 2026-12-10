// Every lesson of the course as a page of plain HTML, and the lessons' index, in each
// language (D401): what the build writes from the lessons' own files, so that a search
// engine reads them and a visitor reads a lesson without the game. A lesson's page is
// the whole lesson, its pages one under another, read as a game with no wizard and no
// familiar reads it, by the game's own functions; its teacher beside it, as the game
// draws a lesson (D67), with the game's own classes. Its code is read, not run: under
// each block the game runs, and at the lesson's end, a button leads to the game (D402).
// Its head says what the lesson teaches, in the short form's first words (D403). The
// pages are of the welcome page's kind, in its frame (page.ts, D404).
//
// This module is pure, as page.ts is: it takes the course as plain values (read by the
// build's configuration from content/, course.ts) and gives strings, and runs in Node.

import { marked } from 'marked';
import { checkedFamiliar, type FamiliarTable, familiarWords } from '../content/familiar.ts';
import { pageParts, readLesson } from '../content/lessonparts.ts';
import { friendOf, mateOf, personal } from '../i18n/personal.ts';
import { lessonAddress, lessonsAddress, ROOT_LANGUAGE, welcomeAddress } from './address.ts';
import { coded, data, described, el, escaped, frame, noticeWords, PLAY, type WelcomePage, type Words } from './page.ts';

/** A lesson of the course, as its files say it. */
export interface CourseLesson {
  id: string;
  /** Its chapter's id, and the chapter's number in the course, from 1. */
  chapter: string;
  chapterNumber: number;
  /** Its place among its chapter's lessons, from 1: the game's number for it (D56). */
  number: number;
  /** Who teaches it (lesson.json's `speaker`, D67): a character, `friend` or `mate`. */
  speaker: string | null;
  /** The whole lesson's Markdown and its short form's (D379), by language, each in
   * English where a language has none, as the game reads them. */
  whole: Record<string, string>;
  short: Record<string, string | null>;
}

/** A chapter of the course: its id, its number from 1, its title by language and its
 * lessons' ids in order. */
export interface CourseChapter {
  id: string;
  number: number;
  titles: Record<string, string>;
  lessons: string[];
}

/** What the lessons' pages are made from. */
export interface LessonCourse {
  chapters: CourseChapter[];
  /** Every lesson, in the course's order across the chapters. */
  lessons: CourseLesson[];
  /** The first year's table of familiars, whose default a game with none speaks of. */
  familiars: FamiliarTable;
  /** The size of each portrait the game has, by its id. */
  portraits: Record<string, { width: number; height: number }>;
  /** The world's stamp, which the game asks a file under content/ by (D230). */
  stamp: string;
}

/** The longest description, and the shortest a sentence's end may cut it to. */
const MOST = 160;
const LEAST = 80;

/** A lesson by its id; a lesson the course does not have stops the build. */
function lessonOf(course: LessonCourse, id: string): CourseLesson {
  const lesson = course.lessons.find((one) => one.id === id);
  if (!lesson) throw new Error(`The course has no lesson "${id}".`);
  return lesson;
}

/** A text as a game with no wizard reads it (D37, D266): every choice at its first
 * side, the friend and the classmate of a game not begun, and the familiar a game with
 * none chosen speaks of, the table's default, in the page's language. */
export function asRead(t: Words, table: FamiliarTable): (text: string) => string {
  const friend = t(`characters.${friendOf(null).id}`);
  const mate = t(`characters.${mateOf(null).id}`);
  const familiar = familiarWords(
    checkedFamiliar(null, table),
    table,
    (kind) => ({
      kind: t(`familiars.${kind}.kind`),
      a_kind: t(`familiars.${kind}.a_kind`),
      gender: t(`familiars.${kind}.gender`) === 'f' ? 'f' : 'm',
    }),
    (color, gender) => t(`familiars.colors.${color}.${gender}`),
  );
  return (text) => personal(text, null, t('wizard.no_name'), friend, mate, familiar);
}

/** A text cut to `most` characters: at the end of its last sentence that ends between
 * `least` and `most`, else at its last whole word, with an ellipsis. */
export function cut(text: string, most = MOST, least = LEAST): string {
  if (text.length <= most) return text;
  let end = -1;
  for (const found of text.matchAll(/[.!?…]["'»”)]?(?=\s|$)/g)) {
    const after = found.index + found[0].length;
    if (after >= least && after <= most) end = after;
  }
  if (end > 0) return text.slice(0, end);
  const room = text.slice(0, most);
  const word = room.lastIndexOf(' ');
  return `${(word > 0 ? room.slice(0, word) : room.slice(0, most - 1)).replace(/[\s,;:—–-]+$/, '')}…`;
}

/** Markdown's marks taken off a text: links to their words, code to its letters, the
 * emphasis gone; inside code, nothing is taken, so that a Python name keeps its
 * underscores. */
function plain(markdown: string): string {
  return markdown
    .split(/(`[^`]*`)/)
    .map((piece, at) =>
      at % 2 === 1
        ? piece.slice(1, -1)
        : piece
            .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/\*+/g, '')
            .replace(/(^|[\s(¿¡"«])_+([^_]+?)_+(?=$|[\s.,;:!?)"»])/g, '$1$2'),
    )
    .join('');
}

/** What a page says of a lesson to a search engine: the first paragraph of its short
 * form, neither a heading nor a block of code, as plain text on one line, cut to 160
 * characters (`cut`). */
export function summary(markdown: string): string {
  const paragraphs = markdown
    .replace(/```[\s\S]*?```/g, '\n\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== '' && !paragraph.startsWith('#') && paragraph !== '---');
  return cut(plain(paragraphs[0] ?? '').replace(/\s+/g, ' ').trim());
}

/** A lesson's title as a line of plain text. */
function titleText(title: string): string {
  return plain(title);
}

/** The page's own address, and every language's, at the published host. */
function addressed(page: WelcomePage, address: (lang: string) => string): string[] {
  return [
    ...page.langs.map((lang) => el('link', { rel: 'alternate', hreflang: lang, href: `${page.origin}${address(lang)}` })),
    el('link', { rel: 'alternate', hreflang: 'x-default', href: `${page.origin}${address(ROOT_LANGUAGE)}` }),
  ];
}

/** A lesson's whole Markdown, read, in the page's language. */
function wholeLesson(lesson: CourseLesson, page: WelcomePage, read: (text: string) => string) {
  const markdown = lesson.whole[page.lang] ?? lesson.whole[ROOT_LANGUAGE];
  if (markdown === undefined) throw new Error(`The lesson "${lesson.id}" has no words in "${page.lang}".`);
  return readLesson(read(markdown));
}

/** A lesson's page's head (D403): what it says of itself, as the welcome page's head
 * does (`described`), every language's page of the lesson, the lesson described for a
 * search engine, and the notice's words as data. */
export function lessonHead(page: WelcomePage, t: Words, course: LessonCourse, id: string): string {
  const lesson = lessonOf(course, id);
  const read = asRead(t, course.familiars);
  const title = titleText(wholeLesson(lesson, page, read).title);
  const short = lesson.short[page.lang] ?? lesson.short[ROOT_LANGUAGE] ?? null;
  const description = summary(read(short ?? (lesson.whole[page.lang] ?? '')));
  const url = `${page.origin}${lessonAddress(page.lang, id)}`;
  return [
    ...described(t('lesson_page.title', { title }), description, url, page.origin, t),
    ...addressed(page, (lang) => lessonAddress(lang, id)),
    data('application/ld+json', {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: title,
      description,
      inLanguage: page.lang,
      url,
      learningResourceType: 'lesson',
      isAccessibleForFree: true,
      teaches: 'Python',
      isPartOf: `${page.origin}${welcomeAddress(page.lang)}`,
    }),
    data('application/json', noticeWords(t), 'cookie-words'),
  ].join('\n    ');
}

/** A link drawn as the big button, to the game. */
function toTheGame(id: string | undefined, words: string): string {
  return el('a', { id, class: 'big-button', href: PLAY }, [escaped(words)]);
}

/** The teacher beside the lesson's words (D67, D194): the speaker, or for the friend and
 * the classmate the ones of a game not begun, with its portrait and its name; nothing
 * where the speaker has no portrait. */
function teacher(lesson: CourseLesson, t: Words, course: LessonCourse): string {
  const who =
    lesson.speaker === 'friend' ? friendOf(null).id : lesson.speaker === 'mate' ? mateOf(null).id : lesson.speaker;
  const size = who ? course.portraits[who] : undefined;
  if (!who || !size) return '';
  return el('figure', { id: 'lesson-teacher', class: 'lesson-teacher' }, [
    el('img', {
      class: 'portrait large',
      src: `/content/art/portraits/${who}.webp?v=${course.stamp}`,
      alt: '',
      width: String(size.width),
      height: String(size.height),
    }),
    el('figcaption', {}, [escaped(t(`characters.${who}`))]),
  ]);
}

/** A page of the lesson as it is read here: its words by marked, as the game draws them,
 * and each block the game runs as plain code with a button under it to the game (D402);
 * a plain block of Python is marked's, with no button, as in the game. */
function readPage(markdown: string, t: Words): string {
  return pageParts(markdown)
    .map((part) =>
      'markdown' in part
        ? marked.parse(part.markdown, { async: false })
        : el('pre', {}, [el('code', {}, [escaped(part.code.replace(/\n$/, ''))])]) +
          el('p', { class: 'lesson-try' }, [el('a', { class: 'quiet-button', href: PLAY }, [escaped(t('lesson_page.try'))])]),
    )
    .join('');
}

/** A lesson's page's body (D401, D402), in the welcome page's frame: its label and the
 * way to the index; the teacher and the lesson whole, its title the page's one heading;
 * the button to the game; and the lessons before and after it in the course. */
export function lessonBody(page: WelcomePage, t: Words, course: LessonCourse, id: string): string {
  const lesson = lessonOf(course, id);
  const read = asRead(t, course.familiars);
  const { title, pages } = wholeLesson(lesson, page, read);
  // The title is the first page's heading: written once, at the top.
  const heading = /^#\s+.+$/m;
  const words = pages.map((one, at) => readPage(at === 0 ? one.replace(heading, '') : one, t)).join('');
  const at = course.lessons.indexOf(lesson);
  const titleOf = (other: CourseLesson) => titleText(wholeLesson(other, page, read).title);
  const before = course.lessons[at - 1];
  const after = course.lessons[at + 1];
  const neighbours = [
    ...(before
      ? [
          el('a', { class: 'quiet-button', rel: 'prev', href: lessonAddress(page.lang, before.id) }, [
            escaped(t('lesson_page.previous', { title: titleOf(before) })),
          ]),
        ]
      : []),
    ...(after
      ? [
          el('a', { class: 'quiet-button', rel: 'next', href: lessonAddress(page.lang, after.id) }, [
            escaped(t('lesson_page.next', { title: titleOf(after) })),
          ]),
        ]
      : []),
  ];
  const label = t('kinds.in_chapter', {
    chapter: lesson.chapterNumber,
    item: t('kinds.lesson', { n: lesson.number }),
  });
  const inside = el('div', { class: 'lesson-screen taught lesson-static' }, [
    el('div', { class: 'lesson-top' }, [
      el('span', { id: 'lesson-number', class: 'item-number' }, [escaped(label)]),
      el('a', { class: 'quiet-button small', href: lessonsAddress(page.lang) }, [escaped(t('lesson_page.all'))]),
    ]),
    el('div', { class: 'lesson-body' }, [
      teacher(lesson, t, course),
      el('article', { class: 'lesson-page' }, [
        el('h1', {}, [marked.parseInline(title, { async: false })]),
        words,
      ]),
    ]),
    el('div', { class: 'lesson-end' }, [toTheGame('lesson-play', t('lesson_page.play'))]),
    el('nav', { class: 'lesson-nav' }, neighbours),
  ]);
  return frame(page, t, inside, { language: (lang) => lessonAddress(lang, id), brand: 'p' });
}

/** The index's head (D403): its title and its words as the description, every
 * language's index, the lessons as a list for a search engine, and the notice's words. */
export function indexHead(page: WelcomePage, t: Words, course: LessonCourse): string {
  const read = asRead(t, course.familiars);
  const description = cut(t('lesson_page.index_text'));
  const url = `${page.origin}${lessonsAddress(page.lang)}`;
  return [
    ...described(t('lesson_page.index_title'), description, url, page.origin, t),
    ...addressed(page, lessonsAddress),
    data('application/ld+json', {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: t('lesson_page.index_title'),
      description,
      url,
      inLanguage: page.lang,
      itemListElement: course.lessons.map((lesson, at) => ({
        '@type': 'ListItem',
        position: at + 1,
        name: titleText(wholeLesson(lesson, page, read).title),
        url: `${page.origin}${lessonAddress(page.lang, lesson.id)}`,
      })),
    }),
    data('application/json', noticeWords(t), 'cookie-words'),
  ].join('\n    ');
}

/** The index's body (D403), in the frame: its title and its words; each chapter with the
 * game's label for it, the ideas it introduces and its lessons, each a link to its page;
 * and the button to the game. Lessons alone: no level and no story. */
export function indexBody(page: WelcomePage, t: Words, course: LessonCourse): string {
  const read = asRead(t, course.familiars);
  const chapters = course.chapters.map((chapter) => {
    const title = chapter.titles[page.lang] ?? chapter.titles[ROOT_LANGUAGE];
    if (!title) throw new Error(`The chapter ${chapter.id} has no title in "${page.lang}".`);
    return el('section', { class: 'lesson-chapter', id: `chapter-${chapter.number}` }, [
      el('h2', {}, [escaped(t('kinds.in_chapter', { chapter: chapter.number, item: title }))]),
      el('p', { class: 'lesson-chapter-learned' }, [coded(t(`shell.learned.${chapter.id}`))]),
      el(
        'ol',
        { class: 'lesson-list' },
        chapter.lessons.map((id) =>
          el('li', {}, [
            el('a', { href: lessonAddress(page.lang, id) }, [
              escaped(titleText(wholeLesson(lessonOf(course, id), page, read).title)),
            ]),
          ]),
        ),
      ),
    ]);
  });
  const inside = el('div', { class: 'lesson-screen lesson-static lesson-index' }, [
    el('article', { class: 'lesson-page' }, [
      el('h1', {}, [escaped(t('lesson_page.index_title'))]),
      el('p', {}, [escaped(t('lesson_page.index_text'))]),
      ...chapters,
    ]),
    el('div', { class: 'lesson-end' }, [toTheGame('lessons-play', t('lesson_page.index_play'))]),
  ]);
  return frame(page, t, inside, { language: lessonsAddress, brand: 'p' });
}

// Where each language's pages are (D368, D401): the site's root in the language a browser
// with no catalogue of its own reads, and a folder of its own for every other; the
// lessons' index and each lesson's page in a folder `lessons/` of the language's. It
// imports nothing: the build's configuration, the pages' renderers and the game's header
// read it.

/** The language of the welcome page at the site's root. */
export const ROOT_LANGUAGE = 'en';

/** The address of a language's welcome page: `/` for the root's, `/<lang>/` else. */
export function welcomeAddress(lang: string): string {
  return lang === ROOT_LANGUAGE ? '/' : `/${lang}/`;
}

/** The address of a language's index of the lessons: `/lessons/`, `/<lang>/lessons/`. */
export function lessonsAddress(lang: string): string {
  return `${welcomeAddress(lang)}lessons/`;
}

/** The address of a lesson's page in a language, by the lesson's id in the course. */
export function lessonAddress(lang: string, id: string): string {
  return `${lessonsAddress(lang)}${id}/`;
}

// Where each language's welcome page is (D368): the site's root in the language a browser
// with no catalogue of its own reads, and a folder of its own for every other. It imports
// nothing: the build's configuration, the page's renderer and the game's header read it.

/** The language of the welcome page at the site's root. */
export const ROOT_LANGUAGE = 'en';

/** The address of a language's welcome page: `/` for the root's, `/<lang>/` else. */
export function welcomeAddress(lang: string): string {
  return lang === ROOT_LANGUAGE ? '/' : `/${lang}/`;
}

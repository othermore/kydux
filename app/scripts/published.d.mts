/** Whether a file is a record of the repository's, which the site leaves out. */
export function isRecord(name: string): boolean;
/** A scene's art settings as the game reads them, without their notes. */
export function artSettings(text: string): string;
/** A page or a drawing without its comments. */
export function withoutComments(markup: string): string;
/** What a file of the site says of how the project is made; nothing where it says nothing. */
export function mentions(path: string, text: string): string[];
/** Where a page of the site, or its sitemap, names a level; nothing where it names none. */
export function levelsNamed(path: string, text: string): string[];

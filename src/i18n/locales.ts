/**
 * The languages of the site, and the address of every page in each of them.
 *
 * A text is an object with one key per language (Localized), so it always sits
 * next to its translations: headings and labels in ui.ts, everything else in
 * src/data/.
 */
export const locales = ['en', 'pt', 'es'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale = 'en' satisfies Locale;

/** A value in every language of the site. */
export type Localized<T = string> = Readonly<Record<Locale, T>>;

/** How each language names itself, and how its pages declare it. */
export const languages: Localized<{
  /** Its own name, for the language menu. */
  name: string;
  /** For `lang` attributes and dates. */
  lang: string;
  /** For Open Graph, whose format always names a country. */
  og: string;
}> = {
  en: { name: 'English', lang: 'en', og: 'en_US' },
  pt: { name: 'Português', lang: 'pt-BR', og: 'pt_BR' },
  es: { name: 'Español', lang: 'es', og: 'es_ES' },
};

/**
 * Every page, with its address in each language. The language menu, the links
 * between versions (hreflang) and the canonical URLs all come from this list.
 */
export const routes = {
  home: { en: '/', pt: '/pt/', es: '/es/' },
  publications: { en: '/publications/', pt: '/pt/publicacoes/', es: '/es/publicaciones/' },
} as const satisfies Record<string, Localized>;

export type PageId = keyof typeof routes;

/** The page at an address, or undefined when the list above does not have it. */
export const pageAt = (pathname: string): PageId | undefined =>
  (Object.keys(routes) as PageId[]).find((page) =>
    locales.some((locale) => routes[page][locale] === pathname),
  );

/** The language of the page being built, from `Astro.currentLocale`. */
export function localeOf(current: string | undefined): Locale {
  const locale = locales.find((code) => code === current);
  if (!locale) throw new Error(`Not a language of this site: ${current}`);
  return locale;
}

/**
 * Picks the text in one language. A plain string is a name that is the same in
 * all of them, such as "arXiv".
 */
export const translator =
  (locale: Locale) =>
  (text: string | Localized): string =>
    typeof text === 'string' ? text : text[locale];

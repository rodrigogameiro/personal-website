/** A space where no line may break. */
const NO_BREAK = '\u00a0';

/**
 * Sets running text the way a typesetter would: a one-letter word ("I", "a", "é")
 * stays with the word after it, and the last line never holds a single word.
 */
export const typeset = (text: string): string =>
  text.replace(/(?<![^\s(])(\p{L}) (?=\S)/gu, `$1${NO_BREAK}`).replace(/ (?=\S+$)/u, NO_BREAK);

/*
 * Titles and references: here an element keeps a part on one line (.unbroken), not a
 * special space, so that copied text stays plain.
 */

/**
 * Splits a text so that every odd part is one that no line may break: a word with a
 * hyphen or a dash ("Real-World", "684–701"), two words in parentheses ("(MRL 2026)"),
 * or a one-letter word with the next one ("A framework").
 */
export const unbrokenParts = (text: string): string[] =>
  text.split(/(\(\S+ \S+\)|(?<!\S)\p{L} \S+|\S+[-–]\S+)/u);

/** What always fits on one line of a small phone, in characters. */
const SHORT_LINE = 32;

/**
 * Splits a list of authors into the parts that no line may break: each name, and the
 * last two together if they fit, so that a name or "et al." is never alone at the end.
 */
export function authorParts(authors: string): string[] {
  const names = authors.split(', ');
  const lastTwo = names.slice(-2).join(', ');
  return lastTwo.length <= SHORT_LINE ? [...names.slice(0, -2), lastTwo] : names;
}

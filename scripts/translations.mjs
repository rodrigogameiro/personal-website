/**
 * Keeps the languages of the site in step.
 *
 * Every text sits next to its translations, in src/data/ and src/i18n/ui.ts. The
 * lock file has a fingerprint of each one, saved when its languages last matched.
 * A text that has since changed in one language but not in the others is behind,
 * and the build stops there, before anything is published.
 *
 *   npm run translations                         save the texts as they are now
 *   npm run translations -- --confirm <name> …   also those that are behind, when the
 *                                                other languages need no change
 *   npm run translations:check                   only check (part of every build)
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { defaultLocale, locales } from '../src/i18n/locales.ts';

const LOCK = 'src/i18n/translations.lock.json';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fingerprint = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12);

/**
 * Every text in the content: an object with a key per language. Its name is its
 * place there, such as "bio.home.0" or "publications.paint-mrl-2026.summary".
 */
export function collect(content, place = [], ownLanguage = undefined) {
  if (content === null || typeof content !== 'object') return [];
  if (locales.some((locale) => locale in content)) {
    const needed = locales.filter((locale) => locale !== ownLanguage);
    const prints = needed.map((locale) => [locale, fingerprint(content[locale] ?? '')]);
    return [{ name: place.join('.'), content, needed, prints: Object.fromEntries(prints) }];
  }
  return Object.entries(content).flatMap(([key, value]) => {
    const step = (Array.isArray(content) && value?.id) || key;
    // A title is not translated into the language that it is in, which is English unless it says so.
    const own = key === 'titleTranslation' ? (content.language ?? defaultLocale) : undefined;
    return collect(value, [...place, step], own);
  });
}

/** What the lock file keeps: the fingerprints of each text, by its name. */
export const fingerprints = (texts) =>
  Object.fromEntries(texts.map(({ name, prints }) => [name, prints]));

/**
 * Compares the texts with the saved fingerprints.
 * - missing: without one or more of its languages.
 * - behind: changed in some languages, but not in those listed.
 * - unsaved: new, removed, moved or changed in every language. Nothing to
 *   translate, but the lock file has to know.
 */
export function compare(texts, saved) {
  const missing = [];
  const behind = [];
  const unsaved = Object.keys(saved).filter((name) => !texts.some((text) => text.name === name));
  // Saved texts that are no longer there as they were.
  const former = Object.values(saved).filter(
    (prints) => !texts.some((text) => same(text.prints, prints)),
  );

  for (const text of texts) {
    const { name, content, needed, prints } = text;
    const untranslated = needed.filter((locale) => !content[locale]?.trim());
    if (untranslated.length > 0) {
      missing.push({ ...text, languages: untranslated });
    } else if (!same(prints, saved[name])) {
      // Its former version is under the same name or, if it moved, under another one.
      const moved = Object.values(saved).some((old) => same(old, prints));
      const languages = [saved[name], ...former]
        .map((old) => needed.filter((locale) => old?.[locale] === prints[locale]))
        .find((unchanged) => unchanged.length > 0);
      if (languages && !moved) behind.push({ ...text, languages });
      else unsaved.push(name);
    }
  }
  return { missing, behind, unsaved };
}

/** The texts of the site, each with the file it is in. */
async function siteTexts() {
  const data = readdirSync('src/data', { recursive: true })
    .filter((file) => /\.(json|ts)$/.test(file))
    .map((file) => `src/data/${file}`);
  const all = [...data, 'src/i18n/ui.ts'].map(async (file) => {
    const content = file.endsWith('.json')
      ? { [path.basename(file, '.json')]: JSON.parse(readFileSync(file, 'utf8')) }
      : await import(pathToFileURL(file).href);
    return collect(content).map((text) => ({ ...text, file }));
  });
  return (await Promise.all(all)).flat();
}

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });
const list = (languages) => languages.map((locale) => languageNames.of(locale)).join(', ');
/** A name as an argument of a command. Some have a space, such as "mediaKinds.Invited talk". */
const argument = ({ name }) => (/\s/.test(name) ? `"${name}"` : name);

function describe({ name, file, content, needed, languages }) {
  const changed = needed.filter((locale) => !languages.includes(locale));
  const wording = changed.map((locale) => `    ${languageNames.of(locale)}: ${content[locale]}`);
  return [`  ${name} (${file})`, ...wording, `    To update: ${list(languages)}`].join('\n');
}

async function main() {
  const { values, positionals } = parseArgs({
    options: { check: { type: 'boolean' }, confirm: { type: 'boolean' } },
    allowPositionals: true,
  });
  const confirmed = values.confirm ? positionals : [];

  const texts = await siteTexts();
  const saved = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, 'utf8')) : {};
  const { missing, behind, unsaved } = compare(texts, saved);
  const unknown = confirmed.filter((name) => !behind.some((text) => text.name === name));
  const waiting = behind.filter(({ name }) => !confirmed.includes(name));

  const problems = [];
  if (unknown.length > 0) problems.push(`Nothing to confirm for: ${unknown.join(', ')}`);
  if (missing.length > 0) {
    problems.push(`Not translated yet:\n\n${missing.map(describe).join('\n\n')}`);
  }
  if (waiting.length > 0) {
    problems.push(
      `Changed in one language but not in the others:\n\n${waiting.map(describe).join('\n\n')}`,
      'Update those languages, then run: npm run translations\n' +
        'If they are right as they are: npm run translations -- --confirm ' +
        waiting.map(argument).join(' '),
    );
  }
  if (values.check && unsaved.length > 0) {
    problems.push(
      `New, removed, moved or changed in every language:\n\n  ${unsaved.join('\n  ')}`,
      'To save them, run: npm run translations',
    );
  }
  if (problems.length > 0) {
    console.error(`✖ ${problems.join('\n\n')}`);
    process.exitCode = 1;
    return;
  }

  if (!values.check) {
    const lines = Object.entries(fingerprints(texts)).map(
      ([name, prints]) => `  ${JSON.stringify(name)}: ${JSON.stringify(prints)}`,
    );
    writeFileSync(LOCK, `{\n${lines.join(',\n')}\n}\n`);
  }
  console.log(`✔ ${texts.length} texts, each up to date in ${list(locales)}.`);
}

// When run, not when the tests import it. The real path, so that a link to this file runs too.
if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) await main();

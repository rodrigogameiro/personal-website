import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { workThemes } from '../src/data/projects.ts';
import { locales } from '../src/i18n/locales.ts';
import { publicationSections, ui } from '../src/i18n/ui.ts';

/** Linking words stay in lower case, unless they open the heading. */
const linking = {
  en: 'a an the and or nor but of on in to at by for from with as into'.split(' '),
  pt: 'a o as os um uma e ou de da do das dos em na no nas nos à às ao aos para por com sem'.split(
    ' ',
  ),
  es: 'a al el la los las un una y e o u de del en para por con sin'.split(' '),
};

/** The words of a heading that should start with a capital letter, and do not. */
const lowercase = (heading, locale) =>
  heading
    .split(/\s+/)
    .filter(
      (word, i) => /^\P{L}*\p{Ll}/u.test(word) && (i === 0 || !linking[locale].includes(word)),
    );

/** Headings that come from a list, by the name that the templates give them. */
const lists = {
  'theme.title': workThemes.map(({ title }) => title),
  'project.title': workThemes.flatMap(({ projects }) => projects.map(({ title }) => title)),
  'section.title': Object.values(publicationSections).map(({ title }) => title),
};
const texts = (name) => lists[name] ?? [name.split('.').reduce((at, key) => at?.[key], { ui })];

/** The names of the texts in the headings of a template. Titles of papers and talks stay as published. */
const headingsIn = (template) =>
  [...template.matchAll(/<(h[1-6])\b.*?<\/\1>/gs)].flatMap(([heading]) =>
    [...heading.matchAll(/\bt\(([\w.]+)\)/g)].map(([, name]) => name),
  );

test('headings and page titles are in title case in every language', () => {
  const inTemplates = globSync('src/{views,components}/*.astro').flatMap((file) =>
    headingsIn(readFileSync(file, 'utf8')),
  );
  assert.notEqual(inTemplates.length, 0, 'found no heading in the templates');

  const wrong = [...inTemplates, 'ui.home.field', 'ui.notFound.title'].flatMap((name) =>
    texts(name).flatMap((text) => {
      assert.ok(text, `add the texts of ${name} to the lists in this test`);
      return locales.flatMap((locale) =>
        lowercase(text[locale], locale).map((word) => `${locale}: ${text[locale]} (${word})`),
      );
    }),
  );
  assert.deepEqual(wrong, []);
});

// @ts-check
import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Paths listed in .git/info/exclude, which ESLint does not read by itself. */
const gitInfoExcludes = (() => {
  try {
    return readFileSync(new URL('.git/info/exclude', import.meta.url), 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '' && !line.startsWith('#'))
      .map((line) => line.replace(/^\//, ''));
  } catch {
    return [];
  }
})();

/** Attributes that people read or hear, on elements and on the site's own components. */
const textAttribute =
  'JSXAttribute[name.name=/^(alt|title|description|label|aria-label|placeholder)$/]';
/** A value shown inside an element, such as {name}, or either result of a choice there. */
const shown = 'JSXElement > JSXExpressionContainer';
const chosen = `${shown} > :matches(ConditionalExpression, LogicalExpression)`;

export default defineConfig([
  // Build output, generated types, Wrangler's local state, and paths in .git/info/exclude.
  globalIgnores([
    'dist/',
    '.astro/',
    'worker/worker-configuration.d.ts',
    '.wrangler/',
    ...gitInfoExcludes,
  ]),
  js.configs.recommended,
  tseslint.configs.strict,
  astro.configs.recommended,
  astro.configs['jsx-a11y-strict'],
  // Build-time code (configs, scripts, Astro frontmatter and endpoints) runs in Node.
  { files: ['*.{js,mjs}', 'scripts/**', 'src/**'], languageOptions: { globals: globals.node } },
  // Visible text sits next to its translations, in src/i18n/ui.ts and src/data/.
  {
    files: ['src/**/*.astro'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          'JSXText[value=/\\p{L}{2}/u]',
          ...[`${textAttribute} `, `${shown} > `, `${chosen} > `].flatMap((place) => [
            `${place}Literal[value=/\\p{L}{2}/u]`,
            `${place}TemplateLiteral > TemplateElement[value.raw=/\\p{L}{2}/u]`,
          ]),
        ].map((selector) => ({
          selector,
          message: 'This text needs its translations: put it in src/i18n/ui.ts or src/data/.',
        })),
      ],
    },
  },
  // Client scripts (inside .astro files, and the inlined ones in src/scripts) run in the browser.
  {
    files: ['src/**/*.astro/*.ts', 'src/**/*.astro/*.js', 'src/scripts/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
]);

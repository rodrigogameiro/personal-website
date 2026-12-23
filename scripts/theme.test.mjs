import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('the light theme opts out of browsers that darken light pages', () => {
  const css = readFileSync('src/styles/global.css', 'utf8');
  const [, scheme] = css.match(/:root\[data-theme='light'\] \{\s*color-scheme: ([^;]+);/) ?? [];
  assert.equal(scheme, 'only light');
});

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { ESLint } from 'eslint';

/** How many texts typed into a template ESLint refuses (see eslint.config.js). */
const refused = async (markup) => {
  const [{ messages }] = await new ESLint().lintText(
    `---\nimport { count, link, name, t, ui } from '../data/example';\n---\n\n${markup}\n`,
    { filePath: 'src/views/Example.astro' },
  );
  assert.deepEqual(
    messages.filter(({ fatal }) => fatal),
    [],
  );
  return messages.filter(({ ruleId }) => ruleId === 'no-restricted-syntax').length;
};

describe('a text typed into a template is refused', () => {
  for (const [where, markup] of [
    ['as plain text', '<p>Many papers</p>'],
    ['as a string', "<p>{'Many papers'}</p>"],
    ['with a value inside', '<p>{`Papers by ${name}`}</p>'],
    ['when a condition holds', "<p>{count > 9 && 'Many papers'}</p>"],
    ['in an attribute', '<img src="/a.png" alt="A portrait" />'],
    ['in an attribute, with a value inside', '<img src="/a.png" alt={`Portrait of ${name}`} />'],
  ]) {
    test(where, async () => assert.equal(await refused(markup), 1));
  }

  test('in either branch of a choice', async () => {
    assert.equal(await refused("<p>{count > 9 ? 'Many papers' : 'Few papers'}</p>"), 2);
  });
});

test('translated texts, names, punctuation and markup are not', async () => {
  const markup = `<p class="intro" lang="en">
  {t(ui.publications.title)}{' '}{'·'} {name}, {\`\${name} · \${count}\`}
  {link.kind === 'News' ? <cite>{name}</cite> : <a class={count ? 'is-active' : 'plain'}>{name}</a>}
</p>`;
  assert.equal(await refused(markup), 0);
});

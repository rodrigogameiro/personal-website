import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { authorParts, typeset, unbrokenParts } from '../src/lib/typography.ts';

/** Shows where a line may not break: "~" stands for a non-breaking space. */
const marked = (text) => typeset(text).replaceAll('\u00a0', '~');

describe('typeset', () => {
  test('keeps a one-letter word with the next one, so that no line ends with it', () => {
    assert.equal(marked('where I work on a tool for care'), 'where I~work on a~tool for~care');
  });

  test('does so at the start, after a parenthesis, and with accents and capitals', () => {
    assert.equal(
      marked('A IA (e a lei) é usada à noite, sim'),
      'A~IA (e~a~lei) é~usada à~noite,~sim',
    );
  });

  test('keeps the last two words together, so that the last line is never one word', () => {
    assert.equal(marked('tested with patients.'), 'tested with~patients.');
  });

  test('leaves other spaces alone: longer words, digits and letters inside a word', () => {
    assert.equal(
      marked('vitamin D3 in 5 of MIT’s labs today'),
      'vitamin D3 in 5 of MIT’s labs~today',
    );
  });

  test('changes nothing but spaces, and one word stays as it is', () => {
    const text = 'I came to this from the bedside. I trained in emergency medicine.';
    assert.equal(typeset(text).replaceAll('\u00a0', ' '), text);
    assert.equal(typeset('ABBIE'), 'ABBIE');
  });
});

/** The parts of a text that stay on one line. */
const kept = (text) => unbrokenParts(text).filter((_, i) => i % 2 === 1);

describe('unbrokenParts', () => {
  test('keeps a word with a hyphen or a dash whole', () => {
    assert.deepEqual(kept('Radius-Maumenee syndrome'), ['Radius-Maumenee']);
    assert.deepEqual(kept('Springer, 159–166'), ['159–166']);
    assert.deepEqual(kept('79(1):66–68'), ['79(1):66–68']);
  });

  test('keeps two words in parentheses together, but not more', () => {
    assert.deepEqual(kept('Representation Learning (MRL 2026)'), ['(MRL 2026)']);
    assert.deepEqual(kept('syndrome (idiopathic dilated episcleral vessels)'), []);
  });

  test('keeps a one-letter word with the next one', () => {
    assert.deepEqual(kept('What to know: a scoping review'), ['a scoping']);
    assert.deepEqual(kept('SAKSHI: A Community-Operated Platform'), ['A Community-Operated']);
  });

  test('loses nothing: the parts make up the text', () => {
    const text = 'PAINT: A Framework from Exams to Real-World Texts (MRL 2026), 684–701';
    assert.equal(unbrokenParts(text).join(''), text);
  });
});

describe('authorParts', () => {
  test('keeps each name whole, and the last two together', () => {
    assert.deepEqual(authorParts('Ma Y, Mora-Mau M, Celi LA, Teodoro D'), [
      'Ma Y',
      'Mora-Mau M',
      'Celi LA, Teodoro D',
    ]);
  });

  test('keeps "et al." with the name before it', () => {
    assert.deepEqual(authorParts('Kim Y, Gameiro R, et al.'), ['Kim Y', 'Gameiro R, et al.']);
  });

  test('lets the last two part when they are too long for one line of a small phone', () => {
    assert.deepEqual(authorParts('Gameiro RR, de Mattos Fonseca Vieira L, Socci da Costa D'), [
      'Gameiro RR',
      'de Mattos Fonseca Vieira L',
      'Socci da Costa D',
    ]);
  });

  test('loses nothing: joined again, the parts are the list as published', () => {
    const authors = 'Woite NL, Gameiro RR, Leite M, Hammond A, Cobanaj M, Celi LA';
    assert.equal(authorParts(authors).join(', '), authors);
    assert.deepEqual(authorParts('Celi LA'), ['Celi LA']);
  });
});

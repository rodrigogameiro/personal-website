import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { collect, compare, fingerprints } from './translations.mjs';

const text = (en, pt, es) => ({ en, pt, es });
const title = text('Publications', 'Publicações', 'Publicaciones');

/** What the check says after the content goes from `before` to `after`. */
const changes = (before, after) => {
  const { missing, behind, unsaved } = compare(collect(after), fingerprints(collect(before)));
  const short = ({ name, languages }) => [name, ...languages];
  return { missing: missing.map(short), behind: behind.map(short), unsaved };
};
const nothing = { missing: [], behind: [], unsaved: [] };

describe('collect', () => {
  test('names each text by its place in the content, and by the ID of its list entry', () => {
    const found = collect({
      person: { name: 'Ana', jobTitle: text('Physician', 'Médica', 'Médica') },
      bio: { home: [text('One.', 'Um.', 'Uno.'), text('Two.', 'Dois.', 'Dos.')] },
      publications: [{ id: 'paper-2026', title: 'As published', year: 2026, summary: title }],
    });
    assert.deepEqual(
      found.map(({ name }) => name),
      ['person.jobTitle', 'bio.home.0', 'bio.home.1', 'publications.paper-2026.summary'],
    );
  });
});

describe('compare', () => {
  test('says nothing while every text is as it was saved', () => {
    assert.deepEqual(changes({ title }, { title }), nothing);
  });

  test('a text changed in one language is behind in the others', () => {
    const after = { title: { ...title, en: 'Papers' } };
    assert.deepEqual(changes({ title }, after), { ...nothing, behind: [['title', 'pt', 'es']] });
  });

  test('a correction to a translation also asks about the other languages', () => {
    const after = { title: { ...title, es: 'Artículos' } };
    assert.deepEqual(changes({ title }, after), { ...nothing, behind: [['title', 'en', 'pt']] });
  });

  test('a text changed in two languages is behind in the third', () => {
    const after = { title: { ...title, en: 'Papers', pt: 'Artigos' } };
    assert.deepEqual(changes({ title }, after), { ...nothing, behind: [['title', 'es']] });
  });

  test('a text changed in every language only has to be saved', () => {
    const after = { title: text('Papers', 'Artigos', 'Artículos') };
    assert.deepEqual(changes({ title }, after), { ...nothing, unsaved: ['title'] });
  });

  test('a new text and a removed one only have to be saved', () => {
    const intro = text('Newest first.', 'Do mais recente.', 'Del más reciente.');
    assert.deepEqual(changes({ title }, { title, intro }), { ...nothing, unsaved: ['intro'] });
    assert.deepEqual(changes({ title, intro }, { title }), { ...nothing, unsaved: ['intro'] });
  });

  test('a text without one of the languages, or with an empty one, is missing it', () => {
    const papers = [
      { id: 'a', summary: { en: 'A study.' } },
      { id: 'b', summary: text('A study.', ' ', 'Un estudio.') },
    ];
    assert.deepEqual(changes({}, { papers }), {
      ...nothing,
      missing: [
        ['papers.a.summary', 'pt', 'es'],
        ['papers.b.summary', 'pt'],
      ],
    });
  });

  test('a title needs no translation into its own language', () => {
    const paper = (titleTranslation) => ({
      papers: [{ id: 'a', language: 'pt', titleTranslation }],
    });
    const both = paper({ en: 'Case report', es: 'Informe de caso' });
    assert.deepEqual(changes(both, both), nothing);
    assert.deepEqual(changes(both, paper({ en: 'Case report' })), {
      ...nothing,
      missing: [['papers.a.titleTranslation', 'es']],
    });
  });

  test('a title that names no language is in English', () => {
    const papers = [{ id: 'a', titleTranslation: { pt: 'Um estudo', es: 'Un estudio' } }];
    assert.deepEqual(changes({ papers }, { papers }), nothing);
  });

  test('a text that moved in its list and changed in one language is behind in the others', () => {
    const first = text('One.', 'Um.', 'Uno.');
    const added = text('New.', 'Novo.', 'Nuevo.');
    const after = { home: [added, { ...first, en: 'One, edited.' }] };
    assert.deepEqual(changes({ home: [first] }, after), {
      ...nothing,
      behind: [['home.1', 'pt', 'es']],
      unsaved: ['home.0'],
    });
  });

  test('a text is behind even while another one still has its former wording', () => {
    const after = { title, menu: { ...title, en: 'Papers' } };
    assert.deepEqual(changes({ title, menu: title }, after), {
      ...nothing,
      behind: [['menu', 'pt', 'es']],
    });
  });

  describe('texts that share their wording in one language', () => {
    const chip = text('Email', 'E-mail', 'Correo');
    const heading = text('Email', 'E-mail', 'Correo electrónico');

    test('a new one only has to be saved', () => {
      assert.deepEqual(changes({ chip }, { chip, heading }), { ...nothing, unsaved: ['heading'] });
    });

    test('two that swap places only have to be saved', () => {
      assert.deepEqual(changes({ list: [chip, heading] }, { list: [heading, chip] }), {
        ...nothing,
        unsaved: ['list.0', 'list.1'],
      });
    });
  });
});

describe('the command', () => {
  let site;
  const write = (file, content) => writeFileSync(path.join(site, file), content);
  const writeTitle = (value) =>
    write('src/i18n/ui.ts', `export const ui: object = { title: ${JSON.stringify(value)} };\n`);
  const script = fileURLToPath(new URL('./translations.mjs', import.meta.url));
  const start = (command, args, options) => {
    const { status, stdout, stderr } = spawnSync(command, args, {
      cwd: site,
      encoding: 'utf8',
      ...options,
    });
    return { status, output: stdout + stderr };
  };
  const run = (...args) => start(process.execPath, [script, ...args]);
  const saved = () => readFileSync(path.join(site, 'src/i18n/translations.lock.json'), 'utf8');

  beforeEach(() => {
    site = mkdtempSync(path.join(tmpdir(), 'translations-'));
    mkdirSync(path.join(site, 'src/data'), { recursive: true });
    mkdirSync(path.join(site, 'src/i18n'));
    write('src/data/papers.json', JSON.stringify([{ id: 'a', summary: title }]));
    writeTitle(title);
  });
  afterEach(() => rmSync(site, { recursive: true }));

  test('saves the texts, one per line, and then the check passes', () => {
    assert.equal(run('--check').status, 1);
    assert.equal(run().status, 0);
    assert.equal(run('--check').status, 0);
    assert.equal(saved().match(/^ {2}"(papers\.a\.summary|ui\.title)": \{.*\},?$/gm).length, 2);
  });

  test('stops at a text that is behind, and says which one, where, and in which languages', () => {
    run();
    writeTitle({ ...title, en: 'Papers' });
    const before = saved();
    for (const attempt of [run('--check'), run()]) {
      assert.equal(attempt.status, 1);
      assert.match(attempt.output, /ui\.title \(src\/i18n\/ui\.ts\)/);
      assert.match(attempt.output, /Portuguese, Spanish/);
      assert.match(attempt.output, /Papers/);
    }
    assert.equal(saved(), before);
  });

  test('saves a text that is behind once someone confirms that the others still hold', () => {
    run();
    writeTitle({ ...title, en: 'Papers' });
    assert.equal(run('--check').status, 1);
    assert.equal(run('--confirm', 'ui.title').status, 0);
    assert.equal(run('--check').status, 0);
  });

  test('the command it suggests works as printed, for a name with a space too', () => {
    const kinds = (en) => write('src/data/kinds.json', JSON.stringify({ 'Invited talk': en }));
    kinds(text('Invited talk', 'Palestra convidada', 'Ponencia invitada'));
    run();
    kinds(text('Talk', 'Palestra convidada', 'Ponencia invitada'));
    writeTitle({ ...title, en: 'Papers' });
    const [, args] = run('--check').output.match(/npm run translations -- (--confirm .+)$/m);
    const shell = start(`"${process.execPath}" "${script}" ${args}`, [], { shell: true });
    assert.equal(shell.status, 0, shell.output);
    assert.equal(run('--check').status, 0);
  });

  test('confirming one text does not let another through', () => {
    run();
    writeTitle({ ...title, en: 'Papers' });
    write(
      'src/data/papers.json',
      JSON.stringify([{ id: 'a', summary: { ...title, en: 'Edited' } }]),
    );
    const attempt = run('--confirm', 'ui.title');
    assert.equal(attempt.status, 1);
    assert.match(attempt.output, /papers\.a\.summary/);
    assert.doesNotMatch(attempt.output, /ui\.title/);
  });

  test('refuses to confirm a name that is not behind, and a missing translation', () => {
    run();
    assert.equal(run('--confirm', 'ui.titel').status, 1);
    writeTitle({ en: 'Papers' });
    assert.equal(run('--confirm', 'ui.title').status, 1);
    assert.equal(run('--check').status, 1);
  });

  test('reads the data in subfolders, and nothing but data', () => {
    write('src/data/.DS_Store', '\0\0\0\u0001Bud1');
    write('src/data/README.md', '# Data');
    mkdirSync(path.join(site, 'src/data/talks'));
    write('src/data/talks/2026.json', JSON.stringify([{ id: 'b', place: title }]));
    assert.equal(run().status, 0);
    write('src/data/talks/2026.json', JSON.stringify([{ id: 'b', place: { ...title, en: 'X' } }]));
    const attempt = run('--check');
    assert.equal(attempt.status, 1);
    assert.match(attempt.output, /\(src\/data\/talks\/2026\.json\)/);
  });

  test('runs, instead of passing without a word, when it is started through a link', () => {
    const link = path.join(site, 'link.mjs');
    symlinkSync(script, link);
    assert.equal(start(process.execPath, [link, '--check']).status, 1);
  });

  test('refuses an option it does not know', () => {
    run();
    assert.equal(run('--chekc').status, 1);
  });
});

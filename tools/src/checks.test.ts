import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { data } from '@leftover-lane/data';
import { away, step } from '@leftover-lane/rules';
import { decode, encode } from '@leftover-lane/save';
import { expect, test } from 'vitest';
import { root } from './files.ts';
import { fingerprint, saveProblems } from './saves.ts';

const read = (name: string) => readFileSync(join(root, name), 'utf8');
test('a released save format keeps its samples as they were, and they open', () => {
  const name = 'v1-first-day.json';
  const sample = read(`packages/save/samples/${name}`).trim();
  const one = { [name]: sample };
  const kept = { 1: { [name]: fingerprint(sample) } };
  expect(saveProblems({}, one, 1)).toEqual([]);
  expect(saveProblems(kept, one, 1, true)).toEqual([]);
  expect(saveProblems({}, one, 1, true)).toEqual(["a build for testers writes format 1, which released-formats.json doesn't list yet"]);
  expect(saveProblems({ 1: {} }, {}, 1)).toEqual(['the released format 1 has no sample save', 'the format 1, written today, has no sample save']);
  expect(saveProblems(kept, {}, 1)).toEqual([`the released sample "${name}" is gone`, 'the format 1, written today, has no sample save']);
  expect(saveProblems({}, { [name]: sample.replace('"ticks":1', '"ticks":2') }, 1)).toEqual([`the sample "${name}" no longer opens: its checksum is wrong`]);
  // Another good game in the place of a released sample would hide a change of format 1.
  const other = decode(sample);
  if (other.kind !== 'ok') throw new Error(other.kind);
  const swapped = encode({ ...other.saved, savedAt: other.saved.savedAt + 1 });
  expect(saveProblems({}, { [name]: swapped }, 1)).toEqual([]);
  expect(saveProblems(kept, { [name]: swapped }, 1)).toEqual([`the released sample "${name}" was changed: put it back as it was`]);
  expect(saveProblems(kept, { ...one, 'v1-more.json': sample }, 1)).toEqual([`the sample "v1-more.json" is of a format that released-formats.json doesn't list with it`]);
  expect(saveProblems({}, { ...one, 'v2-cards.json': sample }, 1)).toHaveLength(2); // not listed, and not what its name says
  expect(saveProblems({ 2: { 'v2-x.json': fingerprint(sample) } }, one, 1).length).toBeGreaterThan(0);
  for (const odd of [undefined, [1], { 1: 'yes' }, { 1: { [name]: 'abc' } }]) expect(saveProblems(odd, one, 1)).toHaveLength(1);
});

test('every sample save can be played on', () => {
  for (const file of globSync('packages/save/samples/*.json', { cwd: root })) {
    const opened = decode(read(file));
    if (opened.kind !== 'ok') throw new Error(`${file}: ${opened.kind}`);
    const { state } = opened.saved;
    expect(step(away(state, 3600_000, data), 100, data).ticks).toBe(state.ticks + 100);
  }
});

test('the first decisions are all written down', () => {
  const text = read('docs/DECISIONS.md');
  for (let n = 1; n <= 10; n++) expect(text).toMatch(new RegExp(`^\\| A-${String(n).padStart(2, '0')} \\|`, 'm'));
  for (let n = 1; n <= 5; n++) expect(text).toMatch(new RegExp(`^\\| P-${n} \\|`, 'm'));
});

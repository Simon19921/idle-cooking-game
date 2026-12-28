import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { data } from '@leftover-lane/data';
import { away, step } from '@leftover-lane/rules';
import { decode } from '@leftover-lane/save';
import { expect, test } from 'vitest';
import { root } from './files.ts';
import { saveProblems } from './saves.ts';

const read = (name: string) => readFileSync(join(root, name), 'utf8');
test('a released save format needs a sample that opens', () => {
  const sample = read('packages/save/samples/v1-first-day.json').trim();
  const one = { 'v1-first-day.json': sample };
  expect(saveProblems([], one, 1)).toEqual([]);
  expect(saveProblems([1], one, 1, true)).toEqual([]);
  expect(saveProblems([], one, 1, true)).toEqual(["a build for testers writes format 1, which released-formats.json doesn't list yet"]);
  expect(saveProblems([1], {}, 1)).toEqual(['the released format 1 has no sample save', 'the format 1, written today, has no sample save']);
  expect(saveProblems([1], { 'v1-first-day.json': sample.replace('"ticks":1', '"ticks":2') }, 1)).toEqual(['the sample "v1-first-day.json" no longer opens: its checksum is wrong']);
  expect(saveProblems([1], { ...one, 'v2-cards.json': sample }, 1)).toHaveLength(2); // not listed, and not what its name says
  expect(saveProblems([2], one, 1).length).toBeGreaterThan(0);
  expect(saveProblems(undefined, one, 1)).toHaveLength(1);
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

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { root } from './files.ts';
import { saveProblems } from './saves.ts';

const read = (name: string) => readFileSync(join(root, name), 'utf8');
test('a released save format needs a sample', () => {
  expect(saveProblems([], [])).toEqual([]);
  expect(saveProblems([1, 2], ['v1-first-day.json', 'v2-cards.json'])).toEqual([]);
  expect(saveProblems([1, 2], ['v1-first-day.json'])).toEqual(['the released format 2 has no sample save']);
  expect(saveProblems([1], ['v1-first-day.json', 'v2-cards.json'])).toHaveLength(1);
  expect(saveProblems([2], ['v2-cards.json'])).toHaveLength(1);
  expect(saveProblems(undefined, [])).toHaveLength(1);
});

test('the first decisions are all written down', () => {
  const text = read('docs/DECISIONS.md');
  for (let n = 1; n <= 10; n++) expect(text).toMatch(new RegExp(`^\\| A-${String(n).padStart(2, '0')} \\|`, 'm'));
  for (let n = 1; n <= 5; n++) expect(text).toMatch(new RegExp(`^\\| P-${n} \\|`, 'm'));
});

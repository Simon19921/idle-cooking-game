import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { balanceProblems } from './balance.ts';
import { root } from './files.ts';
import { saveProblems } from './saves.ts';

const read = (name: string) => readFileSync(join(root, name), 'utf8');
const balance = () => JSON.parse(read('balance/stations.json'));

test('the balance draft is accepted', () => {
  expect(balanceProblems(balance())).toEqual([]);
});

test.each<[string, (d: ReturnType<typeof balance>) => void]>([
  ['a free station', (d) => (d.stations[1].cost = 0)],
  ['a price that never grows', (d) => (d.stations[1].growth = 1)],
  ['a number written as text', (d) => (d.stations[1].income = '3')],
  ['the same station twice', (d) => (d.stations[1].id = 'toast')],
  ['milestones out of order', (d) => (d.milestones = [10, 5])],
  ['a waste meter under x1', (d) => (d.wasteMeter.passive = 0.5)],
  ['a waste meter past its maximum', (d) => (d.wasteMeter.engaged = 3)],
  ['no stars', (d) => delete d.stars],
  ['places that never get dearer', (d) => (d.tour.costPerPlace = 1)],
  ['more dishes in a place than there are', (d) => (d.tour.dishes = 9)],
])('%s is refused', (_, spoil) => {
  const d = balance();
  spoil(d);
  expect(balanceProblems(d)).toHaveLength(1);
});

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

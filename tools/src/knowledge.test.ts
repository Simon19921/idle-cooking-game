import { expect, test } from 'vitest';
import { loadFacts, readFacts, staleFacts } from './knowledge.ts';

const HEAD = '| id | fact | status | source | read | recheck_by | kept by |\n|---|---|---|---|---|---|---|\n';
const GOOD = ['K-TEST-01', 'A fact.', 'verified', '[page](https://example.com/)', '2026-12-25', '2027-03-28', 'Claude'];
const file = (...rows: string[][]) => `# Title\n\n${HEAD}${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n`;
const changed = (n: number, value: string) => GOOD.map((c, i) => (i === n ? value : c));
const problems = (...rows: string[][]) => readFacts({ 'a.md': file(...rows) }).problems;

test('a complete row is accepted', () => {
  expect(problems(GOOD)).toEqual([]);
});

test.each([0, 1, 2, 3, 4, 5, 6])('a row with field %i empty is refused', (n) => {
  expect(problems(changed(n, ''))[0]).toContain('is missing');
});

test.each([
  ['a column too few', GOOD.slice(1)],
  ['an odd id', changed(0, 'fact-1')],
  ['an unknown status', changed(2, 'sure')],
  ['a source that is no link', changed(3, 'the web')],
  ['the owner as the source of a verified fact', changed(3, 'owner')],
  ['a date that does not exist', changed(4, '2026-02-30')],
  ['a re-check date before the reading', changed(5, '2026-12-24')],
])('%s is refused', (_, row) => {
  expect(problems(row)).toHaveLength(1);
});

test('one id, or one fact, in two files is refused', () => {
  const second = (row: string[]) => readFacts({ 'a.md': file(GOOD), 'b.md': file(row) }).problems;
  expect(second(changed(1, 'Another fact.'))).toEqual(['b.md:5 the id K-TEST-01 is already at a.md:5']);
  expect(second(changed(0, 'K-TEST-02'))).toEqual(['b.md:5 the same fact is already at a.md:5']);
});

test('a file without facts is refused', () => {
  expect(readFacts({ 'a.md': '# Title\n' }).problems).toHaveLength(1);
  expect(readFacts({}).problems).toHaveLength(1);
});

test('only facts past their date are listed, the oldest first', () => {
  const { facts } = readFacts({ 'a.md': file(GOOD, ['K-TEST-02', 'Older.', ...GOOD.slice(2, 5), '2027-01-31', 'Claude']) });
  expect(staleFacts(facts, '2027-01-31')).toEqual([]);
  expect(staleFacts(facts, '2027-03-29').map((f) => f.id)).toEqual(['K-TEST-02', 'K-TEST-01']);
});

test("the project's own facts are complete", () => {
  expect(loadFacts().problems).toEqual([]);
});

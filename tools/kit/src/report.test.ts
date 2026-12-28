import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, test } from 'vitest';
import { POLICY, removeWorkspaces, workspace } from './example.ts';
import { ownerQuestions } from './report.ts';

afterEach(removeWorkspaces);

const office = (dir: string, ...args: string[]) => {
  const run = spawnSync(process.execPath, [join(import.meta.dirname, 'cli.ts'), ...args], { cwd: dir, encoding: 'utf8' });
  return { code: run.status, said: `${run.stdout}${run.stderr}` };
};
const reportOf = (dir: string, day: string) => {
  expect(office(dir, 'report', '--date', day)).toMatchObject({ code: 0 });
  return readFileSync(join(dir, `ops/reports/${day}.md`), 'utf8');
};

test('the kit runs in a second workspace that only has its policy file', () => {
  const dir = workspace({ 'ops/policy.yaml': POLICY });
  const today = new Date().toISOString().slice(0, 10);
  expect(office(dir, 'check')).toMatchObject({ code: 0 });
  expect(office(dir, 'start', 'build-1', '--action', 'test_build', '--who', 'session', '--uses', 'github_minutes=7')).toMatchObject({ code: 0 });
  expect(office(dir, 'start', 'build-1', '--action', 'test_build', '--who', 'session')).toMatchObject({ code: 1, said: expect.stringContaining('outside state first') });
  expect(office(dir, 'finish', 'build-1', 'done', '--proof', 'seen on the track')).toMatchObject({ code: 0 });
  expect(office(dir, 'start', 'build-1', '--action', 'test_build', '--who', 'session')).toMatchObject({ code: 1, said: expect.stringContaining('already done') });
  const text = reportOf(dir, today);
  expect(text).toContain(`# Report of ${today}: example-shop`);
  expect(text).toContain('| github_minutes | 7 | 100 | 200 |');
  expect(text).toContain('**build-1** (test_build, session): done, seen on the track');
  expect(office(dir, 'check')).toMatchObject({ code: 0 });
  expect(readdirSync(dir)).toEqual(['ops']);
  expect(readdirSync(join(dir, 'ops')).sort()).toEqual(['ledger.jsonl', 'policy.yaml', 'reports']);
});

test('a paused action is skipped, and the report says so', () => {
  const dir = workspace({ 'ops/policy.yaml': POLICY.replace('paused: []', 'paused: [test_build]') });
  expect(office(dir, 'start', 'build-1', '--action', 'test_build', '--who', 'session')).toMatchObject({ code: 3 });
  expect(reportOf(dir, new Date().toISOString().slice(0, 10))).toContain('- **test_build** is skipped. This month: build-1');
});

test('nothing starts on a policy with a mistake', () => {
  const dir = workspace({ 'ops/policy.yaml': POLICY.replace('test_build: A2', 'test_build: A4') });
  expect(office(dir, 'check')).toMatchObject({ code: 1, said: expect.stringContaining('A4') });
  expect(office(dir, 'start', 'build-1', '--action', 'test_build', '--who', 'session')).toMatchObject({ code: 1 });
  expect(readdirSync(join(dir, 'ops'))).toEqual(['policy.yaml']);
});

test('the report shows the orders, the old facts and what waits for the owner', () => {
  const dir = workspace({
    'ops/policy.yaml': POLICY.replace('approved: 2027-01-02', 'approved: false'),
    'ops/work-orders/WO-01.md': '---\nid: WO-01\ntitle: First\nstate: blocked\nwhy: choose a colour\nsize: S\nneeds: []\nattempts: 1\napproval: owner\n---\n## Deliverables\n## Acceptance\n',
    'ops/work-orders/WO-02.md': '---\nid: WO-02\ntitle: Second\nstate: approved\nsize: S\nneeds: []\nattempts: 0\napproval: owner\n---\n## Deliverables\n## Acceptance\n',
    'docs/HANDOFF.md': '# Note\n\n## Waits for the owner\n- Open the account.\n\n## Risks\n- None.\n',
    'knowledge/a.md': '| id | fact | status | source | read | recheck_by | kept by |\n|---|---|---|---|---|---|---|\n| K-A-01 | It is free. | guess | [p](https://example.com/) | 2026-12-01 | 2027-01-01 | me |\n',
  });
  const text = reportOf(dir, '2027-01-05');
  for (const part of ['The policy is not approved yet', '**WO-01, First**, is blocked: choose a colour', '- Open the account.', 'Next: **WO-02, Second**', '- 2027-01-01 K-A-01: It is free.']) expect(text).toContain(part);
  expect(text).not.toContain('- None.\n');
  expect(reportOf(dir, '2027-01-01')).not.toContain('K-A-01');
});

test('the questions are read to the end of their part, without links that would break', () => {
  expect(ownerQuestions('## Waits for the owner\n- One\n  goes on, [here](a.md#b).\n- Two [there](https://example.com/).')).toEqual(['One goes on, here.', 'Two [there](https://example.com/).']);
  expect(ownerQuestions('# Nothing')).toEqual([]);
});

import { expect, test } from 'vitest';
import { POLICY, policyWith } from './example.ts';
import { levelOf, readPolicy } from './policy.ts';

const problems = (from: string, to: string) => {
  expect(POLICY).toContain(from); // so that a test can't pass because it changed nothing
  return readPolicy(POLICY.replace(from, to)).problems;
};

test('a complete policy is accepted', () => {
  expect(readPolicy(POLICY).problems).toEqual([]);
});

test.each([
  ['an unknown key', 'paused: []', 'paused: []\npuased: [public_post]', '"puased" is an unknown key'],
  ['an unknown budget', 'review_runs:', 'moneyusd: { ask: 0, hard: 9 }\n  review_runs:', '"budgets.moneyusd" is an unknown key'],
  ['an unknown key in a budget', 'ask: 10, hard: 50', 'ask: 10, hard: 50, max: 90', '"budgets.money_usd.max" is an unknown key'],
  ['an unknown limit', 'job_attempts: 2', 'job_attempts: 2\n  job_attemps: 9', '"limits.job_attemps" is an unknown key'],
  ['a missing budget', '  money_usd: { ask: 10, hard: 50 }\n', '', '"budgets.money_usd" is missing'],
  ['a budget without its hard limit', 'ask: 10, hard: 50', 'ask: 10', '"budgets.money_usd.hard" is missing'],
  ['a budget left empty', '{ ask: 10, hard: 50 }', '', '"budgets.money_usd" must hold: ask, hard'],
  ['a budget that is no number', 'hard: 50', 'hard: lots', '"budgets.money_usd.hard" must be a number of 0 or more'],
  ['a budget without end', 'hard: 50', 'hard: .inf', '"budgets.money_usd.hard" must be a number of 0 or more'],
  ['asking later than the hard limit', 'ask: 10, hard: 50', 'ask: 60, hard: 50', '"budgets.money_usd": "ask" must not be above "hard"'],
  ['a level above A3', 'test_build: A2', 'test_build: A4', '"autonomy.test_build" must be one of A0, A1, A2, A3, not "A4"'],
  ['paying without the owner', 'pay: A0', 'pay: A1', '"autonomy.pay" is always A0: only the owner does it'],
  ['no level for merging', '  merge_main: A1\n', '', '"autonomy.merge_main" is missing'],
  ['a pause that names nothing', 'paused: []', 'paused: [public_pots]', '"paused" names "public_pots", which has no level in "autonomy"'],
  ['an approval that is no date', 'approved: 2027-01-02', 'approved: yes', '"approved" must be the date of the owner\'s yes, like 2027-01-31, or false'],
])('%s is refused', (_, from, to, said) => {
  expect(problems(from, to)).toEqual([said]);
});

test('the same key twice, a text that is no YAML and an empty file are refused', () => {
  expect(problems('  merge_main: A1', '  merge_main: A1\n  merge_main: A3')).toHaveLength(1);
  expect(problems('paused: []', 'paused: [')).not.toEqual([]);
  expect(readPolicy('').problems).not.toEqual([]);
});

test('nothing is automatic before the owner approved the policy', () => {
  expect(levelOf(policyWith(), 'test_build')).toBe('A2');
  const waiting = policyWith('approved: 2027-01-02', 'approved: false');
  expect(levelOf(waiting, 'test_build')).toBe('A1');
  expect(levelOf(waiting, 'pay')).toBe('A0');
  expect(levelOf(waiting, 'toString')).toBeUndefined();
});

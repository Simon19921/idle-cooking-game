import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, test } from 'vitest';
import { policyWith, removeWorkspaces, workspace } from './example.ts';
import { finish, loadLedger, openEntries, readLedger, start, type Start, usedIn } from './ledger.ts';

afterEach(removeWorkspaces);

const policy = policyWith();
const at = (day: string) => new Date(`${day}T12:00:00Z`);
const BUILD: Start = { key: 'build-7', action: 'test_build', who: 'session' };
const lines = (dir: string) => loadLedger(dir).entries.map((e) => `${e.key} ${e.result}`);

test('an action that is done is never started again', () => {
  const dir = workspace();
  expect(start(dir, policy, BUILD)).toMatchObject({ ok: true });
  expect(finish(dir, 'build-7', 'done', 'read on the test track')).toMatchObject({ ok: true });
  expect(start(dir, policy, BUILD)).toMatchObject({ ok: false, why: 'refused', message: expect.stringContaining('already done') });
  expect(finish(dir, 'build-7', 'done', 'again')).toMatchObject({ ok: false });
  expect(lines(dir)).toEqual(['build-7 starting', 'build-7 done']);
});

test('a start without an end asks to look outside first', () => {
  const dir = workspace();
  start(dir, policy, BUILD);
  expect(start(dir, policy, BUILD)).toMatchObject({ ok: false, why: 'check outside first' });
  expect(lines(dir)).toEqual(['build-7 starting']);
  // It didn't happen: written down as failed, it can start again.
  finish(dir, 'build-7', 'failed', 'not on the test track');
  expect(start(dir, policy, BUILD)).toMatchObject({ ok: true });
});

test('a clock that moved back hides no step', () => {
  const dir = workspace();
  const clock = (time: string) => new Date(`2027-01-05T${time}:00Z`);
  start(dir, policy, BUILD, clock('12:00'));
  finish(dir, 'build-7', 'failed', 'not there', undefined, clock('12:05'));
  expect(start(dir, policy, BUILD, clock('11:58')).ok).toBe(true);
  expect(openEntries(loadLedger(dir).entries).map((e) => e.key)).toEqual(['build-7']);
  expect(start(dir, policy, BUILD, clock('11:59'))).toMatchObject({ ok: false, why: 'check outside first' });
  expect(finish(dir, 'build-7', 'done', 'seen', undefined, clock('11:59')).ok).toBe(true);
  expect(lines(dir)).toEqual(['build-7 starting', 'build-7 failed', 'build-7 starting', 'build-7 done']);
});

test('a failed action says what it really used, and only that counts', () => {
  const dir = workspace();
  const job = { ...BUILD, approval: 'owner, 2027-01-05', uses: { money_usd: 40 } };
  expect(start(dir, policy, job, at('2027-01-05')).ok).toBe(true);
  expect(finish(dir, 'build-7', 'failed', 'not there', undefined, at('2027-01-05'))).toMatchObject({ ok: false, message: expect.stringContaining('money_usd=0') });
  expect(finish(dir, 'build-7', 'failed', 'not there', { money_usd: 0 }, at('2027-01-05')).ok).toBe(true);
  expect(usedIn(loadLedger(dir).entries, '2027-01').money_usd).toBe(0);
  expect(start(dir, policy, job, at('2027-01-06')).ok).toBe(true);
});

test('cents add up exactly', () => {
  const dir = workspace();
  const buy = (key: string, money_usd: number) => start(dir, policyWith('ask: 10, hard: 50', 'ask: 0.3, hard: 50'), { ...BUILD, key, uses: { money_usd } }, at('2027-01-05')).ok;
  expect(buy('a', 0.1)).toBe(true);
  expect(buy('b', 0.2)).toBe(true); // exactly at the limit
  expect(usedIn(loadLedger(dir).entries, '2027-01').money_usd).toBe(0.3);
});

test('an amount too small to add up is refused, not lost', () => {
  const dir = workspace();
  expect(start(dir, policy, { ...BUILD, key: 'crumb', uses: { money_usd: 0.004 } })).toMatchObject({ ok: false, message: expect.stringContaining('two decimals') });
  expect(start(dir, policyWith('ask: 10', 'ask: 0'), { ...BUILD, key: 'cent', uses: { money_usd: 0.01 } }).ok).toBe(false); // the owner's yes
  expect(start(dir, policy, BUILD).ok).toBe(true);
  expect(finish(dir, 'build-7', 'done', 'seen', { money_usd: 0.004 }).ok).toBe(false);
  expect(loadLedger(dir).entries).toHaveLength(1);
});

test('spending says how much', () => {
  const dir = workspace();
  const bill = { key: 'bill', action: 'pay', who: 'owner' };
  expect(start(dir, policy, bill)).toMatchObject({ ok: false, message: expect.stringContaining('money_usd') });
  expect(start(dir, policy, { ...bill, uses: { money_usd: 0 } }).ok).toBe(true);
});

test('an action that failed too often goes to the owner', () => {
  const dir = workspace();
  for (let n = 0; n < 2; n++) {
    expect(start(dir, policy, BUILD).ok).toBe(true);
    finish(dir, 'build-7', 'failed', 'the store said no');
  }
  expect(start(dir, policy, BUILD)).toMatchObject({ ok: false, message: expect.stringContaining('failed 2 times') });
});

test('finishing needs a start and a proof', () => {
  const dir = workspace();
  expect(finish(dir, 'build-7', 'done', 'seen').ok).toBe(false);
  start(dir, policy, BUILD);
  expect(finish(dir, 'build-7', 'done', ' ').ok).toBe(false);
  expect(finish(dir, 'build-7', 'fine' as 'done', 'seen').ok).toBe(false);
  expect(lines(dir)).toEqual(['build-7 starting']);
});

test('a paused action is skipped and written down once', () => {
  const dir = workspace();
  const paused = policyWith('paused: []', 'paused: [test_build]');
  expect(start(dir, paused, BUILD)).toMatchObject({ ok: false, why: 'paused' });
  expect(start(dir, paused, BUILD)).toMatchObject({ ok: false, why: 'paused' });
  expect(lines(dir)).toEqual(['build-7 skipped']);
  expect(start(dir, policy, BUILD).ok).toBe(true); // once the pause is over
});

test('the levels are respected', () => {
  const dir = workspace();
  const job = (action: string, who = 'session', approval = '') => start(dir, policy, { key: `${action}-${who}-${approval}`, action, who, approval, ...(action === 'pay' && { uses: { money_usd: 0 } }) }).ok;
  expect(job('test_build')).toBe(true);
  expect(job('public_post')).toBe(false);
  expect(job('public_post', 'session', 'owner, 2027-01-05')).toBe(true);
  expect(job('pay', 'session', 'owner, 2027-01-05')).toBe(false);
  expect(job('pay', 'owner')).toBe(true);
  expect(start(dir, policy, { key: 'bill', action: 'pay', who: 'owner', uses: { money_usd: 20 } }).ok).toBe(true);
  expect(start(dir, policy, { key: 'bill-2', action: 'pay', who: 'owner', uses: { money_usd: 40 } }).ok).toBe(false);
  expect(job('something_else', 'owner')).toBe(false);
  expect(start(dir, policyWith('approved: 2027-01-02', 'approved: false'), BUILD).ok).toBe(false);
});

test('a budget is asked past its first limit, and never passed', () => {
  const dir = workspace();
  const buy = (key: string, money_usd: number, day: string, approval = '') => start(dir, policy, { ...BUILD, key, uses: { money_usd }, approval }, at(day)).ok;
  expect(buy('a', 8, '2027-01-10')).toBe(true); // still open: counts what is expected
  expect(buy('b', 8, '2027-01-11')).toBe(false);
  expect(buy('b', 8, '2027-01-11', 'owner, 2027-01-11')).toBe(true);
  finish(dir, 'a', 'done', 'the receipt', { money_usd: 40 }, at('2027-01-12'));
  expect(usedIn(loadLedger(dir).entries, '2027-01').money_usd).toBe(48);
  expect(buy('c', 3, '2027-01-13', 'owner, 2027-01-13')).toBe(false);
  expect(buy('c', 3, '2027-02-01')).toBe(true); // a new month
  expect(buy('d', -5, '2027-02-01')).toBe(false);
  expect(buy('d', NaN, '2027-02-01')).toBe(false);
});

test('a ledger with a line cut off stops everything until it is repaired', () => {
  const dir = workspace();
  start(dir, policy, BUILD);
  appendFileSync(join(dir, 'ops/ledger.jsonl'), '{"time":"2027-01-');
  expect(start(dir, policy, { ...BUILD, key: 'build-8' })).toMatchObject({ ok: false, message: expect.stringContaining('ops/ledger.jsonl:2') });
});

test('a last line without its line break is not glued to the next one', () => {
  const dir = workspace();
  start(dir, policy, BUILD);
  const path = join(dir, 'ops/ledger.jsonl');
  writeFileSync(path, readFileSync(path, 'utf8').trimEnd());
  expect(finish(dir, 'build-7', 'done', 'seen').ok).toBe(true);
  expect(lines(dir)).toEqual(['build-7 starting', 'build-7 done']);
});

test('two commands never write at the same moment', () => {
  const dir = workspace({ 'ops/ledger.jsonl.lock': '' });
  expect(start(dir, policy, BUILD)).toMatchObject({ ok: false, message: expect.stringContaining('ledger.jsonl.lock') });
  const other = workspace();
  start(other, policy, BUILD);
  expect(existsSync(join(other, 'ops/ledger.jsonl.lock'))).toBe(false);
});

test('lines out of order, after a merge, are read by their time', () => {
  const line = (time: string, result: string) => JSON.stringify({ time, key: 'k', action: 'a', who: 'w', result, ...(result === 'done' && { proof: 'seen' }) });
  const { entries, problems } = readLedger(`${line('2027-01-02T00:00:00.000Z', 'done')}\n${line('2027-01-01T00:00:00.000Z', 'starting')}\n`);
  expect(problems).toEqual([]);
  expect(openEntries(entries)).toEqual([]);
});

test.each([
  ['no key', { key: '' }],
  ['a date without its time', { time: '2027-01-01' }],
  ['an unknown result', { result: 'ok' }],
  ['no proof', { result: 'done' }],
  ['an unknown budget', { uses: { euros: 3 } }],
  ['an unknown field', { note: 'x' }],
])('a line with %s is refused', (_, change) => {
  const good = { time: '2027-01-01T00:00:00.000Z', key: 'k', action: 'a', who: 'w', result: 'starting' };
  expect(readLedger(JSON.stringify(good)).problems).toEqual([]);
  expect(readLedger(JSON.stringify({ ...good, ...change })).problems).toHaveLength(1);
});

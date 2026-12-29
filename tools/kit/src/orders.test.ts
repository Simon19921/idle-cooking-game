import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, test } from 'vitest';
import { policyWith, removeWorkspaces, workspace } from './example.ts';
import { loadOrders, moveOrder, type Move, nextOrder, readOrder } from './orders.ts';

afterEach(removeWorkspaces);

const policy = policyWith();
const BODY = '# Title\n\n## Deliverables\n- One.\n\n## Acceptance\n- Two.\n';
const order = (id: string, state: string, more = '', needs = '') =>
  `---\nid: ${id}\ntitle: "An order: ${id}"\nstate: ${state}\nsize: S\nneeds: [${needs}]\nattempts: 0\n${state === 'proposed' ? '' : 'approval: owner, 2027-01-02\n'}${more}---\n${BODY}`;
const DONE = 'proof: seen\nfinished: 2027-01-03\n';
const queue = (...texts: string[]) => workspace(Object.fromEntries(texts.map((t) => [`ops/work-orders/${/id: (.*)/.exec(t)?.[1]}.md`, t])));
const file = (dir: string, id: string) => readFileSync(join(dir, `ops/work-orders/${id}.md`), 'utf8');

test('an order goes from proposed to done, and its text stays the same', () => {
  const dir = queue(order('WO-01', 'proposed'));
  const go = (move: Move) => moveOrder(dir, policy, 'WO-01', move, new Date('2027-01-09T00:00:00Z')).ok;
  expect(go({ to: 'in progress', branch: 'b' })).toBe(false); // not approved
  expect(go({ to: 'approved' })).toBe(false); // the owner's yes is missing
  expect(go({ to: 'approved', approval: 'owner, 2027-01-08' })).toBe(true);
  expect(go({ to: 'in progress' })).toBe(false); // no branch
  expect(go({ to: 'in progress', branch: 'b' })).toBe(true);
  expect(go({ to: 'done', proof: 'x' })).toBe(false); // not verified
  expect(go({ to: 'verifying' })).toBe(true);
  expect(go({ to: 'blocked' })).toBe(false); // no reason
  expect(go({ to: 'blocked', why: 'the owner decides' })).toBe(true);
  expect(go({ to: 'verifying' })).toBe(true);
  expect(file(dir, 'WO-01')).not.toContain('why:');
  expect(go({ to: 'done' })).toBe(false); // no proof
  expect(go({ to: 'done', proof: 'every check passes' })).toBe(true);
  expect(loadOrders(dir)).toMatchObject({ problems: [], orders: [{ state: 'done', attempts: 1, branch: 'b', finished: '2027-01-09' }] });
  expect(file(dir, 'WO-01').endsWith(`---\n${BODY}`)).toBe(true);
});

test('an order waits for the ones it needs', () => {
  const dir = queue(order('WO-01', 'approved'), order('WO-02', 'approved', '', 'WO-01'));
  expect(nextOrder(loadOrders(dir).orders)?.id).toBe('WO-01');
  expect(moveOrder(dir, policy, 'WO-02', { to: 'in progress', branch: 'b' })).toMatchObject({ ok: false, message: 'WO-02 waits for WO-01.' });
  const after = queue(order('WO-01', 'done', DONE), order('WO-02', 'approved', '', 'WO-01'));
  expect(nextOrder(loadOrders(after).orders)?.id).toBe('WO-02');
});

test('an order that was blocked before it began still waits for the ones it needs', () => {
  const dir = queue(order('WO-01', 'approved'), order('WO-02', 'approved', '', 'WO-01'));
  const go = (id: string, move: Move) => moveOrder(dir, policy, id, move);
  expect(go('WO-02', { to: 'blocked', why: 'a question' }).ok).toBe(true);
  expect(go('WO-02', { to: 'in progress', branch: 'b' }).message).toBe('WO-02 waits for WO-01.');
  // Without a need, it begins, and that counts as an attempt.
  go('WO-01', { to: 'blocked', why: 'a question' });
  expect(go('WO-01', { to: 'in progress', branch: 'b' }).ok).toBe(true);
  expect(loadOrders(dir).orders[0]?.attempts).toBe(1);
  // Blocked once it had begun: going on is the same attempt.
  go('WO-01', { to: 'blocked', why: 'a question' });
  go('WO-01', { to: 'in progress' });
  expect(loadOrders(dir).orders[0]?.attempts).toBe(1);
});

test('going back to work after the checks failed is a new attempt', () => {
  const dir = queue(order('WO-01', 'approved'));
  const go = (move: Move) => moveOrder(dir, policy, 'WO-01', move);
  go({ to: 'in progress', branch: 'b' });
  go({ to: 'verifying' });
  expect(go({ to: 'in progress' }).ok).toBe(true);
  expect(loadOrders(dir).orders[0]?.attempts).toBe(2);
  go({ to: 'verifying' });
  expect(go({ to: 'in progress' }).message).toContain('tried 2 times');
  expect(go({ to: 'failed', why: 'the checks still fail' }).ok).toBe(true);
});

test('one order at a time, unless they can run beside each other', () => {
  const dir = queue(order('WO-01', 'in progress', 'branch: a\n'), order('WO-02', 'approved'), order('WO-03', 'approved', 'beside: [WO-01, WO-04]\n'), order('WO-04', 'approved', 'beside: [WO-01]\n'));
  const begin = (id: string) => moveOrder(dir, policy, id, { to: 'in progress', branch: 'b' });
  expect(begin('WO-02').message).toContain("can't run beside WO-01");
  expect(begin('WO-03').ok).toBe(true);
  expect(begin('WO-04').message).toContain('2 orders are already in progress');
  // Coming back from "blocked" to be verified takes a place too.
  const back = queue(order('WO-01', 'in progress', 'branch: a\n'), order('WO-02', 'blocked', 'why: a question\nbranch: b\n').replace('attempts: 0', 'attempts: 1'));
  expect(moveOrder(back, policy, 'WO-02', { to: 'verifying' }).message).toContain("can't run beside WO-01");
});

test('an order stops after the attempts of the policy, and when orders are paused', () => {
  const tired = queue(order('WO-01', 'approved').replace('attempts: 0', 'attempts: 2'));
  expect(moveOrder(tired, policy, 'WO-01', { to: 'in progress', branch: 'b' }).message).toContain('tried 2 times');
  const paused = policyWith('paused: []', 'paused: [start_work_order]');
  expect(moveOrder(queue(order('WO-01', 'approved')), paused, 'WO-01', { to: 'in progress', branch: 'b' }).message).toContain('paused');
});

test.each([
  ['an unknown state', 'state: approved', 'state: ready'],
  ['an unknown key', 'attempts: 0', 'attempts: 0\nowner: me'],
  ['no size', 'size: S\n', ''],
  ['the name of another file', 'id: WO-01', 'id: WO-02'],
  ['no approval', 'approval: owner, 2027-01-02\n', ''],
  ['no acceptance checks', '## Acceptance', '## Later'],
  ['"done" without a proof', 'state: approved', 'state: done\nfinished: 2027-01-03'],
])('an order with %s is refused', (_, from, to) => {
  const good = order('WO-01', 'approved');
  expect(good).toContain(from);
  expect(readOrder('WO-01.md', good).problems).toEqual([]);
  expect(readOrder('WO-01.md', good.replace(from, to)).problems).toHaveLength(1);
});

test('an order that names one that does not exist is refused', () => {
  expect(loadOrders(queue(order('WO-01', 'approved', '', 'WO-09'))).problems).toHaveLength(1);
});

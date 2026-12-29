// ops/work-orders/WO-07.md: the queue. One file for each order: its state on top, what to do below.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Document, parseDocument } from 'yaml';
import { isDate, isFields, isText } from './files.ts';
import { levelOf, type Policy } from './policy.ts';

export const STATES = ['proposed', 'approved', 'in progress', 'verifying', 'done', 'blocked', 'failed'] as const;
export type State = (typeof STATES)[number];

/** Where an order can go from each state. */
const MOVES: Record<State, readonly State[]> = {
  proposed: ['approved'],
  approved: ['in progress', 'blocked'],
  'in progress': ['verifying', 'blocked', 'failed'],
  verifying: ['done', 'in progress', 'blocked', 'failed'],
  done: [],
  blocked: ['approved', 'in progress', 'verifying'],
  failed: ['approved'],
};

const NEEDED = ['id', 'title', 'state', 'size', 'needs', 'attempts'];
const OPTIONAL = ['stage', 'beside', 'also_needs', 'approval', 'branch', 'why', 'proof', 'finished', 'left'];

export type Order = {
  id: string;
  title: string;
  state: State;
  size: 'S' | 'M' | 'L';
  /** The orders that must be done first. */
  needs: string[];
  /** How many times a session began it. */
  attempts: number;
  stage?: string;
  /** The orders that can be in progress at the same time. */
  beside?: string[];
  /** What is needed from outside the queue, such as an account. */
  also_needs?: string;
  /** The owner's yes. */
  approval?: string;
  branch?: string;
  /** Why it is blocked or failed. */
  why?: string;
  /** How "done" was checked, and when. */
  proof?: string;
  finished?: string;
  /** What is still to do after "done", with the owner's agreement. */
  left?: string;
};

const isId = (v: unknown) => typeof v === 'string' && /^WO-\d{2,}$/.test(v);
const TOP = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;

function open(text: string): { doc?: Document; body: string } {
  const top = TOP.exec(text);
  return top?.[1] === undefined ? { body: text } : { doc: parseDocument(top[1]), body: text.slice(top[0].length) };
}

export function readOrder(file: string, text: string): { order?: Order; problems: string[] } {
  const { doc, body } = open(text);
  const bad = (...problems: string[]) => ({ problems: problems.map((p) => `ops/work-orders/${file}: ${p}`) });
  if (!doc) return bad('it must begin with its state between two lines of ---');
  const [error] = doc.errors;
  if (error) return bad(error.message.split('\n')[0] ?? error.message);
  const o: unknown = doc.toJS();
  if (!isFields(o)) return bad('its state is empty');

  const problems: string[] = [];
  for (const key of NEEDED) if (o[key] === undefined) problems.push(`"${key}" is missing`);
  for (const [key, value] of Object.entries(o)) {
    if (key === 'needs' || key === 'beside') {
      if (!Array.isArray(value) || !value.every(isId)) problems.push(`"${key}" must be a list like [WO-01]`);
    } else if (key === 'attempts') {
      if (!Number.isInteger(value) || (value as number) < 0) problems.push('"attempts" must be a whole number');
    } else if (!NEEDED.includes(key) && !OPTIONAL.includes(key)) problems.push(`"${key}" is an unknown key`);
    else if (!isText(value)) problems.push(`"${key}" must be a text`);
  }
  if (o.id !== undefined && (!isId(o.id) || file !== `${String(o.id)}.md`)) problems.push(`"id" must be like WO-07 and match the name of the file`);
  if (o.size !== undefined && !['S', 'M', 'L'].includes(o.size as string)) problems.push('"size" must be S, M or L');
  if (o.finished !== undefined && !isDate(o.finished)) problems.push('"finished" must be a date like 2027-01-31');
  if (o.state !== undefined && !(STATES as readonly unknown[]).includes(o.state)) problems.push(`"state" must be one of: ${STATES.join(', ')}`);
  else {
    const state = o.state as State;
    const asks = (key: string, ...states: State[]) => {
      if (states.includes(state) && o[key] === undefined) problems.push(`an order that is ${state} needs "${key}"`);
    };
    asks('approval', 'approved', 'in progress', 'verifying', 'done');
    asks('branch', 'in progress', 'verifying');
    asks('why', 'blocked', 'failed');
    asks('proof', 'done');
    asks('finished', 'done');
    if (state !== 'proposed') for (const title of ['Deliverables', 'Acceptance']) if (!new RegExp(`^## ${title}$`, 'm').test(body)) problems.push(`the part "## ${title}" is missing`);
  }
  return problems.length > 0 ? bad(...problems) : { order: o as Order, problems };
}

const folder = (workspace: string) => join(workspace, 'ops/work-orders');

export function loadOrders(workspace: string): { orders: Order[]; problems: string[] } {
  const dir = folder(workspace);
  const orders: Order[] = [];
  const problems: string[] = [];
  const files = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.md') && n !== 'README.md') : [];
  for (const file of files) {
    const read = readOrder(file, readFileSync(join(dir, file), 'utf8'));
    problems.push(...read.problems);
    if (read.order) orders.push(read.order);
  }
  const names = new Set(files.map((f) => f.replace('.md', '')));
  for (const o of orders) for (const id of [...o.needs, ...(o.beside ?? [])]) if (!names.has(id)) problems.push(`ops/work-orders/${o.id}.md: it names ${id}, which has no file`);
  return { orders: orders.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true })), problems };
}

/** The orders that still have to be done before this one. */
export const waitsFor = (order: Order, orders: Order[]) => order.needs.filter((id) => orders.find((o) => o.id === id)?.state !== 'done');

/** The lowest approved order that waits for no other. */
export const nextOrder = (orders: Order[]) => orders.find((o) => o.state === 'approved' && waitsFor(o, orders).length === 0);

export type Move = { to: State; approval?: string; branch?: string; why?: string; proof?: string };
export type Moved = { ok: boolean; message: string };

/** Moves an order to another state and writes its file, or says why not. */
export function moveOrder(workspace: string, policy: Policy, id: string, move: Move, now = new Date()): Moved {
  const no = (message: string): Moved => ({ ok: false, message });
  const { orders, problems } = loadOrders(workspace);
  if (problems.length > 0) return no(`The queue must be repaired first. ${problems.join('. ')}.`);
  const order = orders.find((o) => o.id === id);
  if (!order) return no(`There is no order ${id}.`);
  const { to } = move;
  if (!STATES.includes(to)) return no(`The state must be one of: ${STATES.join(', ')}.`);
  if (!MOVES[order.state].includes(to)) return no(`${id} is ${order.state}: it can't become ${to}.`);

  const set: Partial<Order> = {};
  const drop: (keyof Order)[] = order.why === undefined ? [] : ['why'];
  if (to === 'approved') {
    // A blocked order was approved before; every other one needs the owner's yes, unless the policy lets sessions approve.
    if (order.state !== 'blocked' || order.approval === undefined) {
      const free = ['A2', 'A3'].includes(levelOf(policy, 'start_work_order') ?? 'A0');
      if (!isText(move.approval) && !free) return no(`Only the owner approves ${id}: give their yes, with its date.`);
      set.approval = isText(move.approval) ? move.approval : `by the policy, ${now.toISOString().slice(0, 10)}`;
    }
    if (order.state === 'failed') set.attempts = 0;
  }
  if (to === 'in progress' || (to === 'verifying' && order.state === 'blocked')) {
    const busy = orders.filter((o) => o.id !== id && (o.state === 'in progress' || o.state === 'verifying'));
    const alone = busy.filter((o) => !order.beside?.includes(o.id) && !o.beside?.includes(id));
    if (alone.length > 0) return no(`${id} can't run beside ${alone.map((o) => o.id).join(', ')}.`);
    const most = policy.budgets.claude_sessions.parallel_max;
    if (busy.length >= most) return no(`${busy.length} orders are already in progress, the most the policy allows.`);
  }
  if (to === 'in progress') {
    if (policy.paused.includes('start_work_order')) return no(`Work orders are paused in the policy: ${id} was skipped.`);
    const branch = move.branch ?? order.branch;
    if (!isText(branch)) return no(`Name the branch of ${id}.`);
    set.branch = branch;
    const waits = waitsFor(order, orders);
    if (waits.length > 0) return no(`${id} waits for ${waits.join(', ')}.`);
    // Going on after an answer is the same attempt, unless the order was blocked before it ever began.
    if (order.state !== 'blocked' || order.attempts === 0) {
      if (order.attempts >= policy.limits.work_order_attempts) return no(`${id} was tried ${order.attempts} times, the most the policy allows: it is failed, tell the owner.`);
      set.attempts = order.attempts + 1;
    }
  }
  if (to === 'verifying' && order.attempts === 0) return no(`${id} was never in progress.`);
  if (to === 'blocked' || to === 'failed') {
    if (!isText(move.why)) return no(`Say why ${id} is ${to}.`);
    set.why = move.why;
    drop.length = 0;
  }
  if (to === 'done') {
    if (!isText(move.proof)) return no(`Say how the acceptance checks of ${id} were proven.`);
    set.proof = move.proof;
    set.finished = now.toISOString().slice(0, 10);
  }

  const path = join(folder(workspace), `${id}.md`);
  const { doc, body } = open(readFileSync(path, 'utf8'));
  if (!doc) return no(`${id} can't be read.`);
  doc.set('state', to);
  for (const [key, value] of Object.entries(set)) doc.set(key, value);
  for (const key of drop) doc.delete(key);
  const text = `---\n${doc.toString({ lineWidth: 0, flowCollectionPadding: false })}---\n${body}`;
  const after = readOrder(`${id}.md`, text);
  if (after.problems.length > 0) return no(`${after.problems.join('. ')}.`);
  writeFileSync(path, text);
  return { ok: true, message: `${id} is now ${to}.${to === 'in progress' && order.also_needs ? ` It also needs: ${order.also_needs}.` : ''}` };
}

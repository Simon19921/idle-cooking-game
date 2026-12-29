// ops/ledger.jsonl: one line for each step of an action that leaves the repository, so that none is done twice.
import { appendFileSync, closeSync, mkdirSync, openSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { type Fields, isFields, isText, readIfThere } from './files.ts';
import { type Budget, isBudget, levelOf, type Policy } from './policy.ts';

const RESULTS = ['starting', 'done', 'failed', 'skipped'] as const;
const FIELDS = ['time', 'key', 'action', 'who', 'result', 'proof', 'approval', 'uses'];

export type Uses = Partial<Record<Budget, number>>;
export type Entry = {
  time: string;
  key: string;
  action: string;
  who: string;
  result: (typeof RESULTS)[number];
  /** For "done" and "failed": how the outside state was checked. */
  proof?: string;
  /** The owner's yes, when one was needed. */
  approval?: string;
  /** What it takes from the budgets: expected on "starting", real on "done" and "failed". */
  uses?: Uses;
};
export type Answer = { ok: true; message: string } | { ok: false; why: 'refused' | 'paused' | 'check outside first'; message: string };

const FILE = 'ops/ledger.jsonl';

const cents = (n: number) => Math.round(n * 100) / 100;

export function usesProblems(uses: unknown): string[] {
  if (!isFields(uses)) return ['"uses" must hold budgets and numbers'];
  return Object.entries(uses).flatMap(([name, n]) => [
    ...(isBudget(name) ? [] : [`"${name}" is not a budget of the policy`]),
    ...(typeof n === 'number' && Number.isFinite(n) && n >= 0 ? [] : [`"uses.${name}" must be a number of 0 or more`]),
    // Finer amounts would be lost when sums are rounded, and slip under the limits.
    ...(typeof n === 'number' && Number.isFinite(n) && cents(n) !== n ? [`"uses.${name}" has more than two decimals: round it up`] : []),
  ]);
}

export function readLedger(text: string): { entries: Entry[]; problems: string[] } {
  const entries: Entry[] = [];
  const problems: string[] = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.trim() === '') return;
    const at = `${FILE}:${i + 1}`;
    let e: Fields;
    try {
      const value: unknown = JSON.parse(line);
      if (!isFields(value)) throw new Error();
      e = value;
    } catch {
      problems.push(`${at} can't be read: a write was probably cut off. Check the outside state, then repair the line`);
      return;
    }
    const before = problems.length;
    for (const f of ['key', 'action', 'who']) if (!isText(e[f])) problems.push(`${at} "${f}" is missing`);
    if (typeof e.time !== 'string' || Number.isNaN(Date.parse(e.time)) || new Date(e.time).toISOString() !== e.time) problems.push(`${at} "time" is not like 2027-01-31T12:00:00.000Z`);
    if (!(RESULTS as readonly unknown[]).includes(e.result)) problems.push(`${at} "result" must be one of ${RESULTS.join(', ')}`);
    if ((e.result === 'done' || e.result === 'failed') && !isText(e.proof)) problems.push(`${at} "proof" is missing`);
    if (e.uses !== undefined) problems.push(...usesProblems(e.uses).map((p) => `${at} ${p}`));
    for (const f of Object.keys(e)) if (!FIELDS.includes(f)) problems.push(`${at} "${f}" is an unknown field`);
    if (problems.length === before) entries.push(e as Entry);
  });
  // Two branches that were merged can leave the lines out of order.
  return { entries: entries.sort((a, b) => a.time.localeCompare(b.time)), problems };
}

export const loadLedger = (workspace: string) => readLedger(readIfThere(join(workspace, FILE)) ?? '');

/** Where one key stands, without the times it was skipped. */
function standing(entries: Entry[], key: string) {
  const steps = entries.filter((e) => e.key === key && e.result !== 'skipped');
  return { last: steps.at(-1), done: steps.find((e) => e.result === 'done'), failed: steps.filter((e) => e.result === 'failed').length };
}

/** The actions that began and have no end. */
export const openEntries = (entries: Entry[]): Entry[] =>
  [...new Set(entries.map((e) => e.key))].flatMap((key) => {
    const { last } = standing(entries, key);
    return last?.result === 'starting' ? [last] : [];
  });

/** Two decimals: 0.1 + 0.2 is 0.3. */
/** What the ledger shows as used in a month (2027-01): the real use of what ended, the expected use of what is still open. */
export function usedIn(entries: Entry[], month: string): Record<Budget, number> {
  const used: Record<Budget, number> = { money_usd: 0, ad_tests_usd: 0, github_minutes: 0 };
  const counted = [...entries.filter((e) => e.result === 'done' || e.result === 'failed'), ...openEntries(entries)];
  for (const e of counted) {
    if (!e.time.startsWith(month)) continue;
    for (const [name, n] of Object.entries(e.uses ?? {})) used[name as Budget] = cents(used[name as Budget] + n);
  }
  return used;
}

/** The time of a key's next line: after all its others, even if the clock moved back, because their order rests on it. */
const nextTime = (entries: Entry[], key: string, now: Date): string =>
  new Date(Math.max(now.getTime(), ...entries.filter((e) => e.key === key).map((e) => Date.parse(e.time) + 1))).toISOString();

/** These actions spend by nature: they must say how much, even 0. */
const SPENDS: Record<string, Budget> = { pay: 'money_usd', ad_test: 'ad_tests_usd' };

const no = (message: string): Answer => ({ ok: false, why: 'refused', message });

/** Runs one change of the ledger alone, so that two commands at the same moment can't both start the same key. */
function alone(workspace: string, change: (entries: Entry[], write: (e: Entry) => void) => Answer): Answer {
  const path = join(workspace, FILE);
  const lock = `${path}.lock`;
  mkdirSync(join(workspace, 'ops'), { recursive: true });
  try {
    closeSync(openSync(lock, 'wx'));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
    return no(`Another command is writing the ledger. If none is running, one was cut off: delete ${FILE}.lock and try again.`);
  }
  try {
    const text = readIfThere(path) ?? '';
    const { entries, problems } = readLedger(text);
    if (problems.length > 0) return no(`The ledger must be repaired first. ${problems.join('. ')}.`);
    return change(entries, (e) => appendFileSync(path, `${text === '' || text.endsWith('\n') ? '' : '\n'}${JSON.stringify(e)}\n`));
  } finally {
    rmSync(lock, { force: true });
  }
}

export type Start = { key: string; action: string; who: string; approval?: string; uses?: Uses };

/** Call this before an outside action, and act only when the answer is ok. */
export function start(workspace: string, policy: Policy, job: Start, now = new Date()): Answer {
  const { key, action, who, approval, uses = {} } = job;
  if (!isText(key) || !isText(action) || !isText(who)) return no('A key, an action and who does it are needed.');
  const wrong = usesProblems(uses);
  if (wrong.length > 0) return no(`${wrong.join('. ')}.`);

  return alone(workspace, (entries, write) => {
    const time = nextTime(entries, key, now);
    const { last, done, failed } = standing(entries, key);
    if (done) return no(`"${key}" is already done (${done.time}): ${done.proof}. Nothing to do.`);
    if (last?.result === 'starting') {
      return { ok: false, why: 'check outside first', message: `"${key}" began on ${last.time} and has no end. Look at the outside state first, then finish it as "done" if it happened, or as "failed" if it didn't.` };
    }

    const level = levelOf(policy, action);
    if (level === undefined) return no(`"${action}" has no level in the policy: ask the owner.`);
    if (policy.paused.includes(action)) {
      if (entries.findLast((e) => e.key === key)?.result !== 'skipped') write({ time, key, action, who, result: 'skipped' });
      return { ok: false, why: 'paused', message: `"${action}" is paused in the policy: "${key}" was skipped, and the report says so.` };
    }
    if (failed >= policy.limits.job_attempts) return no(`"${key}" failed ${failed} times, the most the policy allows: tell the owner.`);
    if (level === 'A0' && who !== 'owner') return no(`Only the owner does "${action}" (level A0).`);
    if (level === 'A1' && who !== 'owner' && !isText(approval)) return no(`"${action}" needs the owner's yes first (level A1${policy.approved === false ? ', because the policy is not approved yet' : ''}).`);

    const spends = Object.hasOwn(SPENDS, action) ? SPENDS[action] : undefined;
    if (spends && uses[spends] === undefined) return no(`"${action}" spends: say how much, such as --uses ${spends}=5.`);
    const used = usedIn(entries, time.slice(0, 7));
    for (const [name, n] of Object.entries(uses) as [Budget, number][]) {
      const total = cents(used[name] + n);
      const { ask, hard } = policy.budgets[name];
      if (total > hard) return no(`"${name}" would reach ${total} this month, past its hard limit of ${hard}. Only a change of the policy by the owner allows it.`);
      if (n > 0 && total > ask && who !== 'owner' && !isText(approval)) return no(`"${name}" would reach ${total} this month, past ${ask}: ask the owner first.`);
    }
    write({ time, key, action, who, result: 'starting', ...(isText(approval) && { approval }), ...(Object.keys(uses).length > 0 && { uses }) });
    return { ok: true, message: `"${key}" is started. Commit and push this line, do it, look at the outside state, then finish it.` };
  });
}

/** Call this once the outside state was read back. The proof says how it was checked. */
export function finish(workspace: string, key: string, result: 'done' | 'failed', proof: string, uses?: Uses, now = new Date()): Answer {
  if (result !== 'done' && result !== 'failed') return no('The result must be "done" or "failed".');
  if (!isText(proof)) return no('Say how the outside state was checked.');
  const wrong = uses === undefined ? [] : usesProblems(uses);
  if (wrong.length > 0) return no(`${wrong.join('. ')}.`);

  return alone(workspace, (entries, write) => {
    const { last } = standing(entries, key);
    if (last?.result !== 'starting') return no(`"${key}" is not started${last ? `: it is already ${last.result}` : ''}.`);
    const silent = result === 'failed' ? Object.keys(last.uses ?? {}).filter((name) => uses?.[name as Budget] === undefined) : [];
    if (silent.length > 0) return no(`Say what "${key}" really used, 0 if nothing: ${silent.map((name) => `--uses ${name}=0`).join(' ')}.`);
    const real = { ...last.uses, ...uses };
    write({ time: nextTime(entries, key, now), key, action: last.action, who: last.who, result, proof, ...(Object.keys(real).length > 0 && { uses: real }) });
    return { ok: true, message: `"${key}" is written down as ${result}.` };
  });
}

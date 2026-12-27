// The commands of the kit. They work on the current folder, or on the one given with --workspace.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { isDate } from './files.ts';
import { finish, start, type Uses } from './ledger.ts';
import { moveOrder, type State } from './orders.ts';
import { loadPolicy } from './policy.ts';
import { loadAll, report } from './report.ts';

const HELP = `check                                   checks the policy, the work orders, the ledger and the facts
report [--date 2027-01-31]              writes ops/reports/<date>.md
order WO-07 "in progress" --branch ...  moves a work order; also --approval, --why, --proof
start <key> --action ... --who ...      before an outside action; also --approval, --uses money_usd=5
finish <key> done|failed --proof ...    after it, once the outside state was read back; also --uses, what it really used
Exit code: 0 go on, 1 refused or wrong, 3 when start finds the action paused.`;

function main(): number {
  const text = { type: 'string' } as const;
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { workspace: text, date: text, action: text, who: text, approval: text, proof: text, why: text, branch: text, uses: { type: 'string', multiple: true } },
  });
  const [command, name = '', to = ''] = positionals;
  const workspace = resolve(values.workspace ?? '.');
  const say = (ok: boolean, message: string) => {
    (ok ? console.log : console.error)(message);
    return ok ? 0 : 1;
  };
  const uses: Uses | undefined = values.uses && Object.fromEntries(values.uses.map((u) => {
    const [budget = '', n = ''] = u.split('=');
    return [budget, n.trim() === '' ? NaN : Number(n)];
  }));
  const { approval, proof, why, branch } = values;

  if (command === 'check') {
    const { problems, orders, entries, facts } = loadAll(workspace);
    for (const p of problems) console.error(`back office: ${p}`);
    return problems.length > 0 ? 1 : say(true, `back office: the policy is valid, with ${orders.length} work orders, ${entries.length} lines in the ledger and ${facts.length} facts`);
  }
  if (command === 'report') {
    const day = values.date ?? new Date().toISOString().slice(0, 10);
    if (!isDate(day)) return say(false, `"${day}" is not a date like 2027-01-31.`);
    const data = loadAll(workspace);
    mkdirSync(join(workspace, 'ops/reports'), { recursive: true });
    writeFileSync(join(workspace, 'ops/reports', `${day}.md`), report(data, day));
    return say(data.problems.length === 0, `Written: ops/reports/${day}.md${data.problems.length > 0 ? `, with ${data.problems.length} problems to repair` : ''}`);
  }
  if (command === 'finish') {
    const a = finish(workspace, name, to as 'done' | 'failed', proof ?? '', uses);
    return say(a.ok, a.message);
  }
  if (command === 'start' || command === 'order') {
    const { policy, problems } = loadPolicy(workspace);
    if (!policy) return say(false, problems.join('\n')); // nothing runs on a policy that can't be trusted
    if (command === 'order') {
      const m = moveOrder(workspace, policy, name, { to: to as State, ...(approval && { approval }), ...(branch && { branch }), ...(why && { why }), ...(proof && { proof }) });
      return say(m.ok, m.message);
    }
    const a = start(workspace, policy, { key: name, action: values.action ?? '', who: values.who ?? '', ...(approval && { approval }), ...(uses && { uses }) });
    say(a.ok, a.message);
    return a.ok ? 0 : a.why === 'paused' ? 3 : 1;
  }
  return say(false, HELP);
}

try {
  process.exitCode = main();
} catch (e) {
  console.error(e instanceof Error ? e.message : String(e)); // an unknown option, a folder that can't be written
  process.exitCode = 1;
}

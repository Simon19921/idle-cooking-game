// The status report of one workspace, for its owner: ops/reports/<date>.md.
import { join } from 'node:path';
import { type Fact, loadFacts, staleFacts } from './knowledge.ts';
import { readIfThere } from './files.ts';
import { type Entry, loadLedger, openEntries, usedIn } from './ledger.ts';
import { loadOrders, nextOrder, type Order, STATES, waitsFor } from './orders.ts';
import { loadPolicy, type Policy } from './policy.ts';

export type Data = { policy?: Policy; orders: Order[]; entries: Entry[]; facts: Fact[]; questions: string[]; problems: string[] };

/** The points under "## Waits for the owner" in the handover note, the one place where open questions are kept. */
export function ownerQuestions(handover: string): string[] {
  const part = /^## Waits for the owner[ \t]*\r?\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(handover)?.[1] ?? '';
  return part
    .split(/^- /m).slice(1)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    // A link to a file of the project would be wrong from the reports folder: keep its words.
    .map((p) => p.replace(/\[([^\]]+)\]\((?!https:)[^)]*\)/g, '$1'));
}

export function loadAll(workspace: string): Data {
  const { policy, problems } = loadPolicy(workspace);
  const { orders, problems: inOrders } = loadOrders(workspace);
  const { entries, problems: inLedger } = loadLedger(workspace);
  const { facts, problems: inFacts } = loadFacts(workspace);
  const questions = ownerQuestions(readIfThere(join(workspace, 'docs/HANDOFF.md')) ?? '');
  return { ...(policy && { policy }), orders, entries, facts, questions, problems: [...problems, ...inOrders, ...inLedger, ...inFacts] };
}

export function report({ policy, orders, entries, facts, questions, problems }: Data, day: string): string {
  const out: string[] = [];
  const part = (title: string, lines: string[], none: string) => out.push(`## ${title}`, ...(lines.length > 0 ? lines : [none]), '');
  const month = day.slice(0, 7);

  out.push(`# Report of ${day}${policy ? `: ${policy.business}` : ''}`, '', 'Written by a script from the files of this project. Don\'t edit it.', '');
  if (problems.length > 0) part('Broken, to repair first', problems.map((p) => `- ${p}`), '');

  const blocked = orders.filter((o) => o.state === 'blocked' || o.state === 'failed').map((o) => `- **${o.id}, ${o.title}**, is ${o.state}: ${o.why}`);
  const approve = policy?.approved === false ? ['- **The policy is not approved yet.** Until then every action is asked first.'] : [];
  part('Waits for the owner', [...approve, ...blocked, ...questions.map((q) => `- ${q}`)], 'Nothing.');

  const next = nextOrder(orders);
  part('Work orders', orders.length === 0 ? [] : [
    `Next: ${next ? `**${next.id}, ${next.title}**` : 'none is ready'}.`, '',
    ...STATES.flatMap((s) => {
      const here = orders.filter((o) => o.state === s);
      const name = (o: Order) => {
        const waits = s === 'approved' ? waitsFor(o, orders) : [];
        return `[${o.id}](../work-orders/${o.id}.md) ${o.title}${waits.length > 0 ? ` (after ${waits.join(', ')})` : ''}`;
      };
      return here.length > 0 ? [`**${s[0]?.toUpperCase()}${s.slice(1)}**`, ...here.map((o) => `- ${name(o)}`), ''] : [];
    }),
    ...orders.filter((o) => o.left).map((o) => `Still to do from ${o.id}: ${o.left}`),
  ], 'None.');

  if (policy) {
    const used = usedIn(entries, month);
    const { claude_sessions: sessions, review_runs: reviews } = policy.budgets;
    part(`Budgets, ${month}`, [
      '| Budget | Used | Asked past | Never past |', '|---|---|---|---|',
      ...(['money_usd', 'ad_tests_usd', 'github_minutes'] as const).map((b) => `| ${b} | ${used[b]} | ${policy.budgets[b].ask} | ${policy.budgets[b].hard} |`),
      '', '"Used" is what the ledger recorded, not a bill.',
      `Limits it doesn't measure: ${sessions.parallel_max} sessions at once, ${sessions.subagents_max} subagents, ${reviews.per_pr_max} review runs for each pull request.`,
    ], '');
    const skipped = (action: string) => new Set(entries.filter((e) => e.action === action && e.result === 'skipped' && e.time.startsWith(month)).map((e) => e.key));
    part('Paused', policy.paused.map((a) => {
      const keys = [...skipped(a)];
      return `- **${a}** is skipped${keys.length > 0 ? `. This month: ${keys.join(', ')}` : ''}`;
    }), 'Nothing.');
  }

  const line = (e: Entry) => `- ${e.time.slice(0, 10)} **${e.key}** (${e.action}, ${e.who}): ${e.result}${e.proof ? `, ${e.proof}` : ''}`;
  part('Actions without an end', openEntries(entries).map((e) => `${line(e)}. Look at the outside state before doing it again.`), 'None.');
  // Two branches that didn't see each other's ledger can do the same thing.
  const twice = [...new Set(entries.map((e) => e.key))].filter((k) => entries.filter((e) => e.key === k && e.result === 'done').length > 1);
  if (twice.length > 0) part('Done more than once', twice.map((k) => `- **${k}**`), '');
  part(`Outside actions, ${month}`, entries.filter((e) => e.time.startsWith(month) && (e.result === 'done' || e.result === 'failed')).map(line), 'None.');

  part('Facts to read again', staleFacts(facts, day).map((f) => `- ${f.recheck_by} ${f.id}: ${f.fact}`), `None of ${facts.length}.`);
  return `${out.join('\n').trimEnd()}\n`;
}

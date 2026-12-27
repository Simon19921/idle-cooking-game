// An empty workspace of a made-up business, for the tests.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { type Policy, readPolicy } from './policy.ts';

export const POLICY = `business: example-shop
approved: 2027-01-02
budgets:
  money_usd: { ask: 10, hard: 50 }
  ad_tests_usd: { ask: 0, hard: 0 }
  github_minutes: { ask: 100, hard: 200 }
  claude_sessions: { parallel_max: 2, subagents_max: 4 }
  review_runs: { per_pr_max: 2 }
limits:
  work_order_attempts: 2
  job_attempts: 2
models:
  planner: large
  builder: small
  reviewer: large
autonomy:
  pay: A0
  create_account: A0
  accept_terms: A0
  sign: A0
  legal_and_tax: A0
  delete_customer_data: A0
  start_work_order: A1
  merge_main: A1
  public_post: A1
  test_build: A2
paused: []
`;

export function policyWith(from = '', to = ''): Policy {
  const { policy, problems } = readPolicy(POLICY.replace(from, to));
  if (!policy) throw new Error(problems.join());
  return policy;
}

const made: string[] = [];
export function workspace(files: Record<string, string> = {}): string {
  const dir = mkdtempSync(join(tmpdir(), 'kit-'));
  made.push(dir);
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}
export const removeWorkspaces = () => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
};

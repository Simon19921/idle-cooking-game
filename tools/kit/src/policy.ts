// ops/policy.yaml: the budgets, limits, models, levels and pauses of one business. The format is explained in the kit's README.
import { join } from 'node:path';
import { parseDocument } from 'yaml';
import { type Fields, isDate, isFields, isText, readIfThere } from './files.ts';

const LEVELS = ['A0', 'A1', 'A2', 'A3'] as const;
export type Level = (typeof LEVELS)[number];

const SPENDING = ['money_usd', 'ad_tests_usd', 'github_minutes'] as const;
const COUNTS = { claude_sessions: ['parallel_max', 'subagents_max'], review_runs: ['per_pr_max'] } as const;
const LIMITS = ['work_order_attempts', 'job_attempts'] as const;
const OPTIONAL_LIMITS = ['feedback_issues_per_hour', 'remote_settings_changes_per_day'] as const;
const ROLES = ['planner', 'builder', 'reviewer'] as const;
/** Only the owner does these, in every business: their level can't be raised. */
const OWNER_ONLY = ['pay', 'create_account', 'accept_terms', 'sign', 'legal_and_tax', 'delete_customer_data'] as const;
/** The other actions every business must give a level to. It adds its own. */
const NEEDED = ['start_work_order', 'merge_main'] as const;

export type Budget = (typeof SPENDING)[number];
export type Policy = {
  business: string;
  /** The day the owner approved these values, or false: then nothing is automatic. */
  approved: string | false;
  budgets: Record<Budget, { ask: number; hard: number }> & { claude_sessions: { parallel_max: number; subagents_max: number }; review_runs: { per_pr_max: number } };
  limits: Record<(typeof LIMITS)[number], number> & Partial<Record<(typeof OPTIONAL_LIMITS)[number], number>>;
  models: Record<(typeof ROLES)[number], string>;
  autonomy: Record<string, Level>;
  paused: string[];
};

export const isBudget = (name: string): name is Budget => (SPENDING as readonly string[]).includes(name);

export function readPolicy(text: string): { policy?: Policy; problems: string[] } {
  const problems: string[] = [];
  const doc = parseDocument(text); // refuses the same key twice
  for (const e of [...doc.errors, ...doc.warnings]) problems.push(e.message.split('\n')[0] ?? e.message);
  if (problems.length > 0) return { problems };

  /** The fields at this place, after checking that the needed ones are there and that nothing else is. */
  const fields = (value: unknown, where: string, needed: readonly string[], optional: readonly string[] = []): Fields => {
    if (!isFields(value)) {
      problems.push(`"${where}" must hold: ${needed.join(', ')}`);
      return {};
    }
    const at = (key: string) => (where === 'the policy' ? key : `${where}.${key}`);
    for (const key of needed) if (!Object.hasOwn(value, key)) problems.push(`"${at(key)}" is missing`);
    for (const key of Object.keys(value)) if (!needed.includes(key) && !optional.includes(key)) problems.push(`"${at(key)}" is an unknown key`);
    return value;
  };
  const amount = (value: Fields, key: string, where: string, least: 0 | 1) => {
    const n = value[key];
    if (n === undefined) return; // already said to be missing
    if (typeof n !== 'number' || !Number.isFinite(n) || n < least || (least === 1 && !Number.isInteger(n))) {
      problems.push(`"${where}.${key}" must be ${least === 1 ? 'a whole number of 1 or more' : 'a number of 0 or more'}`);
    }
  };

  const top = fields(doc.toJS(), 'the policy', ['business', 'approved', 'budgets', 'limits', 'models', 'autonomy', 'paused']);
  if (top.business !== undefined && !isText(top.business)) problems.push('"business" must be a name');
  if (top.approved !== undefined && top.approved !== false && !isDate(top.approved)) problems.push('"approved" must be the date of the owner\'s yes, like 2027-01-31, or false');

  if (top.budgets !== undefined) {
    const budgets = fields(top.budgets, 'budgets', [...SPENDING, ...Object.keys(COUNTS)]);
    for (const name of SPENDING) {
      if (budgets[name] === undefined) continue;
      const b = fields(budgets[name], `budgets.${name}`, ['ask', 'hard']);
      for (const key of ['ask', 'hard']) amount(b, key, `budgets.${name}`, 0);
      if (typeof b.ask === 'number' && typeof b.hard === 'number' && b.ask > b.hard) problems.push(`"budgets.${name}": "ask" must not be above "hard"`);
    }
    for (const [name, keys] of Object.entries(COUNTS)) {
      if (budgets[name] === undefined) continue;
      const b = fields(budgets[name], `budgets.${name}`, keys);
      for (const key of keys) amount(b, key, `budgets.${name}`, 1);
    }
  }
  if (top.limits !== undefined) {
    const limits = fields(top.limits, 'limits', LIMITS, OPTIONAL_LIMITS);
    for (const key of [...LIMITS, ...OPTIONAL_LIMITS]) amount(limits, key, 'limits', 1);
  }
  if (top.models !== undefined) {
    const models = fields(top.models, 'models', ROLES);
    for (const role of ROLES) if (models[role] !== undefined && !isText(models[role])) problems.push(`"models.${role}" must be the name of a model`);
  }
  if (top.autonomy !== undefined) {
    const needed = [...OWNER_ONLY, ...NEEDED];
    const autonomy = fields(top.autonomy, 'autonomy', needed, isFields(top.autonomy) ? Object.keys(top.autonomy) : []);
    for (const [action, level] of Object.entries(autonomy)) {
      if (!/^[a-z][a-z0-9_]*$/.test(action)) problems.push(`"autonomy.${action}" must be written like merge_main`);
      if (!(LEVELS as readonly unknown[]).includes(level)) problems.push(`"autonomy.${action}" must be one of ${LEVELS.join(', ')}, not ${JSON.stringify(level)}`);
      else if ((OWNER_ONLY as readonly string[]).includes(action) && level !== 'A0') problems.push(`"autonomy.${action}" is always A0: only the owner does it`);
    }
  }
  if (top.paused !== undefined) {
    if (!Array.isArray(top.paused)) problems.push('"paused" must be a list, such as [] or [public_post]');
    // A misspelt name would leave the job running, so each one must be an action that has a level.
    else for (const name of top.paused) if (typeof name !== 'string' || !isFields(top.autonomy) || !Object.hasOwn(top.autonomy, name)) problems.push(`"paused" names ${JSON.stringify(name)}, which has no level in "autonomy"`);
  }
  return problems.length > 0 ? { problems } : { policy: top as Policy, problems };
}

export function loadPolicy(workspace: string): { policy?: Policy; problems: string[] } {
  const text = readIfThere(join(workspace, 'ops/policy.yaml'));
  if (text === undefined) return { problems: ['ops/policy.yaml is missing'] };
  const { policy, problems } = readPolicy(text);
  return { ...(policy && { policy }), problems: problems.map((p) => `ops/policy.yaml: ${p}`) };
}

/** The level that counts today. Until the owner approved the values, nothing is above A1. */
export function levelOf(policy: Policy, action: string): Level | undefined {
  const level = Object.hasOwn(policy.autonomy, action) ? policy.autonomy[action] : undefined;
  return level !== undefined && level !== 'A0' && policy.approved === false ? 'A1' : level;
}

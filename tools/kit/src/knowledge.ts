// The verified facts of knowledge/: reading and checking their tables. The format is explained in knowledge/README.md.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDate } from './files.ts';

const COLUMNS = ['id', 'fact', 'status', 'source', 'read', 'recheck_by', 'kept by'] as const;
const STATUSES = ['verified', 'second-hand', 'guess', 'owner decision'];

export type Fact = { file: string; line: number } & Record<(typeof COLUMNS)[number], string>;

export function readFacts(files: Record<string, string>): { facts: Fact[]; problems: string[] } {
  const facts: Fact[] = [];
  const problems: string[] = [];
  const ids = new Map<string, string>();
  const texts = new Map<string, string>();

  for (const [file, text] of Object.entries(files)) {
    let header = false;
    let count = 0;
    text.split(/\r?\n/).forEach((raw, i) => {
      if (!raw.trim().startsWith('|')) return;
      const at = `${file}:${i + 1}`;
      const cells = raw.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (cells[0] === 'id') {
        header = true;
        if (cells.join() !== COLUMNS.join()) problems.push(`${at} the columns must be: ${COLUMNS.join(', ')}`);
        return;
      }
      if (cells.every((c) => /^:?-+:?$/.test(c))) return;
      count++;
      if (!header) problems.push(`${at} a row comes before the line with the column names`);
      if (cells.length !== COLUMNS.length) {
        problems.push(`${at} has ${cells.length} columns instead of ${COLUMNS.length}`);
        return;
      }
      const row = Object.fromEntries(COLUMNS.map((c, n) => [c, cells[n]])) as Record<(typeof COLUMNS)[number], string>;
      for (const c of COLUMNS) if (row[c] === '') problems.push(`${at} "${c}" is missing`);
      if (row.id && !/^K-[A-Z]+-\d{2,}$/.test(row.id)) problems.push(`${at} the id "${row.id}" is not like K-PLAY-07`);
      if (row.status && !STATUSES.includes(row.status)) problems.push(`${at} the status "${row.status}" is not one of: ${STATUSES.join(', ')}`);
      if (row.source && row.source !== 'owner' && !/^\[[^\]]+\]\(https:\/\/[^\s)]+\)$/.test(row.source)) problems.push(`${at} the source must be a https link or "owner"`);
      if (row.status && row.source && (row.status === 'owner decision') !== (row.source === 'owner')) problems.push(`${at} an owner decision has the source "owner", and nothing else has`);
      for (const c of ['read', 'recheck_by'] as const) if (row[c] && !isDate(row[c])) problems.push(`${at} "${c}" is not a date like 2027-01-31`);
      if (isDate(row.read) && isDate(row.recheck_by) && row.recheck_by <= row.read) problems.push(`${at} "recheck_by" must come after "read"`);

      const said = row.fact.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
      if (row.id && ids.has(row.id)) problems.push(`${at} the id ${row.id} is already at ${ids.get(row.id)}`);
      else ids.set(row.id, at);
      if (said && texts.has(said)) problems.push(`${at} the same fact is already at ${texts.get(said)}`);
      else texts.set(said, at);
      facts.push({ file, line: i + 1, ...row });
    });
    if (count === 0) problems.push(`${file} has no fact`);
  }
  if (Object.keys(files).length === 0) problems.push('there is no file of facts');
  return { facts, problems };
}

/** The facts whose date has passed, the oldest first. On the date itself a fact is still good. */
export const staleFacts = (facts: Fact[], today: string) =>
  facts.filter((f) => f.recheck_by < today).sort((a, b) => a.recheck_by.localeCompare(b.recheck_by));

/** The facts of one workspace. A business that has no knowledge folder yet has no facts, which is fine. */
export function loadFacts(workspace: string): { facts: Fact[]; problems: string[] } {
  const dir = join(workspace, 'knowledge');
  if (!existsSync(dir)) return { facts: [], problems: [] };
  const names = readdirSync(dir).filter((n) => n.endsWith('.md') && n !== 'README.md').sort();
  return readFacts(Object.fromEntries(names.map((n) => [`knowledge/${n}`, readFileSync(join(dir, n), 'utf8')])));
}

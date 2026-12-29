import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tableProblems, tables, type Tables } from '@leftover-lane/data/schema';
import { finish, root } from './files.ts';

const dir = join(root, 'packages/data/src/tables');
const problems: string[] = [];
const raw = Object.fromEntries(Object.keys(tables).map((name) => {
  try {
    return [name, JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf8'))];
  } catch (e) {
    problems.push(`${name}.json can't be read: ${e instanceof Error ? e.message : String(e)}`);
    return [name, undefined];
  }
})) as Record<keyof Tables, unknown>;
for (const file of readdirSync(dir)) if (!Object.hasOwn(tables, file.replace('.json', ''))) problems.push(`${file} has no schema in packages/data/src/schema.ts`);
if (problems.length === 0) problems.push(...tableProblems(raw));
finish('data', problems, `${Object.keys(tables).length} tables, every row as its schema asks`);

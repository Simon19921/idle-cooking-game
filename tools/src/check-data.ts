import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { balanceProblems } from './balance.ts';
import { finish, root } from './files.ts';

const name = 'balance/stations.json';
let problems: string[];
try {
  problems = balanceProblems(JSON.parse(readFileSync(join(root, name), 'utf8')));
} catch (e) {
  problems = [String(e)];
}
finish(`data, ${name}`, problems, 'every number is in its limits');

// The save guard. With --for-testers, before a build that leaves this project: what it writes must be listed as released.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FORMAT } from '@leftover-lane/save';
import { finish, root } from './files.ts';
import { saveProblems } from './saves.ts';

const dir = join(root, 'packages/save');
const names = readdirSync(join(dir, 'samples')).filter((n) => n !== 'README.md');
const samples = Object.fromEntries(names.map((n) => [n, readFileSync(join(dir, 'samples', n), 'utf8').trim()]));
let released: unknown;
try {
  released = JSON.parse(readFileSync(join(dir, 'released-formats.json'), 'utf8'));
} catch {
  released = undefined; // saveProblems says what the file must hold
}
finish('save guard', saveProblems(released, samples, FORMAT, process.argv.includes('--for-testers')), `${names.length} sample saves, all of them open`);

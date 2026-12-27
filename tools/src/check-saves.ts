import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { finish, root } from './files.ts';
import { saveProblems } from './saves.ts';

const dir = join(root, 'packages/save');
const samples = readdirSync(join(dir, 'samples')).filter((n) => n !== 'README.md');
let released: unknown;
try {
  released = JSON.parse(readFileSync(join(dir, 'released-formats.json'), 'utf8'));
} catch {
  released = undefined; // saveProblems says what the file must hold
}
finish('save guard', saveProblems(released, samples), `${samples.length} sample saves, no released format without one`);

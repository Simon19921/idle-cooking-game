// Until the robot player exists (WO-08), this only proves that the first simulation still runs and gives real numbers.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { finish, root } from './files.ts';

const run = spawnSync(process.execPath, [join(root, 'balance/sim.mjs')], { encoding: 'utf8', timeout: 60_000 });
const problems: string[] = [];
if (run.status !== 0) problems.push(`the simulation stopped: ${run.error?.message ?? run.stderr}`);
else if (!run.stdout.includes('length of each kitchen') || /NaN|Infinity|undefined/.test(run.stdout)) problems.push('the simulation gave no usable result: run node balance/sim.mjs to see it');
else if (run.stdout.includes('more than 60 days')) problems.push('the simulated player gets stuck in a kitchen for more than 60 days: run node balance/sim.mjs to see where');
finish('bot', problems, 'the pacing simulation runs (its targets come with WO-08)');

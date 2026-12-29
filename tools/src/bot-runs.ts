// Starts the robot player once for each kind of player, all at the same time, and gathers their runs.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { PLAYERS, type Run } from '@leftover-lane/bot';
import { root } from './files.ts';

function one(name: string, days: number): Promise<Run> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(root, 'packages/bot/src/cli.ts'), name, String(days)], { cwd: root });
    let out = '';
    let err = '';
    child.stdout.on('data', (b: Buffer) => (out += b.toString()));
    child.stderr.on('data', (b: Buffer) => (err += b.toString()));
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve(JSON.parse(out) as Run) : reject(new Error(`the ${name} player stopped: ${err.trim()}`))));
  });
}

/** The runs of the light, normal and keen players, and how long the slowest took, in seconds. */
export async function playAll(days: number): Promise<{ runs: Run[]; seconds: number }> {
  const start = performance.now();
  const runs = await Promise.all(PLAYERS.map((p) => one(p.name, days)));
  return { runs, seconds: (performance.now() - start) / 1000 };
}

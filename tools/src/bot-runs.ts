// Starts the robot player in processes of its own, so that several play at the same time, and gathers what they print.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { PLAYERS, type Run } from '@leftover-lane/bot';
import { root } from './files.ts';

/** One run of packages/bot/src/cli.ts with these arguments, read as JSON. */
export function bot<T>(args: readonly string[]): Promise<T> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(root, 'packages/bot/src/cli.ts'), ...args], { cwd: root });
    let out = '';
    let err = '';
    child.stdout.on('data', (b: Buffer) => (out += b.toString()));
    child.stderr.on('data', (b: Buffer) => (err += b.toString()));
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve(JSON.parse(out) as T) : reject(new Error(`the robot player stopped (${args.slice(0, 3).join(' ')}): ${err.trim()}`))));
  });
}

/** Runs every job, as many at a time as the machine has cores, and gives the answers in the order of the jobs. */
export async function pool<T>(jobs: readonly (readonly string[])[]): Promise<T[]> {
  const answers: T[] = new Array<T>(jobs.length);
  let next = 0;
  const worker = async () => {
    for (let i = next++; i < jobs.length; i = next++) answers[i] = await bot<T>(jobs[i] ?? []);
  };
  await Promise.all(Array.from({ length: Math.min(jobs.length, availableParallelism()) }, worker));
  return answers;
}

/** The runs of the light, normal and keen players, and how long the slowest took, in seconds. */
export async function playAll(days: number): Promise<{ runs: Run[]; seconds: number }> {
  const start = performance.now();
  const runs = await Promise.all(PLAYERS.map((p) => bot<Run>([p.name, String(days)])));
  return { runs, seconds: (performance.now() - start) / 1000 };
}

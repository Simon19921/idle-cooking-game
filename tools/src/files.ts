import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../../', import.meta.url));

/** Prints the problems and ends the program: 0 without a problem, 1 with one. */
export function finish(what: string, problems: string[], fine: string): void {
  for (const p of problems) console.error(`${what}: ${p}`);
  if (problems.length > 0) process.exitCode = 1;
  else console.log(`${what}: ${fine}`);
}

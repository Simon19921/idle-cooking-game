// npm run check: every check of the project. All of them run, so one run shows everything that is wrong.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { root } from './files.ts';

/** The program of an installed package, started with this same Node: works the same on Windows. */
function program(name: string, bin: string): string {
  return join(dirname(createRequire(import.meta.url).resolve(`${name}/package.json`)), bin);
}

const checks: [string, () => string[]][] = [
  ['lint', () => [program('eslint', 'bin/eslint.js'), '.', '--max-warnings', '0']],
  ['types', () => [program('typescript', 'bin/tsc'), '-b']],
  ['tests', () => [program('vitest', 'vitest.mjs'), 'run']],
  ['data', () => ['tools/src/check-data.ts']],
  ['save guard', () => ['tools/src/check-saves.ts']],
  ['bot', () => ['tools/src/check-bot.ts']],
  ['knowledge', () => ['tools/src/check-knowledge.ts']],
  ['back office', () => ['tools/kit/src/cli.ts', 'check']],
];

if (Number(process.versions.node.split('.')[0]) < 24) {
  console.error(`This project needs Node 24 or newer, and this is ${process.version}. See "Install and run" in README.md.`);
  process.exit(1);
}

const results = checks.map(([name, args]) => {
  console.log(`\n== ${name}`);
  const start = performance.now();
  let ok = false;
  try {
    ok = spawnSync(process.execPath, args(), { cwd: root, stdio: 'inherit' }).status === 0;
  } catch (e) {
    console.error(String(e)); // a package that isn't installed
  }
  return { name, ok, seconds: (performance.now() - start) / 1000 };
});

console.log('');
for (const r of results) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.name.padEnd(12)} ${r.seconds.toFixed(1)} s`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed === 0 ? 'Every check passes.' : `${failed} of ${results.length} checks failed.`);
process.exitCode = failed === 0 ? 0 : 1;

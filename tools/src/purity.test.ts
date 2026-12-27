// The rules must not read the clock or draw at random (architecture, section 3). This tests the lint rules that refuse it.
import { ESLint } from 'eslint';
import { expect, test } from 'vitest';
import { root } from './files.ts';

const eslint = new ESLint({ cwd: root });
async function errors(code: string, file = 'packages/rules/src/example.ts') {
  const [result] = await eslint.lintText(code, { filePath: `${root}${file}` });
  return result?.messages.filter((m) => m.ruleId?.startsWith('no-restricted-')).length ?? 0;
}

test.each([
  ['the date', 'export const a = Date.now();'],
  ['a new date', 'export const a = new Date();'],
  ['the date by another road', 'export const a = globalThis.Date.now();'],
  ['a date library', "import { now } from 'date-fns';\nexport const a = now;"],
  ['a timer', 'setTimeout(() => {}, 1);'],
  ['a timer from Node', "import { setTimeout } from 'node:timers';\nexport const a = setTimeout;"],
  ['the precise clock', 'export const a = performance.now();'],
  ['a random number', 'export const a = Math.random();'],
  ['a random number in brackets', "export const a = Math['random']();"],
  ['a random number taken out of Math', 'const { random } = Math;\nexport const a = random();'],
  ['a loaded module', "export const a = import('node:fs');"],
  ['the services', "import * as s from '@leftover-lane/services';\nexport const a = s;"],
  ['a comment that switches the rule off', '// eslint-disable-next-line\nexport const a = Date.now();'],
])('rules may not use %s', async (_, code) => {
  expect(await errors(code)).toBeGreaterThan(0);
});

test.each(['tsx', 'mts', 'cts'])('a .%s file is held to the same', async (ending) => {
  expect(await errors('export const a = Date.now();', `packages/rules/src/example.${ending}`)).toBe(1);
});

test('num and data are held to the same', async () => {
  expect(await errors('export const a = Date.now();', 'packages/num/src/example.ts')).toBe(1);
  expect(await errors('export const a = Date.now();', 'packages/data/src/example.ts')).toBe(1);
});

test('ordinary code is accepted, and other packages may read the date', async () => {
  expect(await errors("import * as num from '@leftover-lane/num';\nimport * as b from './b.ts';\nexport const a = [Math.floor(1.5), num, b];")).toBe(0);
  expect(await errors('export const a = Date.now();', 'packages/services/src/example.ts')).toBe(0);
});

test('a package only uses the ones its package.json names', async () => {
  const use = (name: string) => `import * as x from '@leftover-lane/${name}';\nexport const a = x;`;
  expect(await errors(use('rules'), 'packages/save/src/example.ts')).toBe(0);
  expect(await errors(use('bot'), 'packages/save/src/example.ts')).toBe(1);
  expect(await errors(use('rules'), 'packages/services/src/example.ts')).toBe(1);
  expect(await errors(use('data'), 'packages/num/src/example.ts')).toBe(1);
  expect(await errors(use('services'), 'apps/game/src/example.ts')).toBe(0);
  expect(await errors("import { Application } from 'pixi.js';\nexport const a = Application;", 'apps/game/src/example.ts')).toBe(0);
});

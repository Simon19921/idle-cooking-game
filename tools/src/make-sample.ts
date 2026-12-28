// node tools/src/make-sample.ts: writes the sample save of today's format. A sample of a released format is never written again.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { data } from '@leftover-lane/data';
import { type Action, apply, away, newGame, step, TICKS } from '@leftover-lane/rules';
import { encode, FORMAT } from '@leftover-lane/save';
import { root } from './files.ts';

const dir = join(root, 'packages/save');
if (Object.hasOwn(JSON.parse(readFileSync(join(dir, 'released-formats.json'), 'utf8')) as object, FORMAT)) {
  console.error(`Format ${FORMAT} is released: its samples stay as they are. Raise FORMAT and add a migration.`);
  process.exit(1);
}
// A first day: twenty minutes of buying whatever can be bought, then a night away.
let s = newGame(data, 20261228);
const wishes: Action[] = [
  { type: 'tap' },
  ...['toast', 'soup', 'roast', 'pie'].map((id): Action => ({ type: 'buy station', id, amount: 1 })),
  ...['prep', 'cook', 'serve'].map((id): Action => ({ type: 'buy step', id })),
  { type: 'buy card', id: 'label-maker' }, { type: 'freeze', ids: ['roast'] }, { type: 'favour', id: 'soup' }, { type: 'herbs', id: 'roast' },
];
for (let second = 0; second < 20 * 60; second++) {
  for (const w of wishes) s = apply(s, w, data).state;
  s = step(s, TICKS, data);
}
s = away(s, 9 * 3600_000, data);
const start = Date.UTC(2027, 0, 4, 23);
const end = start + 9 * 3600_000 + 20 * 60_000;
writeFileSync(join(dir, 'samples', `v${FORMAT}-first-day.json`), `${encode({ state: s, createdAt: start, savedAt: end, highestTimeSeen: end })}\n`);

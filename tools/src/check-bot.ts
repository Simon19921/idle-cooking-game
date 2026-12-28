// The robot player plays 30 days with each kind of player on the real rules, and fails when the pace misses a target (WO-08).
// The result table goes to ops/reports/pace.md, for the report.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { judge, table } from '@leftover-lane/bot';
import { data } from '@leftover-lane/data';
import { playAll } from './bot-runs.ts';
import { finish, root } from './files.ts';

const DAYS = 30;
const LIMIT = 30; // seconds, from the work order

const problems: string[] = [];
try {
  const { runs, seconds } = await playAll(DAYS);
  const second = data.stations.stations[1]?.id ?? '';
  const verdicts = judge(runs, second);
  const text = [
    '# Pace of the robot player',
    '',
    `Written by \`npm run check\` from ${DAYS} days played on the real rules. Don't edit it. How the robot player plays is in [packages/bot](../../packages/bot/src/play.ts); the 90-day run is \`npm run pace\`.`,
    '',
    table(verdicts, DAYS),
    '',
  ].join('\n');
  writeFileSync(join(root, 'ops/reports/pace.md'), text);
  for (const v of verdicts.filter((x) => !x.ok)) problems.push(`${v.measure} for the ${v.player} player misses its target: see ops/reports/pace.md`);
  if (seconds > LIMIT) problems.push(`${DAYS} days took ${seconds.toFixed(0)} s to play, over ${LIMIT} s`);
  console.log(`bot: ${DAYS} days played in ${seconds.toFixed(1)} s`);
} catch (e) {
  problems.push(String(e));
}
finish('bot', problems, 'every pacing target is kept (ops/reports/pace.md)');

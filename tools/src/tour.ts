// npm run tour: the robot player goes round 20 laps of the tour, and plays every mix of rules of the first 11 laps against
// the same place without rules (WO-20). It writes ops/reports/tour.md, and fails when the tour misses what the work order asks.
// It takes a few minutes, so it stays out of npm run check, like npm run pace: run it after changing the rules or their tables.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Arrival, lapLengths, PLAYERS, type Run, time, type Trial } from '@leftover-lane/bot';
import { data } from '@leftover-lane/data';
import { bot, pool } from './bot-runs.ts';
import { root } from './files.ts';

const PLACES = data.places.places.length;
const LAPS = data.stations.tour.lapsToTest;
const MIXED_LAPS = data.places.laps.cycle;
/** The most two laps from the second on may differ, and how far a mix may be from the plain place (WO-20). */
const LAP_SPREAD = 1.5;
const MIX_SPREAD = 2;
/** Far more days than 20 laps take, so that a stall shows as a missing lap rather than a run that never ends. */
const DAYS = 2000;
/** The longest a single place may take in a trial. */
const TRIAL_DAYS = 30;

const started = performance.now();
const kinds = PLAYERS.flatMap((p) => (['none', 'all'] as const).map((cards) => ({ player: p.name, cards })));
const runs = await pool<Run>(kinds.map((k) => [k.player, String(DAYS), k.cards, String(PLACES * LAPS)]));

const problems: string[] = [];
const lapRows = kinds.map((k, i) => {
  const laps = lapLengths(runs[i]!, PLACES);
  const later = laps.slice(1);
  const spread = later.length > 0 ? Math.max(...later) / Math.min(...later) : Infinity;
  const ok = laps.length === LAPS && spread <= LAP_SPREAD;
  if (!ok) problems.push(`${k.player} player, ${k.cards === 'all' ? 'all cards' : 'no cards'}: ${laps.length} of ${LAPS} laps, and the longest lap from the second on takes ${spread.toFixed(2)} times the shortest (at most ${LAP_SPREAD})`);
  return `| ${k.player} | ${k.cards === 'all' ? 'all' : 'none'} | ${laps.length} | ${laps[0] === undefined ? '' : time(laps[0])} | ${later.length ? `${time(Math.min(...later))} to ${time(Math.max(...later))}` : ''} | ${Number.isFinite(spread) ? spread.toFixed(2) : ''} | ${ok ? 'yes' : '**no**'} |`;
});

// Each mix is played from the very game the normal player, buying its cards, brought into that place.
const normal = PLAYERS.find((p) => p.name === 'normal')!;
const guide = await bot<Run>([normal.name, String(DAYS), 'bought', String(PLACES * MIXED_LAPS)]);
const first: Arrival = { index: 0, stars: '0', earned: '0', compost: 0, cards: [] };
const arrivals = [first, ...guide.arrivals].slice(0, PLACES * MIXED_LAPS);
if (arrivals.length < PLACES * MIXED_LAPS) problems.push(`the normal player reached only ${arrivals.length} of the ${PLACES * MIXED_LAPS} places of the first ${MIXED_LAPS} laps`);
const trials = await pool<Trial>(arrivals.map((a) => ['trial', normal.name, String(TRIAL_DAYS), JSON.stringify(a)]));

const mixRows = trials.map((t) => {
  const ratio = t.seconds !== null && t.plain !== null ? t.seconds / t.plain : null;
  const ok = ratio !== null && ratio <= MIX_SPREAD && ratio >= 1 / MIX_SPREAD;
  const rules = t.rules.length ? t.rules.join(', ') : 'none';
  if (!ok) problems.push(`lap ${t.lap}, ${t.place} with ${rules}: ${t.seconds === null ? `not left within ${TRIAL_DAYS} days` : `${ratio?.toFixed(2)} times the plain place`}`);
  return `| ${t.lap} | ${t.place} | ${rules} | ${t.seconds === null ? '' : time(t.seconds)} | ${t.plain === null ? '' : time(t.plain)} | ${ratio === null ? '' : ratio.toFixed(2)} | ${ok ? 'yes' : '**no**'} |`;
});
const ratios = trials.flatMap((t) => (t.seconds !== null && t.plain ? [t.seconds / t.plain] : []));

const seconds = (performance.now() - started) / 1000;
const text = [
  '# The tour on the real rules',
  '',
  `Written by \`npm run tour\` (WO-20). Don't edit it. Played in ${Math.round(seconds)} s.`,
  '',
  `## ${LAPS} laps`,
  `Each player leaves a place as soon as a visit finds its stars enough, with the stars it really has. From the second lap on, the longest lap may take at most ${LAP_SPREAD} times the shortest.`,
  '',
  '| Player | Cards | Laps | First lap | Laps 2 on | Longest ÷ shortest | Kept |',
  '|---|---|---|---|---|---|---|',
  ...lapRows,
  '',
  `## Every mix of the first ${MIXED_LAPS} laps`,
  `The normal player plays each place twice from the game it brought there: with the place's rules, and with none. A mix must be left within ${TRIAL_DAYS} days, and take from half to twice the plain place. From ${Math.min(...ratios).toFixed(2)} to ${Math.max(...ratios).toFixed(2)} times.`,
  '',
  '| Lap | Place | Rules | With them | Without | Ratio | Kept |',
  '|---|---|---|---|---|---|---|',
  ...mixRows,
  '',
].join('\n');
writeFileSync(join(root, 'ops/reports/tour.md'), text);
console.log(`tour: played in ${Math.round(seconds)} s, written to ops/reports/tour.md`);
for (const p of problems) console.log(`tour: ${p}`);
if (problems.length > 0) process.exit(1);
console.log(`tour: ${LAPS} laps for every player, and every mix of the first ${MIXED_LAPS} laps, as the work order asks`);

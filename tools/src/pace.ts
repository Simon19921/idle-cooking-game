// npm run pace: 90 days with each kind of player, to see where progress stalls. It informs: it has no target yet,
// and it stays out of npm run check (WO-08). Waits count the time played, not the time away.
import { time } from '@leftover-lane/bot';
import { playAll } from './bot-runs.ts';

const DAYS = 90;
const { runs, seconds } = await playAll(DAYS);
console.log(`${DAYS} days played in ${seconds.toFixed(0)} s.\n`);
console.log('| Player | Longest wait between two purchases | On day | Most visits in a row with no purchase | Places left | Purchases |');
console.log('|---|---|---|---|---|---|');
for (const r of runs) {
  console.log(`| ${r.player} | ${time(r.longestWait.seconds)} | ${r.longestWait.day} | ${r.visitsWithoutPurchase} | ${r.cleanOuts.length} | ${r.purchases} |`);
}

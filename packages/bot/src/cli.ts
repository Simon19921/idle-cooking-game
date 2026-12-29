// Plays one player for some days and prints the run as JSON: node packages/bot/src/cli.ts <player> <days>
// The checks start one of these for each player, so the three play at the same time.
import { data } from '@leftover-lane/data';
import { play, PLAYERS } from './play.ts';

const [name, days] = process.argv.slice(2);
const player = PLAYERS.find((p) => p.name === name);
if (!player || !Number.isInteger(Number(days)) || Number(days) < 1) {
  console.error(`Use: node packages/bot/src/cli.ts <${PLAYERS.map((p) => p.name).join('|')}> <days>`);
  process.exit(2);
}
console.log(JSON.stringify(play(player, Number(days), data)));

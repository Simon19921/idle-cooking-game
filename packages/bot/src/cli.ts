// Plays one player and prints the run as JSON. The checks start one of these for each player, so they play at the same time.
//   node packages/bot/src/cli.ts <player> <days> [bought|none|all] [places]   a run, stopped after that many places if given
//   node packages/bot/src/cli.ts trial <player> <days> <arrival as JSON>      one place with its rules and without (WO-20)
import { data } from '@leftover-lane/data';
import { type Arrival, type Cards, play, PLAYERS } from './play.ts';
import { trial } from './tour.ts';

const args = process.argv.slice(2);
const CARDS: readonly Cards[] = ['bought', 'none', 'all'];
const usage = () => {
  console.error(`Use: node packages/bot/src/cli.ts <${PLAYERS.map((p) => p.name).join('|')}> <days> [${CARDS.join('|')}] [places], or trial <player> <days> <arrival>`);
  process.exit(2);
};
const isTrial = args[0] === 'trial';
const [name, days, third, fourth] = isTrial ? args.slice(1) : args;
const player = PLAYERS.find((p) => p.name === name);
if (!player || !Number.isInteger(Number(days)) || Number(days) < 1) usage();
else if (isTrial) console.log(JSON.stringify(trial(player, data, JSON.parse(third ?? '') as Arrival, Number(days))));
else {
  const cards = (third ?? 'bought') as Cards;
  const places = fourth === undefined ? undefined : Number(fourth);
  if (!CARDS.includes(cards) || (places !== undefined && !(Number.isInteger(places) && places > 0))) usage();
  console.log(JSON.stringify(play(player, Number(days), data, 1, places === undefined ? { cards } : { cards, places })));
}

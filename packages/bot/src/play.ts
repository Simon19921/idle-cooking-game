// The robot player: plays the real rules visit by visit, as balance/sim.mjs did with its own sums.
// It buys a level of whatever pays back fastest, taps while nothing cooks, and cleans out as soon as it may.
// Pure: no clock and no chance but the seed in the state, so the same player always plays the same game.
import type { Data } from '@leftover-lane/data';
import { add, atLeast, compare, div, type Num, num, sub, toNumber, toText } from '@leftover-lane/num';
import { type Action, apply, away, cleanOut, incomePerSecond, isOpen, levelOf, levels, newGame, type State, stationCost, step, stepCost, TICKS } from '@leftover-lane/rules';

/** A visit: the hour it starts, and how many minutes it lasts. */
export type Visit = readonly [hour: number, minutes: number];
export type Player = { readonly name: string; readonly visits: readonly Visit[]; readonly firstMinutes: number };

/** The three players of the design's pace table, with the visits of balance/sim.mjs. */
export const PLAYERS: readonly Player[] = [
  { name: 'light', visits: [[8, 3], [18, 6]], firstMinutes: 10 },
  { name: 'normal', visits: [[8, 4], [12, 5], [17, 5], [21, 8]], firstMinutes: 20 },
  { name: 'keen', visits: [[7, 5], [10, 5], [12, 8], [15, 5], [18, 10], [21, 15]], firstMinutes: 40 },
];

const HOUR = 3600;
const DAY = 24 * HOUR;
/** The game is installed at 18:00, as in balance/sim.mjs. */
const INSTALLED = 18 * HOUR;
/** A tap or a purchase takes the player this many ticks. */
const TAP = 4;
/** The longest stretch played without looking again at what to buy. */
const LOOK = 60 * TICKS;

export type Run = {
  readonly player: string;
  readonly days: number;
  /** Seconds after the install when each dish of the first place got its first level. */
  readonly dishes: Readonly<Record<string, number>>;
  /** Seconds after the install of each clean-out. */
  readonly cleanOuts: readonly number[];
  /** Stars held at the end, as an ordinary number: only for reading. */
  readonly stars: number;
  readonly purchases: number;
  /** The longest time played between two purchases, and the day it ended on (from 1). */
  readonly longestWait: { readonly seconds: number; readonly day: number };
  /** The most visits in a row without a single purchase. */
  readonly visitsWithoutPurchase: number;
  /** What it brought into each place it moved to, in order. */
  readonly arrivals: readonly Arrival[];
};

/** What a player brings into a place: written as text, so that it can pass between processes. */
export type Arrival = { readonly index: number; readonly stars: string; readonly earned: string; readonly compost: number; readonly cards: readonly string[] };
export const arrivalOf = (s: State): Arrival => ({ index: s.place, stars: toText(s.stars), earned: toText(s.earned), compost: s.compost, cards: s.cards });

type Choice = { action: Action; cost: Num; payback: number };

/** Whether the player buys the recipe cards, never has any, or has them all from the start, framed. */
export type Cards = 'bought' | 'none' | 'all';
export type Options = {
  readonly cards?: Cards;
  /** Stops after this many clean-outs. */
  readonly places?: number;
  /** The game it starts from, instead of a new one: a player who arrives in a place. */
  readonly start?: State;
};

/** The multiply cards owned, the strongest first, on the wall. */
function framedOf(s: State, data: Data): string[] {
  const owned = data.cards.filter((c) => c.job.kind === 'multiply' && s.cards.includes(c.id));
  return owned.sort((a, b) => (b.job.kind === 'multiply' ? b.job.by : 0) - (a.job.kind === 'multiply' ? a.job.by : 0)).slice(0, data.places.framed.slots).map((c) => c.id);
}

/** Frames the strongest cards owned, once the wall is open. */
const frame = (s: State, data: Data): State => apply(s, { type: 'frame', ids: framedOf(s, data) }, data).state;

/** Every card owned, and framed where the wall is open: the 'all' player. */
export const withAllCards = (s: State, data: Data): State => frame({ ...s, cards: data.cards.map((c) => c.id) }, data);

/** Every purchase with what it costs; cards also need their compost. */
function purchases(s: State, data: Data, cards: Cards): { action: Action; cost: Num | undefined; compost: number }[] {
  const list: { action: Action; cost: Num | undefined; compost: number }[] = [];
  for (const station of data.stations.stations.slice(0, data.stations.tour.dishes)) {
    if (!isOpen(s, data, station.id)) continue;
    for (const amount of [1, 'milestone'] as const) {
      list.push({ action: { type: 'buy station', id: station.id, amount }, cost: stationCost(s, data, station.id, levels(s, data, station.id, amount)), compost: 0 });
    }
  }
  for (const card of cards === 'bought' ? data.cards : []) {
    if (!s.cards.includes(card.id)) list.push({ action: { type: 'buy card', id: card.id }, cost: num(card.cost.coins), compost: card.cost.compost });
  }
  return list;
}

/** Every step at the lowest level, one level up: what it costs, what it brings, and the cheapest of them to buy first. */
function lineUpgrade(s: State, data: Data): { cost: Num; gain: Num; next: Action; nextCost: Num } | undefined {
  const lowest = Math.min(...data.steps.map((x) => levelOf(s.steps, x.id)));
  const behind = data.steps.filter((x) => levelOf(s.steps, x.id) === lowest);
  const priced = behind.map((x) => ({ id: x.id, cost: stepCost(s, data, x.id) ?? num(Infinity) })).sort((a, b) => compare(a.cost, b.cost));
  const first = priced[0];
  if (!first) return undefined;
  const cost = priced.reduce((sum, x) => add(sum, x.cost), num(0));
  const raised: State = { ...s, steps: { ...s.steps, ...Object.fromEntries(behind.map((x) => [x.id, lowest + 1])) } };
  return { cost, gain: sub(incomePerSecond(raised, data), incomePerSecond(s, data)), next: { type: 'buy step', id: first.id }, nextCost: first.cost };
}

/** The purchase that pays back fastest, whether or not it can be paid now. */
export function choose(s: State, data: Data, cards: Cards = 'bought'): Choice | undefined {
  const now = incomePerSecond(s, data);
  let best: Choice | undefined;
  for (const { action, cost, compost } of purchases(s, data, cards)) {
    if (!cost || s.compost < compost) continue;
    const tried = apply({ ...s, coins: cost }, action, data);
    if (tried.refused) continue;
    const gain = sub(incomePerSecond(tried.state, data), now);
    if (compare(gain, 0) <= 0) continue;
    const payback = toNumber(div(cost, gain));
    if (!best || payback < best.payback) best = { action, cost, payback };
  }
  // The line goes at the speed of its slowest step: raising it means raising every step at the lowest level.
  const line = lineUpgrade(s, data);
  if (line && compare(line.gain, 0) > 0) {
    const payback = toNumber(div(line.cost, line.gain));
    if (!best || payback < best.payback) best = { action: line.next, cost: line.nextCost, payback };
  }
  // Saving up for a milestone is done one level at a time, as a player taps.
  if (best?.action.type === 'buy station' && best.action.amount !== 1) {
    const one: Action = { ...best.action, amount: 1 };
    return { action: one, cost: stationCost(s, data, best.action.id, 1) ?? best.cost, payback: best.payback };
  }
  return best;
}

/** Plays `days` days of visits after a first visit at the install, or until it has left `options.places` places. */
export function play(player: Player, days: number, data: Data, seed = 1, options: Options = {}): Run {
  const cards = options.cards ?? 'bought';
  const fresh = options.start ?? newGame(data, seed);
  let s = cards === 'all' ? withAllCards(fresh, data) : fresh;
  let clock = INSTALLED;
  let played = 0;
  const dishes: Record<string, number> = {};
  const cleanOuts: number[] = [];
  const arrivals: Arrival[] = [];
  let purchasesMade = 0;
  let lastPurchase = 0;
  let longestWait = { seconds: 0, day: 1 };
  let emptyVisits = 0;
  let mostEmpty = 0;

  const since = () => clock - INSTALLED;
  const spend = (ticks: number) => {
    s = step(s, ticks, data);
    played += ticks;
    clock += ticks / TICKS;
  };
  const bought = () => {
    purchasesMade++;
    const wait = (played - lastPurchase) / TICKS;
    if (wait > longestWait.seconds) longestWait = { seconds: wait, day: Math.floor(since() / DAY) + 1 };
    lastPurchase = played;
  };

  const done = () => options.places !== undefined && cleanOuts.length >= options.places;
  const visit = (minutes: number) => {
    const end = played + minutes * 60 * TICKS;
    let any = false;
    // The cooks left behind send their postcards once a day of play.
    s = apply(s, { type: 'postcards', day: Math.floor(since() / DAY) }, data).state;
    while (played < end && !done()) {
      if (cleanOut(s, data).open) {
        // Leaves at once, with the stars it really has; the next place starts with the price of its first dish.
        s = apply(s, { type: 'clean out' }, data).state;
        cleanOuts.push(since());
        s = frame(s, data);
        arrivals.push(arrivalOf(s));
        if (done()) break;
      }
      const best = choose(s, data, cards);
      if (best && atLeast(s.coins, best.cost)) {
        s = apply(s, best.action, data).state;
        if (best.action.type === 'buy card') s = frame(s, data);
        bought();
        any = true;
        if (cleanOuts.length === 0 && best.action.type === 'buy station') dishes[best.action.id] ??= since();
        spend(Math.min(TAP, end - played));
        continue;
      }
      const rate = incomePerSecond(s, data);
      if (compare(rate, 0) <= 0) {
        // Nothing cooks yet: the first dish is made by hand.
        s = apply(s, { type: 'tap' }, data).state;
        spend(Math.min(TAP, end - played));
        continue;
      }
      const need = best ? Math.ceil(toNumber(div(sub(best.cost, s.coins), rate)) * TICKS) : LOOK;
      spend(Math.max(1, Math.min(need, LOOK, end - played)));
    }
    emptyVisits = any ? 0 : emptyVisits + 1;
    mostEmpty = Math.max(mostEmpty, emptyVisits);
  };

  visit(player.firstMinutes);
  for (let day = 1; day <= days && !done(); day++) {
    for (const [hour, minutes] of player.visits) {
      const at = day * DAY + hour * HOUR;
      if (at <= clock || done()) continue;
      s = away(s, (at - clock) * 1000, data);
      clock = at;
      visit(minutes);
    }
  }
  return {
    player: player.name,
    days,
    dishes,
    cleanOuts,
    stars: toNumber(s.stars),
    purchases: purchasesMade,
    longestWait,
    visitsWithoutPurchase: mostEmpty,
    arrivals,
  };
}

// What things cost and what they bring.
import type { Data } from '@leftover-lane/data';
import { add, compare, div, floor, mul, type Num, num, pow, sqrt, sub, ZERO } from '@leftover-lane/num';
import { costFactor, has, incomeFactor, placeAt } from './places.ts';
import { levelOf, MAX_LEVEL, type State } from './state.ts';

export type Amount = 1 | 10 | 'milestone';

const station = (data: Data, id: string) => data.stations.stations.find((s) => s.id === id);

/** How many levels a purchase gives: 1, 10, or up to the next milestone (10 past the last one); never past MAX_LEVEL. */
export function levels(state: State, data: Data, id: string, amount: Amount): number {
  const level = levelOf(state.stations, id);
  const wanted = amount !== 'milestone' ? amount : (data.stations.milestones.find((m) => m > level) ?? level + 10) - level;
  return Math.max(1, Math.min(wanted, MAX_LEVEL - level));
}

export function stationCost(state: State, data: Data, id: string, count: number): Num | undefined {
  const s = station(data, id);
  if (!s) return undefined;
  // The sum of `count` prices that each grow by the same factor.
  const next = mul(mul(s.cost, costFactor(data, state.place)), pow(s.growth, levelOf(state.stations, id)));
  return mul(next, div(sub(pow(s.growth, count), 1), s.growth - 1));
}

export function stepCost(state: State, data: Data, id: string): Num | undefined {
  const s = data.steps.find((x) => x.id === id);
  return s && mul(mul(s.cost, costFactor(data, state.place)), pow(s.growth, levelOf(state.steps, id)));
}

/** A dish is there from the start, or once the one before it has enough levels. */
export function isOpen(state: State, data: Data, id: string): boolean {
  const all = data.stations.stations.slice(0, data.stations.tour.dishes);
  const i = all.findIndex((s) => s.id === id);
  const before = all[i - 1];
  return i === 0 || (before !== undefined && levelOf(state.stations, before.id) >= data.kitchen.nextStationAt);
}

export const speedOf = (state: State, data: Data, step: string): number => {
  const s = data.steps.find((x) => x.id === step);
  return s ? s.speedPerLevel ** levelOf(state.steps, step) : 0;
};

/** The step that holds the line back: the first of the slowest ones. */
export const slowest = (state: State, data: Data): string =>
  data.steps.reduce((a, b) => (speedOf(state, data, b.id) < speedOf(state, data, a.id) ? b : a)).id;

/** What a card multiplies: a framed one counts double, so x2 becomes x3. */
export function cardFactor(state: State, data: Data, id: string): number {
  let by = 1;
  for (const c of data.cards) {
    if (c.job.kind !== 'multiply' || c.job.target !== id || !state.cards.includes(c.id)) continue;
    by *= state.framed.includes(c.id) ? 1 + data.places.framed.counts * (c.job.by - 1) : c.job.by;
  }
  return by;
}

/**
 * Full table: dishes sell as a set, so each milestone that every dish of the place has reached makes all of them earn more,
 * and the weakest one holds back the feast. A dish not bought yet counts as no milestone, so a purchase never lowers it.
 */
export function tableFactor(state: State, data: Data): number {
  const place = placeAt(data, state.place);
  if (!has(place, 'full-table')) return 1;
  const fewest = Math.min(...data.stations.stations.slice(0, data.stations.tour.dishes).map((s) => data.stations.milestones.filter((m) => levelOf(state.stations, s.id) >= m).length));
  const { low, step, high } = place.numbers['full-table'];
  return Math.min(high, low * step ** fewest);
}

/** What one portion of a dish brings, before freshness, herbs and the meter. */
export function portionValue(state: State, data: Data, id: string): Num {
  const s = station(data, id);
  const level = levelOf(state.stations, id);
  if (!s || level === 0) return ZERO;
  const milestones = data.stations.milestones.filter((m) => level >= m).length;
  const stars = add(1, mul(state.stars, data.stations.stars.bonusPerStar));
  const factors = cardFactor(state, data, id) * speedOf(state, data, slowest(state, data)) * tableFactor(state, data);
  return mul(mul(mul(mul(s.income * level, pow(data.stations.milestoneMultiplier, milestones)), factors), stars), incomeFactor(data, state.place));
}

/** From x1 with everything wasted to its maximum with everything used. */
export function meterFactor(state: State, data: Data): number {
  const { used, wasted } = state.meter;
  return 1 + (data.stations.wasteMeter.max - 1) * (used / (used + wasted + data.kitchen.meter.warmUp));
}

/** All the stars that everything earned so far is worth. */
export function starsFor(earned: Num, data: Data): Num {
  const { scale, lifetimeAtScale } = data.stations.stars;
  return floor(mul(scale, sqrt(div(earned, lifetimeAtScale))));
}

/** The fewest stars a clean-out ever adds: all the first place asks. */
export const FIRST_STARS = 50;

/**
 * The stars a player holds on arriving in place `index` who left every place before as soon as it opened: 0, 50, 150, 350…
 * They double, plus 50, from place to place, as the design's numbers count on.
 */
export const starsExpected = (index: number): Num => mul(FIRST_STARS, sub(pow(2, index), 1));

/**
 * The stars a clean-out would add now, how many it needs to open, and whether there are enough. A place asks for the stars that a
 * player who left every place as soon as it opened would hold there, plus 50: on that path, the stars held plus 50. A player ahead
 * of the path is asked again for a part of the stars it is ahead by (`aheadAsked`, under 1): so staying longer still makes the next
 * places shorter, the stars never run away from the path, and one late departure doesn't make the next place a quick one.
 */
export function cleanOut(state: State, data: Data): { stars: Num; need: Num; open: boolean } {
  const more = sub(starsFor(state.earned, data), state.stars);
  const path = starsExpected(state.place);
  const ahead = sub(state.stars, path);
  const need = add(add(path, FIRST_STARS), compare(ahead, 0) > 0 ? mul(ahead, data.stations.tour.aheadAsked) : 0);
  return { stars: compare(more, 0) > 0 ? more : num(0), need, open: compare(more, need) >= 0 };
}

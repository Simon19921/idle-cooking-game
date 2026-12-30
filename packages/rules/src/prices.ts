// What things cost and what they bring.
import type { Data } from '@leftover-lane/data';
import { add, compare, div, floor, mul, type Num, num, pow, sqrt, sub, ZERO } from '@leftover-lane/num';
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
  const next = mul(s.cost, pow(s.growth, levelOf(state.stations, id)));
  return mul(next, div(sub(pow(s.growth, count), 1), s.growth - 1));
}

export function stepCost(state: State, data: Data, id: string): Num | undefined {
  const s = data.steps.find((x) => x.id === id);
  return s && mul(s.cost, pow(s.growth, levelOf(state.steps, id)));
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

/** What one portion of a dish brings, before freshness, herbs and the meter. */
export function portionValue(state: State, data: Data, id: string): Num {
  const s = station(data, id);
  const level = levelOf(state.stations, id);
  if (!s || level === 0) return ZERO;
  const milestones = data.stations.milestones.filter((m) => level >= m).length;
  const cards = data.cards.reduce((by, c) => (c.job.kind === 'multiply' && c.job.target === id && state.cards.includes(c.id) ? by * c.job.by : by), 1);
  const stars = add(1, mul(state.stars, data.stations.stars.bonusPerStar));
  return mul(mul(mul(s.income * level, pow(data.stations.milestoneMultiplier, milestones)), cards * speedOf(state, data, slowest(state, data))), stars);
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

/** The stars a clean-out would add now, and whether there are enough to open it: they must double, plus 50. */
export function cleanOut(state: State, data: Data): { stars: Num; open: boolean } {
  const more = sub(starsFor(state.earned, data), state.stars);
  return { stars: compare(more, 0) > 0 ? more : num(0), open: compare(more, add(state.stars, 50)) >= 0 };
}


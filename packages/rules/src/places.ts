// The tour (WO-20): which place comes next, which rules it has, and how much dearer and richer it is.
// Pure: a place is only its number, from 0 for the first Corner Kitchen, so every answer comes from that number and the tables.
import { type Data, type Rule, type RuleNumbers, RULES } from '@leftover-lane/data';
import { type Num, ONE, pow, mul } from '@leftover-lane/num';

export type Place = {
  /** The place's number in the whole tour, from 0. */
  readonly index: number;
  /** Its id in the places table, such as bakery. */
  readonly id: string;
  /** The lap, from 1, and the place's position in it, from 0. */
  readonly lap: number;
  readonly position: number;
  /** Its own rule first, if it has one, then those it borrows this lap. */
  readonly rules: readonly Rule[];
  /** The numbers of each of its rules, with the changes of the pairs it holds. */
  readonly numbers: RuleNumbers;
};

/** Every choice of `size` items of a list, in the order of the list: [a, b, c] gives ab, ac, bc for 2. */
function choices<T>(list: readonly T[], size: number): T[][] {
  if (size === 0) return [[]];
  return list.flatMap((first, i) => choices(list.slice(i + 1), size - 1).map((rest) => [first, ...rest]));
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** The smallest stride from `wish` up that visits all `n` items before coming back to the first. */
const strideFor = (n: number, wish: number): number => {
  let s = Math.max(1, Math.round(wish));
  while (gcd(s, n) !== 1) s++;
  return s;
};

/** `count` different items of a list, spread through it, starting at `offset`. Fewer if the list is shorter. */
function spread<T>(list: readonly T[], count: number, offset: number): T[] {
  const n = list.length;
  if (n === 0) return [];
  const stride = strideFor(n, n / count);
  return Array.from({ length: Math.min(count, n) }, (_, j) => list[(offset + j * stride) % n] as T);
}

/**
 * What each place of the table borrows on each lap of a cycle, from lap 1: nothing on the first lap, then one rule of another
 * place each lap, then two. Each place gets a different mix on every lap of the cycle, as long as there are enough rules.
 */
function cycleOf(data: Data): Rule[][][] {
  const { places, laps } = data.places;
  const own = places.map((p) => p.rule).filter((r): r is Rule => r !== null);
  return places.map((p, position) => {
    const others = own.filter((r) => r !== p.rule);
    const ones = spread(choices(others, 1), laps.twoBorrowedFrom - laps.oneBorrowedFrom, position);
    const twos = spread(choices(others, 2), laps.cycle - laps.twoBorrowedFrom + 1, position);
    const borrowed: Rule[][] = [];
    for (let lap = 1; lap <= laps.cycle; lap++) {
      if (lap < laps.oneBorrowedFrom) borrowed.push([]);
      else if (lap < laps.twoBorrowedFrom) borrowed.push(ones[lap - laps.oneBorrowedFrom] ?? []);
      else borrowed.push(twos[lap - laps.twoBorrowedFrom] ?? []);
    }
    return borrowed;
  });
}

/**
 * The lap of the cycle whose mix a later lap takes, from 0. The first cycle goes in order; each later one takes the same mixes
 * in another order, with a stride that changes from cycle to cycle and never shares a factor with the cycle's length.
 */
export function mixOfLap(lap: number, cycle: number): number {
  const k = (lap - 1) % cycle;
  const round = Math.floor((lap - 1) / cycle);
  if (round === 0) return k;
  let stride = 2 + ((round - 1) % Math.max(1, cycle - 2));
  while (gcd(stride, cycle) !== 1) stride++;
  return (k * stride + round) % cycle;
}

const cycles = new WeakMap<Data, Rule[][][]>();
const known = new WeakMap<Data, Map<number, Place>>();

/** Place number `index` of the tour: 0 is the first Corner Kitchen, 6 the Corner Kitchen of the second lap. */
export function placeAt(data: Data, index: number): Place {
  let byIndex = known.get(data);
  if (!byIndex) known.set(data, (byIndex = new Map()));
  const seen = byIndex.get(index);
  if (seen) return seen;

  let cycle = cycles.get(data);
  if (!cycle) cycles.set(data, (cycle = cycleOf(data)));
  const { places, laps, rules: numbers, pairs } = data.places;
  const count = places.length;
  const position = index % count;
  const lap = Math.floor(index / count) + 1;
  const p = places[position];
  const own = p?.rule ?? null;
  const borrowed = cycle[position]?.[mixOfLap(lap, laps.cycle)] ?? [];
  const rules = [...(own ? [own] : []), ...borrowed];
  const changed = { ...numbers } as Record<Rule, RuleNumbers[Rule]>;
  for (const pair of pairs) {
    if (rules.includes(pair.rule) && rules.includes(pair.with)) changed[pair.rule] = { ...changed[pair.rule], ...pair.numbers } as RuleNumbers[Rule];
  }
  const place: Place = { index, id: p?.id ?? '', lap, position, rules, numbers: changed as RuleNumbers };
  // A long game visits thousands of places: keep only the last few.
  if (byIndex.size > 64) byIndex.clear();
  byIndex.set(index, place);
  return place;
}

/** Whether a rule is played in the place. */
export const has = (place: Place, rule: Rule): boolean => place.rules.includes(rule);

/** How many times dearer than the first place: 1, then the second place's start, then a constant factor a place. */
export function costFactor(data: Data, index: number): Num {
  const t = data.stations.tour;
  return index === 0 ? ONE : mul(t.secondPlaceCost, pow(t.costPerPlace, index));
}

/** How many times richer than the first place. */
export const incomeFactor = (data: Data, index: number): Num => (index === 0 ? ONE : pow(data.stations.tour.incomePerPlace, index));

/** Cooks left behind in finished places, each with a postcard a day: one for each place finished from the second lap on, one per place at most. */
export function cooksBehind(data: Data, index: number): number {
  const count = data.places.places.length;
  return Math.min(count, Math.max(0, index - count));
}

/** The passport: a stamp for each lap gone round, and the place and lap the player is in. */
export function passport(data: Data, index: number): { stamps: number; lap: number; place: string } {
  const p = placeAt(data, index);
  return { stamps: p.lap - 1, lap: p.lap, place: p.id };
}

export { RULES };

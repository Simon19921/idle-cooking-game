import type { Data } from '@leftover-lane/data';
import { type Num, ZERO } from '@leftover-lane/num';

/** Ticks in a second. The rules only count ticks: they never read a clock. */
export const TICKS = 10;

/** Portions of one leftover, by freshness. */
export type Stock = { fresh: number; good: number; tired: number };
export type Freshness = keyof Stock;

export type State = {
  /** Ticks played, without the time away. */
  ticks: number;
  /** Where the seeded chance stands. */
  chance: number;
  coins: Num;
  /** All that was ever earned: the stars come from it. */
  earned: Num;
  stars: Num;
  compost: number;
  /** Levels by id. An id that is not there is at 0. */
  stations: Record<string, number>;
  steps: Record<string, number>;
  /** Cards that were bought: kept for good. */
  cards: string[];
  stock: Record<string, Stock>;
  /** Leftovers that go to the freezer. */
  freezer: string[];
  favourite: string | null;
  /** Ticks until everything in the fridge ages by one state. */
  fridgeBell: number;
  herbs: { station: string; ticks: number } | null;
  /** Leftovers used and wasted lately, fading with time: the No waste meter. */
  meter: { used: number; wasted: number };
  /** The place of the tour, from 0: its lap, its rules and its prices all come from this number. */
  place: number;
  /** Cards framed on the wall: each counts double. */
  framed: string[];
  /** The last day the postcards of the cooks left behind were opened, counted by the app; null before the first. */
  postcardDay: number | null;
  /** Rise: what the kitchen earned that waits in the oven, and the ticks until the next batch comes out. */
  oven: Num;
  ovenBell: number;
};

export const minutes = (n: number) => Math.round(n * 60 * TICKS);

export function newGame(data: Data, seed: number): State {
  return {
    ticks: 0,
    chance: seed >>> 0,
    coins: ZERO,
    earned: ZERO,
    stars: ZERO,
    compost: 0,
    stations: {},
    steps: {},
    cards: [],
    stock: {},
    freezer: [],
    favourite: null,
    fridgeBell: minutes(data.kitchen.fridge.minutesPerState),
    herbs: null,
    meter: { used: 0, wasted: 0 },
    place: 0,
    framed: [],
    postcardDay: null,
    oven: ZERO,
    ovenBell: minutes(data.places.rules.rise.minutes),
  };
}

/** A copy that can be changed without touching the first. */
export const copy = (s: State): State => ({
  ...s,
  stations: { ...s.stations },
  steps: { ...s.steps },
  cards: [...s.cards],
  stock: Object.fromEntries(Object.entries(s.stock).map(([id, stock]) => [id, { ...stock }])),
  freezer: [...s.freezer],
  herbs: s.herbs && { ...s.herbs },
  meter: { ...s.meter },
  framed: [...s.framed],
});

/** No dish or step goes above this level, far past anything that pays: beyond it the speeds leave the range of numbers. */
export const MAX_LEVEL = 3000;

export const levelOf = (levels: Record<string, number>, id: string): number => (Object.hasOwn(levels, id) ? (levels[id] ?? 0) : 0);

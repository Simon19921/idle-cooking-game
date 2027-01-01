// The tour on the real rules (WO-20): how long each lap takes, and how each mix of rules compares with the same place without rules.
import type { Data } from '@leftover-lane/data';
import { type Num, num, parse } from '@leftover-lane/num';
import { apply, newGame, placeAt, type State, stationCost } from '@leftover-lane/rules';
import { type Arrival, play, type Player, type Run } from './play.ts';

/** The same tour with no rule in any place, so nothing to borrow either: the plain place a mix is compared with. */
export const plainTour = (data: Data): Data => ({ ...data, places: { ...data.places, places: data.places.places.map((p) => ({ ...p, rule: null })) } });

/** The length of each lap gone round, in seconds, from the times of the clean-outs. */
export function lapLengths(run: Run, places: number): number[] {
  const laps: number[] = [];
  for (let end = places - 1; end < run.cleanOuts.length; end += places) {
    laps.push((run.cleanOuts[end] ?? 0) - (end < places ? 0 : (run.cleanOuts[end - places] ?? 0)));
  }
  return laps;
}

const read = (text: string): Num => parse(text) ?? num(0);

/** A game that has just arrived in place `a.index`, as a clean-out leaves it. */
export function arrive(data: Data, a: Arrival, seed = 1): State {
  const s: State = { ...newGame(data, seed), place: a.index, stars: read(a.stars), earned: read(a.earned), compost: a.compost, cards: [...a.cards] };
  const first = data.stations.stations[0];
  const framed = apply(s, { type: 'frame', ids: s.cards.filter((id) => data.cards.some((c) => c.id === id && c.job.kind === 'multiply')).slice(0, data.places.framed.slots) }, data).state;
  return { ...framed, coins: (first && stationCost(framed, data, first.id, 1)) ?? num(0) };
}

export type Trial = { readonly index: number; readonly lap: number; readonly place: string; readonly rules: readonly string[]; readonly seconds: number | null; readonly plain: number | null };

/** Plays one place from an arrival, with its rules and without them: the seconds until it is left, or null when not within `days`. */
export function trial(player: Player, data: Data, a: Arrival, days: number): Trial {
  const p = placeAt(data, a.index);
  const once = (tables: Data) => play(player, days, tables, 1, { start: arrive(tables, a), places: 1 }).cleanOuts[0] ?? null;
  return { index: a.index, lap: p.lap, place: p.id, rules: p.rules, seconds: once(data), plain: once(plainTour(data)) };
}

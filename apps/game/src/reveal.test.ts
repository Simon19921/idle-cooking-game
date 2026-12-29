import { data } from '@leftover-lane/data';
import { compare, div, num, sub, toNumber } from '@leftover-lane/num';
import { type Action, apply, incomePerSecond, levelOf, newGame, type State, stationCost, step, TICKS } from '@leftover-lane/rules';
import { expect, test } from 'vitest';
import { wordsFor } from './menus/format.ts';
import { type Menus, menus } from './menus/model.ts';
import { dishesOf, type PieceId, shown, tolerance } from './reveal.ts';

const words = wordsFor(data, 'en');
const order = data.reveal.pieces.map((p) => p.id);
const at = (over: Partial<State>): State => ({ ...newGame(data, 1), ...over });

test('a new game shows the order ticket alone', () => {
  expect(shown(newGame(data, 1), data)).toEqual(['ticket']);
});

test('each piece shows once its condition holds, and the dishes come with their pieces', () => {
  const earned = (coins: number) => shown(at({ earned: num(coins) }), data);
  const coinsFor = (id: PieceId) => {
    const w = data.reveal.pieces.find((p) => p.id === id)?.when;
    return w?.kind === 'earned' ? w.coins : 0;
  };
  expect(earned(coinsFor('upgrades'))).toContain('upgrades');
  expect(earned(coinsFor('upgrades') * 0.99)).not.toContain('upgrades');
  expect(dishesOf(['ticket', 'upgrades', 'soup'], data)).toEqual(['toast', 'soup']);
});

test('after a clean-out, everything shows from the start', () => {
  expect(shown(at({ stars: num(3) }), data)).toEqual(order);
});

test('the tolerance is the larger of its share and its seconds', () => {
  const t = data.reveal.tolerance;
  expect(tolerance(data, 0)).toBe(t.seconds);
  expect(tolerance(data, 6000)).toBe(6000 * t.share);
});

/** A tap or a purchase takes the player this many ticks, as for the robot player. */
const TAP = 4;

/**
 * The player of the first ten minutes: presses only what the menus show. A new dish or a recipe card is what the
 * screen offers next, so it saves up for it; otherwise it buys the level that pays back fastest, and taps while nothing cooks.
 */
function choice(s: State, m: Menus): Action | undefined {
  const dishes = m.upgrades?.dishes ?? [];
  const fresh = dishes.find((d) => d.buy && levelOf(s.stations, d.id) === 0);
  if (fresh?.buy) return fresh.buy.action;
  // A card that needs compost waits for it: compost comes from waste, which the player does not make on purpose.
  const card = m.cards?.list.find((c) => c.buy && s.compost >= (data.cards.find((x) => x.id === c.id)?.cost.compost ?? 0));
  if (card?.buy) return card.buy.action;
  const now = incomePerSecond(s, data);
  let best: { action: Action; payback: number } | undefined;
  for (const d of dishes) {
    const cost = d.buy && stationCost(s, data, d.id, 1);
    if (!d.buy || !cost) continue;
    const gain = sub(incomePerSecond(apply({ ...s, coins: cost }, d.buy.action, data).state, data), now);
    const payback = compare(gain, 0) > 0 ? toNumber(div(cost, gain)) : Infinity;
    if (!best || payback < best.payback) best = { action: d.buy.action, payback };
  }
  return best?.action;
}

/** Plays the first `seconds` on the real rules, and gives the second at which each piece first showed. */
function firstTenMinutes(seconds: number): Partial<Record<PieceId, number>> {
  let s = newGame(data, 1);
  const first: Partial<Record<PieceId, number>> = {};
  const look = () => {
    for (const id of shown(s, data)) first[id] ??= s.ticks / TICKS;
  };
  look();
  while (s.ticks < seconds * TICKS) {
    const want = choice(s, menus(s, data, words));
    const tried = want && apply(s, want, data);
    if (tried && !tried.refused) s = step(tried.state, TAP, data);
    else if (compare(incomePerSecond(s, data), 0) <= 0) s = step(apply(s, { type: 'tap' }, data).state, TAP, data);
    else s = step(s, TICKS, data);
    look();
  }
  return first;
}

test('the first ten minutes of the design happen in their order and at their times', () => {
  const first = firstTenMinutes(12 * 60);
  const seen = order.map((id) => ({ id, design: data.reveal.pieces.find((p) => p.id === id)?.designSeconds ?? 0, at: first[id] }));
  const said = JSON.stringify(seen);
  for (const p of seen) {
    expect(p.at, said).toBeDefined();
    expect(Math.abs((p.at ?? Infinity) - p.design), `${p.id}: ${said}`).toBeLessThanOrEqual(tolerance(data, p.design));
  }
  const times = seen.map((p) => p.at ?? Infinity);
  expect(times, said).toEqual([...times].sort((a, b) => a - b));
  // Two pieces showing at the same moment would not be "one thing at a time".
  expect(new Set(times).size, said).toBe(times.length);
});

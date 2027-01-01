import { data } from '@leftover-lane/data';
import { add, compare, div, mul, num, sub, toNumber } from '@leftover-lane/num';
import { expect, test } from 'vitest';
import { type Action, apply, away, cleanOut, flow, incomePerSecond, isOpen, levelOf, levels, MAX_LEVEL, meterFactor, newGame, starsFor, stationCost, step, type State, stepCost, TICKS } from './index.ts';
import { passAway } from './time.ts';

const MINUTE = 60 * TICKS;
const rich = (seed = 1): State => ({ ...newGame(data, seed), coins: num(1e12) });
const doAll = (s: State, ...actions: Action[]) =>
  actions.reduce((now, a) => {
    const { state, refused } = apply(now, a, data);
    expect(refused, JSON.stringify(a)).toBeUndefined();
    return state;
  }, s);
const buy = (id: string): Action => ({ type: 'buy station', id, amount: 10 });
/** Toast, soup and roast, with their leftovers. */
const three = (seed = 1) => doAll(rich(seed), buy('toast'), buy('soup'), buy('roast'));
const ratio = (a: State, b: State, from: State) => toNumber(div(sub(a.earned, from.earned), sub(b.earned, from.earned)));

test('one step of 1,000 ticks gives exactly what 1,000 steps of one give', () => {
  const start = doAll(three(), { type: 'favour', id: 'soup' }, { type: 'buy step', id: 'prep' });
  let one = start;
  for (let i = 0; i < 1000; i++) one = step(one, 1, data);
  expect(one).toEqual(step(start, 1000, data));
});

test('the same seed gives the same game, another seed another one', () => {
  expect(step(three(5), 30 * MINUTE, data)).toEqual(step(three(5), 30 * MINUTE, data));
  expect(step(three(5), 30 * MINUTE, data)).not.toEqual(step(three(6), 30 * MINUTE, data));
});

test('four hours away earn what stepping them tick by tick earns, within 0.1%', () => {
  const start = { ...step(three(), 25 * MINUTE + 7, data), compost: 50 };
  const herbs = doAll(start, { type: 'herbs', id: 'roast' });
  for (const s of [start, herbs]) {
    const quick = away(s, 4 * 3600_000, data);
    const slow = passAway(s, 4 * 60 * MINUTE, data, 1);
    expect(Math.abs(ratio(quick, slow, s) - 1)).toBeLessThan(0.001);
  }
});

test('four hours away earn what playing them earns, when nothing can go to waste', () => {
  const calm = { ...data, kitchen: { ...data.kitchen, guest: { ...data.kitchen.guest, chance: 0 } } };
  const s = doAll(rich(), buy('toast'));
  expect(Math.abs(ratio(away(s, 4 * 3600_000, calm), step(s, 4 * 60 * MINUTE, calm), s) - 1)).toBeLessThan(0.001);
});

test('time away has a limit, and a clock that moved back gives nothing', () => {
  const s = three();
  expect(away(s, 100 * 3600_000, data)).toEqual(away(s, 4 * 3600_000, data));
  for (const odd of [-3600_000, 0, NaN]) expect(away(s, odd, data)).toEqual(s);
  expect(away(s, Infinity, data)).toEqual(away(s, 4 * 3600_000, data));
});

test('away, the food stops at Tired: no scraps, no compost, the same meter', () => {
  const s = step(three(), 5 * MINUTE, data);
  const back = away(s, 4 * 3600_000, data);
  expect(back.compost).toBe(s.compost);
  expect(back.meter).toEqual(s.meter);
  expect(back.stock.roast!.tired).toBeGreaterThan(0);
  // Playing the same four hours does make scraps.
  expect(step(s, 240 * MINUTE, data).compost).toBeGreaterThan(0);
});

test('in the fridge food ages by one state per period; in the freezer and the pantry it does not', () => {
  const fridge = step(three(), 10 * MINUTE + 1, data);
  expect(fridge.stock.roast!.good).toBeGreaterThan(0);
  const frozen = step(doAll(three(), { type: 'freeze', ids: ['roast'] }), 10 * MINUTE + 1, data);
  expect(frozen.stock.roast!.good).toBe(0);
  expect(frozen.stock.toast!.good).toBe(0); // bread is dry: pantry
});

test('leftovers become another dish, and the label maker uses the oldest first', () => {
  const s = step(three(), 21 * MINUTE, data);
  const card = doAll(s, { type: 'buy card', id: 'label-maker' });
  const after = (x: State) => step(x, 1, data).stock.roast!;
  expect(after(s).tired).toBe(s.stock.roast!.tired); // newest first: the old ones wait
  expect(after(card).tired).toBeLessThan(s.stock.roast!.tired);
  // Using more of them wastes less.
  const favoured = step(doAll(three(), { type: 'favour', id: 'toast' }), 60 * MINUTE, data);
  expect(favoured.compost).toBeLessThan(step(three(), 60 * MINUTE, data).compost);
});

test('the meter goes from x1 to x2 and never outside', () => {
  const s = rich();
  expect(meterFactor(s, data)).toBe(1);
  expect(meterFactor({ ...s, meter: { used: 0, wasted: 500 } }, data)).toBe(1);
  const best = meterFactor({ ...s, meter: { used: 1e9, wasted: 0 } }, data);
  expect(best).toBeGreaterThan(1.99);
  expect(best).toBeLessThanOrEqual(2);
});

test('the slowest of the three steps holds the line', () => {
  const s = three();
  const income = (x: State) => toNumber(incomePerSecond(x, data));
  const two = doAll(s, { type: 'buy step', id: 'prep' }, { type: 'buy step', id: 'cook' });
  expect(income(two)).toBeCloseTo(income(s), 6);
  expect(income(doAll(two, { type: 'buy step', id: 'serve' })) / income(s)).toBeCloseTo(1.25, 6);
});

test('levels cost more each time, and double what a dish brings at a milestone', () => {
  const one = doAll(rich(), { type: 'buy station', id: 'toast', amount: 1 });
  const ten = doAll(rich(), buy('toast'));
  let single = rich();
  for (let i = 0; i < 10; i++) single = doAll(single, { type: 'buy station', id: 'toast', amount: 1 });
  expect(toNumber(div(ten.coins, single.coins))).toBeCloseTo(1, 12);
  expect(toNumber(div(incomePerSecond(ten, data), incomePerSecond(one, data)))).toBeCloseTo(20, 6);
  expect(levelOf(doAll(one, { type: 'buy station', id: 'toast', amount: 'milestone' }).stations, 'toast')).toBe(10);
});

test('the stars follow the formula of the design', () => {
  for (const [earned, stars] of [[0, 0], [2e9, 25], [8e9, 50], [2e11, 250]] as const) expect(toNumber(starsFor(num(earned), data))).toBe(stars);
  const s = { ...three(), earned: num(8e9), compost: 7, cards: ['label-maker'] };
  expect(apply({ ...s, earned: num(7e9) }, { type: 'clean out' }, data).refused).toBe('not yet');
  const next = doAll(s, { type: 'clean out' });
  expect(toNumber(next.stars)).toBe(50);
  expect(next).toMatchObject({ stations: {}, steps: {}, stock: {}, cards: ['label-maker'], compost: 7, place: 1 });
  // The next place starts with the price of its first dish, six times that of the first place.
  expect(toNumber(next.coins)).toBe(data.stations.stations[0]!.cost * data.stations.tour.secondPlaceCost * data.stations.tour.costPerPlace);
  // Each star adds 5%, and the same earnings never pay twice.
  const income = (x: State) => toNumber(incomePerSecond({ ...x, stations: { toast: 1 } }, data));
  expect(income(next) / income({ ...next, stars: num(0) })).toBeCloseTo(3.5, 9);
  expect(toNumber(cleanOut(next, data).stars)).toBe(0);
});

test('ten levels asked near the highest level buy what is left, at the price of what is left', () => {
  const near = { ...three(), coins: num(1e300), stations: { toast: MAX_LEVEL - 5 } };
  expect(levels(near, data, 'toast', 10)).toBe(5);
  const after = apply(near, buy('toast'), data);
  expect(after.refused).toBeUndefined();
  expect(after.state.stations.toast).toBe(MAX_LEVEL);
  expect(after.state.coins).toEqual(sub(near.coins, stationCost(near, data, 'toast', 5)!));
});

test('what can not be done changes nothing', () => {
  const poor = newGame(data, 1);
  const cases: [State, Action, string][] = [
    [poor, buy('toast'), 'too dear'],
    [rich(), buy('soup'), 'closed'],
    [rich(), buy('sushi'), 'unknown'],
    [rich(), buy('banquet'), 'closed'], // a seventh dish: not in this place
    [poor, { type: 'buy step', id: 'prep' }, 'too dear'],
    [rich(), { type: 'buy card', id: 'bigger-spoon' }, 'too dear'], // no compost
    [rich(), { type: 'freeze', ids: ['roast', 'toast'] }, 'too many'],
    [rich(), { type: 'freeze', ids: ['soup'] }, 'unknown'],
    [rich(), { type: 'favour', id: 'soup' }, 'closed'],
    [three(), { type: 'herbs', id: 'soup' }, 'too dear'],
    [rich(), { type: 'clean out' }, 'not yet'],
    [{ ...three(), stations: { toast: MAX_LEVEL } }, buy('toast'), 'full'],
    [{ ...three(), steps: { cook: MAX_LEVEL } }, { type: 'buy step', id: 'cook' }, 'full'],
    [rich(), { type: 'dance' } as never, 'unknown'],
  ];
  for (const [s, action, why] of cases) {
    const before = JSON.stringify(s);
    const result = apply(s, action, data);
    expect(result.refused, JSON.stringify(action)).toBe(why);
    expect(result.state).toBe(s);
    expect(JSON.stringify(s)).toBe(before);
  }
});

test('an action or a step never changes the state it was given', () => {
  const s = step(three(), 11 * MINUTE, data);
  const before = JSON.stringify(s);
  step(s, 100, data);
  away(s, 3600_000, data);
  apply(s, buy('toast'), data);
  apply(s, { type: 'clean out' }, data);
  expect(JSON.stringify(s)).toBe(before);
});

test('coins never go under zero, whatever is done', () => {
  let s = newGame(data, 3);
  const actions: Action[] = [{ type: 'tap' }, { type: 'buy station', id: 'toast', amount: 1 }, { type: 'buy step', id: 'serve' }, { type: 'buy station', id: 'soup', amount: 'milestone' }, { type: 'tap' }, { type: 'buy card', id: 'label-maker' }, { type: 'favour', id: 'toast' }];
  for (let i = 0; i < 5000; i++) {
    s = apply(step(s, (i * 7) % 13, data), actions[(i * 5) % actions.length]!, data).state;
    expect(compare(s.coins, 0)).toBeGreaterThanOrEqual(0);
  }
  expect(isOpen(s, data, 'soup')).toBe(true);
  expect(compare(add(s.coins, 0), mul(s.earned, 1))).toBeLessThanOrEqual(0);
  expect(stepCost(s, data, 'nothing')).toBeUndefined();
});

test('the flow of a second is what a second of play moves, and changes nothing', () => {
  const s = step(three(), 5 * MINUTE, data);
  const before = JSON.stringify(s);
  const f = flow(s, data);
  expect(JSON.stringify(s)).toBe(before);
  expect(Object.keys(f).sort()).toEqual(['roast', 'soup', 'toast']);
  // Within the same fridge period, a second of play puts in and takes out exactly what the flow says.
  const after = step(s, TICKS, data);
  const total = (x: State, id: string) => { const k = x.stock[id]; return k ? k.fresh + k.good + k.tired : 0; };
  for (const id of ['roast', 'toast']) {
    const taken = Object.values(f).reduce((sum, d) => sum + (d.taken[id] ?? 0), 0);
    expect(total(after, id) - total(s, id)).toBeCloseTo((f[id]?.kept ?? 0) - taken, 9);
  }
  expect(f.roast!.kept).toBeGreaterThan(0); // roast goes to the fridge...
  expect(f.toast!.taken.roast).toBeGreaterThan(0); // ...and comes back as toast
  expect(f.soup!.kept).toBe(0); // nothing uses soup: it is made to order
  for (const d of Object.values(f)) expect(d.made).toBeGreaterThan(0);
});

test('a kitchen at the highest levels still plays: its numbers stay in range', () => {
  const top = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, MAX_LEVEL]));
  const s = { ...rich(), stations: top(data.stations.stations.map((x) => x.id)), steps: top(data.steps.map((x) => x.id)) };
  const later = away(step(apply(s, { type: 'tap' }, data).state, 100, data), 3600_000, data);
  expect(later.ticks).toBe(100);
  expect(compare(incomePerSecond(later, data), num(0))).toBe(1);
  // Not far above, the speeds leave the range of numbers: why the levels stop.
  const over = Object.fromEntries(data.steps.map((x) => [x.id, 3181]));
  expect(() => step({ ...s, steps: over }, 1, data)).toThrow(RangeError);
});

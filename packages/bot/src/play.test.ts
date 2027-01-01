import { data, type Data } from '@leftover-lane/data';
import { num } from '@leftover-lane/num';
import { apply, newGame } from '@leftover-lane/rules';
import { expect, test } from 'vitest';
import { choose, play, PLAYERS, type Run, withAllCards } from './play.ts';
import { judge, measure, table, time } from './targets.ts';

const light = PLAYERS[0]!;

test('the same player plays the same game', () => {
  expect(play(light, 1, data)).toEqual(play(light, 1, data));
});

test('a light player opens the second dish on the first visit, and buys all along', () => {
  const run = play(light, 1, data);
  expect(run.dishes.toast).toBeLessThan(30);
  expect(run.dishes.soup).toBeGreaterThan(run.dishes.toast!);
  expect(run.dishes.soup).toBeLessThan(10 * 60);
  expect(run.purchases).toBeGreaterThan(50);
  expect(run.visitsWithoutPurchase).toBe(0);
});

test('the robot player saves up for a milestone one level at a time', () => {
  const s = { ...newGame(data, 1), coins: num(1e6) };
  const best = choose(s, data);
  expect(best?.action).toEqual({ type: 'buy station', id: 'toast', amount: 1 });
});

test('it only raises the line when every slowest step would go up', () => {
  // With all three steps at 0, one step alone gains nothing: the choice is the cheapest step, for the whole line.
  // Every card is owned and dishes are made very dear, so the line is the only purchase left worth making.
  let s = { ...newGame(data, 1), coins: num(1e15), cards: data.cards.map((c) => c.id) };
  for (const id of ['toast', 'soup', 'roast']) s = apply(s, { type: 'buy station', id, amount: 'milestone' }, data).state;
  const tables = { ...data, stations: { ...data.stations, stations: data.stations.stations.map((x) => ({ ...x, cost: x.cost * 1e9 })) } } as Data;
  expect(choose(s, tables)?.action).toEqual({ type: 'buy step', id: 'prep' });
});

test('it goes round the real tour: each clean-out moves it to the next place, which starts with the price of its first dish', () => {
  const run = play(PLAYERS[2]!, 4, data, 1, { places: 2 });
  expect(run.cleanOuts).toHaveLength(2);
  expect(run.cleanOuts[1]!).toBeGreaterThan(run.cleanOuts[0]!);
});

test('with all cards it starts with every card framed, and with none it never buys one', () => {
  expect(withAllCards(newGame(data, 1), data).cards).toEqual(data.cards.map((c) => c.id));
  expect(withAllCards(newGame(data, 1), data).framed).toEqual([]);
  expect(withAllCards({ ...newGame(data, 1), place: 1 }, data).framed.length).toBeGreaterThan(0);
  const s = { ...newGame(data, 1), coins: num(1e12), compost: 1e6 };
  for (let i = 0; i < 200; i++) {
    const best = choose(s, data, 'none');
    expect(best?.action.type).not.toBe('buy card');
    if (!best) break;
    Object.assign(s, apply(s, best.action, data).state);
  }
});

const run = (over: Partial<Run>): Run => ({
  player: 'light', days: 30, dishes: {}, cleanOuts: [], stars: 0, purchases: 0, longestWait: { seconds: 0, day: 1 }, visitsWithoutPurchase: 0, arrivals: [], ...over,
});

test('a target is missed when the time is outside it, or never comes', () => {
  const target = { measure: 'second dish' as const, player: 'light', from: 60, to: 120, source: '' };
  expect(judge([run({ dishes: { soup: 90 } })], 'soup', [target])[0]?.ok).toBe(true);
  expect(judge([run({ dishes: { soup: 200 } })], 'soup', [target])[0]?.ok).toBe(false);
  expect(judge([run({ dishes: { soup: 30 } })], 'soup', [target])[0]?.ok).toBe(false);
  expect(judge([run({})], 'soup', [target])[0]?.ok).toBe(false);
  expect(judge([], 'soup', [target])[0]?.ok).toBe(false);
});

test('every later place must keep to the target, not only the first of them', () => {
  const r = run({ cleanOuts: [100, 300, 500, 1500] });
  expect(measure(r, 'first clean-out', 'soup')).toEqual({ low: 100, high: 100 });
  expect(measure(r, 'each later place', 'soup')).toEqual({ low: 200, high: 1000 });
  const target = { measure: 'each later place' as const, player: 'light', from: 100, to: 500, source: '' };
  expect(judge([r], 'soup', [target])[0]?.ok).toBe(false);
});

test('the table says what was seen and what was asked', () => {
  const t = table(judge([run({ dishes: { soup: 80 } })], 'soup', [{ measure: 'second dish', player: 'light', from: 43, to: 172, source: '' }]), 30);
  expect(t).toContain('| second dish | light | 80 s | 43 s to 3 min | yes |');
  expect(time(36 * 3600)).toBe('36 h');
  expect(time(4 * 86400)).toBe('4.0 days');
});

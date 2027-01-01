// The tour (WO-20): the places, their laps and mixes, their five rules, framed cards, postcards and the passport.
import { data, type Data, type Rule, RULES } from '@leftover-lane/data';
import { compare, div, mul, num, pow, sub, toNumber } from '@leftover-lane/num';
import { expect, test } from 'vitest';
import { type Action, apply, away, cleanOut, cooksBehind, costFactor, flow, incomePerSecond, incomeFactor, mixOfLap, newGame, passport, placeAt, portionValue, type State, starsExpected, stationCost, step, tableFactor, TICKS } from './index.ts';
import { passAway } from './time.ts';

const MINUTE = 60 * TICKS;
const PLACES = data.places.places.length;
const { cycle } = data.places.laps;
/** No guest tips, so that only the rules of the place move the coins. */
const calm: Data = { ...data, kitchen: { ...data.kitchen, guest: { ...data.kitchen.guest, chance: 0 } } };
/** The same tour with no rule in any place: nothing to borrow either. */
const plain = (d: Data): Data => ({ ...d, places: { ...d.places, places: d.places.places.map((p) => ({ ...p, rule: null })) } });
const at = (index: number, seed = 1): State => ({ ...newGame(data, seed), place: index, coins: mul(1e12, costFactor(data, index)) });
const doAll = (s: State, d: Data, ...actions: Action[]) =>
  actions.reduce((now, a) => {
    const { state, refused } = apply(now, a, d);
    expect(refused, JSON.stringify(a)).toBeUndefined();
    return state;
  }, s);
const buy = (id: string): Action => ({ type: 'buy station', id, amount: 10 });
/** Toast, soup and roast, with their leftovers, in place `index`. */
const three = (index: number, d: Data = data) => doAll(at(index), d, buy('toast'), buy('soup'), buy('roast'));
const earnedBetween = (a: State, b: State) => toNumber(div(sub(b.earned, a.earned), 1));
const key = (rules: readonly Rule[]) => [...rules].sort().join('+');

test('the first lap goes through the six places, each with its own rule only', () => {
  const lap = Array.from({ length: PLACES }, (_, i) => placeAt(data, i));
  expect(lap.map((p) => p.id)).toEqual(data.places.places.map((p) => p.id));
  expect(lap.map((p) => p.rules)).toEqual(data.places.places.map((p) => (p.rule ? [p.rule] : [])));
  expect(placeAt(data, PLACES)).toMatchObject({ id: 'corner-kitchen', lap: 2, position: 0 });
});

test('in the first 11 laps no mix comes back, none has more than three rules, and laps 2 to 5 borrow one, 6 to 11 two', () => {
  for (let position = 0; position < PLACES; position++) {
    const own = data.places.places[position]!.rule;
    const seen = new Set<string>();
    for (let lap = 1; lap <= 11; lap++) {
      const p = placeAt(data, (lap - 1) * PLACES + position);
      const borrowed = p.rules.filter((r) => r !== own);
      expect(new Set(p.rules).size, `${p.id}, lap ${lap}`).toBe(p.rules.length);
      expect(p.rules.length).toBeLessThanOrEqual(3);
      expect(borrowed.length).toBe(lap === 1 ? 0 : lap <= 5 ? 1 : 2);
      if (own) expect(p.rules[0]).toBe(own);
      expect(seen.has(key(p.rules)), `${p.id} has ${key(p.rules)} twice`).toBe(false);
      seen.add(key(p.rules));
    }
  }
});

test('after the first 11 laps the same mixes come back in another order, for ever', () => {
  for (let position = 0; position < PLACES; position++) {
    const mixes = (from: number) => Array.from({ length: cycle }, (_, j) => key(placeAt(data, (from + j - 1) * PLACES + position).rules));
    const first = mixes(1);
    for (const from of [12, 23, 34, 100 * cycle + 1]) {
      const later = mixes(from);
      expect([...later].sort()).toEqual([...first].sort());
      expect(later).not.toEqual(first);
    }
  }
  for (let lap = 1; lap < 5000; lap++) expect(mixOfLap(lap, cycle)).toBeLessThan(cycle);
});

test('each place is dearer and richer than the one before, from the tour numbers', () => {
  const t = data.stations.tour;
  const toast = (index: number) => toNumber(stationCost(at(index), data, 'toast', 1)!);
  expect(toast(1) / toast(0)).toBeCloseTo(t.secondPlaceCost * t.costPerPlace, 9);
  expect(toast(4) / toast(3)).toBeCloseTo(t.costPerPlace, 9);
  const value = (index: number) => toNumber(portionValue({ ...at(index), stations: { toast: 1 } }, plain(data), 'toast'));
  expect(value(3) / value(2)).toBeCloseTo(t.incomePerPlace, 9);
  expect(toNumber(incomeFactor(data, 0))).toBe(1);
});

test('the clean-out moves to the next place and gives the price of its first dish', () => {
  const s = { ...three(0), earned: num(8e9) };
  const next = doAll(s, data, { type: 'clean out' });
  expect(next.place).toBe(1);
  expect(compare(next.coins, stationCost(next, data, 'toast', 1)!)).toBe(0);
  expect(apply(next, { type: 'buy station', id: 'toast', amount: 1 }, data).refused).toBeUndefined();
});

test('a place asks for the stars a player on the path holds there, plus 50, and a part of any stars ahead', () => {
  expect([0, 1, 2, 3, 4].map((i) => Math.round(toNumber(starsExpected(i))))).toEqual([0, 50, 150, 350, 750]);
  const need = (place: number, stars: number) => Math.round(toNumber(cleanOut({ ...newGame(data, 1), place, stars: num(stars) }, data).need));
  // On the path: the stars held plus 50, as the design says.
  for (let i = 0; i < 8; i++) expect(need(i, Math.round(toNumber(starsExpected(i))))).toBe(Math.round(toNumber(starsExpected(i))) + 50);
  // Ahead of it: a part of the stars ahead is asked again, so the stars never run away from the path.
  const part = data.stations.tour.aheadAsked;
  expect(need(3, 5350)).toBe(Math.round(400 + part * 5000));
  expect(part).toBeLessThan(1);
});

/** Each rule against the same place with no rules: the rule of `index`'s place is the only difference. */
const RULE_PLACE: Record<Rule, number> = Object.fromEntries(data.places.places.flatMap((p, i) => (p.rule ? [[p.rule, i]] : []))) as Record<Rule, number>;

test('each of the five rules has its own place in the first lap', () => {
  expect(Object.keys(RULE_PLACE).sort()).toEqual([...RULES].sort());
});

test('Rise: what the kitchen earns comes out of the oven in batches, a little larger', () => {
  const i = RULE_PLACE.rise;
  const { minutes, batch } = data.places.rules.rise;
  const s = three(i, calm);
  const before = step(s, s.ovenBell - 1, calm);
  expect(compare(before.coins, s.coins)).toBe(0);
  expect(compare(before.oven, 0)).toBeGreaterThan(0);
  const out = step(before, 1, calm);
  expect(compare(out.oven, 0)).toBe(0);
  expect(out.ovenBell).toBe(minutes * MINUTE);
  // Over a few batches, it earns `batch` times what the plain place earns.
  // Played up to a batch, so that nothing is left waiting in the oven.
  const ticks = s.ovenBell + 4 * minutes * MINUTE;
  const risen = earnedBetween(s, step(s, ticks, calm));
  const flat = earnedBetween(three(i, plain(calm)), step(three(i, plain(calm)), ticks, plain(calm)));
  expect(risen / flat).toBeGreaterThan(batch * 0.97);
  expect(risen / flat).toBeLessThan(batch * 1.03);
  // What the bot and the menus read as income counts the oven.
  expect(toNumber(incomePerSecond(s, calm)) / toNumber(incomePerSecond(three(i, plain(calm)), plain(calm)))).toBeCloseTo(batch, 6);
});

test('Tide: food ages twice as fast, and what sells fresh brings double', () => {
  const i = RULE_PLACE.tide;
  const { ageing, fresh } = data.places.rules.tide;
  const tide = step(three(i, calm), 1, calm);
  const flat = step(three(i, plain(calm)), 1, plain(calm));
  // The fridge bell rings at its new pace once it has rung once.
  const rung = step(tide, tide.fridgeBell, calm);
  expect(rung.fridgeBell).toBe(Math.round((data.kitchen.fridge.minutesPerState / ageing) * MINUTE));
  const sold = (d: Data, s: State) => flow(s, d).toast!.made;
  expect(sold(calm, { ...tide, stations: { toast: 10 } }) / sold(plain(calm), { ...flat, stations: { toast: 10 } })).toBeCloseTo(fresh, 9);
});

test('Frost: every leftover is frozen in a large freezer, and comes back at half speed', () => {
  const i = RULE_PLACE.frost;
  const { thaw } = data.places.rules.frost;
  const s = step(three(i, calm), 30 * MINUTE, calm);
  // Nothing ages, even past many rings of the fridge bell.
  expect(s.stock.roast!.good + s.stock.roast!.tired).toBe(0);
  expect(s.compost).toBe(0);
  const taken = (d: Data, x: State) => Object.values(flow(x, d).toast!.taken).reduce((a, b) => a + b, 0);
  const full = { ...s, stock: { roast: { fresh: 500, good: 0, tired: 0 } } };
  expect(taken(calm, full) / taken(plain(calm), full)).toBeCloseTo(thaw, 9);
});

test('Crowd: guests come in waves, and a whole round sells what a plain place sells', () => {
  const i = RULE_PLACE.crowd;
  const c = data.places.rules.crowd;
  // Toast alone keeps no stock, so only the guests change what it sells.
  const alone = (d: Data) => doAll(at(i), d, buy('toast'));
  const round = c.everyMinutes * MINUTE;
  const crowd = earnedBetween(alone(calm), step(alone(calm), round, calm));
  const flat = earnedBetween(alone(plain(calm)), step(alone(plain(calm)), round, plain(calm)));
  expect(crowd / flat).toBeCloseTo(1, 6);
  const tick = (s: State) => earnedBetween(s, step(s, 1, calm));
  const busy = tick({ ...alone(calm), ticks: 0 });
  const quiet = tick({ ...alone(calm), ticks: c.waveMinutes * MINUTE });
  expect(busy / quiet).toBeGreaterThan(c.wave);
  // Away and in what the menus read, guests come at their average.
  expect(toNumber(incomePerSecond(alone(calm), calm)) / toNumber(incomePerSecond(alone(plain(calm)), plain(calm)))).toBeCloseTo(1, 9);
});

test('Full table: each milestone that every dish has reached makes the whole feast earn more', () => {
  const i = RULE_PLACE['full-table'];
  const { low, step, high } = data.places.rules['full-table'];
  const six = data.stations.stations.slice(0, data.stations.tour.dishes).map((s) => s.id);
  const levels = (...each: number[]) => ({ ...at(i), stations: Object.fromEntries(six.map((id, n) => [id, each[n] ?? 0])) });
  expect(tableFactor(levels(100, 100, 100), data)).toBeCloseTo(low, 9);
  expect(tableFactor(levels(10, 10, 10, 10, 10, 10), data)).toBeCloseTo(low * step, 9);
  expect(tableFactor(levels(200, 200, 200, 200, 200, 25), data)).toBeCloseTo(low * step ** 2, 9);
  expect(tableFactor(levels(200, 200, 200, 200, 200, 200), data)).toBeCloseTo(Math.min(high, low * step ** 6), 9);
  expect(tableFactor(levels(100, 100, 100), plain(data))).toBe(1);
  // No purchase lowers it.
  let s = levels(0, 0, 0, 0, 0, 0);
  for (let n = 0; n < 300; n++) {
    const before = tableFactor(s, data);
    s = { ...s, stations: { ...s.stations, [six[n % six.length]!]: (s.stations[six[n % six.length]!] ?? 0) + 7 } };
    expect(tableFactor(s, data)).toBeGreaterThanOrEqual(before);
  }
});

test('a framed card counts double, and the wall has five frames from the second place on', () => {
  expect(apply({ ...three(0), cards: data.cards.map((c) => c.id) }, { type: 'frame', ids: [data.cards[1]!.id] }, data).refused).toBe('not yet');
  const s = { ...three(1), cards: data.cards.map((c) => c.id) };
  const card = data.cards.find((c) => c.job.kind === 'multiply')!;
  const target = card.job.kind === 'multiply' ? card.job.target : '';
  const by = card.job.kind === 'multiply' ? card.job.by : 1;
  const framed = doAll(s, data, { type: 'frame', ids: [card.id] });
  expect(toNumber(div(portionValue(framed, data, target), portionValue(s, data, target)))).toBeCloseTo((1 + 2 * (by - 1)) / by, 9);
  expect(apply(newGame(data, 1), { type: 'frame', ids: [card.id] }, data).refused).toBe('closed');
  expect(apply(s, { type: 'frame', ids: ['no-such-card'] }, data).refused).toBe('unknown');
  const many = { ...data, cards: Array.from({ length: 6 }, (_, n) => ({ id: `card-${n}`, cost: { coins: 0, compost: 0 }, job: { kind: 'story' as const } })) };
  expect(apply({ ...s, cards: many.cards.map((c) => c.id) }, { type: 'frame', ids: many.cards.map((c) => c.id) }, many).refused).toBe('too many');
  // Framed cards stay framed through a clean-out, as the cards do.
  expect(doAll({ ...framed, earned: num(1e30) }, data, { type: 'clean out' }).framed).toEqual([card.id]);
});

test('from the second lap, the cooks left behind send a postcard with a gift each day of play', () => {
  expect(cooksBehind(data, PLACES)).toBe(0);
  expect(cooksBehind(data, PLACES + 2)).toBe(2);
  expect(cooksBehind(data, 40 * PLACES)).toBe(PLACES);
  expect(apply(three(3), { type: 'postcards', day: 1 }, data).refused).toBe('not yet');
  const s = three(PLACES + 3);
  const opened = doAll(s, data, { type: 'postcards', day: 5 });
  const gift = toNumber(sub(opened.coins, s.coins)) / toNumber(incomePerSecond(s, data));
  expect(Math.abs(gift / (3 * data.places.postcards.giftSeconds) - 1)).toBeLessThan(1e-4);
  expect(apply(opened, { type: 'postcards', day: 5 }, data).refused).toBe('already');
  expect(apply(opened, { type: 'postcards', day: 4 }, data).refused).toBe('already');
  expect(apply(opened, { type: 'postcards', day: 6 }, data).refused).toBeUndefined();
  for (const day of [-1, 1.5, NaN]) expect(apply(s, { type: 'postcards', day }, data).refused).toBe('unknown');
});

test('the passport has a stamp for each lap gone round', () => {
  expect(passport(data, 0)).toEqual({ stamps: 0, lap: 1, place: 'corner-kitchen' });
  expect(passport(data, 3 * PLACES + 4)).toEqual({ stamps: 3, lap: 4, place: 'night-market' });
});

test('in every place of the first two laps, one step of 1,000 ticks gives exactly what 1,000 steps of one give', () => {
  for (let i = 0; i < 2 * PLACES; i++) {
    const start = doAll(three(i), data, { type: 'favour', id: 'soup' }, { type: 'buy step', id: 'prep' });
    let one = start;
    for (let n = 0; n < 1000; n++) one = step(one, 1, data);
    expect(one, placeAt(data, i).rules.join('+')).toEqual(step(start, 1000, data));
  }
});

test('with each rule, and with mixes of three, an hour away earns what stepping it tick by tick earns, within 0.1%', { timeout: 60_000 }, () => {
  const mixed = Array.from({ length: PLACES }, (_, p) => (data.places.laps.twoBorrowedFrom - 1) * PLACES + p);
  for (const i of [...Object.values(RULE_PLACE), ...mixed]) {
    const s = step(three(i), 25 * MINUTE + 7, data);
    const quick = away(s, 3600_000, data);
    const slow = passAway(s, 60 * MINUTE, data, 1);
    expect(Math.abs(toNumber(div(sub(quick.earned, s.earned), sub(slow.earned, s.earned))) - 1), placeAt(data, i).rules.join('+')).toBeLessThan(0.001);
  }
});

test('the number of a place can reach 10,000 without an infinity or a NaN', () => {
  const index = 10_000;
  // The stars a player holds there, about doubling each place, and the earnings they come from.
  const stars = mul(50, pow(2, index));
  const earned = mul(data.stations.stars.lifetimeAtScale, pow(div(stars, data.stations.stars.scale), 2));
  let s: State = { ...newGame(data, 1), place: index - 1, stars, earned: mul(earned, 9), cards: data.cards.map((c) => c.id) };
  s = doAll(s, data, { type: 'clean out' });
  expect(s.place).toBe(index);
  for (const id of ['toast', 'soup', 'roast']) {
    s = { ...s, coins: mul(stationCost(s, data, id, 50)!, 2) };
    s = doAll(s, data, { type: 'buy station', id, amount: 'milestone' });
  }
  s = step(s, 10 * MINUTE, data);
  s = away(s, 4 * 3600_000, data);
  s = doAll(s, data, { type: 'postcards', day: 1 });
  for (const n of [s.coins, s.earned, s.stars, s.oven, incomePerSecond(s, data), stationCost(s, data, 'roast', 10)!]) {
    expect(Number.isNaN(n.mag)).toBe(false);
    expect(Number.isFinite(n.mag)).toBe(true);
    expect(compare(n, 0)).toBeGreaterThanOrEqual(0);
  }
  expect(compare(incomePerSecond(s, data), 0)).toBeGreaterThan(0);
  expect(placeAt(data, index).rules.length).toBeLessThanOrEqual(3);
});

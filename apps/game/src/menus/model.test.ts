import { data } from '@leftover-lane/data';
import { mul, num } from '@leftover-lane/num';
import { type Action, apply, newGame, type State, step, TICKS } from '@leftover-lane/rules';
import { describe, expect, test } from 'vitest';
import { amount, wordsFor } from './format.ts';
import { type Button, menus, nextAmount, texts } from './model.ts';

const en = wordsFor(data, 'en');
const fr = wordsFor(data, 'fr');
const doAll = (s: State, ...actions: Action[]) =>
  actions.reduce((now, a) => {
    const { state, refused } = apply(now, a, data);
    expect(refused, JSON.stringify(a)).toBeUndefined();
    return state;
  }, s);
/** Everything shown: past every condition, with coins to spare. */
const rich = (coins = 1e30): State => ({ ...newGame(data, 1), coins: num(coins), earned: num(1e30) });
const buy = (id: string): Action => ({ type: 'buy station', id, amount: 10 });
/** Toast, soup and roast at level 10, after a minute of cooking: leftovers in the fridge. */
const kitchen = () => step(doAll(rich(), buy('toast'), buy('soup'), buy('roast')), 600, data);

describe('numbers', () => {
  test('are short, cut rather than rounded up, and written the player\'s way', () => {
    expect(amount(num(0.25), en)).toBe('0.25');
    expect(amount(num(37.56), en)).toBe('37.5');
    expect(amount(num(999.9), en)).toBe('999');
    expect(amount(num(1239), en)).toBe('1.23K');
    expect(amount(num(1239), fr)).toBe('1,23k');
    expect(amount(num(4.5e9), fr)).toBe('4,5Md');
    expect(amount(num(1.5e40), en)).toBe('1.50e40');
  });
});

test('a new game shows the order ticket and its one button, and only says what opens the upgrades', () => {
  const m = menus(newGame(data, 1), data, en);
  expect(m.shown).toEqual(['ticket']);
  expect(m.kitchen).toBe(false);
  expect(m.ticket).toMatchObject({ dish: 'Toast', tap: { label: 'Cook by hand', detail: '+0.25', enabled: true, action: { type: 'tap' } } });
  expect([m.upgrades, m.line, m.fridge, m.cards, m.goals]).toEqual([null, null, null, null, null]);
  expect(m.wallet).toEqual({ coins: '0 coins', rate: null, compost: null });
  expect(m.soon).toEqual({ title: 'Upgrades', hint: 'Cook by hand to earn 12 coins: the upgrades open then. Earned so far: 0.', share: 0 });
});

test('the hint of the upgrades counts what is earned, and goes once they open', () => {
  const at = (earned: number) => menus({ ...newGame(data, 1), earned: num(earned) }, data, en);
  expect(at(3).soon).toMatchObject({ hint: 'Cook by hand to earn 12 coins: the upgrades open then. Earned so far: 3.', share: 0.25 });
  expect(menus({ ...newGame(data, 1), earned: num(3) }, data, fr).soon?.hint).toMatch(/^Cuisinez à la main pour gagner 12 pièces\s:\sles améliorations s.ouvriront alors\. Gagné jusqu.ici\s:\s3\.$/);
  expect(at(12).soon).toBeNull();
  expect(at(12).upgrades).not.toBeNull();
  expect(menus(kitchen(), data, en).soon).toBeNull();
});

test('every text comes from the strings table, in English and in French', () => {
  for (const words of [en, fr]) {
    for (const s of [newGame(data, 1), kitchen(), doAll(kitchen(), { type: 'buy card', id: 'label-maker' })]) {
      for (const t of texts(menus(s, data, words))) {
        expect(t, t).not.toMatch(/^[a-z]+(\.[a-z0-9-]+)+$/);
        expect(t, t).not.toContain('{');
      }
    }
  }
  expect(menus(kitchen(), data, fr).line?.title).toBe('La chaîne');
});

test('a dish can be bought when it is open and paid for; a closed one says what opens it', () => {
  const s = { ...newGame(data, 1), earned: num(1e30), coins: num(5) };
  const rows = menus(s, data, en).upgrades?.dishes ?? [];
  expect(rows.map((d) => d.id)).toEqual(['toast', 'soup', 'roast', 'pie']);
  expect(rows[0]?.buy).toMatchObject({ label: 'Open', detail: '6', enabled: false });
  expect(rows[1]).toMatchObject({ buy: null, note: 'Opens when Toast reaches level 5' });
  const paid = menus({ ...s, coins: num(6) }, data, en).upgrades?.dishes[0]?.buy;
  expect(paid?.enabled).toBe(true);
  expect(apply({ ...s, coins: num(6) }, paid!.action, data).refused).toBeUndefined();
});

test('the buying amount goes round x1, x10 and up to the next milestone', () => {
  expect([nextAmount(1), nextAmount(10), nextAmount('milestone')]).toEqual([10, 'milestone', 1]);
  const s = rich();
  expect(menus(s, data, en, 10).upgrades?.dishes[0]?.buy?.label).toBe('+10 levels');
  expect(menus(doAll(s, { type: 'buy station', id: 'toast', amount: 1 }), data, en, 'milestone').upgrades?.dishes[0]?.buy?.label).toBe('+9 levels');
  expect(menus(s, data, fr, 'milestone').upgrades?.amount.label).toBe("Acheter jusqu'à ×2");
});

test('the line marks one slowest step, and it moves when that step is bought', () => {
  const s = kitchen();
  const slowest = (x: State) => menus(x, data, en).line?.steps.filter((p) => p.slowest).map((p) => p.id);
  expect(slowest(s)).toEqual(['prep']);
  expect(slowest(doAll(s, { type: 'buy step', id: 'prep' }))).toEqual(['cook']);
  expect(menus(s, data, en).line?.steps[0]?.speed).toBe('Speed x1');
});

test('the fridge counts each leftover by freshness, and the meter shows what using them pays', () => {
  const s = kitchen();
  const f = menus(s, data, en).fridge;
  const roast = f?.leftovers.find((l) => l.id === 'roast');
  expect(roast?.label).toBe('Roast → Toast');
  expect(roast?.counts.fresh).toBeGreaterThan(0);
  expect(f?.freshness).toEqual({ fresh: 'Fresh', good: 'Good', tired: 'Tired' });
  expect(f?.meter).toMatch(/^No waste \d+%$/);
  expect(f?.share).toBeGreaterThan(0);
  expect(menus(s, data, en).upgrades?.dishes.find((d) => d.id === 'roast')?.leftover).toMatch(/^\d+ slices left$/);
});

test('cards show the ones bought and the next one, with its price and joke', () => {
  const s = kitchen();
  const list = (x: State) => menus(x, data, en).cards?.list ?? [];
  expect(list(s).map((c) => [c.id, c.owned])).toEqual([['label-maker', false]]);
  expect(list(s)[0]).toMatchObject({ name: 'Label maker', joke: 'Now everything has a date. Except you.', buy: { detail: '2.5K', enabled: true } });
  const after = doAll(s, list(s)[0]!.buy!.action);
  expect(list(after).map((c) => [c.id, c.owned])).toEqual([['label-maker', true], ['sharper-knives', false]]);
});

test('the goals name the next dish and the postcard says what opens the next place', () => {
  const s = kitchen();
  const g = menus(s, data, en).goals;
  expect(g?.next).toBe('Next dish: Pie');
  expect(g?.postcard.condition).toMatch(/^Earn coins here to collect 50 stars\. Now: [\d.KMBTQae]+\.$/);
  expect(g?.postcard.go).toMatchObject({ action: { type: 'clean out' }, enabled: true });
  const poor = { ...newGame(data, 1), earned: num(2e6) };
  expect(menus(poor, data, en).goals?.postcard.go.enabled).toBe(false);
});

test('every button that shows as enabled sends an action the rules accept', () => {
  for (const s of [newGame(data, 1), kitchen(), { ...newGame(data, 1), earned: num(1e30), coins: num(7) }]) {
    const m = menus(s, data, en);
    const buttons: Button[] = [m.ticket.tap, ...(m.upgrades?.dishes.flatMap((d) => (d.buy ? [d.buy] : [])) ?? []), ...(m.line?.steps.map((x) => x.buy) ?? []), ...(m.cards?.list.flatMap((c) => (c.buy ? [c.buy] : [])) ?? []), ...(m.goals ? [m.goals.postcard.go] : [])];
    for (const b of buttons.filter((x) => x.enabled)) expect(apply(s, b.action, data).refused, `${b.label} ${JSON.stringify(b.action)}`).toBeUndefined();
  }
});

test('cooking by hand says what it brings even to a very rich player', () => {
  const rich: State = { ...newGame(data, 1), coins: num(1e30), earned: num(1e30), stations: { toast: 100 } };
  expect(menus(rich, data, en).ticket.tap.detail).not.toBe(menus({ ...rich, stations: {} }, data, en).ticket.tap.detail);
  expect(menus(rich, data, en).ticket.tap.detail).not.toMatch(/\+0$/);
});

test('in French, no line can start with a colon or a percent sign', () => {
  expect(wordsFor(data, 'fr')('goals.next', { dish: 'Tourte' })).toBe('Prochain plat\u00a0: Tourte');
});

test('a number a hair under a power of ten never reads 10.00e29 or 1000K', () => {
  expect(amount(mul(num(0.9999999999999), num(1e30)), en)).toBe('9.99e29');
  expect(amount(num(999_999.9999999), en)).toBe('999K');
});

test('each card says what it does, in both languages', () => {
  const s: State = { ...newGame(data, 1), earned: num(1e30), cards: data.cards.map((c) => c.id) };
  expect(menus(s, data, en).cards?.list.map((c) => c.effect)).toEqual(['Uses the oldest leftovers first', 'Roast: income x1.5', 'Soup: income x1.5']);
  expect(menus(s, data, fr).cards?.list.at(-1)?.effect).toBe('Soupe\u00a0: revenus x1,5');
});

test('where the oven holds the coins, the wallet says how much waits and when it comes out', () => {
  const s: State = { ...kitchen(), place: 1, oven: num(1500), ovenBell: 65 * TICKS };
  expect(menus(s, data, en).wallet.rate).toBe('Oven: 1.5K, out in 1:05');
  expect(menus({ ...s, place: 0 }, data, en).wallet.rate).toMatch(/a second$/);
});

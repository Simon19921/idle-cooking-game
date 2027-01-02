// What the menus show, without drawing: worked out from the game, the tables and the language alone.
// It only reads. Each button carries the action it sends to the rules; the screen never changes the game itself.
import type { Data } from '@leftover-lane/data';
import { atLeast, compare, mul, type Num, num, toNumber } from '@leftover-lane/num';
import { type Action, type Amount, apply, cleanOut, incomePerSecond, isOpen, levelOf, levels, meterFactor, placeAt, slowest, speedOf, stationCost, type State, stepCost, TICKS } from '@leftover-lane/rules';
import { dishesOf, type PieceId, shown } from '../reveal.ts';
import { amount, type Words } from './format.ts';

/** `what`: the thing the button acts on, such as the dish it buys, for those who hear the button without seeing its row. */
export type Button = { label: string; detail: string; action: Action; enabled: boolean; what?: string };
export type DishRow = {
  id: string;
  name: string;
  level: string;
  /** Why it can't be bought yet, when it is still closed. */
  note: string | null;
  /** What it left in the fridge: "3 slices left". */
  leftover: string | null;
  buy: Button | null;
};
export type StepRow = { id: string; name: string; speed: string; slowest: boolean; buy: Button };
export type Freshness = { fresh: number; good: number; tired: number };
export type LeftoverRow = { id: string; label: string; counts: Freshness };
export type CardRow = { id: string; name: string; effect: string; joke: string; owned: boolean; buy: Button | null };

export type Menus = {
  shown: readonly PieceId[];
  /** The first cook is there: the settings show, and the line is told to a screen reader. */
  kitchen: boolean;
  wallet: { coins: string; rate: string | null; compost: string | null };
  /** The place the player is in, and how its rules change the game. */
  place: { index: number; here: string; arrived: string; start: string; lap: string; rules: { name: string; how: string }[] };
  ticket: { order: string; dish: string; tap: Button };
  /** `amount`: the button that changes how many levels a tap buys; this is the screen's own choice, not the game's. */
  upgrades: { title: string; amount: { label: string; choose: Amount }; dishes: DishRow[] } | null;
  /** Before the upgrades show: what opens them, and how far the player is, so the first taps have a goal. */
  soon: { title: string; hint: string; share: number } | null;
  line: { title: string; steps: StepRow[] } | null;
  fridge: { title: string; leftovers: LeftoverRow[]; freshness: Record<keyof Freshness, string>; meter: string; factor: string; compost: string; share: number } | null;
  cards: { title: string; list: CardRow[] } | null;
  goals: { title: string; next: string | null; postcard: { title: string; condition: string; star: string; go: Button } } | null;
};

/** The buying amounts, in the order a tap goes round them. */
export const AMOUNTS: readonly Amount[] = [1, 10, 'milestone'];
const AMOUNT_KEY = { 1: 'buy.one', 10: 'buy.ten', milestone: 'buy.milestone' } as const;
export const nextAmount = (a: Amount): Amount => AMOUNTS[(AMOUNTS.indexOf(a) + 1) % AMOUNTS.length] ?? 1;

/** What a tap on the order ticket brings now, as the rules work it out. */
function tapGain(state: State, data: Data): Num {
  // From an empty purse: the difference of two huge numbers would lose a small gain.
  return apply({ ...state, coins: num(0) }, { type: 'tap' }, data).state.coins;
}

/** Two digits after the point at most, in the player's way of writing them. */
const short = (n: number, words: Words) => String(Math.round(n * 100) / 100).replace('.', words('num.point'));

/** What opens the upgrades, while they are still hidden: the coins to earn and how many are earned. */
function upgradesSoon(state: State, data: Data, words: Words, open: boolean): Menus['soon'] {
  const when = data.reveal.pieces.find((p) => p.id === 'upgrades')?.when;
  if (open || when?.kind !== 'earned') return null;
  const need = num(when.coins);
  return {
    title: words('upgrades.title'),
    hint: words('upgrades.soon', { need: amount(need, words), have: amount(state.earned, words) }),
    share: Math.max(0, Math.min(1, toNumber(state.earned) / toNumber(need))),
  };
}

export function menus(state: State, data: Data, words: Words, buying: Amount = 1): Menus {
  const ids = shown(state, data);
  const has = (id: PieceId) => ids.includes(id);
  const coins = (n: Num) => amount(n, words);
  const name = (id: string) => words(`station.${id}`);
  const place = data.stations.stations.slice(0, data.stations.tour.dishes);
  const first = place[0]?.id ?? '';
  const rate = incomePerSecond(state, data);

  const dishRow = (id: string): DishRow => {
    const level = levelOf(state.stations, id);
    const open = isOpen(state, data, id);
    const i = place.findIndex((d) => d.id === id);
    const before = place[i - 1];
    const count = levels(state, data, id, buying);
    const cost = stationCost(state, data, id, count);
    const stock = state.stock[id];
    const left = stock ? Math.floor(stock.fresh + stock.good + stock.tired) : 0;
    return {
      id,
      name: name(id),
      level: level === 0 ? words('dish.new') : words('dish.level', { n: level }),
      note: open || !before ? null : words('dish.opens', { dish: name(before.id), n: data.kitchen.nextStationAt }),
      // The roast's piece is the one that shows leftovers, even if another dish left some before.
      leftover: has('roast') && left > 0 ? words(words.has(`leftover.${id}`) ? `leftover.${id}` : 'leftover.other', { n: left }) : null,
      buy: open && cost ? {
        label: level === 0 && count === 1 ? words('dish.open') : count === 1 ? words('dish.buy-one') : words('dish.buy', { n: count }),
        what: name(id),
        detail: coins(cost),
        action: { type: 'buy station', id, amount: buying },
        enabled: atLeast(state.coins, cost),
      } : null,
    };
  };

  // Once the goals show, the row goes on to the next dish not yet bought; before that, only the dishes the pieces brought.
  const listed = dishesOf(ids, data);
  if (has('goals')) {
    const next = place.findIndex((d) => levelOf(state.stations, d.id) === 0);
    for (const d of next === -1 ? place : place.slice(0, next + 1)) if (!listed.includes(d.id)) listed.push(d.id);
  }
  const goal = place.find((d) => levelOf(state.stations, d.id) === 0);

  const here = placeAt(data, state.place);
  const wait = Math.max(0, Math.ceil(state.ovenBell / TICKS));
  const out = cleanOut(state, data);
  // The stars the rules ask before the clean-out opens (docs/GAME-DESIGN.md#5-the-big-clean-out-moving-to-the-next-place).
  const need = out.need;
  const meterShare = (meterFactor(state, data) - 1) / (data.stations.wasteMeter.max - 1);
  const ownedOrNext = data.cards.filter((c, i) => state.cards.includes(c.id) || data.cards.findIndex((x) => !state.cards.includes(x.id)) === i);

  return {
    shown: ids,
    kitchen: has('soup'),
    wallet: {
      coins: words('wallet.coins', { n: coins(state.coins) }),
      // Rise: the coins stand still until the batch comes out, so the oven says how much and when.
      rate: here.rules.includes('rise') && compare(rate, 0) > 0 ? words('wallet.oven', { n: coins(state.oven), m: Math.floor(wait / 60), s: String(wait % 60).padStart(2, '0') }) : compare(rate, 0) > 0 ? words('wallet.rate', { n: coins(rate) }) : null,
      compost: state.compost >= 1 || has('card') ? words('wallet.compost', { n: coins(num(Math.floor(state.compost))) }) : null,
    },
    place: {
      index: here.index,
      here: words('place.here', { place: words(`place.${here.id}`) }),
      arrived: words('place.arrived', { place: words(`place.${here.id}`) }),
      start: words('place.start'),
      lap: words('passport.stamp', { n: here.lap }),
      rules: here.rules.map((r) => ({ name: words(`rule.${r}`), how: words(`rule.${r}.how`) })),
    },
    ticket: {
      order: words('ticket.order'),
      dish: name(first),
      tap: { label: words('ticket.tap'), what: name(first), detail: words('wallet.gain', { n: coins(tapGain(state, data)) }), action: { type: 'tap' }, enabled: true },
    },
    soon: upgradesSoon(state, data, words, has('upgrades')),
    upgrades: has('upgrades') ? {
      title: words('upgrades.title'),
      amount: { label: words('upgrades.amount', { n: words(AMOUNT_KEY[buying]) }), choose: nextAmount(buying) },
      dishes: listed.map(dishRow),
    } : null,
    line: has('line') ? {
      title: words('line.title'),
      steps: data.steps.map((s) => {
        const cost = stepCost(state, data, s.id) ?? num(Infinity);
        return {
          id: s.id,
          name: words(`step.${s.id}`),
          speed: words('line.speed', { n: short(speedOf(state, data, s.id), words) }),
          slowest: slowest(state, data) === s.id,
          buy: { label: words('line.buy'), what: words(`step.${s.id}`), detail: coins(cost), action: { type: 'buy step', id: s.id }, enabled: atLeast(state.coins, cost) },
        };
      }),
    } : null,
    fridge: has('fridge') ? {
      title: words('scene.fridge'),
      leftovers: data.kitchen.leftovers.filter((l) => state.stock[l.from]).map((l) => {
        const s = state.stock[l.from] ?? { fresh: 0, good: 0, tired: 0 };
        return { id: l.from, label: words('fridge.into', { from: name(l.from), into: name(l.into) }), counts: { fresh: Math.floor(s.fresh), good: Math.floor(s.good), tired: Math.floor(s.tired) } };
      }),
      freshness: { fresh: words('freshness.fresh'), good: words('freshness.good'), tired: words('freshness.tired') },
      meter: words('fridge.meter', { n: Math.floor(meterShare * 100) }),
      factor: words('fridge.factor', { n: short(meterFactor(state, data), words) }),
      compost: words('fridge.compost'),
      share: meterShare,
    } : null,
    cards: has('card') ? {
      title: words('cards.title'),
      list: ownedOrNext.map((c) => {
        const owned = state.cards.includes(c.id);
        const price = [coins(num(c.cost.coins)), ...(c.cost.compost > 0 ? [words('wallet.compost', { n: c.cost.compost })] : [])].join(' + ');
        return {
          id: c.id,
          name: words(`card.${c.id}`),
          effect: c.job.kind === 'multiply' ? words('cards.multiply', { dish: name(c.job.target), n: short(c.job.by, words) }) : c.job.kind === 'story' ? '' : words(`cards.${c.job.what}`),
          joke: words(`card.${c.id}.joke`),
          owned,
          buy: owned ? null : { label: words('cards.buy'), what: words(`card.${c.id}`), detail: price, action: { type: 'buy card', id: c.id }, enabled: atLeast(state.coins, c.cost.coins) && state.compost >= c.cost.compost },
        };
      }),
    } : null,
    goals: has('goals') ? {
      title: words('goals.title'),
      next: goal ? words('goals.next', { dish: name(goal.id) }) : null,
      postcard: {
        title: words('postcard.title', { place: words(`place.${placeAt(data, state.place + 1).id}`) }),
        condition: words('postcard.condition', { need: coins(need), have: coins(out.stars) }),
        star: words('postcard.star', { p: short(data.stations.stars.bonusPerStar * 100, words) }),
        go: {
          label: words('postcard.go'),
          detail: words('postcard.gain', { n: coins(out.stars), p: coins(mul(out.stars, data.stations.stars.bonusPerStar * 100)) }),
          action: { type: 'clean out' },
          enabled: out.open,
        },
      },
    } : null,
  };
}

/** Every text the menus show, for a test to look through. */
export function texts(m: Menus): string[] {
  const all: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') all.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => !['action', 'shown', 'id', 'choose'].includes(k) && walk(x));
  };
  walk(m);
  return all;
}

/** What a screen reader says for a button: the thing, what the button does, and its price or gain. */
export const spoken = (b: Pick<Button, 'label' | 'detail' | 'what'>): string => [b.what, b.label, b.detail].filter((x) => x).join(', ');

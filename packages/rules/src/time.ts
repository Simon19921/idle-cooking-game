// What happens as time passes: cooking, selling, storing, ageing.
import type { Data } from '@leftover-lane/data';
import { add, mul, type Num, ZERO } from '@leftover-lane/num';
import { meterFactor, portionValue } from './prices.ts';
import { copy, type Freshness, levelOf, minutes, type State, type Stock, TICKS } from './state.ts';

/** Newest first is how a tired cook grabs food. The label maker turns it round. */
const NEWEST: readonly Freshness[] = ['fresh', 'good', 'tired'];
const OLDEST: readonly Freshness[] = ['tired', 'good', 'fresh'];

/** What doesn't change until the next action: worked out once, not at each tick. */
function plan(state: State, data: Data) {
  const k = data.kitchen;
  const open = data.stations.stations.filter((s) => levelOf(state.stations, s.id) > 0).map((s) => s.id);
  const into = new Map(k.leftovers.filter((l) => open.includes(l.from) && open.includes(l.into)).map((l) => [l.from, l.into]));
  const automatic = data.cards.some((c) => c.job.kind === 'automate' && c.job.what === 'oldest-first' && state.cards.includes(c.id));
  return {
    dishes: open.map((id) => ({
      id,
      value: portionValue(state, data, id),
      // A dish that no other one can use is made to order: nothing is left of it.
      unsold: into.has(id) ? k.unsold : 0,
      takes: k.used * (state.favourite === id ? k.favoured : 1),
      from: [...into].filter(([, to]) => to === id).map(([source]) => source),
    })),
    order: automatic ? OLDEST : NEWEST,
  };
}
type Plan = ReturnType<typeof plan>;

const total = (s: Stock) => s.fresh + s.good + s.tired;

/** Portions moved in a stretch of time, for whoever watches the kitchen. */
type Moved = Record<string, { made: number; kept: number; taken: Record<string, number> }>;

/** One stretch of time, short enough that nothing but amounts changes in it. Changes `s`, and adds to `moved` if given. */
function pass(s: State, data: Data, { dishes, order }: Plan, ticks: number, away: boolean, moved?: Moved): void {
  const k = data.kitchen;
  const seconds = ticks / TICKS;
  const factor = meterFactor(s, data);
  let used = 0;
  let wasted = 0;
  let income: Num = ZERO;

  for (const d of dishes) {
    const seen = moved && (moved[d.id] ??= { made: 0, kept: 0, taken: {} });
    let portions = (1 - d.unsold) * k.sold.fresh * seconds;
    // Leftovers of other dishes become more of this one.
    let room = d.takes * seconds;
    for (const state of order) {
      for (const source of d.from) {
        const stock = s.stock[source];
        if (!stock || room <= 0) continue;
        const taken = Math.min(room, stock[state]);
        stock[state] -= taken;
        room -= taken;
        used += taken;
        portions += taken * k.cooked[state];
        if (seen) seen.taken[source] = (seen.taken[source] ?? 0) + taken;
      }
    }
    const herbs = s.herbs?.station === d.id ? k.herbs.by : 1;
    income = add(income, mul(d.value, portions * herbs));
    if (seen) seen.made += portions;

    if (d.unsold > 0) {
      const stock = (s.stock[d.id] ??= { fresh: 0, good: 0, tired: 0 });
      const size = s.freezer.includes(d.id) ? k.freezer.size : k.fridge.size;
      const made = d.unsold * seconds;
      const kept = Math.min(made, Math.max(0, size - total(stock)));
      stock.fresh += kept;
      if (seen) seen.kept += kept;
      // What finds no place is composted at once. Away, nothing is wasted: it is simply not cooked.
      if (!away) wasted += made - kept;
    }
  }

  income = mul(income, factor);
  s.coins = add(s.coins, income);
  s.earned = add(s.earned, income);
  if (s.herbs && (s.herbs.ticks -= ticks) <= 0) s.herbs = null;

  s.fridgeBell -= ticks;
  if (s.fridgeBell <= 0) {
    s.fridgeBell += minutes(k.fridge.minutesPerState);
    for (const [id, stock] of Object.entries(s.stock)) {
      if (k.dry.includes(id) || s.freezer.includes(id)) continue;
      // Away, the clock stops at Tired.
      if (!away) wasted += stock.tired;
      stock.tired = stock.good + (away ? stock.tired : 0);
      stock.good = stock.fresh;
      stock.fresh = 0;
    }
  }
  if (!away) {
    s.compost += wasted;
    // The meter forgets slowly. Away, it keeps its value.
    const memory = Math.exp(-ticks / minutes(k.meter.memoryMinutes));
    s.meter.used = s.meter.used * memory + used;
    s.meter.wasted = s.meter.wasted * memory + wasted;
  }
}

/** The next number of the seeded chance, from 0 up to 1 (mulberry32). Changes `s`. */
function draw(s: State): number {
  s.chance = (s.chance + 0x6d2b79f5) >>> 0;
  let t = s.chance;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** What the kitchen earns in a second, as it is now. */
export function incomePerSecond(state: State, data: Data): Num {
  const s = copy(state);
  s.coins = ZERO;
  pass(s, data, plan(s, data), TICKS, true);
  return s.coins;
}

/**
 * What goes along the line in a second, as the kitchen is now: for each open dish, the portions sent out,
 * those put in the fridge, and those taken back from it by source. The scene shows these; it never decides them.
 */
export function flow(state: State, data: Data): Moved {
  const moved: Moved = {};
  pass(copy(state), data, plan(state, data), TICKS, false, moved);
  return moved;
}

/** Time in the game, tick by tick: one call of 1,000 ticks gives exactly what 1,000 calls of one give. */
export function step(state: State, ticks: number, data: Data): State {
  const s = copy(state);
  const p = plan(s, data);
  const guest = data.kitchen.guest;
  for (let i = 0; i < ticks; i++) {
    pass(s, data, p, 1, false);
    s.ticks++;
    if (s.ticks % minutes(guest.everyMinutes) === 0 && draw(s) < guest.chance) {
      const tip = mul(incomePerSecond(s, data), guest.tipSeconds);
      s.coins = add(s.coins, tip);
      s.earned = add(s.earned, tip);
    }
  }
  return s;
}

/** Time away: nothing is wasted, and it stops earning after the hours the kitchen can hold. */
export function away(state: State, milliseconds: number, data: Data): State {
  const cap = data.stations.offlineCapHours * 60;
  // A clock that moved back, or that is no number, gives nothing.
  const asked = Number.isNaN(milliseconds) ? 0 : Math.max(0, milliseconds);
  return passAway(state, Math.floor(Math.min(asked / 1000 * TICKS, minutes(cap))), data, 10 * TICKS);
}

/** Exported for its test only: `stretch` is the longest time worked out at once. */
export function passAway(state: State, ticks: number, data: Data, stretch: number): State {
  const s = copy(state);
  const p = plan(s, data);
  for (let left = ticks; left > 0; ) {
    // Never past the moment the fridge ages or the herbs end.
    const now = Math.min(left, stretch, s.fridgeBell, s.herbs?.ticks ?? Infinity);
    pass(s, data, p, now, true);
    left -= now;
  }
  return s;
}

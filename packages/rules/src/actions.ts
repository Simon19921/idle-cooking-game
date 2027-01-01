// What the player can do. Each action gives a new state, or says why not and changes nothing.
import type { Data } from '@leftover-lane/data';
import { add, atLeast, mul, type Num, num, sub, ZERO } from '@leftover-lane/num';
import { cooksBehind, incomeFactor, placeAt } from './places.ts';
import { type Amount, cleanOut, isOpen, levels, portionValue, stationCost, stepCost } from './prices.ts';
import { copy, levelOf, MAX_LEVEL, minutes, type State } from './state.ts';
import { incomePerSecond } from './time.ts';

export type Action =
  | { type: 'tap' }
  | { type: 'buy station'; id: string; amount: Amount }
  | { type: 'buy step'; id: string }
  | { type: 'buy card'; id: string }
  | { type: 'freeze'; ids: string[] }
  | { type: 'favour'; id: string | null }
  | { type: 'herbs'; id: string }
  | { type: 'clean out' }
  | { type: 'frame'; ids: string[] }
  /** `day` is the day of play the app counts from game time, never from the phone's own clock. */
  | { type: 'postcards'; day: number };

export type Refusal = 'unknown' | 'closed' | 'too dear' | 'already' | 'too many' | 'not yet' | 'full';
export type Result = { state: State; refused?: Refusal };

export function apply(state: State, action: Action, data: Data): Result {
  const no = (refused: Refusal): Result => ({ state, refused });
  const s = copy(state);
  /** Takes the price, or answers false. */
  const pay = (cost: Num): boolean => {
    if (!atLeast(s.coins, cost)) return false;
    s.coins = sub(s.coins, cost);
    return true;
  };

  switch (action.type) {
    case 'tap': {
      const first = data.stations.stations[0];
      if (!first) return no('unknown');
      // Before the first level, the player still makes one by hand.
      const value = levelOf(s.stations, first.id) > 0 ? portionValue(s, data, first.id) : mul(first.income, incomeFactor(data, s.place));
      const earned = mul(value, data.kitchen.handmade);
      s.coins = add(s.coins, earned);
      s.earned = add(s.earned, earned);
      return { state: s };
    }
    case 'buy station': {
      const count = levels(s, data, action.id, action.amount);
      const cost = stationCost(s, data, action.id, count);
      if (!cost) return no('unknown');
      if (!isOpen(s, data, action.id)) return no('closed');
      if (levelOf(s.stations, action.id) + count > MAX_LEVEL) return no('full');
      if (!pay(cost)) return no('too dear');
      s.stations[action.id] = levelOf(s.stations, action.id) + count;
      return { state: s };
    }
    case 'buy step': {
      const cost = stepCost(s, data, action.id);
      if (!cost) return no('unknown');
      if (levelOf(s.steps, action.id) >= MAX_LEVEL) return no('full');
      if (!pay(cost)) return no('too dear');
      s.steps[action.id] = levelOf(s.steps, action.id) + 1;
      return { state: s };
    }
    case 'buy card': {
      const card = data.cards.find((c) => c.id === action.id);
      if (!card) return no('unknown');
      if (s.cards.includes(card.id)) return no('already');
      if (s.compost < card.cost.compost || !pay(num(card.cost.coins))) return no('too dear');
      s.compost -= card.cost.compost;
      s.cards.push(card.id);
      return { state: s };
    }
    case 'freeze': {
      const ids = [...new Set(action.ids)];
      if (ids.some((id) => !data.kitchen.leftovers.some((l) => l.from === id))) return no('unknown');
      if (ids.length > data.kitchen.freezer.slots) return no('too many');
      s.freezer = ids;
      return { state: s };
    }
    case 'favour': {
      if (action.id !== null && levelOf(s.stations, action.id) === 0) return no('closed');
      s.favourite = action.id;
      return { state: s };
    }
    case 'herbs': {
      if (levelOf(s.stations, action.id) === 0) return no('closed');
      if (s.herbs) return no('already');
      if (s.compost < data.kitchen.herbs.compost) return no('too dear');
      s.compost -= data.kitchen.herbs.compost;
      s.herbs = { station: action.id, ticks: minutes(data.kitchen.herbs.minutes) };
      return { state: s };
    }
    case 'clean out': {
      const { stars, open } = cleanOut(s, data);
      if (!open) return no('not yet');
      s.stars = add(s.stars, stars);
      s.coins = ZERO;
      s.stations = {};
      s.steps = {};
      s.stock = {};
      s.favourite = null;
      s.freezer = [];
      s.herbs = null;
      s.oven = ZERO;
      // The next place of the tour, which starts with the price of its first dish: by hand, with its prices, it would take hours.
      s.place += 1;
      s.ovenBell = minutes(placeAt(data, s.place).numbers.rise.minutes);
      const first = data.stations.stations[0];
      s.coins = (first && stationCost(s, data, first.id, 1)) ?? ZERO;
      return { state: s };
    }
    case 'frame': {
      const ids = [...new Set(action.ids)];
      if (ids.some((id) => !data.cards.some((c) => c.id === id))) return no('unknown');
      if (ids.some((id) => !s.cards.includes(id))) return no('closed');
      if (ids.length > data.places.framed.slots) return no('too many');
      // The wall opens with the second place, so that the first one keeps its tested pace.
      if (s.place === 0 && ids.length > 0) return no('not yet');
      s.framed = ids;
      return { state: s };
    }
    case 'postcards': {
      if (!Number.isInteger(action.day) || action.day < 0) return no('unknown');
      const cooks = cooksBehind(data, s.place);
      if (cooks === 0) return no('not yet');
      if (s.postcardDay !== null && action.day <= s.postcardDay) return no('already');
      // Each cook left behind sends a small gift: what the kitchen earns now in a minute.
      const gift = mul(incomePerSecond(s, data), cooks * data.places.postcards.giftSeconds);
      s.coins = add(s.coins, gift);
      s.earned = add(s.earned, gift);
      s.postcardDay = action.day;
      return { state: s };
    }
    default:
      return no('unknown'); // an action from a newer version
  }
}

// The text of a saved game: a format number, a checksum, and the state. Reading never guesses and never throws.
import { type Num, parse, toText } from '@leftover-lane/num';
import type { State } from '@leftover-lane/rules';

// The outside of a saved text never changes, in any format: {"format": n, "check": CRC-32 of [n, body], "body": …}, in that order.
// The checksum covers the format number with the body, and is tested first: a damaged number is a damaged copy, not a newer game.
// An older game reads a newer outside this way, so every future format keeps both rules.

/** The format written today. A change of what is saved raises it, with a migration below and a sample in ../samples. */
export const FORMAT = 1;

type Fields = Record<string, unknown>;
export type Migration = (body: Fields) => Fields;
/** How to go from each older format to the next one: 1 gives 2, 2 gives 3. */
export const MIGRATIONS: Readonly<Record<number, Migration>> = {};

/**
 * What the game keeps of time, as the clock gives it (docs/ARCHITECTURE.md#game-time). The same type as `TimeMark` in packages/services,
 * written again here because save may not use services; a test keeps the two the same. Milliseconds, UTC for the times.
 */
export type TimeMark = {
  /** The latest time the phone ever showed: moving its clock back and forth gives nothing. A save never lowers it. */
  highestTimeSeen: number;
  /** The start-up clock and the boot count at saving (`null` where it can't be known, as in a browser). */
  uptime: number;
  boots: number | null;
  /** The latest server time heard since the phone started, with the start-up clock at that moment. */
  server: { time: number; uptime: number } | null;
  /** Time away that only the wall clock vouches for, waiting for a time check; when it began, and what was paid since. */
  held: number;
  heldSince: number | null;
  paidSinceHeld: number;
};

/** All that is saved. Times are in milliseconds. Keep the object that was read and change its parts, so that fields of a newer version stay in it. */
export type Saved = {
  state: State;
  createdAt: number;
  savedAt: number;
  time: TimeMark;
};
export type Read = { kind: 'ok'; saved: Saved } | { kind: 'broken'; why: string } | { kind: 'newer'; format: number };

/** The checksum of a text (CRC-32), to see that nothing was cut or changed by accident. */
export function checksum(text: string): string {
  let crc = 0xffffffff;
  const byte = (b: number) => {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  };
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    byte(c & 0xff);
    byte(c >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

/** What the checksum covers: the format number and the body, the same in every format. */
const sealed = (format: unknown, body: unknown) => checksum(JSON.stringify([format, body]));

const LARGE = ['coins', 'earned', 'stars', 'oven'] as const;

export function encode(saved: Saved): string {
  const { state } = saved;
  const large = Object.fromEntries(LARGE.map((k) => [k, toText(state[k])]));
  const body = { ...saved, state: { ...state, ...large } };
  return JSON.stringify({ format: FORMAT, check: sealed(FORMAT, body), body });
}

const isFields = (v: unknown): v is Fields => typeof v === 'object' && v !== null && !Array.isArray(v);
const isAmount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isCount = (v: unknown): v is number => isAmount(v) && Number.isInteger(v);
/** The highest level of a dish or a step, the same as MAX_LEVEL in the rules (save may use only their types). Above it, a crafted code could make numbers the rules can't play with. */
export const MAX_LEVEL = 3000;
const isLevel = (v: unknown) => isCount(v) && v <= MAX_LEVEL;
/**
 * What one dish may hold in stock, all states together: far above a fridge or a freezer (hundreds). The rules never add stock
 * above the fridge's size, so a game read with less stays below, and its ageing can't leave the range of numbers.
 */
export const MOST_STOCK = 1e6;
/** The tour never ends, but a billion places is beyond any game: a crafted code can't ask for more. */
export const MOST_PLACES = 1e9;
/** Compost and the meter only grow by what the stock gives, so this only keeps a crafted code away from the very end of numbers. */
const isBounded = (v: unknown) => isAmount(v) && v <= 1e300;
const isStock = (s: unknown) => isFields(s) && isAmount(s.fresh) && isAmount(s.good) && isAmount(s.tired) && s.fresh + s.good + s.tired <= MOST_STOCK;
const isIds = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const each = (v: unknown, good: (x: unknown) => boolean): boolean => isFields(v) && Object.values(v).every(good);

/** What each field of the state must be. A field this version doesn't know is kept as it is. */
const FIELDS: { [K in keyof State]: (v: unknown) => boolean } = {
  ticks: isCount,
  chance: isCount,
  coins: (v) => large(v) !== undefined,
  earned: (v) => large(v) !== undefined,
  stars: (v) => large(v) !== undefined,
  compost: isBounded,
  stations: (v) => each(v, isLevel),
  steps: (v) => each(v, isLevel),
  cards: isIds,
  stock: (v) => each(v, isStock),
  freezer: isIds,
  favourite: (v) => v === null || typeof v === 'string',
  fridgeBell: (v) => isCount(v) && v > 0,
  herbs: (v) => v === null || (isFields(v) && typeof v.station === 'string' && isCount(v.ticks) && v.ticks > 0),
  meter: (v) => isFields(v) && isBounded(v.used) && isBounded(v.wasted),
  place: (v) => isCount(v) && v <= MOST_PLACES,
  framed: isIds,
  postcardDay: (v) => v === null || isCount(v),
  oven: (v) => large(v) !== undefined,
  ovenBell: (v) => isCount(v) && v > 0,
};

/** What each part of the time must be. The start-up clock of a browser counts parts of a millisecond, so times need not be whole. */
const TIME: { [K in keyof TimeMark]: (v: unknown) => boolean } = {
  highestTimeSeen: isAmount,
  uptime: isAmount,
  boots: (v) => v === null || isCount(v),
  server: (v) => v === null || (isFields(v) && isAmount(v.time) && isAmount(v.uptime)),
  held: isAmount,
  heldSince: (v) => v === null || isAmount(v),
  paidSinceHeld: isAmount,
};

function large(v: unknown): Num | undefined {
  const n = typeof v === 'string' ? parse(v) : undefined;
  return n && n.sign >= 0 ? n : undefined;
}

/** `now` is only given by tests, to try the chain of migrations before there is a second format. */
export function decode(text: string, now: { format: number; migrations: Readonly<Record<number, Migration>> } = { format: FORMAT, migrations: MIGRATIONS }): Read {
  const broken = (why: string): Read => ({ kind: 'broken', why });
  try {
    const file: unknown = JSON.parse(text);
    if (!isFields(file) || !isCount(file.format) || file.format < 1 || !isFields(file.body)) return broken('it is not a saved game');
    if (file.check !== sealed(file.format, file.body)) return broken('its checksum is wrong');
    if (file.format > now.format) return { kind: 'newer', format: file.format };

    let body = file.body;
    for (let f = file.format; f < now.format; f++) {
      const migrate = now.migrations[f];
      if (!migrate) return broken(`nothing opens format ${f}`);
      body = migrate(body);
    }
    const { state, time } = body;
    if (!isFields(state)) return broken('it has no state');
    for (const name of ['createdAt', 'savedAt']) if (!isCount(body[name])) return broken(`"${name}" is missing or wrong`);
    if (!isFields(time)) return broken('it has no time');
    for (const [name, good] of Object.entries(TIME)) if (!good(time[name])) return broken(`"time.${name}" is missing or wrong`);
    for (const [name, good] of Object.entries(FIELDS)) if (!good(state[name])) return broken(`"${name}" is missing or wrong`);
    const numbers = Object.fromEntries(LARGE.map((k) => [k, large(state[k])]));
    return { kind: 'ok', saved: { ...body, state: { ...state, ...numbers } } as Saved };
  } catch (e) {
    return broken(e instanceof Error ? e.message : String(e));
  }
}

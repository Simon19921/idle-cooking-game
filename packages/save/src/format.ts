// The text of a saved game: a format number, a checksum, and the state. Reading never guesses and never throws.
import { type Num, parse, toText } from '@leftover-lane/num';
import type { State } from '@leftover-lane/rules';

// The outside of a saved text never changes, in any format: {"format": n, "check": CRC-32 of the body, "body": …}, in that order.
// The checksum is tested before the format number, so an older game would take a newer outside for a damaged copy.

/** The format written today. A change of what is saved raises it, with a migration below and a sample in ../samples. */
export const FORMAT = 1;

type Fields = Record<string, unknown>;
export type Migration = (body: Fields) => Fields;
/** How to go from each older format to the next one: 1 gives 2, 2 gives 3. */
export const MIGRATIONS: Readonly<Record<number, Migration>> = {};

/** All that is saved. Times are in milliseconds. Keep the object that was read and change its parts, so that fields of a newer version stay in it. */
export type Saved = {
  state: State;
  createdAt: number;
  savedAt: number;
  /** The latest time the phone ever showed: moving its clock back and forth gives nothing. */
  highestTimeSeen: number;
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

const LARGE = ['coins', 'earned', 'stars'] as const;

export function encode(saved: Saved): string {
  const { state } = saved;
  const large = Object.fromEntries(LARGE.map((k) => [k, toText(state[k])]));
  const body = { ...saved, state: { ...state, ...large } };
  return JSON.stringify({ format: FORMAT, check: checksum(JSON.stringify(body)), body });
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
    if (file.check !== checksum(JSON.stringify(file.body))) return broken('its checksum is wrong');
    if (file.format > now.format) return { kind: 'newer', format: file.format };

    let body = file.body;
    for (let f = file.format; f < now.format; f++) {
      const migrate = now.migrations[f];
      if (!migrate) return broken(`nothing opens format ${f}`);
      body = migrate(body);
    }
    const { state } = body;
    if (!isFields(state)) return broken('it has no state');
    for (const name of ['createdAt', 'savedAt', 'highestTimeSeen']) if (!isCount(body[name])) return broken(`"${name}" is missing or wrong`);
    for (const [name, good] of Object.entries(FIELDS)) if (!good(state[name])) return broken(`"${name}" is missing or wrong`);
    const numbers = Object.fromEntries(LARGE.map((k) => [k, large(state[k])]));
    return { kind: 'ok', saved: { ...body, state: { ...state, ...numbers } } as Saved };
  } catch (e) {
    return broken(e instanceof Error ? e.message : String(e));
  }
}
